'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

export interface BlogPostDetail {
  id: string
  slug: string
  title: string
  content: string
  excerpt: string | null
  coverImage: string | null
  readingTime: number | null
  published: boolean
  createdAt: string
  updatedAt: string
  author: { id: string; name: string; avatar: string | null; bio: string | null }
  category: { id: string; name: string; slug: string } | null
  tags: Array<{ tag: { id: string; name: string; slug: string } }>
  comments: Array<{
    id: string
    content: string
    createdAt: string
    author: { id: string; name: string; avatar: string | null }
  }>
}

export const useBlogPost = (slug: string) => {
  const { data, isLoading, isError } = useApi<BlogPostDetail>(
    queryKeys.blogPost(slug),
    `/api/v1/blog/posts/${encodeURIComponent(slug)}`,
    { enabled: Boolean(slug) },
  )

  return {
    post: data,
    isLoading,
    isError,
    notFound: isError,
  }
}
