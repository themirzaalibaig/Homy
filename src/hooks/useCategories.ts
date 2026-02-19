'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
}

interface Amenity {
  id: string
  name: string
  icon: string | null
}

export const useCategories = () => {
  const { useParallelApi } = useApi(
    ['taxonomy', 'parallel'],
    '/api/v1/categories',
    { enabled: false },
  )

  const results = useParallelApi([
    {
      key: queryKeys.categories(),
      request: { url: '/api/v1/categories', method: 'get' },
    },
    {
      key: queryKeys.amenities(),
      request: { url: '/api/v1/amenities', method: 'get' },
    },
    {
      key: queryKeys.locations(),
      request: { url: '/api/v1/locations', method: 'get' },
    },
  ])

  const [categoriesResult, amenitiesResult, locationsResult] = results

  return {
    categories:
      ((categoriesResult.data as ApiResponse<Category[]> | undefined)
        ?.data ?? []),
    amenities:
      ((amenitiesResult.data as ApiResponse<Amenity[]> | undefined)
        ?.data ?? []),
    locations:
      ((locationsResult.data as ApiResponse<string[]> | undefined)
        ?.data ?? []),
    isLoading: results.some((r) => r.isLoading),
  }
}
