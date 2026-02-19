'use client'
import {
  useQuery,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  useQueries,
  type UseInfiniteQueryOptions,
  type InfiniteData,
  type QueryKey,
} from '@tanstack/react-query'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import { useCallback, useState, useMemo } from 'react'
import type {
  ApiRequest,
  ParallelRequest,
  InfiniteApiRequest,
  UseApiReturn,
  UseApiOptions,
  ResponseMeta,
  ValidationError,
  PerRequestConfig,
  HttpMethod,
} from '@/types'
import { api } from '@/lib/axios'
import { useDebounce, useThrottle } from '@reactuses/core'
import { toast } from 'react-toastify'
import { get, set, cloneDeep } from 'lodash'

// ---------------------------------------------------------------------------
// Global debounce / throttle state (shared across components per key)
// ---------------------------------------------------------------------------

const debounceTimers = new Map<
  string,
  {
    timer: ReturnType<typeof setTimeout>
    resolvers: Array<(v: any) => void>
    rejecters: Array<(e: any) => void>
  }
>()
const throttleMap = new Map<string, number>()

// ---------------------------------------------------------------------------
// useApi
// ---------------------------------------------------------------------------

export const useApi = <TData = any, E = any, V = any>(
  queryKey: QueryKey,
  defaultUrl: string,
  options?: UseApiOptions<TData, E, V>,
): UseApiReturn<TData, E, V> => {
  const { axiosConfig } = options ?? {}
  const queryClient = useQueryClient()
  const [authEnabled, setAuthEnabled] = useState(options?.auth ?? true)

  // ── Internal request helper ──────────────────────────────────────────────

  const request = useCallback(
    async <R = TData>(
      req: ApiRequest,
      signal?: AbortSignal,
    ): Promise<AxiosResponse<R>> => {
      const { url = defaultUrl, method = 'get', data, params, config } = req
      const cfg: AxiosRequestConfig = {
        url,
        method,
        data,
        params,
        ...(config?.disableCancellation ? {} : { signal }),
        ...(config?.timeout ? { timeout: config.timeout } : {}),
        ...axiosConfig,
        ...config,
      }

      if (!authEnabled) {
        cfg.headers = cfg.headers ?? {}
        delete (cfg.headers as Record<string, unknown>)['Authorization']
      }

      return api.request<R>(cfg).then((res) => {
        if (!options?.silent && method !== 'get') {
          const msg = (res?.data && (res.data as any).message) || 'Success'
          toast.success(String(msg))
        }
        if (config?.queryKey) {
          queryClient.invalidateQueries({ queryKey: config.queryKey })
        }
        return res
      })
    },
    [defaultUrl, authEnabled, options?.silent, queryClient, axiosConfig],
  )

  // ── Debounce / throttle the query key ────────────────────────────────────

  const keyStr = JSON.stringify(queryKey)
  const debouncedKeyStr = useDebounce(keyStr, options?.debounceMs ?? 0)
  const throttledKeyStr = useThrottle(debouncedKeyStr, options?.throttleMs ?? 0)
  const effectiveQueryKey: QueryKey = JSON.parse(throttledKeyStr)

  // ── useQuery ─────────────────────────────────────────────────────────────

  const { refetchInterval: _polling, ...restQueryConfig } =
    (options?.queryConfig ?? {}) as any

  const query = useQuery<TData, E, TData>({
    queryKey: effectiveQueryKey,
    queryFn: ({ signal }) => {
      const run = () =>
        request<TData>({ url: defaultUrl, method: 'get' }, signal).then(
          (res) => res.data as TData,
        )

      const k = JSON.stringify(queryKey)

      // Throttle guard
      if (options?.throttleMs && options.throttleMs > 0) {
        const last = throttleMap.get(k) ?? 0
        const now = Date.now()
        if (now - last < options.throttleMs) {
          const wait = options.throttleMs - (now - last)
          return new Promise<TData>((resolve) =>
            setTimeout(() => resolve(run()), wait > 0 ? wait : 0),
          )
        }
        throttleMap.set(k, now)
      }

      // Debounce guard
      if (options?.debounceMs && options.debounceMs > 0) {
        const entry = debounceTimers.get(k)
        return new Promise<TData>((resolve, reject) => {
          if (entry) {
            clearTimeout(entry.timer)
            entry.resolvers.push(resolve)
            entry.rejecters.push(reject)
            entry.timer = setTimeout(async () => {
              try {
                const v = await run()
                entry.resolvers.forEach((r) => r(v))
              } catch (e) {
                entry.rejecters.forEach((r) => r(e))
              } finally {
                debounceTimers.delete(k)
              }
            }, options.debounceMs)
            debounceTimers.set(k, entry)
          } else {
            const timer = setTimeout(async () => {
              try {
                const v = await run()
                debounceTimers.get(k)?.resolvers.forEach((r) => r(v))
              } catch (e) {
                debounceTimers.get(k)?.rejecters.forEach((r) => r(e))
              } finally {
                debounceTimers.delete(k)
              }
            }, options.debounceMs)
            debounceTimers.set(k, {
              timer,
              resolvers: [resolve],
              rejecters: [reject],
            })
          }
        })
      }

      return run()
    },
    enabled: options?.enabled ?? true,
    staleTime: restQueryConfig?.staleTime ?? 1000 * 60 * 5,
    gcTime: restQueryConfig?.gcTime ?? 1000 * 60 * 30,
    retry: restQueryConfig?.retry ?? 2,
    refetchOnMount: restQueryConfig?.refetchOnMount ?? false,
    refetchOnWindowFocus: restQueryConfig?.refetchOnWindowFocus ?? false,
    refetchOnReconnect: restQueryConfig?.refetchOnReconnect ?? false,
    ...restQueryConfig,
  })

  // ── useMutation ──────────────────────────────────────────────────────────

  const mutation = useMutation<TData, E, V>({
    mutationFn: (variables) =>
      request<TData>({
        url: defaultUrl,
        method: options?.method ?? 'post',
        data: variables,
      }).then((res) => res.data as TData),

    onMutate: async (variables) => {
      const auto = options?.autoOptimistic ?? true
      if (options?.optimisticUpdate || auto) {
        await queryClient.cancelQueries({ queryKey })
        const previous = queryClient.getQueryData<TData>(queryKey)

        if (options?.optimisticUpdate) {
          queryClient.setQueryData(
            queryKey,
            options.optimisticUpdate(previous, variables),
          )
          return { previous }
        }

        // Auto-optimistic logic
        const updated = (() => {
          if (!previous) return previous as TData
          const method = options?.method ?? 'post'
          const idGetter = options?.getId ?? ((x: any) => x?.id)
          const path = options?.collectionPath
          const draft = cloneDeep(previous as any)

          const target = path
            ? get(draft, path)
            : Array.isArray(draft)
              ? draft
              : (Object.values(draft) as any[]).find((v) => Array.isArray(v))

          if (!target) return previous as TData

          if (method === 'post') {
            if (Array.isArray(target))
              (target as any[]).push((variables as any) ?? {})
          } else if (method === 'put' || method === 'patch') {
            const item = (variables as any) ?? {}
            const id = idGetter(item)
            if (Array.isArray(target)) {
              const idx = (target as any[]).findIndex(
                (x) => idGetter(x) === id,
              )
              if (idx >= 0)
                (target as any[])[idx] = {
                  ...(target as any[])[idx],
                  ...item,
                }
            }
          } else if (method === 'delete') {
            const id = idGetter(variables as any)
            if (Array.isArray(target)) {
              const idx = (target as any[]).findIndex(
                (x) => idGetter(x) === id,
              )
              if (idx >= 0) (target as any[]).splice(idx, 1)
            }
          }

          if (path) set(draft, path, target)
          return draft as TData
        })()

        queryClient.setQueryData(queryKey, updated)
        return { previous }
      }
      return {}
    },

    onSuccess: (data) => {
      if (!options?.silent) {
        const msg =
          (data &&
            typeof data === 'object' &&
            (data as any).message) ||
          'Success'
        toast.success(String(msg))
      }
      options?.onSuccess?.(data)
    },

    onError: (err, _variables, context: any) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous as TData)
      }
      if (!options?.silent) {
        const r = (err as any)?.response?.data
        const hasValidation =
          Array.isArray(r?.errors) && r.errors.length > 0
        if (!hasValidation) {
          const msg =
            (r && r.message) || (err as any)?.message || 'Error'
          toast.error(String(msg))
        }
      }
      options?.onError?.(err as E)
    },
  })

  // ── Imperative helpers ───────────────────────────────────────────────────

  const handleMutation = useCallback(
    async <TResponse = TData>(
      method: HttpMethod,
      config?: AxiosRequestConfig & PerRequestConfig,
      data?: unknown,
    ): Promise<AxiosResponse<TResponse>> => {
      try {
        return await request<TResponse>({
          method,
          url: defaultUrl,
          data,
          config,
        })
      } catch (err: any) {
        if (!(config?.silent ?? options?.silent)) {
          const r = err?.response?.data
          const hasValidation =
            Array.isArray(r?.errors) && r.errors.length > 0
          if (!hasValidation) {
            toast.error(String((r && r.message) || err?.message || 'Error'))
          }
        }
        throw err
      }
    },
    [request, defaultUrl, options?.silent],
  )

  const getMethod = useCallback(
    <TResponse = TData>(config?: AxiosRequestConfig & PerRequestConfig) =>
      request<TResponse>({ method: 'get', url: defaultUrl, config }),
    [request, defaultUrl],
  )

  const postMethod = useCallback(
    <TResponse = TData, TBody = V>(
      data?: TBody,
      config?: AxiosRequestConfig & PerRequestConfig,
    ) => handleMutation<TResponse>('post', config, data),
    [handleMutation],
  )

  const putMethod = useCallback(
    <TResponse = TData, TBody = V>(
      data?: TBody,
      config?: AxiosRequestConfig & PerRequestConfig,
    ) => handleMutation<TResponse>('put', config, data),
    [handleMutation],
  )

  const patchMethod = useCallback(
    <TResponse = TData, TBody = V>(
      data?: TBody,
      config?: AxiosRequestConfig & PerRequestConfig,
    ) => handleMutation<TResponse>('patch', config, data),
    [handleMutation],
  )

  const delMethod = useCallback(
    <TResponse = TData>(config?: AxiosRequestConfig & PerRequestConfig) =>
      handleMutation<TResponse>('delete', config),
    [handleMutation],
  )

  // ── Cache helpers ────────────────────────────────────────────────────────

  const invalidate = useCallback(
    (keys: QueryKey = queryKey) =>
      queryClient.invalidateQueries({ queryKey: keys }),
    [queryClient, queryKey],
  )
  const refetch = useCallback(
    () => queryClient.refetchQueries({ queryKey }),
    [queryClient, queryKey],
  )
  const setData = useCallback(
    (updater: (old: TData | undefined) => TData) =>
      queryClient.setQueryData(queryKey, updater),
    [queryClient, queryKey],
  )
  const remove = useCallback(
    () => queryClient.removeQueries({ queryKey }),
    [queryClient, queryKey],
  )
  const cancel = useCallback(() => {
    queryClient.cancelQueries({ queryKey })
  }, [queryClient, queryKey])

  // ── Parallel queries ─────────────────────────────────────────────────────

  const useParallelApi = <P = any>(requests: ParallelRequest<P>[]) =>
    useQueries({
      queries: requests.map(({ key, request: req, options: opts }) => ({
        queryKey: Array.isArray(key) ? key : [key],
        queryFn: ({ signal }: { signal: AbortSignal }) =>
          api.request<P>({ ...req, signal }).then((r) => r.data as P),
        ...opts,
      })),
    }).map((q, i) => ({
      data: q.data as P | undefined,
      isLoading: q.isLoading,
      isError: q.isError,
      error: q.error,
      key: requests[i].key,
    }))

  // ── Batch ────────────────────────────────────────────────────────────────

  const batch = useCallback(
    (requests: ApiRequest[]) =>
      Promise.all(requests.map((req) => request(req))),
    [request],
  )

  // ── File upload ──────────────────────────────────────────────────────────

  const uploadFile = useCallback(
    (file: File | File[], config?: AxiosRequestConfig & PerRequestConfig) => {
      const files = Array.isArray(file) ? file : [file]
      const formData = new FormData()
      files.forEach((f) => formData.append('files', f))
      return request({
        method: 'post',
        url: defaultUrl,
        data: formData,
        config: { headers: { 'Content-Type': 'multipart/form-data' }, ...config },
      })
    },
    [request, defaultUrl],
  )

  // ── Infinite scroll sub-hook ─────────────────────────────────────────────

  const useInfiniteApi = <TInfiniteQueryData = any>(
    infiniteOptions?: InfiniteApiRequest &
      Omit<
        UseInfiniteQueryOptions<
          TInfiniteQueryData,
          unknown,
          InfiniteData<TInfiniteQueryData>
        >,
        'queryKey' | 'queryFn' | 'initialPageParam' | 'getNextPageParam'
      >,
  ) => {
    // v5: initialPageParam is a top-level required option
    const initialPageParam = infiniteOptions?.initialPageParam ?? 1
    const getNextPageParam = infiniteOptions?.getNextPageParam
    const pageSize = infiniteOptions?.pageSize ?? 10

    // strip our custom keys before spreading into useInfiniteQuery
    const {
      initialPageParam: _ip,
      getNextPageParam: _gnpp,
      pageSize: _ps,
      ...restInfiniteOptions
    } = (infiniteOptions ?? {}) as any

    const infiniteQuery = useInfiniteQuery<
      TInfiniteQueryData,
      unknown,
      InfiniteData<TInfiniteQueryData>
    >({
      queryKey,
      // v5: pageParam is always provided — do NOT use a default here
      queryFn: async ({ pageParam, signal }) => {
        const paginatedUrl = `${defaultUrl}?page=${pageParam}&limit=${pageSize}`
        const response = await request<TInfiniteQueryData>(
          { url: paginatedUrl, method: 'get' },
          signal,
        )
        return response.data as TInfiniteQueryData
      },
      // v5: required top-level option
      initialPageParam,
      getNextPageParam: (lastPage: any, allPages, lastPageParam) =>
        getNextPageParam
          ? getNextPageParam(lastPage, allPages, lastPageParam)
          : (lastPage as any)?.meta?.pagination?.nextPage ??
            (lastPage as any)?.nextCursor ??
            undefined,
      staleTime: 1000 * 60 * 5,
      ...restInfiniteOptions,
    })

    return {
      data: infiniteQuery.data,
      fetchNextPage: infiniteQuery.fetchNextPage,
      hasNextPage: infiniteQuery.hasNextPage,
      isFetchingNextPage: infiniteQuery.isFetchingNextPage,
      isError: infiniteQuery.isError,
      error: infiniteQuery.error,
      refetch: infiniteQuery.refetch,
    }
  }

  // ── Auth control ─────────────────────────────────────────────────────────

  const setAuth = useCallback((enabled: boolean, token?: string) => {
    setAuthEnabled(enabled)
    if (token !== undefined && typeof window !== 'undefined') {
      if (enabled && token) localStorage.setItem('access_token', token)
      else localStorage.removeItem('access_token')
    }
  }, [])

  // ── Derive payload & meta ────────────────────────────────────────────────

  const raw = query.data as any
  const meta: ResponseMeta | undefined =
    raw && raw.meta ? (raw.meta as ResponseMeta) : undefined
  // Unwrap ApiResponse envelope when present (success + timestamp keys)
  const payload =
    raw && raw.success !== undefined && raw.timestamp
      ? (raw.data ?? undefined)
      : raw

  // ── Return (memoised) ────────────────────────────────────────────────────

  return useMemo(
    () => ({
      data: payload as TData | undefined,
      response: query.data
        ? ({ data: payload } as AxiosResponse<TData>)
        : undefined,
      meta,
      validationErrors:
        raw && raw.errors ? (raw.errors as ValidationError[] | null) : null,
      isLoading: query.isLoading,
      isFetching: query.isFetching,
      isPending: query.isPending || mutation.isPending,
      isError: query.isError || mutation.isError,
      isSuccess: query.isSuccess,
      error: (query.error ?? mutation.error) as E | null,
      mutate: mutation.mutate as (variables: V) => void,
      mutateAsync: mutation.mutateAsync as (variables: V) => Promise<TData>,
      get: getMethod,
      post: postMethod,
      put: putMethod,
      patch: patchMethod,
      del: delMethod,
      invalidate,
      refetch,
      setData,
      remove,
      cancel,
      useParallelApi,
      useInfiniteApi,
      batch,
      uploadFile,
      setAuth,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      payload,
      query.data,
      meta,
      raw,
      query.isLoading,
      query.isFetching,
      query.isPending,
      query.isError,
      query.isSuccess,
      query.error,
      mutation.isPending,
      mutation.isError,
      mutation.error,
      mutation.mutate,
      mutation.mutateAsync,
      getMethod,
      postMethod,
      putMethod,
      patchMethod,
      delMethod,
      invalidate,
      refetch,
      setData,
      remove,
      cancel,
      batch,
      uploadFile,
      setAuth,
    ],
  )
}
