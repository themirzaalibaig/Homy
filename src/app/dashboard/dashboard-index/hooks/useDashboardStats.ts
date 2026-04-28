'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface DashboardStats {
  totalProperties: number
  pendingProperties: number
  totalViews: number
  totalFavorites: number
  totalMessages: number
  recentViews: Array<{ date: string; count: number }>
}

export const useDashboardStats = () => {
  const { data, isLoading, isError } = useApi<DashboardStats>(
    queryKeys.dashboardStats(),
    '/api/v1/dashboard/stats',
    { enabled: true },
  )

  return {
    stats: data,
    isLoading,
    isError,
  }
}
