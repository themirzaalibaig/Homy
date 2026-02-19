'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface AdminReview {
  id: string
  rating: number
  title: string | null
  comment: string
  createdAt: string
  user: { id: string; name: string; avatar: string | null }
  property: { id: string; title: string; slug: string }
}

export const useAdminReviews = () => {
  const [params, setParams] = useState({ page: 1, limit: 20 })

  const { data, meta, isLoading, isError, del, invalidate } = useApi<ApiResponse<AdminReview[]>>(
    queryKeys.adminReviews(params as Record<string, unknown>),
    `/api/v1/admin/reviews?page=${params.page}&limit=${params.limit}`,
    { enabled: true, silent: true },
  )

  const deleteReview = async (id: string) => {
    await del({ url: `/api/v1/admin/reviews/${id}` } as any)
    await invalidate(queryKeys.adminReviews({}))
  }

  return {
    reviews: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    deleteReview,
    params,
    setParams,
  }
}
