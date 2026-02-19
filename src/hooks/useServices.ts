'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface Service {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  image: string | null
}

export const useServices = () => {
  const { data, isLoading, isError } = useApi<ApiResponse<Service[]>>(
    queryKeys.services(),
    '/api/v1/services',
    { enabled: true },
  )

  return {
    services: data?.data ?? [],
    isLoading,
    isError,
  }
}

export const useServiceDetail = (slug: string) => {
  const { data, isLoading, isError } = useApi<ApiResponse<Service>>(
    queryKeys.service(slug),
    `/api/v1/services/${slug}`,
    { enabled: Boolean(slug) },
  )

  return {
    service: data?.data,
    isLoading,
    isError,
    notFound: isError,
  }
}
