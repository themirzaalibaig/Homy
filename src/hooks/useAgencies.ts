'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface Agency {
  id: string
  name: string
  slug: string
  logo: string | null
  description: string | null
  email: string | null
  phone: string | null
  address: string | null
  city: string | null
  agentCount: number
  propertyCount: number
  rating: number | null
}

export const useAgencies = () => {
  const [params, setParams] = useState({ page: 1, limit: 12 })

  const { data, meta, isLoading, isError } = useApi<ApiResponse<Agency[]>>(
    queryKeys.agencies(params as Record<string, unknown>),
    `/api/v1/agencies?page=${params.page}&limit=${params.limit}`,
    { enabled: true },
  )

  return {
    agencies: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    params,
    setParams,
  }
}
