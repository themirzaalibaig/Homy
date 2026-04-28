'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface SavedSearch {
  id: string
  name: string
  filters: Record<string, any>
  createdAt: string
}

export const useSavedSearches = () => {
  const { data, isLoading, isError, del, invalidate } = useApi<SavedSearch[]>(
    queryKeys.savedSearches(),
    '/api/v1/saved-searches',
    { enabled: true },
  )

  const deleteSavedSearch = async (id: string) => {
    await del({ url: `/api/v1/saved-searches/${id}` } as any)
    await invalidate(queryKeys.savedSearches())
  }

  return {
    savedSearches: data ?? [],
    isLoading,
    isError,
    deleteSavedSearch,
  }
}
