'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface AdminSchedule {
  id: string
  date: string
  time: string
  name: string
  email: string
  phone: string | null
  message: string | null
  createdAt: string
  property: { id: string; title: string; slug: string }
  user: { id: string; name: string; email: string } | null
}

export const useAdminSchedules = () => {
  const [params, setParams] = useState({ page: 1, limit: 20, date: '', propertyId: '' })

  const url = `/api/v1/admin/schedules?page=${params.page}&limit=${params.limit}` +
    (params.date ? `&date=${params.date}` : '') +
    (params.propertyId ? `&propertyId=${params.propertyId}` : '')

  const { data, meta, isLoading, isError } = useApi<ApiResponse<AdminSchedule[]>>(
    queryKeys.adminSchedules(params as Record<string, unknown>),
    url,
    { enabled: true, silent: true },
  )

  return {
    schedules: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    params,
    setParams,
  }
}
