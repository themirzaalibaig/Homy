'use client'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import { updateProfileSchema } from '@/lib/validation/auth'
import type { UpdateProfileInput } from '@/lib/validation/auth'
import type { ApiResponse } from '@/types/api'

interface UserProfile {
  id: string
  name: string
  email: string
  avatar: string | null
  phone: string | null
  bio: string | null
  address: string | null
  city: string | null
  country: string | null
  zipCode: string | null
  socialLinks: Record<string, string> | null
}

export type ProfileFormValues = UpdateProfileInput

export const useProfile = () => {
  const { data, isLoading, put, isPending, validationErrors, invalidate } = useApi<ApiResponse<UserProfile>>(
    queryKeys.me(),
    '/api/v1/auth/me',
    { enabled: true, silent: false },
  )

  const user = data?.data

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: '',
      bio: '',
      phone: '',
    },
  })

  useEffect(() => {
    if (user) {
      form.reset({
        name: user.name,
        bio: user.bio ?? '',
        phone: user.phone ?? '',
        address: user.address ?? '',
        city: user.city ?? '',
        country: user.country ?? '',
        zipCode: user.zipCode ?? '',
      })
    }
  }, [user, form])

  const onSubmit = form.handleSubmit(async (formData) => {
    if (!user) return
    await put(formData, { url: `/api/v1/users/${user.id}` } as any)
    await invalidate(queryKeys.me())
  })

  return {
    user,
    ...form,
    onSubmit,
    isLoading,
    isSaving: isPending,
    validationErrors,
  }
}
