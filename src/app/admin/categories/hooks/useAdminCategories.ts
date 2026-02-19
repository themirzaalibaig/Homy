'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'

interface Category {
  id: string
  name: string
  slug: string
  icon: string | null
  _count: { properties: number }
}

export const useAdminCategories = () => {
  const { data, isLoading, isError, post, put, del, invalidate } = useApi<{ data: Category[] }>(
    queryKeys.categories(),
    '/api/v1/categories',
    { enabled: true, silent: true },
  )

  const createCategory = async (payload: { name: string; icon?: string }) => {
    await post(payload)
    await invalidate(queryKeys.categories())
  }

  const updateCategory = async (slug: string, payload: { name?: string; icon?: string }) => {
    await put(payload, { url: `/api/v1/categories/${slug}` } as any)
    await invalidate(queryKeys.categories())
  }

  const deleteCategory = async (slug: string) => {
    await del({ url: `/api/v1/categories/${slug}` } as any)
    await invalidate(queryKeys.categories())
  }

  return {
    categories: data?.data ?? [],
    isLoading,
    isError,
    createCategory,
    updateCategory,
    deleteCategory,
  }
}
