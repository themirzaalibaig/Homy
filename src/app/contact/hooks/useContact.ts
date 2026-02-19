'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/hooks/useApi'
import { contactSchema } from '@/lib/validation/contact'
import type { ContactInput } from '@/lib/validation/contact'

export type ContactFormValues = ContactInput

export const useContact = () => {
  const { post, isPending } = useApi(
    ['contact'],
    '/api/v1/contact',
    { auth: false, silent: false },
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitSuccessful },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  })

  const onSubmit = handleSubmit(async (data) => {
    await post(data)
    reset()
  })

  return {
    register,
    handleSubmit,
    errors,
    onSubmit,
    isPending,
    isSuccess: isSubmitSuccessful,
    reset,
  }
}
