'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface PropertyReview {
  id: string
  rating: number
  title: string | null
  comment: string
  createdAt: string
  property: { id: string; title: string; slug: string }
  user: { id: string; name: string; avatar: string | null }
}

export const useReviews = () => {
  const { data, isLoading, isError } = useApi<ApiResponse<PropertyReview[]>>(
    ['dashboard', 'my-reviews'],
    '/api/v1/properties/my/reviews',
    { enabled: true },
  )

  return {
    reviews: data?.data ?? [],
    isLoading,
    isError,
  }
}
