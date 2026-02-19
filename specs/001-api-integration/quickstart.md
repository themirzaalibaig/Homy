# Quickstart: useApi Hook

**Date**: 2026-02-20 | **For**: Developers implementing feature hooks

---

## Setup (one-time)

The `QueryProvider` wraps the app in `src/app/layout.tsx`. Nothing else is needed globally.

---

## Pattern: Feature Hook

Every page gets a co-located hook in `hooks/`. The hook owns the query key, URL, and options. The component only destructures values.

### Example — property listing page

```ts
// src/app/listing_01/hooks/useListings.ts
'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { PropertyListItem } from '@/types'
import type { ApiResponse } from '@/types/api'
import { useState } from 'react'

export const useListings = () => {
  const [params, setParams] = useState({
    page: 1, limit: 12, sort: 'newest' as const,
  })

  const { data, meta, isLoading, isError } = useApi<ApiResponse<PropertyListItem[]>>(
    queryKeys.properties(params),
    `/api/v1/properties`,
    {
      enabled: true,
      queryConfig: { staleTime: 2 * 60 * 1000 },
    },
  )

  return {
    properties: data?.data ?? [],
    pagination: meta?.pagination,
    isLoading,
    isError,
    params,
    setParams,
  }
}
```

```tsx
// src/app/listing_01/page.tsx
'use client'
import { useListings } from './hooks/useListings'

const ListingPage = () => {
  const { properties, isLoading, pagination, setParams } = useListings()
  // render JSX only — zero business logic here
}
export default ListingPage
```

---

## Pattern: Mutation (create / update / delete)

```ts
// src/app/dashboard/add-property/hooks/useAddProperty.ts
'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { PropertyDetail, CreatePropertyInput } from '@/types'

export const useAddProperty = () => {
  const { mutate, mutateAsync, isPending, validationErrors } =
    useApi<PropertyDetail, unknown, CreatePropertyInput>(
      queryKeys.userProperties('me'),
      '/api/v1/properties',
      {
        method: 'post',
        queryConfig: { enabled: false },    // no auto-fetch
        onSuccess: () => { /* redirect */ },
      },
    )

  return { submit: mutate, submitAsync: mutateAsync, isPending, validationErrors }
}
```

---

## Pattern: Imperatively calling a different URL

Use the `post`, `put`, `del` methods on the hook return for operations where the URL isn't the base:

```ts
const { del } = useApi(queryKeys.favorites(), '/api/v1/favorites')

// Remove specific favorite:
const removeFavorite = async (propertyId: string) => {
  await del({ url: `/api/v1/favorites/${propertyId}`, queryKey: queryKeys.favorites() })
}
```

---

## Pattern: Infinite Scroll

```ts
const { useInfiniteApi } = useApi(queryKeys.blogPosts(), '/api/v1/blog/posts')
const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteApi({
  initialPageParam: 1,
  getNextPageParam: (lastPage: any) => lastPage?.meta?.pagination?.nextPage ?? undefined,
})
```

---

## Pattern: Parallel Queries

```ts
const { useParallelApi } = useApi(['parallel'], '/api/v1')
const results = useParallelApi([
  { key: queryKeys.categories(), request: { url: '/api/v1/categories', method: 'get' } },
  { key: queryKeys.amenities(), request: { url: '/api/v1/amenities', method: 'get' } },
  { key: queryKeys.locations(), request: { url: '/api/v1/locations', method: 'get' } },
])
const [categories, amenities, locations] = results.map(r => r.data)
```

---

## Pattern: File Upload (Cloudinary)

```ts
const { uploadFile } = useApi(queryKeys.me(), '/api/v1/upload/sign')

const handleImageUpload = async (file: File) => {
  // 1. Get signature
  const { data } = await uploadFile(file)
  // 2. Upload directly to Cloudinary using signature
}
```

---

## Pattern: Silent Auth-Free Request (e.g. contact form)

```ts
const { post, isPending } = useApi(
  ['contact'],
  '/api/v1/contact',
  { auth: false, silent: true }, // no toast, no auth header
)

const submitContact = (formData: ContactInput) => post(formData)
```

---

## Validation Errors

When the API returns 422 with `errors[]`, `validationErrors` is populated. Map these to form fields:

```ts
const { validationErrors } = useApi(...)

// With react-hook-form:
useEffect(() => {
  validationErrors?.forEach(({ field, message }) => setError(field as any, { message }))
}, [validationErrors])
```

---

## Query Key Convention

Always use `queryKeys.*` factory functions — never inline strings. This ensures invalidations are type-safe and consistent.

```ts
// ✅ correct
queryKeys.properties({ page: 1, city: 'NYC' })  // → ['properties', '{"page":1,"city":"NYC"}']

// ❌ wrong
['properties', page, city]
```

---

## Axios Client (`src/lib/axios.ts`)

The axios instance (`api`) is pre-configured:
- `baseURL`: `/api/v1`
- Request interceptor: attaches `Authorization: Bearer <token>` from `localStorage`
- Response interceptor: on 401 → clears token, redirects to login

Do not import axios directly in feature hooks. Always go through `useApi`.
