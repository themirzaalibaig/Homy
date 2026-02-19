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

export const useMembership = () => {
  const { useParallelApi } = useApi(
    ['membership', 'parallel'],
    '/api/v1/subscriptions',
    { enabled: false },
  )

  const [subscriptionRes, plansRes] = useParallelApi([
    {
      key: queryKeys.subscription(),
      request: { url: '/api/v1/subscriptions', method: 'get' },
    },
    {
      key: queryKeys.pricing(),
      request: { url: '/api/v1/pricing', method: 'get' },
    },
  ])

  const { post: postSubscription, del: deleteSubscription, invalidate } = useApi(
    queryKeys.subscription(),
    '/api/v1/subscriptions',
    { silent: false },
  )

  const subscribe = async (planId: string) => {
    await postSubscription({ planId })
    await invalidate(queryKeys.subscription())
  }

  const cancel = async () => {
    await deleteSubscription()
    await invalidate(queryKeys.subscription())
  }

  return {
    subscription: (subscriptionRes.data as ApiResponse<Subscription> | undefined)?.data,
    plans: (plansRes.data as ApiResponse<PricingPlan[]> | undefined)?.data ?? [],
    isLoading: subscriptionRes.isLoading || plansRes.isLoading,
    subscribe,
    cancel,
    isSubscribing: false,
    isCancelling: false,
  }
}
