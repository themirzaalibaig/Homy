'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface AdminUser {
  id: string
  name: string
  email: string
  role: 'USER' | 'AGENT' | 'ADMIN'
  avatar: string | null
  createdAt: string
  _count: { properties: number }
}

export const useAdminUsers = () => {
  const [params, setParams] = useState({ page: 1, limit: 20, search: '', role: '' })

  const url = `/api/v1/admin/users?page=${params.page}&limit=${params.limit}` +
    (params.search ? `&search=${encodeURIComponent(params.search)}` : '') +
    (params.role ? `&role=${params.role}` : '')

  const { data, meta, isLoading, isError, put, invalidate } = useApi<ApiResponse<AdminUser[]>>(
    queryKeys.adminUsers(params as Record<string, unknown>),
    url,
    { enabled: true, silent: true },
  )

  const updateRole = async (id: string, role: string) => {
    await put({ role }, { url: `/api/v1/admin/users/${id}/role` } as any)
    await invalidate(queryKeys.adminUsers({}))
  }

  return {
    users: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    isLoading,
    isError,
    updateRole,
    params,
    setParams,
  }
}
