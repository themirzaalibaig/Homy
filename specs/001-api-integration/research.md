# Research: API Integration — Admin Panel & Public Pages

**Phase**: 0 | **Date**: 2026-02-20 | **Status**: Complete

---

## Decision 1: Package Additions

**Decision**: Install `@tanstack/react-query` v5, `axios` v1.x, `lodash` + `@types/lodash`, and `@reactuses/core`.

**Rationale**: None of these are currently in `package.json`. The `useApi` hook the user provided depends on all four. `react-use` (already installed) does not expose the exact `useDebounce`/`useThrottle` signatures that `@reactuses/core` provides, so we cannot substitute it.

**Install command**:
```bash
npm install @tanstack/react-query @tanstack/react-query-devtools axios lodash @reactuses/core
npm install -D @types/lodash
```

**Alternatives considered**:
- `swr` — rejected; user explicitly specified React Query.
- `ky` / `fetch` — rejected; user hook is built around axios.
- `react-use` for debounce/throttle — rejected; `@reactuses/core` has different return-value signatures that the hook relies on.

---

## Decision 2: React Query v5 Provider Pattern (Next.js 14 App Router)

**Decision**: Create `src/providers/QueryProvider.tsx` as a `'use client'` component wrapping `QueryClientProvider`. Import it in `src/app/layout.tsx` (server component). Instantiate `QueryClient` with `useState` so each browser session gets a fresh client.

**Rationale**: Next.js 14 App Router requires that providers which use client-only React APIs live in `'use client'` files. The root `layout.tsx` is a server component and cannot use `useState` directly.

**Pattern**:
```tsx
// src/providers/QueryProvider.tsx — 'use client'
const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60 * 1000 } } }))
```

**Alternatives considered**:
- Singleton QueryClient at module level — rejected; causes state to leak between SSR requests in Node.js.

---

## Decision 3: Axios Client Configuration

**Decision**: Create `src/lib/axios.ts` as a `'use client'` module (or guard all `localStorage` access with `typeof window !== 'undefined'`). Configure:
- `baseURL`: `/api/v1` (same-origin, no `NEXT_PUBLIC_API_URL` needed since API routes are co-located)
- Request interceptor: attach `Authorization: Bearer <token>` from `localStorage`
- Response interceptor: on 401, clear token from `localStorage` and redirect to login

**Rationale**: The backend API lives at `/api/v1/...` in the same Next.js app, so no cross-origin URL is needed. JWT tokens are already managed in `localStorage` based on the auth utility pattern in `src/lib/auth.ts`.

**Alternatives considered**:
- Cookie-based auth with `httpOnly` — rejected; the existing API uses Bearer token headers.
- Storing token in Redux — rejected; localStorage is simpler and the hook already manages it via `setAuth`.

---

## Decision 4: Hook Types File Location

**Decision**: Create `src/types/hooks.ts` for all `useApi`-specific types (`ApiRequest`, `UseApiOptions`, `UseApiReturn`, `PerRequestConfig`, `HttpMethod`, `ParallelRequest`, `InfiniteApiRequest`). Create `src/types/index.ts` that re-exports from both `hooks.ts` and `api.ts`.

**Rationale**: The hook imports from `'../types'` (relative to `src/hooks/`), which resolves to `src/types`. An `index.ts` barrel export keeps the import path clean. `ResponseMeta` and `ValidationError` already exist in `src/types/api.ts`; they will be re-exported from `index.ts`.

**Alternatives considered**:
- Putting all types in one file — rejected; separates API response contracts from hook API contracts.
- Renaming import path inside hook — rejected; would change the user-provided code.

---

## Decision 5: React Query v5 Breaking Changes

**Decision**: Adapt the user's hook code to React Query v5 requirements:
1. `useInfiniteQuery` requires `initialPageParam` as a top-level option (not defaulted inside `queryFn`)
2. `getNextPageParam` signature is `(lastPage, allPages, lastPageParam, allPageParams)` — the hook already handles this correctly
3. `isLoading` on `useQuery` in v5 means "no cached data + fetching" (equivalent to v4's `isInitialLoading`); `isPending` means "no cached data" regardless of fetching. The hook correctly exposes both.

**Alternatives considered**: None — must comply with v5.

---

## Decision 6: Feature-Specific Hooks Strategy

**Decision**: Each page/feature gets a co-located hook in `hooks/` that wraps `useApi`. The shared `useApi` hook in `src/hooks/useApi.ts` is the single data-fetching primitive. Feature hooks declare typed query keys, URLs, and options — they do not call `axios` directly.

**Rationale**: Matches the Constitution (Principle III: all logic in `hooks/`; Principle I: DRY). Avoids duplicating axios logic in every component.

**Pattern**:
```ts
// src/app/dashboard/dashboard-index/hooks/useDashboardStats.ts
export const useDashboardStats = () =>
  useApi<DashboardStats>(['dashboard', 'stats'], '/api/v1/dashboard/stats')
```

---

## Decision 7: Admin Panel Route Structure

**Decision**: Create admin pages under `src/app/admin/` (not a route group) matching the existing dashboard convention (`src/app/dashboard/`). Add an `src/app/admin/layout.tsx` that enforces the ADMIN role before rendering children — redirect to `/` on unauthorized access.

**Rationale**: No route groups exist in the current project. Consistency with existing dashboard structure. Admin-only guard in layout keeps every child page protected without per-page logic.

**Alternatives considered**:
- `src/app/(admin)/` route group — rejected; no other route groups exist in the project.
- Middleware-based auth guard — considered; can be added later but layout guard is simpler for now.

---

## Decision 8: Redux vs React Query for Server State

**Decision**: Retain Redux Toolkit for UI/client state (filter state, sort options, etc.). Replace Redux for server data (property lists, user profile, etc.) with React Query via `useApi`. The existing `propertySlice.ts` will be deprecated for API-fetched data but retained for local filter/sort state until those pages are migrated.

**Rationale**: React Query is the right tool for server state (caching, revalidation, loading states). Redux is appropriate for purely client-side UI state. Mixing them for the same data creates duplication.

**Alternatives considered**:
- Removing Redux entirely — deferred; too large a change for this feature.
- Using Redux RTK Query instead of React Query — rejected; user explicitly specified React Query + `useApi` hook.

---

## Unresolved Items

None. All NEEDS CLARIFICATION items resolved.
