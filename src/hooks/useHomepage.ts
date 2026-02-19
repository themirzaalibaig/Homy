'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface PropertyListItem {
  id: string
  title: string
  slug: string
  status: string
  type: string
  price: number
  priceText: string | null
  sqft: number
  bedrooms: number
  bathrooms: number
  city: string
  country: string
  featured: boolean
  images: Array<{ url: string; alt: string | null; order: number }>
  category: { id: string; name: string; slug: string }
  user: { id: string; name: string; avatar: string | null }
}

interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
}

export const useHomepage = () => {
  const { useParallelApi } = useApi(
    ['homepage', 'parallel'],
    '/api/v1/properties',
    { enabled: false },
  )

  const results = useParallelApi([
    {
      key: queryKeys.properties({ featured: true, limit: 6 }),
      request: {
        url: '/api/v1/properties',
        method: 'get',
        params: { featured: true, limit: 6, sort: 'newest' },
      },
    },
    {
      key: queryKeys.categories(),
      request: { url: '/api/v1/categories', method: 'get' },
    },
    {
      key: queryKeys.locations(),
      request: { url: '/api/v1/locations', method: 'get' },
    },
  ])

  const [featuredResult, categoriesResult, locationsResult] = results

  const featuredResponse = featuredResult.data as
    | ApiResponse<PropertyListItem[]>
    | undefined
  const categoriesResponse = categoriesResult.data as
    | ApiResponse<Category[]>
    | undefined
  const locationsResponse = locationsResult.data as
    | ApiResponse<string[]>
    | undefined

  return {
    featuredProperties: featuredResponse?.data ?? [],
    categories: categoriesResponse?.data ?? [],
    locations: locationsResponse?.data ?? [],
    isLoading: results.some((r) => r.isLoading),
    isError: results.some((r) => r.isError),
  }
}
