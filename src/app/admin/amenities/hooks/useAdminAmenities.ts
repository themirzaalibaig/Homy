'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'

interface Amenity {
  id: string
  name: string
  icon: string | null
}

export const useAdminAmenities = () => {
  const { data, isLoading, isError, post, put, del, invalidate } = useApi<{ data: Amenity[] }>(
    queryKeys.amenities(),
    '/api/v1/amenities',
    { enabled: true, silent: true },
  )

  const createAmenity = async (payload: { name: string; icon?: string }) => {
    await post(payload)
    await invalidate(queryKeys.amenities())
  }

  const updateAmenity = async (id: string, payload: { name?: string; icon?: string }) => {
    await put(payload, { url: `/api/v1/amenities/${id}` } as any)
    await invalidate(queryKeys.amenities())
  }

  const deleteAmenity = async (id: string) => {
    await del({ url: `/api/v1/amenities/${id}` } as any)
    await invalidate(queryKeys.amenities())
  }

  return {
    amenities: data?.data ?? [],
    isLoading,
    isError,
    createAmenity,
    updateAmenity,
    deleteAmenity,
  }
}
