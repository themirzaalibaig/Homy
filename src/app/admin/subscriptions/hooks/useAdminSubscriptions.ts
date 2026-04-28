'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

export interface AdminSubscriptionRow {
  id: string
  status: string
  startDate: string
  endDate: string | null
  user: { id: string; name: string; email: string }
  pricingPlan: { id: string; name: string; price: unknown; tier: string }
}

export const useAdminSubscriptions = () => {
  const [params, setParams] = useState({ page: 1, limit: 20, status: '' })

  const url =
    `/api/v1/admin/subscriptions?page=${params.page}&limit=${params.limit}` +
    (params.status ? `&status=${encodeURIComponent(params.status)}` : '')

  const { data, meta, isLoading, isError } = useApi<AdminSubscriptionRow[]>(
    queryKeys.adminSubscriptions(params as Record<string, unknown>),
    url,
    { enabled: true, silent: true },
  )

  return {
    subscriptions: data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    params,
    setParams,
  }
}
