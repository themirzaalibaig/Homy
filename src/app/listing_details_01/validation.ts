// Re-export from the shared validation module so this feature
// has a single, co-located schema reference (Constitution §V)
export { createScheduleSchema } from '@/lib/validation/schedule'
export type { CreateScheduleInput as ScheduleFormValues } from '@/lib/validation/schedule'
