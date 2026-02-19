'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface FavoriteProperty {
  id: string
  property: {
    id: string
    slug: string
    title: string
    address: string | null
    city: string
    price: number
    status: string
    images: Array<{ url: string }>
  }
  createdAt: string
}

export const useFavourites = () => {
  const [params, setParams] = useState({ page: 1, limit: 10 })

  const { data, meta, isLoading, isError, post, del, invalidate } = useApi<ApiResponse<FavoriteProperty[]>>(
    queryKeys.favorites(params as Record<string, unknown>),
    `/api/v1/favorites?page=${params.page}&limit=${params.limit}`,
    { enabled: true, silent: true },
  )

  const addFavorite = async (propertyId: string) => {
    await post({ propertyId })
    await invalidate(queryKeys.favorites({}))
  }

  const removeFavorite = async (propertyId: string) => {
    await del({ url: `/api/v1/favorites/${propertyId}` } as any)
    await invalidate(queryKeys.favorites({}))
  }

  return {
    favorites: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    addFavorite,
    removeFavorite,
    params,
    setParams,
  }
}
