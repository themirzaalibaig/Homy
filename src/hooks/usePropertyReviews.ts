'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface PropertyReview {
  id: string
  rating: number
  title: string | null
  comment: string
  createdAt: string
  user: { id: string; name: string; avatar: string | null }
}

interface SubmitReviewInput {
  rating: number
  title?: string
  comment: string
}

export const usePropertyReviews = (
  propertyId: string,
  initialPage = 1,
  sort: 'newest' | 'highest' | 'lowest' = 'newest',
) => {
  const url = `/api/v1/properties/${propertyId}/reviews`

  const listApi = useApi<ApiResponse<PropertyReview[]>>(
    queryKeys.propertyReviews(propertyId, { page: initialPage, sort }),
    url,
    { enabled: Boolean(propertyId) },
  )

  const submitApi = useApi<PropertyReview, unknown, SubmitReviewInput>(
    queryKeys.propertyReviews(propertyId),
    url,
    {
      method: 'post',
      enabled: false,
      onSuccess: () => {
        listApi.invalidate(queryKeys.propertyReviews(propertyId))
      },
    },
  )

  return {
    reviews: listApi.data?.data ?? [],
    pagination: listApi.meta?.pagination as PaginationMeta | undefined,
    isLoading: listApi.isLoading,
    submitReview: submitApi.mutate,
    isSubmitting: submitApi.isPending,
    validationErrors: submitApi.validationErrors,
  }
}
