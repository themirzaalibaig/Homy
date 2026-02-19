# Data Model & Type Contracts

**Phase**: 1 | **Date**: 2026-02-20 | **Feature**: 001-api-integration

This document defines the TypeScript type contracts for the `useApi` hook layer. It does **not** duplicate the Prisma schema — it defines the shapes consumed by the frontend.

---

## 1. Hook Infrastructure Types (`src/types/hooks.ts`)

```ts
import type { QueryKey, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query'
import type { AxiosRequestConfig, AxiosResponse } from 'axios'

// HTTP method union
export type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

// Per-request overrides (extends AxiosRequestConfig)
export interface PerRequestConfig extends Omit<AxiosRequestConfig, 'url' | 'method' | 'data'> {
  queryKey?: QueryKey           // Invalidate these keys after mutation succeeds
  silent?: boolean              // Suppress toast notifications for this request
  disableCancellation?: boolean // Skip AbortSignal (for fire-and-forget requests)
  timeout?: number              // Per-request timeout override (ms)
}

// A single imperative request descriptor
export interface ApiRequest {
  url?: string
  method?: HttpMethod
  data?: unknown
  params?: Record<string, unknown>
  config?: PerRequestConfig
}

// Parallel query descriptor (used by useParallelApi)
export interface ParallelRequest<P = unknown> {
  key: QueryKey
  request: AxiosRequestConfig
  options?: Omit<UseQueryOptions<P>, 'queryKey' | 'queryFn'>
}

// Infinite scroll request options
export interface InfiniteApiRequest {
  initialPageParam?: number | string
  getNextPageParam?: (lastPage: unknown, allPages: unknown[]) => number | string | undefined
  pageSize?: number
}

// useApi() options
export interface UseApiOptions<TData = unknown, E = unknown, V = unknown> {
  // HTTP method for mutation (useMutation)
  method?: HttpMethod

  // Disable automatic auth header
  auth?: boolean

  // Suppress all toast notifications from this instance
  silent?: boolean

  // Control whether the query auto-runs
  enabled?: boolean

  // Debounce query key changes (ms)
  debounceMs?: number

  // Throttle query key changes (ms)
  throttleMs?: number

  // Pass-through to React Query useQuery options
  queryConfig?: Omit<UseQueryOptions<TData, E, TData, QueryKey>, 'queryKey' | 'queryFn'>

  // Pass-through to React Query useMutation options
  mutationConfig?: Omit<UseMutationOptions<TData, E, V>, 'mutationFn'>

  // Axios instance-level config (merged into every request)
  axiosConfig?: AxiosRequestConfig

  // Optimistic update: custom reducer
  optimisticUpdate?: (previous: TData | undefined, variables: V) => TData

  // Auto optimistic update: dot-path to array in cached data
  collectionPath?: string

  // Auto optimistic update: ID extractor
  getId?: (item: unknown) => unknown

  // Disable auto-optimistic logic entirely
  autoOptimistic?: boolean

  // Lifecycle callbacks
  onSuccess?: (data: TData) => void
  onError?: (error: E) => void
}

// Return type of useApi()
export interface UseApiReturn<TData = unknown, E = unknown, V = unknown> {
  // Server data (unwrapped from ApiResponse wrapper)
  data: TData | undefined

  // Raw axios response
  response: AxiosResponse<TData> | undefined

  // Pagination / metadata from ApiResponse.meta
  meta: import('./api').ResponseMeta | undefined

  // Validation errors from ApiResponse.errors
  validationErrors: import('./api').ValidationError[] | null

  // Loading states
  isLoading: boolean
  isFetching: boolean
  isPending: boolean

  // Status flags
  isError: boolean
  isSuccess: boolean
  error: E | null

  // Mutation trigger
  mutate: (variables: V) => void
  mutateAsync: (variables: V) => Promise<TData>

  // Imperative HTTP methods (bypass mutation state)
  get: <TResponse = TData>(config?: AxiosRequestConfig & PerRequestConfig) => Promise<AxiosResponse<TResponse>>
  post: <TResponse = TData, TBody = V>(data?: TBody, config?: AxiosRequestConfig & PerRequestConfig) => Promise<AxiosResponse<TResponse>>
  put: <TResponse = TData, TBody = V>(data?: TBody, config?: AxiosRequestConfig & PerRequestConfig) => Promise<AxiosResponse<TResponse>>
  patch: <TResponse = TData, TBody = V>(data?: TBody, config?: AxiosRequestConfig & PerRequestConfig) => Promise<AxiosResponse<TResponse>>
  del: <TResponse = TData>(config?: AxiosRequestConfig & PerRequestConfig) => Promise<AxiosResponse<TResponse>>

  // Cache management
  invalidate: (keys?: QueryKey) => Promise<void>
  refetch: () => Promise<unknown>
  setData: (updater: (old: TData | undefined) => TData) => void
  remove: () => void
  cancel: () => void

  // Parallel queries (hook-in-hook — must be called at top level)
  useParallelApi: <P = unknown>(requests: ParallelRequest<P>[]) => Array<{
    data: P | undefined
    isLoading: boolean
    isError: boolean
    error: unknown
    key: QueryKey
  }>

  // Infinite scroll
  useInfiniteApi: <TInfiniteData = unknown>(options?: InfiniteApiRequest) => {
    data: import('@tanstack/react-query').InfiniteData<TInfiniteData> | undefined
    fetchNextPage: () => void
    hasNextPage: boolean
    isFetchingNextPage: boolean
    isError: boolean
    error: unknown
    refetch: () => void
  }

  // Batch — fire multiple requests concurrently
  batch: (requests: ApiRequest[]) => Promise<AxiosResponse<unknown>[]>

  // File upload (multipart/form-data)
  uploadFile: (file: File | File[], config?: AxiosRequestConfig & PerRequestConfig) => Promise<AxiosResponse<unknown>>

  // Auth control
  setAuth: (enabled: boolean, token?: string) => void
}
```

---

## 2. API Response Shapes (Frontend DTOs)

These are what the frontend receives after unwrapping `ApiResponse<T>.data`. They align with the Prisma models but are shaped for display.

### Property

```ts
interface PropertyListItem {
  id: string
  title: string
  slug: string
  status: 'FOR_RENT' | 'FOR_SALE'
  type: string
  price: number
  priceText: string | null
  sqft: number
  bedrooms: number
  bathrooms: number
  city: string
  state: string | null
  country: string
  featured: boolean
  viewCount: number
  createdAt: string
  images: Array<{ url: string; alt: string | null; order: number }>
  category: { id: string; name: string; slug: string }
  user: { id: string; name: string; avatar: string | null }
}

interface PropertyDetail extends PropertyListItem {
  description: string | null
  address: string | null
  zipCode: string | null
  latitude: number | null
  longitude: number | null
  kitchens: number
  parkingLots: number
  garden: boolean
  videoTourUrl: string | null
  floorPlans: Array<{ id: string; title: string | null; url: string }>
  nearbyPlaces: Array<{ id: string; name: string; type: string; distance: string | null }>
  amenities: Array<{ amenity: { id: string; name: string; icon: string | null } }>
}
```

### Dashboard Stats

```ts
interface DashboardStats {
  totalProperties: number
  totalViews: number
  totalFavorites: number
  totalMessages: number
  unreadMessages: number
  recentViews: Array<{ date: string; count: number }>
}
```

### Message

```ts
interface Message {
  id: string
  subject: string
  body: string
  isRead: boolean
  isImportant: boolean
  isTrashed: boolean
  createdAt: string
  sender: { id: string; name: string; avatar: string | null }
  receiver: { id: string; name: string; avatar: string | null }
  property: { id: string; title: string } | null
}
```

### Agent

```ts
interface AgentProfile {
  id: string
  user: { id: string; name: string; email: string; avatar: string | null; phone: string | null }
  bio: string | null
  licenseNumber: string | null
  agency: { id: string; name: string } | null
  propertyCount: number
}
```

### BlogPost

```ts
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
```

### PricingPlan

```ts
interface PricingPlan {
  id: string
  name: string
  tier: 'FREE' | 'GOLD' | 'BUSINESS'
  price: number
  billingPeriod: string
  features: string[]
  isActive: boolean
}
```

### Subscription

```ts
interface Subscription {
  id: string
  plan: PricingPlan
  startDate: string
  endDate: string | null
  status: string
}
```

---

## 3. Query Key Registry

Centralized query key factory — prevents string duplication across hooks.

```ts
// src/hooks/queryKeys.ts
export const queryKeys = {
  // Properties
  properties: (params?: Record<string, unknown>) => ['properties', params] as const,
  property: (id: string) => ['properties', id] as const,
  propertyBySlug: (slug: string) => ['properties', 'slug', slug] as const,
  similarProperties: (id: string) => ['properties', id, 'similar'] as const,
  propertyReviews: (id: string, params?: Record<string, unknown>) => ['properties', id, 'reviews', params] as const,

  // Dashboard
  dashboardStats: () => ['dashboard', 'stats'] as const,
  userProperties: (userId: string, params?: Record<string, unknown>) => ['properties', 'user', userId, params] as const,

  // Favorites
  favorites: (params?: Record<string, unknown>) => ['favorites', params] as const,

  // Messages
  messages: (folder: string, params?: Record<string, unknown>) => ['messages', folder, params] as const,

  // Saved searches
  savedSearches: () => ['saved-searches'] as const,

  // Schedules
  schedules: () => ['schedules'] as const,

  // Auth / Profile
  me: () => ['auth', 'me'] as const,

  // Agents & Agencies
  agents: (params?: Record<string, unknown>) => ['agents', params] as const,
  agent: (id: string) => ['agents', id] as const,
  agencies: (params?: Record<string, unknown>) => ['agencies', params] as const,
  agency: (id: string) => ['agencies', id] as const,
  agencyReviews: (id: string) => ['agencies', id, 'reviews'] as const,

  // Blog
  blogPosts: (params?: Record<string, unknown>) => ['blog', 'posts', params] as const,
  blogPost: (slug: string) => ['blog', 'posts', slug] as const,
  blogPostComments: (slug: string) => ['blog', 'posts', slug, 'comments'] as const,
  blogCategories: () => ['blog', 'categories'] as const,
  blogTags: () => ['blog', 'tags'] as const,

  // Taxonomy
  categories: () => ['categories'] as const,
  amenities: () => ['amenities'] as const,
  locations: () => ['locations'] as const,

  // Pricing & Subscription
  pricing: () => ['pricing'] as const,
  subscription: () => ['subscription'] as const,

  // Services
  services: (params?: Record<string, unknown>) => ['services', params] as const,
  service: (slug: string) => ['services', slug] as const,
} as const
```

---

## 4. State Transitions

### Property Lifecycle (Admin)
```
PENDING → APPROVED → (optionally) FEATURED
PENDING → REJECTED
APPROVED → REJECTED
Any → deleted (soft or hard)
```

### Message Folder Logic
```
On receive   → inbox, unread
Mark read    → read flag set
Mark important → isImportant = true
Trash        → isTrashed = true (excluded from all non-trash views)
```

### Subscription Tiers
```
FREE → GOLD → BUSINESS (upgrade)
Any  → FREE (cancel/downgrade)
```
