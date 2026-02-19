'use client'
import { useState } from 'react'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface BlogPostListItem {
  id: string
  slug: string
  title: string
  excerpt: string | null
  featuredImage: string | null
  publishedAt: string | null
  author: { id: string; name: string; avatar: string | null }
  categories: Array<{ id: string; name: string; slug: string }>
  tags: Array<{ tag: { id: string; name: string; slug: string } }>
  commentCount: number
}

interface BlogCategory {
  id: string
  name: string
  slug: string
  postCount: number
}

interface BlogTag {
  id: string
  name: string
  slug: string
}

export interface BlogParams {
  page?: number
  limit?: number
  categoryId?: string
  tagId?: string
  search?: string
}

export const useBlogPosts = (initialParams?: BlogParams) => {
  const [params, setParamsState] = useState<BlogParams>({
    page: 1,
    limit: 10,
    ...initialParams,
  })

  const { useParallelApi } = useApi(
    ['blog', 'parallel'],
    '/api/v1/blog/posts',
    { enabled: false },
  )

  const results = useParallelApi([
    {
      key: queryKeys.blogPosts(params as Record<string, unknown>),
      request: {
        url: '/api/v1/blog/posts',
        method: 'get',
        params: params as Record<string, unknown>,
      },
    },
    {
      key: queryKeys.blogCategories(),
      request: { url: '/api/v1/blog/categories', method: 'get' },
    },
    {
      key: queryKeys.blogTags(),
      request: { url: '/api/v1/blog/tags', method: 'get' },
    },
  ])

  const [postsResult, categoriesResult, tagsResult] = results
  const postsResponse = postsResult.data as ApiResponse<BlogPostListItem[]> | undefined

  const setParams = (updates: Partial<BlogParams>) => {
    setParamsState((prev) => ({ ...prev, ...updates, page: 1 }))
  }

  return {
    posts: postsResponse?.data ?? [],
    pagination: postsResponse?.meta?.pagination as PaginationMeta | undefined,
    categories:
      ((categoriesResult.data as ApiResponse<BlogCategory[]> | undefined)?.data ?? []),
    tags:
      ((tagsResult.data as ApiResponse<BlogTag[]> | undefined)?.data ?? []),
    isLoading: results.some((r) => r.isLoading),
    isError: postsResult.isError,
    params,
    setParams,
  }
}
