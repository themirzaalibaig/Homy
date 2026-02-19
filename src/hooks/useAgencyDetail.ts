'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface Review {
  id: string
  rating: number
  title: string | null
  comment: string
  createdAt: string
  user: { id: string; name: string; avatar: string | null }
}

interface AgencyDetail {
  id: string
  name: string
  slug: string
  logo: string | null
  description: string | null
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  website: string | null
  agents: Array<{
    id: string
    user: { id: string; name: string; avatar: string | null }
  }>
  rating: number | null
  reviewCount: number
}

export const useAgencyDetail = (id: string) => {
  const { useParallelApi } = useApi(
    ['agency-detail', id, 'parallel'],
    '/api/v1/agencies',
    { enabled: false },
  )

  const results = useParallelApi([
    {
      key: queryKeys.agency(id),
      request: { url: `/api/v1/agencies/${id}`, method: 'get' },
    },
    {
      key: queryKeys.agencyReviews(id),
      request: { url: `/api/v1/agencies/${id}/reviews`, method: 'get' },
    },
  ])

  const [agencyResult, reviewsResult] = results

  return {
    agency: (agencyResult.data as ApiResponse<AgencyDetail> | undefined)?.data,
    reviews: (reviewsResult.data as ApiResponse<Review[]> | undefined)?.data ?? [],
    isLoading: results.some((r) => r.isLoading),
    isError: results.some((r) => r.isError),
    notFound: agencyResult.isError,
  }
}
