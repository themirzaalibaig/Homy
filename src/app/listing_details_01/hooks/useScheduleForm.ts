'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useApi } from '@/hooks/useApi'
import { createScheduleSchema } from '../validation'
import type { ScheduleFormValues } from '../validation'

interface ScheduleResponse {
  id: string
  propertyId: string
  date: string
  time: string
  name: string
  email: string
  phone: string | null
  message: string | null
}

export const useScheduleForm = (propertyId: string) => {
  const { post, isPending } = useApi<ScheduleResponse, unknown, ScheduleFormValues>(
    ['schedules', 'form', propertyId],
    '/api/v1/schedules',
    {
      auth: false,   // supports guest submissions
      silent: true,  // form provides its own success/error UI
      enabled: false,
    },
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitSuccessful },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(createScheduleSchema),
    defaultValues: { propertyId },
  })

  const onSubmit = handleSubmit(async (values) => {
    await post(values)
  })

  return {
    register,
    handleSubmit,
    onSubmit,
    errors,
    isPending,
    isSuccess: isSubmitSuccessful,
    reset,
  }
}
