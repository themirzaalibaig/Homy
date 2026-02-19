'use client'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import { createPropertySchema } from '@/lib/validation/property'
import type { CreatePropertyInput } from '@/lib/validation/property'
import { useRouter } from 'next/navigation'

export type AddPropertyFormValues = CreatePropertyInput

export const useAddProperty = () => {
  const router = useRouter()
  const [isUploading, setIsUploading] = useState(false)

  const { post, isPending, validationErrors, invalidate } = useApi(
    queryKeys.userProperties('me', {}),
    '/api/v1/properties',
    { silent: false },
  )

  const { get: getSignature } = useApi(
    ['upload', 'sign'],
    '/api/v1/upload/sign',
    { silent: true },
  )

  const form = useForm<AddPropertyFormValues>({
    resolver: zodResolver(createPropertySchema),
  })

  const uploadImage = async (file: File): Promise<{ url: string; publicId: string }> => {
    setIsUploading(true)
    try {
      const signRes = await getSignature({ url: '/api/v1/upload/sign?folder=properties' } as any)
      const { signature, timestamp, apiKey, cloudName, folder } = (signRes as any).data?.data ?? {}

      const formData = new FormData()
      formData.append('file', file)
      formData.append('signature', signature)
      formData.append('timestamp', timestamp)
      formData.append('api_key', apiKey)
      formData.append('folder', folder)

      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      return { url: data.secure_url, publicId: data.public_id }
    } finally {
      setIsUploading(false)
    }
  }

  const submitProperty = form.handleSubmit(async (data) => {
    await post(data)
    await invalidate(queryKeys.userProperties('me', {}))
    router.push('/dashboard/properties-list')
  })

  return {
    ...form,
    submitProperty,
    uploadImage,
    isSubmitting: isPending,
    isUploading,
    validationErrors,
  }
}
