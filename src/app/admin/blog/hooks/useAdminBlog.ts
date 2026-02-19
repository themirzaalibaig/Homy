'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string | null
  published: boolean
  createdAt: string
  author: { id: string; name: string }
  category: { id: string; name: string } | null
  _count: { comments: number }
}

export const useAdminBlog = () => {
  const [params, setParams] = useState({ page: 1, limit: 20 })

  const { data, meta, isLoading, isError, post, put, del, invalidate } = useApi<ApiResponse<BlogPost[]>>(
    queryKeys.blogPosts(params as Record<string, unknown>),
    `/api/v1/blog/posts?page=${params.page}&limit=${params.limit}`,
    { enabled: true, silent: true },
  )

  const { data: categoriesData } = useApi<{ data: Array<{ id: string; name: string; slug: string }> }>(
    queryKeys.blogCategories(),
    '/api/v1/blog/categories',
    { enabled: true, silent: true },
  )

  const createPost = async (payload: {
    title: string
    content: string
    excerpt?: string
    coverImage?: string
    published?: boolean
    categoryId?: string
    tagIds?: string[]
  }) => {
    await post(payload)
    await invalidate(queryKeys.blogPosts({}))
  }

  const updatePost = async (slug: string, payload: { title?: string; content?: string; published?: boolean }) => {
    await put(payload, { url: `/api/v1/blog/posts/${slug}` } as any)
    await invalidate(queryKeys.blogPosts({}))
  }

  const deletePost = async (slug: string) => {
    await del({ url: `/api/v1/blog/posts/${slug}` } as any)
    await invalidate(queryKeys.blogPosts({}))
  }

  return {
    posts: data?.data ?? [],
    pagination: meta?.pagination as PaginationMeta | undefined,
    categories: categoriesData?.data ?? [],
    isLoading,
    isError,
    createPost,
    updatePost,
    deletePost,
    params,
    setParams,
  }
}
