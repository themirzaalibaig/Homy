import type {
  QueryKey,
  UseQueryOptions,
  UseMutationOptions,
  InfiniteData,
} from '@tanstack/react-query'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'
import type { ResponseMeta, ValidationError } from './api'

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

/**
 * Per-request configuration layered on top of AxiosRequestConfig.
 * Passed as `config` inside an ApiRequest or directly to the imperative helpers.
 */
export interface PerRequestConfig
  extends Omit<AxiosRequestConfig, 'url' | 'method' | 'data'> {
  /** Invalidate these React Query cache keys after a successful mutation */
  queryKey?: QueryKey
  /** Suppress toast notifications for this specific call */
  silent?: boolean
  /** Skip attaching the AbortSignal (fire-and-forget requests) */
  disableCancellation?: boolean
  /** Override the instance-level timeout for this request (ms) */
  timeout?: number
}

/**
 * Describes a single request passed to the internal `request()` helper.
 */
export interface ApiRequest {
  url?: string
  method?: HttpMethod
  data?: unknown
  params?: Record<string, unknown>
  config?: PerRequestConfig
}

/**
 * One entry in a parallel-query batch (used by useParallelApi).
 */
export interface ParallelRequest<P = unknown> {
  key: QueryKey
  request: AxiosRequestConfig
  options?: Omit<UseQueryOptions<P>, 'queryKey' | 'queryFn'>
}

/**
 * Options for the infinite-scroll sub-hook returned by useApi.
 */
export interface InfiniteApiRequest {
  initialPageParam?: number | string
  getNextPageParam?: (
    lastPage: unknown,
    allPages: unknown[],
    lastPageParam: unknown,
  ) => number | string | undefined
  pageSize?: number
}

// ---------------------------------------------------------------------------
// useApi options
// ---------------------------------------------------------------------------

export interface UseApiOptions<TData = unknown, E = unknown, V = unknown> {
  /** HTTP method used by useMutation (default: 'post') */
  method?: HttpMethod
  /** Set to false to strip the Authorization header (default: true) */
  auth?: boolean
  /** Suppress all toast notifications from this hook instance */
  silent?: boolean
  /** Whether the auto-query runs (default: true) */
  enabled?: boolean
  /** Debounce query-key changes by N ms */
  debounceMs?: number
  /** Throttle query-key changes to at most once per N ms */
  throttleMs?: number
  /** Pass-through options to React Query's useQuery */
  queryConfig?: Omit<UseQueryOptions<TData, E, TData, QueryKey>, 'queryKey' | 'queryFn'>
  /** Pass-through options to React Query's useMutation */
  mutationConfig?: Omit<UseMutationOptions<TData, E, V>, 'mutationFn'>
  /** Axios config applied to every request made by this instance */
  axiosConfig?: AxiosRequestConfig
  /**
   * Custom optimistic-update reducer.
   * Receives the current cached value and the mutation variables;
   * should return the desired optimistic value.
   */
  optimisticUpdate?: (previous: TData | undefined, variables: V) => TData
  /**
   * Dot-path to the target array inside the cached object
   * (used by the auto-optimistic logic when `optimisticUpdate` is not provided).
   * Example: `'data'` or `'items.list'`
   */
  collectionPath?: string
  /** Extract the unique ID from an item (default: item?.id) */
  getId?: (item: unknown) => unknown
  /** Disable the built-in auto-optimistic update (default: true = enabled) */
  autoOptimistic?: boolean
  /** Called after a successful mutation */
  onSuccess?: (data: TData) => void
  /** Called after a failed mutation */
  onError?: (error: E) => void
}

// ---------------------------------------------------------------------------
// useApi return type
// ---------------------------------------------------------------------------

export interface UseApiReturn<TData = unknown, E = unknown, V = unknown> {
  // ── Data ──────────────────────────────────────────────────────────────────
  /** Unwrapped payload — `ApiResponse<T>.data` when the server envelope is detected */
  data: TData | undefined
  /** Raw axios response wrapper (undefined until first successful fetch) */
  response: AxiosResponse<TData> | undefined
  /** Pagination / metadata from `ApiResponse.meta` */
  meta: ResponseMeta | undefined
  /** Field-level validation errors from `ApiResponse.errors` */
  validationErrors: ValidationError[] | null

  // ── Status flags ──────────────────────────────────────────────────────────
  isLoading: boolean
  isFetching: boolean
  /** True while mutation is in-flight OR while the query has no data */
  isPending: boolean
  isError: boolean
  isSuccess: boolean
  error: E | null

  // ── Mutation ──────────────────────────────────────────────────────────────
  mutate: (variables: V) => void
  mutateAsync: (variables: V) => Promise<TData>

  // ── Imperative HTTP helpers (bypass mutation state) ───────────────────────
  get: <TResponse = TData>(
    config?: AxiosRequestConfig & PerRequestConfig,
  ) => Promise<AxiosResponse<TResponse>>
  post: <TResponse = TData, TBody = V>(
    data?: TBody,
    config?: AxiosRequestConfig & PerRequestConfig,
  ) => Promise<AxiosResponse<TResponse>>
  put: <TResponse = TData, TBody = V>(
    data?: TBody,
    config?: AxiosRequestConfig & PerRequestConfig,
  ) => Promise<AxiosResponse<TResponse>>
  patch: <TResponse = TData, TBody = V>(
    data?: TBody,
    config?: AxiosRequestConfig & PerRequestConfig,
  ) => Promise<AxiosResponse<TResponse>>
  del: <TResponse = TData>(
    config?: AxiosRequestConfig & PerRequestConfig,
  ) => Promise<AxiosResponse<TResponse>>

  // ── Cache helpers ─────────────────────────────────────────────────────────
  invalidate: (keys?: QueryKey) => Promise<void>
  refetch: () => Promise<unknown>
  setData: (updater: (old: TData | undefined) => TData) => void
  remove: () => void
  cancel: () => void

  // ── Composed sub-hooks ────────────────────────────────────────────────────
  useParallelApi: <P = unknown>(
    requests: ParallelRequest<P>[],
  ) => Array<{
    data: P | undefined
    isLoading: boolean
    isError: boolean
    error: unknown
    key: QueryKey
  }>

  useInfiniteApi: <TInfiniteData = unknown>(
    options?: InfiniteApiRequest,
  ) => {
    data: InfiniteData<TInfiniteData> | undefined
    fetchNextPage: () => void
    hasNextPage: boolean
    isFetchingNextPage: boolean
    isError: boolean
    error: unknown
    refetch: () => void
  }

  batch: (requests: ApiRequest[]) => Promise<AxiosResponse<unknown>[]>
  uploadFile: (
    file: File | File[],
    config?: AxiosRequestConfig & PerRequestConfig,
  ) => Promise<AxiosResponse<unknown>>

  // ── Auth control ──────────────────────────────────────────────────────────
  setAuth: (enabled: boolean, token?: string) => void
}
