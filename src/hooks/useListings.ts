'use client'
import { useState, useCallback, useMemo } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface PropertyListItem {
  id: string
  title: string
  slug: string
  status: string
  type: string
  price: number
  priceText: string | null
  sqft: number
  bedrooms: number
  bathrooms: number
  city: string
  state: string | null
  country: string
  featured: boolean
  viewCount: number
  createdAt: string
  images: Array<{ url: string; alt: string | null; order: number }>
  category: { id: string; name: string; slug: string }
  user: { id: string; name: string; avatar: string | null }
}

export interface ListingParams {
  page?: number
  limit?: number
  status?: 'FOR_RENT' | 'FOR_SALE'
  categoryId?: string
  city?: string
  minPrice?: number
  maxPrice?: number
  bedrooms?: number
  bathrooms?: number
  amenities?: string
  search?: string
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'popular'
  featured?: boolean
  userId?: string
  type?: string
  minSqft?: number
  maxSqft?: number
}

const DEFAULT_PARAMS: ListingParams = {
  page: 1,
  limit: 12,
  sort: 'newest',
}

function buildPropertiesQueryUrl(params: ListingParams): string {
  const sp = new URLSearchParams()
  const q: Record<string, string | number | boolean | undefined> = {
    page: params.page,
    limit: params.limit,
    sort: params.sort,
    status: params.status,
    categoryId: params.categoryId,
    city: params.city,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    bedrooms: params.bedrooms,
    bathrooms: params.bathrooms,
    amenities: params.amenities,
    search: params.search,
    featured: params.featured,
    userId: params.userId,
    type: params.type,
    minSqft: params.minSqft,
    maxSqft: params.maxSqft,
  }
  Object.entries(q).forEach(([k, v]) => {
    if (v === undefined || v === '') return
    sp.set(k, String(v))
  })
  const s = sp.toString()
  return s ? `/api/v1/properties?${s}` : '/api/v1/properties'
}

export const useListings = (initialParams?: ListingParams) => {
  const [params, setParamsState] = useState<ListingParams>({
    ...DEFAULT_PARAMS,
    ...initialParams,
  })

  const listUrl = useMemo(() => buildPropertiesQueryUrl(params), [params])

  const { data, meta, isLoading, isError } = useApi<PropertyListItem[]>(queryKeys.properties(params as Record<string, unknown>), listUrl, {
    queryConfig: {
      // Treat params as part of the query key — React Query re-fetches when params change
    },
    debounceMs: params.search !== undefined && params.search !== '' ? 300 : 0,
  })

  const setParams = useCallback((updates: Partial<ListingParams>) => {
    setParamsState((prev) => {
      const next = { ...prev, ...updates }
      if (!('page' in updates)) next.page = 1
      return next
    })
  }, [])

  const resetParams = useCallback(() => {
    setParamsState({ ...DEFAULT_PARAMS })
  }, [])

  const setPage = useCallback((page: number) => {
    setParamsState((prev) => ({ ...prev, page }))
  }, [])

  return {
    properties: (data ?? []) as PropertyListItem[],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    params,
    setParams,
    resetParams,
    setPage,
  }
}
