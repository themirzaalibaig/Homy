'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface AgentProfile {
  id: string
  user: {
    id: string
    name: string
    email: string
    avatar: string | null
    phone: string | null
  }
  bio: string | null
  licenseNumber: string | null
  agency: { id: string; name: string } | null
  propertyCount: number
}

export const useAgents = () => {
  const [params, setParams] = useState({ page: 1, limit: 12 })

  const { data, meta, isLoading, isError } = useApi<ApiResponse<AgentProfile[]>>(
    queryKeys.agents(params as Record<string, unknown>),
    `/api/v1/agents?page=${params.page}&limit=${params.limit}`,
    { enabled: true },
  )

  return {
    agents: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    params,
    setParams,
  }
}
