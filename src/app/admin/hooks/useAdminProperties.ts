'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface AdminProperty {
  id: string
  title: string
  city: string
  status: string
  featured: boolean
  price: number
  viewCount: number
  createdAt: string
  images: Array<{ url: string }>
  user: { id: string; name: string; email: string }
  category: { id: string; name: string }
}

export const useAdminProperties = () => {
  const [params, setParams] = useState({ page: 1, limit: 20, search: '', status: '' })

  const url = `/api/v1/admin/properties?page=${params.page}&limit=${params.limit}` +
    (params.search ? `&search=${encodeURIComponent(params.search)}` : '') +
    (params.status ? `&status=${params.status}` : '')

  const { data, meta, isLoading, isError, put, invalidate } = useApi<ApiResponse<AdminProperty[]>>(
    queryKeys.adminProperties(params as Record<string, unknown>),
    url,
    { enabled: true, silent: true },
  )

  const toggleFeatured = async (id: string, featured: boolean) => {
    await put({ featured }, { url: `/api/v1/admin/properties/${id}/status` } as any)
    await invalidate(queryKeys.adminProperties({}))
  }

  return {
    properties: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    toggleFeatured,
    params,
    setParams,
  }
}
