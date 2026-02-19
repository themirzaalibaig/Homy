# Implementation Plan: API Integration — Admin Panel & Public Pages

**Branch**: `001-api-integration` | **Date**: 2026-02-20 | **Spec**: [spec.md](./spec.md)

---

## Summary

Wire up all public pages, user dashboard pages, and a new admin panel to the existing REST API (`/api/v1/...`). The work is anchored on a single shared `useApi` hook (React Query v5 + Axios) that every feature hook delegates to — eliminating the current pattern of reading static mock data from `/src/data/`. A new `/admin` route group is built from scratch for ADMIN-role management.

---

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 18+ / React 18
**Primary Dependencies (existing)**: Next.js 14 (App Router), Prisma, React Hook Form, Zod, Redux Toolkit, react-toastify
**Primary Dependencies (new)**: `@tanstack/react-query` v5, `axios` v1.x, `lodash` v4, `@reactuses/core`, `@types/lodash`
**Storage**: PostgreSQL via Prisma (existing)
**Testing**: `npm test && npm run lint` (existing CI gate)
**Target Platform**: Web (Next.js 14, App Router, SSR/CSR hybrid)
**Project Type**: Full-stack web application (single repo)
**Performance Goals**: Public pages load live data within 3 s; search/filter results within 2 s (from spec SC-001/SC-002)
**Constraints**: Zero breaking changes to existing API routes; Redux retained for UI/client state; no `any` types in new code
**Scale/Scope**: ~40 API routes, ~53 frontend pages, 3 user roles, 1 admin panel

---

## Constitution Check

| Principle | Status | Notes |
|-----------|--------|-------|
| I. DRY — single source of truth | ✅ PASS | All fetch logic lives in one `useApi` hook; feature hooks compose it |
| II. Arrow functions + named exports | ✅ PASS | `useApi`, `QueryProvider`, all feature hooks use `export const` |
| III. Custom hooks — zero logic in components | ✅ PASS | Every page delegates to a co-located `hooks/` file |
| IV. Co-located feature structure | ✅ PASS | `src/app/<feature>/hooks/use<Feature>.ts` for every page |
| V. Zod + React Hook Form for forms | ✅ PASS | Mutation forms (add property, contact, schedule) use existing Zod schemas in `validation.ts` |
| VI. YAGNI / Simplicity | ⚠️ JUSTIFIED | `useApi` includes debounce, throttle, infinite scroll, batch, parallel — complexity is explicitly requested by user and covers all integration patterns needed |
| VII. Type safety | ✅ PASS | Full generics on `useApi<TData, E, V>`; no `any` in new files; `queryKeys` factory is `as const` |

**Complexity Tracking**:

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| `useApi` debounce/throttle | Search inputs must not hammer the API on every keystroke | A plain `useQuery` without debounce would fire on every character change |
| `useApi` optimistic updates | Favorites/messages must feel instant | Waiting for server round-trip creates jarring UX for toggle actions |
| `useApi` `useParallelApi` | Homepage needs categories + amenities + locations simultaneously | Sequential fetches add latency; React Query's `useQueries` requires this wrapper to be hook-safe |
| Admin panel (new route group) | ADMIN role has no management UI | Extending user dashboard would mix user/admin concerns |

---

## Project Structure

### Documentation (this feature)

```text
specs/001-api-integration/
├── plan.md              ← this file
├── research.md          ← Phase 0 decisions
├── data-model.md        ← TypeScript type contracts
├── quickstart.md        ← Developer usage guide
├── contracts/
│   └── api-contracts.md ← All endpoint signatures
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code Changes

```text
# NEW files (to be created)
src/
├── lib/
│   └── axios.ts                        # Axios client with interceptors
├── types/
│   ├── hooks.ts                        # ApiRequest, UseApiOptions, UseApiReturn, etc.
│   └── index.ts                        # Barrel re-export of api.ts + hooks.ts
├── hooks/
│   ├── useApi.ts                       # Core shared hook
│   └── queryKeys.ts                    # Typed query key factory
├── providers/
│   └── QueryProvider.tsx               # 'use client' React Query provider
│
├── app/
│   ├── layout.tsx                      # MODIFIED: wrap with QueryProvider
│   │
│   ├── dashboard/
│   │   ├── dashboard-index/hooks/
│   │   │   └── useDashboardStats.ts
│   │   ├── add-property/
│   │   │   ├── hooks/useAddProperty.ts
│   │   │   └── validation.ts           # Zod schema (may already exist)
│   │   ├── properties-list/hooks/
│   │   │   └── useUserProperties.ts
│   │   ├── favourites/hooks/
│   │   │   └── useFavourites.ts
│   │   ├── message/hooks/
│   │   │   └── useMessages.ts
│   │   ├── saved-search/hooks/
│   │   │   └── useSavedSearches.ts
│   │   ├── membership/hooks/
│   │   │   └── useMembership.ts
│   │   ├── profile/hooks/
│   │   │   └── useProfile.ts
│   │   ├── account-settings/hooks/
│   │   │   └── useAccountSettings.ts
│   │   └── review/hooks/
│   │       └── useReviews.ts
│   │
│   ├── (public listing pages — shared hooks)
│   │   ├── listing_01/hooks/useListings.ts      # shared across listing variants
│   │   ├── listing_details_01/hooks/
│   │   │   └── usePropertyDetail.ts             # shared across detail variants
│   │   ├── agent/hooks/useAgents.ts
│   │   ├── agent_details/hooks/useAgentDetail.ts
│   │   ├── agency/hooks/useAgencies.ts
│   │   ├── agency_details/hooks/useAgencyDetail.ts
│   │   ├── blog_01/hooks/useBlogPosts.ts        # shared across blog list variants
│   │   ├── blog_details/hooks/useBlogDetail.ts
│   │   ├── pricing_01/hooks/usePricing.ts       # shared across pricing variants
│   │   ├── service_01/hooks/useServices.ts
│   │   ├── service_details/hooks/useServiceDetail.ts
│   │   └── contact/hooks/useContact.ts
│   │
│   └── admin/                                   # NEW: entire directory
│       ├── layout.tsx                           # ADMIN guard + sidebar layout
│       ├── page.tsx                             # Admin dashboard
│       ├── hooks/useAdminStats.ts
│       ├── properties/
│       │   ├── page.tsx
│       │   └── hooks/useAdminProperties.ts
│       ├── users/
│       │   ├── page.tsx
│       │   └── hooks/useAdminUsers.ts
│       ├── categories/
│       │   ├── page.tsx
│       │   └── hooks/useAdminCategories.ts
│       ├── amenities/
│       │   ├── page.tsx
│       │   └── hooks/useAdminAmenities.ts
│       ├── blog/
│       │   ├── page.tsx
│       │   └── hooks/useAdminBlog.ts
│       ├── reviews/
│       │   ├── page.tsx
│       │   └── hooks/useAdminReviews.ts
│       ├── schedules/
│       │   ├── page.tsx
│       │   └── hooks/useAdminSchedules.ts
│       └── pricing/
│           ├── page.tsx
│           └── hooks/useAdminPricing.ts
│
└── app/api/v1/
    └── admin/                                   # NEW: admin-only API routes
        ├── stats/route.ts
        ├── properties/route.ts
        ├── users/route.ts
        ├── users/[id]/route.ts
        ├── reviews/route.ts
        ├── reviews/[id]/route.ts
        ├── comments/route.ts
        ├── comments/[id]/route.ts
        ├── schedules/route.ts
        └── subscriptions/route.ts
```

**Structure Decision**: Single Next.js project (existing). All new files live under `src/`. Admin panel at `src/app/admin/` (not a route group) mirrors the existing `src/app/dashboard/` convention.

---

## Implementation Phases

### Phase 1 — Foundation Layer (Prerequisite for all other phases)

Install packages and create the shared infrastructure. No page changes yet.

**Tasks**:
1. Install `@tanstack/react-query @tanstack/react-query-devtools axios lodash @reactuses/core` and `@types/lodash` as dev
2. Create `src/lib/axios.ts` — Axios instance, request interceptor (Bearer token), response interceptor (401 → redirect)
3. Create `src/types/hooks.ts` — all hook-specific types (`ApiRequest`, `UseApiOptions`, `UseApiReturn`, `PerRequestConfig`, `HttpMethod`, `ParallelRequest`, `InfiniteApiRequest`)
4. Create `src/types/index.ts` — barrel re-export of `api.ts` + `hooks.ts`
5. Create `src/hooks/queryKeys.ts` — typed query key factory (see data-model.md §3)
6. Create `src/hooks/useApi.ts` — full implementation (based on user's provided code, adapted to v5 breaking changes)
7. Create `src/providers/QueryProvider.tsx` — `'use client'` wrapper around `QueryClientProvider`
8. Update `src/app/layout.tsx` — wrap children with `<QueryProvider>`

**Acceptance**: `npm run lint` passes; TypeScript compiles with no errors; no page is broken.

---

### Phase 2 — User Dashboard Hooks

Wire all dashboard pages to real API data. Each page gets a co-located hook; the page component becomes JSX-only.

**Tasks (one hook file + page update per sub-task)**:
1. `useDashboardStats` → `/api/v1/dashboard/stats` (GET)
2. `useUserProperties` → `/api/v1/properties?userId=<me>` (GET + DELETE)
3. `useAddProperty` + `validation.ts` → `/api/v1/properties` (POST + image upload via `/api/v1/upload/sign`)
4. `useEditProperty` → `/api/v1/properties/:id` (PUT)
5. `useFavourites` → `/api/v1/favorites` (GET + POST + DELETE per item)
6. `useMessages` → `/api/v1/messages?folder=...` (GET) + send → POST + mark/trash/delete per message
7. `useSavedSearches` → `/api/v1/saved-searches` (GET + DELETE)
8. `useSchedules` → `/api/v1/schedules` (GET)
9. `useProfile` → `/api/v1/auth/me` (GET) + `/api/v1/users/:id` (PUT)
10. `useAccountSettings` → `/api/v1/users/:id/password` (PUT)
11. `useMembership` → `/api/v1/subscriptions` (GET) + `/api/v1/pricing` (GET) + subscribe/cancel

**Acceptance**: Each dashboard page renders real data; actions persist; no mock data imported.

---

### Phase 3 — Public Page Hooks

Replace mock data across all public-facing pages. Listing page variants share the same hook.

**Tasks**:
1. `useListings` — shared across `listing_01` through `listing_17`; supports full filter/sort/pagination from `propertyQuerySchema`
2. `usePropertyDetail` — shared across `listing_details_01` through `listing_details_06`; fetches property by slug + similar + reviews
3. `useScheduleForm` + `validation.ts` — tour booking form (public, no auth required)
4. `useHomepage` — homepage: featured properties (`?featured=true`), categories, locations in parallel
5. `useAgents` + `useAgentDetail` — agent directory and single agent page
6. `useAgencies` + `useAgencyDetail` — agency directory and single agency page
7. `useBlogPosts` + `useBlogDetail` — blog listing and single post (with comments)
8. `usePricing` — pricing plans page
9. `useServices` + `useServiceDetail` — services pages
10. `useContact` + `validation.ts` — contact form submission

**Acceptance**: All public pages render live data; no import from `src/data/` for server-originated content; pagination and filters work end-to-end.

---

### Phase 4 — Admin API Routes

Add admin-only API routes under `/api/v1/admin/`. Each route enforces ADMIN role.

**Tasks**:
1. Admin auth guard utility — `requireAdmin(request)` helper wrapping `requireAuth` + role check
2. `GET /api/v1/admin/stats` — platform-wide aggregates
3. `GET/PATCH /api/v1/admin/properties` — list all + status update (approve/reject/feature)
4. `GET/PATCH /api/v1/admin/users` + `/users/:id` — list all + role change + status toggle
5. `GET/PATCH/DELETE /api/v1/admin/reviews` — list + approve + delete
6. `GET/PATCH/DELETE /api/v1/admin/comments` — list + approve + delete
7. `GET /api/v1/admin/schedules` — all tours (filterable)
8. `GET /api/v1/admin/subscriptions` — all subscriptions (filterable)
9. Extend existing `POST/PUT/DELETE /categories` and `/amenities` to enforce ADMIN role
10. Add `POST/PUT/DELETE /blog/posts` for admin blog management

**Acceptance**: All admin endpoints return 403 for non-ADMIN users; ADMIN users can perform all CRUD operations; lint passes.

---

### Phase 5 — Admin Panel Pages

Build the UI for the admin panel using hooks that call the Phase 4 routes.

**Tasks**:
1. `src/app/admin/layout.tsx` — role guard (redirect non-ADMIN to `/`), admin sidebar navigation
2. `src/app/admin/page.tsx` + `useAdminStats` — admin dashboard with platform stats
3. `src/app/admin/properties/` + `useAdminProperties` — property table with status actions
4. `src/app/admin/users/` + `useAdminUsers` — user table with role/status actions
5. `src/app/admin/categories/` + `useAdminCategories` — category CRUD
6. `src/app/admin/amenities/` + `useAdminAmenities` — amenity CRUD
7. `src/app/admin/blog/` + `useAdminBlog` — blog post management (publish/unpublish/delete)
8. `src/app/admin/reviews/` + `useAdminReviews` — review + comment moderation
9. `src/app/admin/schedules/` + `useAdminSchedules` — tour schedule viewer
10. `src/app/admin/pricing/` + `useAdminPricing` — pricing plan editor

**Acceptance**: Admin panel is accessible only to ADMIN role; all sections load real data; all actions persist via API; non-admin users see redirect.

---

## Key Implementation Notes

### `useApi` v5 Adaptation
The user's provided hook code has one v5 incompatibility: `pageParam = initialPageParam` in `queryFn` is deprecated — in v5, `pageParam` is always provided (no default needed since `initialPageParam` is now top-level). The hook should be:
```ts
queryFn: async ({ pageParam, signal }) => { ... }
// initialPageParam: 1  ← required at top level, not in queryFn
```

### Axios Baseurl
Since the API is same-origin Next.js routes, `baseURL` should be `/api/v1` — not an env var. This avoids CORS and simplifies local development.

### Token Storage
JWT is stored in `localStorage` under key `access_token` (matching the `setAuth` helper in `useApi`). The axios interceptor reads this key.

### Parallel Requests on Homepage
The `useParallelApi` helper is called at the top level of `useHomepage` — React's rules of hooks forbid calling it conditionally. The hook is designed for this: `useParallelApi` is a function that calls `useQueries` internally and must be invoked at hook call-time, not inside callbacks.

### Admin Guard
The admin layout reads the current user's role via `/api/v1/auth/me`. If the role is not ADMIN, it redirects using Next.js `redirect()`. This must be a server component or use `useRouter` + `useEffect` to redirect.

### Mock Data Removal
Static imports from `src/data/` in pages are replaced with hook calls. The data files themselves are NOT deleted in this phase — they may still be used by components that haven't been migrated yet. Deletion is a separate cleanup task.
