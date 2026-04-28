'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface PricingPlan {
  id: string
  name: string
  tier: 'FREE' | 'GOLD' | 'BUSINESS'
  price: number
  billingPeriod: string
  features: string[]
  isActive: boolean
}

interface Subscription {
  id: string
  plan: PricingPlan
  startDate: string
  endDate: string | null
  status: string
}

export const usePricing = (isAuthenticated = false) => {
  const plansApi = useApi<PricingPlan[]>(
    queryKeys.pricing(),
    '/api/v1/pricing',
    { enabled: true },
  )

  const subscriptionApi = useApi<Subscription>(
    queryKeys.subscription(),
    '/api/v1/subscriptions',
    { enabled: isAuthenticated },
  )

  return {
    plans: plansApi.data ?? [],
    currentSubscription: subscriptionApi.data,
    isLoading: plansApi.isLoading,
    isError: plansApi.isError,
  }
}
