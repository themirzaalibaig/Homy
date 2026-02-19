'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface PropertyListItem {
  id: string
  slug: string
  title: string
  address: string | null
  city: string
  price: number
  status: string
  viewCount: number
  images: Array<{ url: string }>
  createdAt: string
}

export const useUserProperties = () => {
  const [params, setParams] = useState({ page: 1, limit: 10 })

  // Fetch user's own properties via the me endpoint then pass userId param
  const { data: meData } = useApi(['me-id'], '/api/v1/auth/me', { enabled: true, silent: true })
  const userId = (meData as any)?.data?.id

  const { data, meta, isLoading, isError, del, invalidate } = useApi<ApiResponse<PropertyListItem[]>>(
    queryKeys.userProperties(userId ?? 'me', params as Record<string, unknown>),
    userId ? `/api/v1/properties?userId=${userId}&page=${params.page}&limit=${params.limit}` : '/api/v1/properties?page=1&limit=0',
    { enabled: !!userId },
  )

  const deleteProperty = async (id: string) => {
    await del({ url: `/api/v1/properties/${id}` } as any)
    await invalidate(queryKeys.userProperties('me', params as Record<string, unknown>))
  }

  return {
    properties: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    deleteProperty,
    params,
    setParams,
  }
}
