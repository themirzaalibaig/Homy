'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import { changePasswordSchema } from '@/lib/validation/auth'
import type { ChangePasswordInput } from '@/lib/validation/auth'

export type ChangePasswordFormValues = ChangePasswordInput

export const useAccountSettings = () => {
  const { data: meData } = useApi(
    queryKeys.me(),
    '/api/v1/auth/me',
    { enabled: true, silent: true },
  )

  const userId = (meData as { id?: string } | undefined)?.id

  const { put, isPending, validationErrors } = useApi(
    ['account-settings', 'password'],
    userId ? `/api/v1/users/${userId}/password` : '/api/v1/users/me/password',
    { silent: false },
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
  })

  const onSubmit = handleSubmit(async (data) => {
    await put(data)
    reset()
  })

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    isPending,
    validationErrors,
  }
}
