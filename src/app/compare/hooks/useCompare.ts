'use client'
import { useState, useCallback } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface PropertyDetail {
  id: string
  title: string
  slug: string
  price: number
  sqft: number
  bedrooms: number
  bathrooms: number
  city: string
  status: string
  type: string
  description: string | null
  amenities: Array<{ amenity: { id: string; name: string } }>
  images: Array<{ url: string; alt: string | null }>
}

const MAX_COMPARE = 4

export const useCompare = () => {
  const [propertyIds, setPropertyIds] = useState<string[]>([])

  const { useParallelApi } = useApi(
    ['compare', 'parallel'],
    '/api/v1/properties',
    { enabled: false },
  )

  const results = useParallelApi<ApiResponse<PropertyDetail>>(
    propertyIds.map((id) => ({
      key: queryKeys.property(id),
      request: { url: `/api/v1/properties/${id}`, method: 'get' },
    })),
  )

  const addProperty = useCallback((id: string) => {
    setPropertyIds((prev) =>
      prev.includes(id) || prev.length >= MAX_COMPARE
        ? prev
        : [...prev, id],
    )
  }, [])

  const removeProperty = useCallback((id: string) => {
    setPropertyIds((prev) => prev.filter((pid) => pid !== id))
  }, [])

  return {
    propertyIds,
    properties: results.map((r) => r.data?.data).filter(Boolean) as PropertyDetail[],
    isLoading: results.some((r) => r.isLoading),
    addProperty,
    removeProperty,
    canAdd: propertyIds.length < MAX_COMPARE,
  }
}
