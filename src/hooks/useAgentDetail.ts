'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface AgentDetail {
  id: string
  user: {
    id: string
    name: string
    email: string
    avatar: string | null
    phone: string | null
    bio: string | null
  }
  licenseNumber: string | null
  agency: { id: string; name: string; logo: string | null } | null
  properties: Array<{
    id: string
    title: string
    slug: string
    price: number
    city: string
    images: Array<{ url: string }>
  }>
}

export const useAgentDetail = (id: string) => {
  const { data, isLoading, isError } = useApi<ApiResponse<AgentDetail>>(
    queryKeys.agent(id),
    `/api/v1/agents/${id}`,
    { enabled: Boolean(id) },
  )

  return {
    agent: data?.data,
    isLoading,
    isError,
    notFound: isError,
  }
}
