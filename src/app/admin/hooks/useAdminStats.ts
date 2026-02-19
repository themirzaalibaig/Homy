'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'

interface AdminStats {
  totalUsers: number
  totalProperties: number
  totalAgencies: number
  newUsersThisMonth: number
  totalSchedules: number
  totalSubscriptions: number
}

export const useAdminStats = () => {
  const { data, isLoading, isError } = useApi<{ data: AdminStats }>(
    queryKeys.adminStats(),
    '/api/v1/admin/stats',
    { enabled: true, silent: true },
  )

  return {
    stats: data?.data,
    isLoading,
    isError,
  }
}
