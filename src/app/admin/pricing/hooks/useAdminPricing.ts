'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'

interface PricingPlan {
  id: string
  name: string
  price: number
  description: string | null
  features: string[]
  tier: string
  isActive: boolean
}

export const useAdminPricing = () => {
  const { data, isLoading, isError, put, isPending, invalidate } = useApi<{ data: PricingPlan[] }>(
    queryKeys.pricing(),
    '/api/v1/pricing',
    { enabled: true, silent: true },
  )

  const updatePlan = async (
    id: string,
    payload: { name?: string; price?: number; description?: string; features?: string[]; isActive?: boolean }
  ) => {
    await put(payload, { url: `/api/v1/pricing/${id}` } as any)
    await invalidate(queryKeys.pricing())
  }

  return {
    plans: data?.data ?? [],
    isLoading,
    isError,
    updatePlan,
    isUpdating: isPending,
  }
}
