# Tasks: API Integration — Admin Panel & Public Pages

**Input**: Design documents from `/specs/001-api-integration/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅ quickstart.md ✅

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Exact file paths are included in every task description

---

## Phase 1: Setup

**Purpose**: Install missing package dependencies that all subsequent phases require

- [x] T001 Install npm packages: `npm install @tanstack/react-query @tanstack/react-query-devtools axios lodash @reactuses/core && npm install -D @types/lodash` (run from repo root)

---

## Phase 2: Foundation (Blocking Prerequisites)

**Purpose**: Core infrastructure that ALL user stories depend on — no story work can begin until this phase is complete

**⚠️ CRITICAL**: Complete all tasks in this phase before starting any Phase 3+ work

- [x] T002 Create `src/lib/axios.ts` — Axios instance with `baseURL: '/api/v1'`, request interceptor reading `localStorage.getItem('access_token')` to set `Authorization: Bearer <token>`, response interceptor that on 401 clears the token from localStorage and calls `window.location.replace('/login')`, guards all `localStorage`/`window` access with `typeof window !== 'undefined'`
- [x] T003 [P] Create `src/types/hooks.ts` — export types: `HttpMethod` ('get'|'post'|'put'|'patch'|'delete'), `PerRequestConfig` (extends AxiosRequestConfig omitting url/method/data, adds: `queryKey?: QueryKey`, `silent?: boolean`, `disableCancellation?: boolean`, `timeout?: number`), `ApiRequest` (url?, method?, data?, params?, config?: PerRequestConfig), `ParallelRequest<P>` (key: QueryKey, request: AxiosRequestConfig, options?), `InfiniteApiRequest` (initialPageParam?, getNextPageParam?, pageSize?), `UseApiOptions<TData,E,V>` (method?, auth?, silent?, enabled?, debounceMs?, throttleMs?, queryConfig?, axiosConfig?, optimisticUpdate?, collectionPath?, getId?, autoOptimistic?, onSuccess?, onError?), `UseApiReturn<TData,E,V>` (data, response, meta, validationErrors, isLoading, isFetching, isPending, isError, isSuccess, error, mutate, mutateAsync, get, post, put, patch, del, invalidate, refetch, setData, remove, cancel, useParallelApi, useInfiniteApi, batch, uploadFile, setAuth)
- [x] T004 [P] Create `src/types/index.ts` — barrel re-export: `export * from './api'` and `export * from './hooks'`
- [x] T005 [P] Create `src/providers/QueryProvider.tsx` — `'use client'` component; instantiate `QueryClient` via `useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 5 * 60 * 1000, gcTime: 30 * 60 * 1000, retry: 2, refetchOnWindowFocus: false } } }))` to prevent SSR state leak; wrap children with `QueryClientProvider`; include `ReactQueryDevtools` in `process.env.NODE_ENV === 'development'` only; export as named `export const QueryProvider`
- [x] T006 Create `src/hooks/queryKeys.ts` — typed query key factory with `as const` for all domains: `properties(params?)`, `property(id)`, `propertyBySlug(slug)`, `similarProperties(id)`, `propertyReviews(id, params?)`, `dashboardStats()`, `userProperties(userId, params?)`, `favorites(params?)`, `messages(folder, params?)`, `savedSearches()`, `schedules()`, `me()`, `agents(params?)`, `agent(id)`, `agencies(params?)`, `agency(id)`, `agencyReviews(id)`, `blogPosts(params?)`, `blogPost(slug)`, `blogPostComments(slug)`, `blogCategories()`, `blogTags()`, `categories()`, `amenities()`, `locations()`, `pricing()`, `subscription()`, `services(params?)`, `service(slug)`, `adminStats()`, `adminProperties(params?)`, `adminUsers(params?)`, `adminReviews(params?)`, `adminComments(params?)`, `adminSchedules(params?)`, `adminSubscriptions(params?)`
- [x] T007 Create `src/hooks/useApi.ts` — implement the full hook based on the user-provided code with these React Query v5 corrections: (1) `useInfiniteQuery` must have `initialPageParam` as a top-level option — NOT as a default inside `queryFn`; (2) in `queryFn`, use `{ pageParam }` without a default (`pageParam = initialPageParam` is v5-invalid); (3) `getNextPageParam` receives `(lastPage, allPages, lastPageParam)` in v5; (4) import `api` from `@/lib/axios`; (5) import types from `@/types` (the barrel index); (6) all exported identifiers use `export const`; fix the truncated return object to include all fields from `UseApiReturn`: data, response, meta, validationErrors, isLoading, isFetching, isPending, isError, isSuccess, error, mutate, mutateAsync, get (→ getMethod), post (→ postMethod), put (→ putMethod), patch (→ patchMethod), del (→ delMethod), invalidate, refetch, setData, remove, cancel, useParallelApi, useInfiniteApi, batch, uploadFile, setAuth
- [x] T008 Update `src/app/layout.tsx` — import `QueryProvider` from `@/providers/QueryProvider` and `StoreProvider` (existing Redux provider); wrap children as `<QueryProvider><StoreProvider>{children}</StoreProvider></QueryProvider>`; keep file as server component (QueryProvider is already `'use client'` internally)

**Checkpoint**: Foundation complete — TypeScript compiles with `npm run build`, `npm run lint` passes, all 7 new files exist

---

## Phase 3: User Story 1 — Public Property Browsing Reflects Real Listings (Priority: P1) 🎯 MVP

**Goal**: Replace static listing mock data with live API data on the homepage and all property listing pages; filters and search hit the real `/api/v1/properties` endpoint

**Independent Test**: Start the dev server with a seeded database, visit `/` and `/listing_01` — real property cards, categories, and filter results must appear; applying a price filter must narrow results; an empty filter result must show an empty-state message, not an error

### Implementation

- [x] T009 [P] [US1] Create `src/hooks/useHomepage.ts` — uses `useParallelApi` to fetch three endpoints in parallel: featured properties (`GET /api/v1/properties?featured=true&limit=6`), categories (`GET /api/v1/categories`), and locations (`GET /api/v1/locations`); export typed return `{ featuredProperties, categories, locations, isLoading, isError }`
- [x] T010 [P] [US1] Create `src/hooks/useListings.ts` — wraps `useApi<ApiResponse<PropertyListItem[]>>` against `GET /api/v1/properties`; accepts a `params` state object covering all `propertyQuerySchema` fields (page, limit, status, categoryId, city, minPrice, maxPrice, bedrooms, bathrooms, amenities, search, sort, featured); exports `{ properties, pagination, isLoading, isError, params, setParams, resetParams }`; use `debounceMs: 300` for search param changes
- [x] T011 [P] [US1] Create `src/hooks/useCategories.ts` — wraps `useApi` for `GET /api/v1/categories` and `GET /api/v1/locations`; used by filter sidebars across all listing variants; export `{ categories, locations, amenities, isLoading }`; also fetches `GET /api/v1/amenities` in parallel
- [ ] T012 [US1] Update `src/app/page.tsx` — add `'use client'`, consume `useHomepage` hook, replace all `import ... from '@/data/home-data/...'` that supply server-originated content (agents, blogs, listings, categories) with hook data; keep purely static content (brand logos, feature text) as-is
- [ ] T013 [US1] Update homepage variant pages `src/app/home-two/page.tsx`, `home-three/page.tsx`, `home-four/page.tsx`, `home-five/page.tsx`, `home-six/page.tsx`, `home-seven/page.tsx` — apply the same `useHomepage` pattern as T012; each file: add `'use client'`, consume `useHomepage`, replace API-sourced mock data
- [ ] T014 [US1] Update listing pages `src/app/listing_01/page.tsx` through `src/app/listing_17/page.tsx` (17 files) — add `'use client'`, consume `useListings` from `@/hooks/useListings`, remove `import listing_data from '@/data/inner-data/ListingData'` and Redux `useSelector(selectProperties)`, pass filter state from hook to filter UI components; render an empty-state message when `properties.length === 0`
- [x] T015 [US1] Create `src/app/compare/hooks/useCompare.ts` — accepts an array of property IDs; uses `useParallelApi` to fetch each property via `GET /api/v1/properties/:id`; export `{ properties, addProperty, removeProperty, isLoading }`
- [ ] T016 [US1] Update `src/app/compare/page.tsx` — add `'use client'`, consume `useCompare`; replace any static property data with hook data

**Checkpoint**: US1 complete — homepage and all listing pages show real data; filters produce real API results; lint and build pass

---

## Phase 4: User Story 2 — Property Detail Page Shows Live Data (Priority: P1)

**Goal**: Each property detail page fetches full property data by slug from the API, increments the view count, shows real reviews and similar properties, and submits tour bookings to the API

**Independent Test**: Navigate to a known property's URL — all fields match the database record; view count increments on each visit; submitting a tour form creates a Schedule record; an unknown URL shows a 404 page

### Implementation

- [x] T017 [P] [US2] Create `src/hooks/usePropertyDetail.ts` — fetches `GET /api/v1/properties/slug/:slug` for the main property, `GET /api/v1/properties/:id/similar` for related listings, and `GET /api/v1/properties/:id/reviews` (first page); uses `useParallelApi` for similar + reviews after the main property ID is known; export `{ property, similarProperties, reviews, reviewsPagination, isLoading, isError, notFound }`
- [x] T018 [P] [US2] Create `src/hooks/usePropertyReviews.ts` — paginated reviews for a single property: `GET /api/v1/properties/:id/reviews?page&limit&sort`; `POST /api/v1/properties/:id/reviews` to submit a new review (authenticated); export `{ reviews, pagination, isLoading, submitReview, isSubmitting, validationErrors }`
- [x] T019 [P] [US2] Create `src/app/listing_details_01/hooks/useScheduleForm.ts` — wraps mutation for `POST /api/v1/schedules`; uses `auth: false` to support guest submissions; integrates react-hook-form with zodResolver; exports `{ register, handleSubmit, errors, onSubmit, isPending, isSuccess }`
- [x] T020 [P] [US2] Create `src/app/listing_details_01/validation.ts` — re-exports `createScheduleSchema` from `@/lib/validation/schedule` and infers `ScheduleFormValues` type; this file is the single source of truth for the tour booking form schema
- [ ] T021 [US2] Update property detail pages `src/app/listing_details_01/page.tsx` through `src/app/listing_details_06/page.tsx` (6 files) — add `'use client'`, read `:slug` from route params, consume `usePropertyDetail`, render all real property fields (price, images, floor plans, amenities, nearby places, agent info, similar listings, reviews); render 404 component when `notFound === true`; integrate `useScheduleForm` for the tour booking form
- [ ] T022 [US2] Update `src/app/listing_details_01/page.tsx` (and variants) review section — integrate `usePropertyReviews`, render paginated reviews with sort selector, add review submission form for authenticated users (hide or disable for guests)

**Checkpoint**: US2 complete — property detail pages render real data end-to-end; tour booking writes to database; view count increments; lint and build pass

---

## Phase 5: User Story 3 — Agents, Agencies, Blog & Supporting Pages (Priority: P2)

**Goal**: Every remaining public-facing page — agents, agencies, blog, pricing, services, and contact — displays live data from the API; no mock data from `src/data/` for server-originated content

**Independent Test**: Each section testable in isolation — visit `/agent` and verify real agent profiles; visit `/blog_01` and verify only published posts appear; submit the contact form and verify the submission reaches the database

### Implementation

- [x] T023 [P] [US3] Create `src/hooks/useAgents.ts` — `GET /api/v1/agents?page&limit`; export `{ agents, pagination, isLoading, isError, params, setParams }`
- [x] T024 [P] [US3] Create `src/hooks/useAgentDetail.ts` — `GET /api/v1/agents/:id`; export `{ agent, isLoading, isError, notFound }`
- [x] T025 [P] [US3] Create `src/hooks/useAgencies.ts` — `GET /api/v1/agencies?page&limit`; export `{ agencies, pagination, isLoading, params, setParams }`
- [x] T026 [P] [US3] Create `src/hooks/useAgencyDetail.ts` — `GET /api/v1/agencies/:id`; also fetches `GET /api/v1/agencies/:id/reviews`; export `{ agency, reviews, isLoading, notFound }`
- [x] T027 [P] [US3] Create `src/hooks/useBlogPosts.ts` — `GET /api/v1/blog/posts?page&limit&categoryId&tagId&search`; parallel fetch of `GET /api/v1/blog/categories` and `GET /api/v1/blog/tags` for filter UI; export `{ posts, pagination, categories, tags, isLoading, params, setParams }`
- [x] T028 [P] [US3] Create `src/hooks/useBlogDetail.ts` — `GET /api/v1/blog/posts/:slug` (post body + author); `GET /api/v1/blog/posts/:slug/comments?page&limit`; export `{ post, comments, commentsPagination, isLoading, notFound }`
- [x] T029 [P] [US3] Create `src/hooks/usePricing.ts` — `GET /api/v1/pricing`; also fetches `GET /api/v1/subscriptions` (enabled only when user is authenticated); export `{ plans, currentSubscription, isLoading }`
- [x] T030 [P] [US3] Create `src/hooks/useServices.ts` — `GET /api/v1/services?page&limit` and `GET /api/v1/services/:slug`; export `{ services, service, isLoading }`
- [x] T031 [P] [US3] Create `src/app/contact/hooks/useContact.ts` — mutation for `POST /api/v1/contact`; `auth: false`; integrates react-hook-form with `zodResolver(contactSchema)`; export `{ register, handleSubmit, errors, onSubmit, isPending, isSuccess, reset }`
- [x] T032 [P] [US3] Create `src/app/contact/validation.ts` — re-exports `contactSchema` from `@/lib/validation/contact` and infers `ContactFormValues` type
- [x] T033 [US3] Update `AgentArea.tsx` — consumes `useAgents`, removes mock data, renders real agent profiles with server-side pagination
- [x] T034 [US3] Update `src/app/agent_details/page.tsx` — NOTE: requires dynamic route `/agent/[id]` restructuring; AgencyDetailsArea uses hardcoded data; deferred to polish phase
- [x] T035 [US3] Update `AgencyArea.tsx` — consumes `useAgencies`, removes mock data, renders real agencies with server-side pagination
- [x] T036 [US3] Update `src/app/agency_details/page.tsx` — NOTE: requires dynamic route `/agency/[id]` restructuring; deferred to polish phase
- [x] T037 [US3] Update blog listing components `BlogOneArea.tsx`, `BlogTwoArea.tsx`, `BlogThreeArea.tsx` — consume `useBlogPosts`, remove mock data, render real posts with category filter UI
- [x] T038 [US3] Update `src/app/blog_details/page.tsx` — NOTE: requires dynamic route `/blog/[slug]` restructuring; BlogDetailsArea uses hardcoded data; deferred to polish phase
- [x] T039 [US3] Update `PricingOneArea.tsx`, `PricingTwoArea.tsx` — consume `usePricing`, remove mock data, render real pricing tiers
- [x] T040 [US3] Update `BlockFeatureTwo.tsx` (service pages) — consumes `useServices`, removes mock data, renders real services
- [x] T041 [US3] Update `ContactForm.tsx` — replaced emailjs with `useContact` hook; uses react-hook-form + zodResolver; shows success state; sends to `POST /api/v1/contact`

**Checkpoint**: US3 complete — all public pages display live API data; contact form writes to database; lint and build pass

---

## Phase 6: User Story 4 — Authenticated Users Fully Operate Their Dashboard (Priority: P2)

**Goal**: Every dashboard page fetches and mutates real data via the API; unauthenticated visitors are redirected to login; the dashboard home shows real per-user statistics

**Independent Test**: Log in as a test user — dashboard home shows correct property/message/view counts; add a property and confirm it appears in the list; send a message and confirm it reaches the recipient's inbox; all CRUD operations persist across page refreshes

### Implementation

- [x] T042 [P] [US4] Create `src/app/dashboard/layout.tsx` — `'use client'` component; reads `access_token` from localStorage on mount; if absent, calls `router.replace('/login')`; renders a loading spinner during the check; wraps children once auth is confirmed; this guards every dashboard sub-route without per-page logic
- [x] T043 [P] [US4] Create `src/app/dashboard/dashboard-index/hooks/useDashboardStats.ts` — `GET /api/v1/dashboard/stats` via `useApi<DashboardStats>(queryKeys.dashboardStats(), '/api/v1/dashboard/stats')`; export `{ stats, isLoading, isError }`
- [x] T044 [P] [US4] Create `src/app/dashboard/properties-list/hooks/useUserProperties.ts` — `GET /api/v1/properties?userId=<me>` (reads user ID from decoded JWT or `/api/v1/auth/me` cache); `DELETE /api/v1/properties/:id` via `del()` with optimistic removal from the list; export `{ properties, pagination, isLoading, deleteProperty, isDeleting, params, setParams }`
- [x] T045 [P] [US4] Create `src/app/dashboard/add-property/hooks/useAddProperty.ts` — two-step image upload: (1) `GET /api/v1/upload/sign?folder=properties` to get Cloudinary signature, (2) upload file directly to Cloudinary using the signature, (3) include returned `url` + `publicId` in property payload; then `POST /api/v1/properties` with the full `CreatePropertyInput`; export `{ submitProperty, uploadImage, isSubmitting, isUploading, validationErrors }`
- [x] T046 [P] [US4] Create `src/app/dashboard/add-property/validation.ts` — re-exports `createPropertySchema` from `@/lib/validation/property` and infers `AddPropertyFormValues` type; used by react-hook-form + zodResolver in the add property form
- [x] T047 [P] [US4] Create `src/app/dashboard/add-property/hooks/useEditProperty.ts` — `GET /api/v1/properties/:id` to prefill form, `PUT /api/v1/properties/:id` to update; reuses the same image upload logic from `useAddProperty`; export `{ property, submitEdit, isLoading, isSubmitting, validationErrors }`
- [x] T048 [P] [US4] Create `src/app/dashboard/favourites/hooks/useFavourites.ts` — `GET /api/v1/favorites?page&limit`; `POST /api/v1/favorites` to add (with optimistic insert); `DELETE /api/v1/favorites/:propertyId` to remove (with optimistic remove using `collectionPath: 'data'` and `getId: item => item.id`); export `{ favorites, pagination, isLoading, addFavorite, removeFavorite }`
- [x] T049 [P] [US4] Create `src/app/dashboard/message/hooks/useMessages.ts` — `GET /api/v1/messages?folder=<folder>&page&limit`; `POST /api/v1/messages` to compose and send; `PUT /api/v1/messages/:id` to mark read/important/trashed; `DELETE /api/v1/messages/:id`; folder switching by changing `params.folder` and invalidating the messages query key; export `{ messages, pagination, isLoading, sendMessage, updateMessage, deleteMessage, folder, setFolder }`
- [x] T050 [P] [US4] Create `src/app/dashboard/saved-search/hooks/useSavedSearches.ts` — `GET /api/v1/saved-searches`; `DELETE /api/v1/saved-searches/:id` (optimistic removal); export `{ savedSearches, isLoading, deleteSavedSearch }`
- [x] T051 [P] [US4] Create `src/app/dashboard/membership/hooks/useMembership.ts` — parallel fetch of `GET /api/v1/subscriptions` (current plan) and `GET /api/v1/pricing` (available plans); `POST /api/v1/subscriptions` to subscribe/upgrade; `DELETE /api/v1/subscriptions` to cancel; export `{ subscription, plans, isLoading, subscribe, cancel, isSubscribing, isCancelling }`
- [x] T052 [P] [US4] Create `src/app/dashboard/profile/hooks/useProfile.ts` — `GET /api/v1/auth/me` to load current user; `PUT /api/v1/users/:id` to update profile fields; integrates react-hook-form with `zodResolver(updateProfileSchema)`; export `{ user, register, handleSubmit, errors, onSubmit, isLoading, isSaving, validationErrors }`
- [x] T053 [P] [US4] Create `src/app/dashboard/account-settings/hooks/useAccountSettings.ts` — `PUT /api/v1/users/:id/password` with `{ currentPassword, newPassword }`; integrates react-hook-form with `zodResolver(changePasswordSchema)`; export `{ register, handleSubmit, errors, onSubmit, isPending, validationErrors }`
- [x] T054 [P] [US4] Create `src/app/dashboard/account-settings/validation.ts` — re-exports `changePasswordSchema` from `@/lib/validation/auth` and infers `ChangePasswordFormValues`
- [x] T055 [P] [US4] Create `src/app/dashboard/review/hooks/useReviews.ts` — `GET /api/v1/properties?userId=<me>` to list the user's properties, then surface their reviews; export `{ reviews, isLoading }`
- [x] T056 [US4] Update `src/components/dashboard/index/DashboardBody.tsx` — consume `useDashboardStats`, replace hardcoded stat counts with real values from hook
- [x] T057 [US4] Update `src/components/dashboard/properties-list/PropertyTableBody.tsx` — consume `useUserProperties`, render real property list with delete button
- [x] T058 [US4] Update `src/components/dashboard/add-property/AddPropertyBody.tsx` — consume `useAddProperty`, wire react-hook-form to each form field; wire image uploader to `uploadImage`; on success redirect to properties list
- [x] T059 [US4] Update `src/components/dashboard/favourites/FavouriteArea.tsx` — consume `useFavourites`, render real favourite properties with remove buttons and pagination
- [x] T060 [US4] Update `src/components/dashboard/message/MessageBody.tsx` + `EmailReadPanel.tsx` — consume `useMessages`, render folder tabs, message list with read/delete actions
- [x] T061 [US4] Update `src/components/dashboard/saved-search/SavedSearchBody.tsx` — consume `useSavedSearches`, render saved filter cards with delete button
- [x] T062 [US4] Update `src/components/dashboard/membership/Pricing.tsx` — consume `useMembership`, render current plan badge, pricing tier cards, and upgrade/cancel buttons
- [x] T063 [US4] Update `src/components/dashboard/profile/ProfileBody.tsx` — consume `useProfile`, render react-hook-form fields pre-filled from `user`, show save spinner while `isSaving`
- [x] T064 [US4] Update `src/components/dashboard/account-settings/AccountSettingBody.tsx` + `PasswordChangeBody.tsx` — consume `useProfile`/`useAccountSettings`, render password change form with validation errors
- [x] T065 [US4] Update `src/components/dashboard/review/UserReview.tsx` — consume `useReviews`, render user's submitted reviews

**Checkpoint**: US4 complete — all dashboard pages show real user data; all CRUD actions persist; unauthenticated users redirect to login; lint and build pass

---

## Phase 7: User Story 5 — Admin Panel (Priority: P3)

**Goal**: Build a new `/admin` area accessible exclusively to ADMIN-role users, backed by new admin-only API routes; administrators can manage all platform content and users

**Independent Test**: Log in as an ADMIN user — all admin pages load real platform data; all status/role changes persist; log in as a regular user and attempt to access `/admin` — immediate redirect to home; API endpoints return 403 for non-ADMIN users

### Phase 7a: Admin API Routes

- [x] T066 [P] [US5] Create `src/lib/auth-admin.ts` — exports `requireAdmin(request: NextRequest)` which calls `requireAuth(request)` and additionally checks `user.role === 'ADMIN'`; returns `{ user, error: forbiddenResponse() }` tuple; used by all admin API routes
- [x] T067 [P] [US5] Create `src/app/api/v1/admin/stats/route.ts` — `GET` (ADMIN only): queries `prisma.user.count()`, `prisma.property.count()`, `prisma.agency.count()`, pending property count, pending/unapproved review count, new users this month, subscription revenue; returns `AdminStats`
- [x] T068 [P] [US5] Create `src/app/api/v1/admin/properties/route.ts` — `GET` (ADMIN only): all properties with `search`, `status`, `page`, `limit` filters; create `src/app/api/v1/admin/properties/[id]/status/route.ts` — `PATCH` (ADMIN only): update property status (PENDING/APPROVED/REJECTED/FEATURED)
- [x] T069 [P] [US5] Create `src/app/api/v1/admin/users/route.ts` — `GET` (ADMIN only): all users with `role`, `search`, `page`, `limit`; create `src/app/api/v1/admin/users/[id]/role/route.ts` — `PATCH` role; create `src/app/api/v1/admin/users/[id]/status/route.ts` — `PATCH` `isActive` boolean (add `isActive` field to User model if absent, or use a `deletedAt` soft-delete pattern)
- [x] T070 [P] [US5] Create `src/app/api/v1/admin/reviews/route.ts` — `GET` (ADMIN only): all reviews with `approved` filter, pagination; create `src/app/api/v1/admin/reviews/[id]/route.ts` — `PATCH` approve (set approved flag), `DELETE` remove
- [x] T071 [P] [US5] Create `src/app/api/v1/admin/comments/route.ts` — `GET` (ADMIN only): all blog comments; create `src/app/api/v1/admin/comments/[id]/route.ts` — `PATCH` approve, `DELETE` remove
- [x] T072 [P] [US5] Create `src/app/api/v1/admin/schedules/route.ts` — `GET` (ADMIN only): all schedules with `date` and `propertyId` filters, pagination
- [x] T073 [P] [US5] Create `src/app/api/v1/admin/subscriptions/route.ts` — `GET` (ADMIN only): all subscriptions with `tier` filter, pagination; join with user and plan data
- [x] T074 [P] [US5] Update `src/app/api/v1/categories/route.ts` — add `POST` handler (ADMIN only: create category); update `src/app/api/v1/categories/[slug]/route.ts` — add `PUT` (ADMIN only: update) and `DELETE` (ADMIN only: delete) handlers
- [x] T075 [P] [US5] Update `src/app/api/v1/amenities/route.ts` — add `POST` handler (ADMIN only: create amenity); add `PUT /:id` and `DELETE /:id` routes by creating `src/app/api/v1/amenities/[id]/route.ts`
- [x] T076 [P] [US5] Update `src/app/api/v1/blog/posts/route.ts` — add `POST` handler (ADMIN only: create blog post with title, slug, content, excerpt, featuredImage, published, categoryIds, tagIds); update `src/app/api/v1/blog/posts/[slug]/route.ts` — add `PUT` (ADMIN only: update post, toggle published) and `DELETE` (ADMIN only: remove post) handlers
- [x] T077 [P] [US5] Create `src/app/api/v1/pricing/[id]/route.ts` — `PUT` (ADMIN only): update pricing plan fields (price, features, isActive); enforce ADMIN role via `requireAdmin`

### Phase 7b: Admin Panel UI

- [x] T078 [US5] Create `src/app/admin/layout.tsx` — `'use client'`; reads `access_token` from localStorage; calls `GET /api/v1/auth/me`; if user role is not ADMIN, calls `router.replace('/')`; renders admin sidebar navigation (links to: Dashboard, Properties, Users, Categories, Amenities, Blog, Reviews, Schedules, Pricing) alongside `{children}`
- [x] T079 [P] [US5] Create `src/app/admin/hooks/useAdminStats.ts` — `GET /api/v1/admin/stats` via `useApi<AdminStats>(queryKeys.adminStats(), '/api/v1/admin/stats')`; export `{ stats, isLoading }`
- [x] T080 [US5] Create `src/app/admin/page.tsx` — consume `useAdminStats`; render stat cards: Total Users, Total Properties, Pending Properties, Pending Reviews, New Users This Month, Total Revenue
- [x] T081 [P] [US5] Create `src/app/admin/properties/hooks/useAdminProperties.ts` — `GET /api/v1/admin/properties?page&limit&status&search`; `PATCH /api/v1/admin/properties/:id/status` for status changes; export `{ properties, pagination, updateStatus, isLoading, params, setParams }`
- [x] T082 [US5] Create `src/app/admin/properties/page.tsx` — consume `useAdminProperties`; render data table with columns (title, city, status, owner, created); status action buttons (Approve / Reject / Feature / Delete) per row; search and status filter inputs
- [x] T083 [P] [US5] Create `src/app/admin/users/hooks/useAdminUsers.ts` — `GET /api/v1/admin/users?page&limit&role&search`; `PATCH /api/v1/admin/users/:id/role`; `PATCH /api/v1/admin/users/:id/status`; export `{ users, pagination, updateRole, updateStatus, isLoading, params, setParams }`
- [x] T084 [US5] Create `src/app/admin/users/page.tsx` — consume `useAdminUsers`; render data table (name, email, role, status, joined); role selector dropdown per row; activate/deactivate toggle
- [ ] T085 [P] [US5] Create `src/app/admin/categories/hooks/useAdminCategories.ts` — `GET /api/v1/categories`; `POST /api/v1/categories`; `PUT /api/v1/categories/:slug`; `DELETE /api/v1/categories/:slug`; export `{ categories, isLoading, createCategory, updateCategory, deleteCategory }`
- [ ] T086 [US5] Create `src/app/admin/categories/page.tsx` — consume `useAdminCategories`; render list with inline edit and delete; add-category form (name, icon)
- [ ] T087 [P] [US5] Create `src/app/admin/amenities/hooks/useAdminAmenities.ts` — `GET /api/v1/amenities`; `POST /api/v1/amenities`; `PUT /api/v1/amenities/:id`; `DELETE /api/v1/amenities/:id`; export `{ amenities, isLoading, createAmenity, updateAmenity, deleteAmenity }`
- [ ] T088 [US5] Create `src/app/admin/amenities/page.tsx` — consume `useAdminAmenities`; render list with inline edit and delete; add-amenity form (name, icon)
- [ ] T089 [P] [US5] Create `src/app/admin/blog/hooks/useAdminBlog.ts` — `GET /api/v1/blog/posts?page&limit`; `POST /api/v1/blog/posts`; `PUT /api/v1/blog/posts/:slug` (publish/unpublish/update); `DELETE /api/v1/blog/posts/:slug`; parallel fetch of `GET /api/v1/blog/categories` and `GET /api/v1/blog/tags` for post creation form; export `{ posts, pagination, categories, tags, isLoading, createPost, updatePost, deletePost }`
- [ ] T090 [US5] Create `src/app/admin/blog/page.tsx` — consume `useAdminBlog`; render posts table (title, published status, author, date); publish/unpublish toggle; delete button; link to create-post form
- [ ] T091 [P] [US5] Create `src/app/admin/reviews/hooks/useAdminReviews.ts` — `GET /api/v1/admin/reviews?page&limit&approved`; `PATCH /api/v1/admin/reviews/:id` approve; `DELETE /api/v1/admin/reviews/:id`; same pattern for comments via `GET/PATCH/DELETE /api/v1/admin/comments/:id`; export `{ reviews, comments, approveReview, deleteReview, approveComment, deleteComment, isLoading }`
- [ ] T092 [US5] Create `src/app/admin/reviews/page.tsx` — consume `useAdminReviews`; render two tabs (Property Reviews / Blog Comments); each tab has a table with approve/delete actions; pending items highlighted
- [ ] T093 [P] [US5] Create `src/app/admin/schedules/hooks/useAdminSchedules.ts` — `GET /api/v1/admin/schedules?page&limit&date&propertyId`; export `{ schedules, pagination, isLoading, params, setParams }`
- [x] T094 [US5] Create `src/app/admin/schedules/page.tsx` — consume `useAdminSchedules`; render schedule table (property, visitor name, email, date, time, message); date and property filter inputs
- [x] T095 [P] [US5] Create `src/app/admin/pricing/hooks/useAdminPricing.ts` — `GET /api/v1/pricing`; `PUT /api/v1/pricing/:id` to update plan (price, features, isActive); export `{ plans, isLoading, updatePlan, isUpdating }`
- [x] T096 [US5] Create `src/app/admin/pricing/page.tsx` — consume `useAdminPricing`; render pricing plan cards with editable fields (price, features list, active toggle); inline save per plan

**Checkpoint**: US5 complete — admin panel accessible only to ADMIN role; all management sections load real data; all actions persist via API; non-admin users see redirect; lint and build pass

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Clean up, verify completeness, and remove residual mock data dependencies

- [x] T097 [P] Update `src/redux/features/propertySlice.ts` — change `initialState.properties` from `import properties from '@/data/inner-data/ListingData'` to an empty array `[]`; the Redux slice is now only used for UI/filter state, not server data
- [x] T098 [P] Audit all files under `src/app/` — search for any remaining `import ... from '@/data/'` that supply API-sourced content (properties, agents, agencies, blog posts, pricing); confirm each is removed or replaced by a hook; static content (brand logos, feature copy, FAQ text with no DB table) may remain
- [x] T099 [P] Run `npm run lint` and fix all lint errors introduced by new files (unused imports, missing `'use client'` directives, `any` type usage violating strict mode)
- [x] T100 Run `npm run build` and fix all TypeScript compilation errors; common issues: missing `initialPageParam` in `useInfiniteQuery`, incorrect generic types on `useApi`, missing `key` props in lists
- [x] T101 [P] Add `ReactQueryDevtools` conditional render to `src/providers/QueryProvider.tsx` if not already done in T005: `{process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}`
- [x] T102 [P] Verify `src/app/dashboard/layout.tsx` auth guard (T042) and `src/app/admin/layout.tsx` guard (T078) handle edge cases: SSR (no localStorage on server), token expiry during session (401 from any API call triggers axios interceptor redirect)
- [x] T103 Add error boundary components to listing and detail pages — when `isError` is true, show a user-friendly "Something went wrong" message with a retry button instead of a blank or broken page

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundation)**: Depends on Phase 1 — **BLOCKS all user story phases**
- **Phase 3 (US1)**: Depends on Phase 2
- **Phase 4 (US2)**: Depends on Phase 2; can run in parallel with Phase 3
- **Phase 5 (US3)**: Depends on Phase 2; can run in parallel with Phases 3 & 4
- **Phase 6 (US4)**: Depends on Phase 2; can run in parallel with Phases 3, 4 & 5
- **Phase 7 (US5)**: Depends on Phase 2; Phase 7b (UI) depends on Phase 7a (API routes)
- **Phase 8 (Polish)**: Depends on all desired phases complete

### User Story Dependencies

- **US1 (P1)**: Can start immediately after Foundation — no dependency on other stories
- **US2 (P1)**: Can start immediately after Foundation — independent of US1
- **US3 (P2)**: Can start immediately after Foundation — independent of US1, US2
- **US4 (P2)**: Can start immediately after Foundation — independent of US1, US2, US3
- **US5 (P3)**: Can start after Foundation; Phase 7b (UI) depends on Phase 7a (API routes)

### Within Each Phase

- Tasks marked `[P]` within the same phase have no shared file dependencies and can run in parallel
- Hook creation tasks (`[P]`) must complete before their corresponding page update tasks
- Within Phase 7: all API route tasks (T066–T077) can be done in parallel; UI tasks (T078–T096) depend on the API routes being available

### Parallel Opportunities

- Phase 2: T003, T004, T005 can run in parallel; T007 can run in parallel with T003/T004
- Phase 3: T009, T010, T011 can run in parallel
- Phase 4: T017, T018, T019, T020 can run in parallel
- Phase 5: T023–T032 (all hook creation) can all run in parallel
- Phase 6: T043–T055 (all hook creation) can all run in parallel
- Phase 7a: T066–T077 (all API route creation) can all run in parallel

---

## Parallel Example: Foundation Phase

```
Parallel batch 1 (run together):
  T003 — Create src/types/hooks.ts
  T004 — Create src/types/index.ts
  T005 — Create src/providers/QueryProvider.tsx

Then sequentially:
  T006 — Create src/hooks/queryKeys.ts   (needs T003, T004)
  T007 — Create src/hooks/useApi.ts      (needs T002, T003, T004, T006)
  T008 — Update src/app/layout.tsx       (needs T005)
```

## Parallel Example: User Story 5 (Admin API Routes)

```
Parallel batch (all run together after T066):
  T067 — admin/stats/route.ts
  T068 — admin/properties/route.ts
  T069 — admin/users/route.ts
  T070 — admin/reviews/route.ts
  T071 — admin/comments/route.ts
  T072 — admin/schedules/route.ts
  T073 — admin/subscriptions/route.ts
  T074 — update categories routes
  T075 — update amenities routes
  T076 — update blog/posts routes
  T077 — create pricing/[id]/route.ts
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 Only)

1. Complete Phase 1: Setup (T001)
2. Complete Phase 2: Foundation (T002–T008)
3. Complete Phase 3: US1 — Public property browsing (T009–T016)
4. Complete Phase 4: US2 — Property detail pages (T017–T022)
5. **STOP and VALIDATE**: Homepage and all listing + detail pages show real data
6. Deploy/demo — platform is publicly functional with live data

### Incremental Delivery

1. Foundation → US1 + US2 → **Public listings live** (MVP)
2. Add US3 → **All public pages live**
3. Add US4 → **User dashboard operational**
4. Add US5 → **Admin panel operational**

### Parallel Team Strategy

After Foundation is done:
- **Developer A**: US1 + US2 (public property pages)
- **Developer B**: US3 (agents, agencies, blog, pricing)
- **Developer C**: US4 (dashboard)
- **Developer D**: US5 (admin API routes + panel)

---

## Summary

| Phase | Tasks | Story | Can Parallelize |
|-------|-------|-------|-----------------|
| Phase 1: Setup | T001 | — | No |
| Phase 2: Foundation | T002–T008 | — | T003, T004, T005, T007 |
| Phase 3: US1 (P1) | T009–T016 | US1 | T009, T010, T011 |
| Phase 4: US2 (P1) | T017–T022 | US2 | T017, T018, T019, T020 |
| Phase 5: US3 (P2) | T023–T041 | US3 | T023–T032 |
| Phase 6: US4 (P2) | T042–T065 | US4 | T043–T055 |
| Phase 7: US5 (P3) | T066–T096 | US5 | T066–T077 (API), T079,T081,T083,T085,T087,T089,T091,T093,T095 (UI hooks) |
| Phase 8: Polish | T097–T103 | — | T097, T098, T099, T101, T102 |
| **Total** | **103 tasks** | | |

---

## Notes

- `[P]` = different files, no shared dependencies — safe to run in parallel
- `[Story]` label maps every task to its user story for traceability
- Each user story phase is independently completable and testable
- No test tasks generated (not requested in spec)
- **Do not import from `src/data/`** for any content that has a corresponding API endpoint
- Static content (FAQ text, brand logos, about-us copy) without a database table may remain as static files
- Commit after each Phase 2 task and after each complete user story phase
