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

interface AdminComment {
  id: string
  content: string
  createdAt: string
  author: { id: string; name: string; avatar: string | null }
  post: { id: string; title: string; slug: string }
}

export const useAdminReviews = () => {
  const [reviewParams, setReviewParams] = useState({ page: 1, limit: 20 })
  const [commentParams, setCommentParams] = useState({ page: 1, limit: 20 })

  const {
    data: reviewsData,
    meta: reviewsMeta,
    isLoading: reviewsLoading,
    del: delReview,
    invalidate: invalidateReviews,
  } = useApi<ApiResponse<AdminReview[]>>(
    queryKeys.adminReviews(reviewParams as Record<string, unknown>),
    `/api/v1/admin/reviews?page=${reviewParams.page}&limit=${reviewParams.limit}`,
    { enabled: true, silent: true },
  )

  const {
    data: commentsData,
    meta: commentsMeta,
    isLoading: commentsLoading,
    del: delComment,
    invalidate: invalidateComments,
  } = useApi<ApiResponse<AdminComment[]>>(
    queryKeys.adminComments(commentParams as Record<string, unknown>),
    `/api/v1/admin/comments?page=${commentParams.page}&limit=${commentParams.limit}`,
    { enabled: true, silent: true },
  )

  const deleteReview = async (id: string) => {
    await delReview({ url: `/api/v1/admin/reviews/${id}` } as any)
    await invalidateReviews(queryKeys.adminReviews({}))
  }

  const deleteComment = async (id: string) => {
    await delComment({ url: `/api/v1/admin/comments/${id}` } as any)
    await invalidateComments(queryKeys.adminComments({}))
  }

  return {
    reviews: reviewsData?.data ?? [],
    reviewsPagination: reviewsMeta?.pagination as PaginationMeta | undefined,
    comments: commentsData?.data ?? [],
    commentsPagination: commentsMeta?.pagination as PaginationMeta | undefined,
    isLoading: reviewsLoading || commentsLoading,
    deleteReview,
    deleteComment,
    reviewParams,
    setReviewParams,
    commentParams,
    setCommentParams,
  }
}
