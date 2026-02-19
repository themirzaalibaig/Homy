'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse, PaginationMeta } from '@/types/api'

interface BlogPostDetail {
  id: string
  slug: string
  title: string
  content: string
  excerpt: string | null
  featuredImage: string | null
  publishedAt: string | null
  author: {
    id: string
    name: string
    avatar: string | null
    bio: string | null
  }
  categories: Array<{ id: string; name: string; slug: string }>
  tags: Array<{ tag: { id: string; name: string; slug: string } }>
}

interface Comment {
  id: string
  content: string
  createdAt: string
  user: { id: string; name: string; avatar: string | null }
}

export const useBlogDetail = (slug: string) => {
  const { useParallelApi } = useApi(
    ['blog-detail', slug, 'parallel'],
    '/api/v1/blog/posts',
    { enabled: false },
  )

  const results = useParallelApi([
    {
      key: queryKeys.blogPost(slug),
      request: { url: `/api/v1/blog/posts/${slug}`, method: 'get' },
    },
    {
      key: queryKeys.blogPostComments(slug),
      request: {
        url: `/api/v1/blog/posts/${slug}/comments`,
        method: 'get',
        params: { page: 1, limit: 10 },
      },
    },
  ])

  const [postResult, commentsResult] = results

  return {
    post: (postResult.data as ApiResponse<BlogPostDetail> | undefined)?.data,
    comments:
      ((commentsResult.data as ApiResponse<Comment[]> | undefined)?.data ?? []),
    commentsPagination:
      ((commentsResult.data as ApiResponse<Comment[]> | undefined)?.meta
        ?.pagination as PaginationMeta | undefined),
    isLoading: results.some((r) => r.isLoading),
    isError: postResult.isError,
    notFound: postResult.isError,
  }
}
