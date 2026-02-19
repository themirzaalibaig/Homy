'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface PropertyDetail {
  id: string
  title: string
  description: string | null
  status: string
  price: number
  city: string
  [key: string]: any
}

export const useEditProperty = (id: string) => {
  const [isUploading, setIsUploading] = useState(false)

  const { data, isLoading, put, isPending, validationErrors, invalidate } = useApi<ApiResponse<PropertyDetail>>(
    queryKeys.property(id),
    `/api/v1/properties/${id}`,
    { enabled: Boolean(id), silent: false },
  )

  const submitEdit = async (formData: any) => {
    await put(formData)
    await invalidate(queryKeys.property(id))
    await invalidate(queryKeys.userProperties('me', {}))
  }

  return {
    property: data?.data,
    submitEdit,
    isLoading,
    isSubmitting: isPending,
    isUploading,
    validationErrors,
  }
}
