# Tasks: EstateVista Backend API

**Input**: Design documents from `/specs/001-backend-api-setup/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api-endpoints.md

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Project Initialization)

**Purpose**: Install dependencies, configure tooling, create shared infrastructure files

- [ ] T001 Install backend dependencies (prisma, @prisma/client, bcrypt, @types/bcrypt, jsonwebtoken, @types/jsonwebtoken, cloudinary, zod, next-auth, @auth/prisma-adapter) via pnpm
- [ ] T002 Create environment variables file `.env.example` with DATABASE_URL, JWT_SECRET, JWT_EXPIRES_IN, NEXTAUTH_SECRET, NEXTAUTH_URL, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET placeholders
- [ ] T003 Create API response types file at `src/types/api.ts` with the user-provided ApiResponse, ValidationError, ResponseMeta, PaginationMeta, SuccessResponse, ErrorResponse, HttpStatusCode, and ApiErrorCode types
- [ ] T004 [P] Create Prisma client singleton at `src/lib/prisma.ts` using arrow function + named export pattern per constitution
- [ ] T005 [P] Create standardized API response helper at `src/lib/api-response.ts` with arrow function builders: successResponse, errorResponse, paginatedResponse, validationErrorResponse — all returning ApiResponse<T> structure
- [ ] T006 [P] Create Cloudinary configuration helper at `src/lib/cloudinary.ts` with arrow function exports for cloudinary config and signed upload parameter generation
- [ ] T007 Create full Prisma schema at `prisma/schema.prisma` with all 18 entities (User, Property, PropertyImage, FloorPlan, NearbyPlace, Category, Amenity, PropertyAmenity, Agent, Agency, Review, Favorite, SavedSearch, Message, BlogPost, BlogCategory, BlogTag, BlogPostTag, Comment, Schedule, PricingPlan, Service, PropertyView) per data-model.md — include all enums (Role, PropertyStatus, PricingTier), relations, unique constraints, and indexes
- [ ] T008 Run initial Prisma migration via `pnpm prisma migrate dev --name init` to create database tables

**Checkpoint**: Database schema created, shared utilities ready. All subsequent phases can reference Prisma types and API response helpers.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Auth infrastructure and seed data that ALL user stories depend on

**CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T009 Create shared Zod validation schemas at `src/lib/validation/common.ts` with paginationSchema (page, limit), uuidSchema, and slugSchema using arrow function exports
- [ ] T010 [P] Create auth validation schemas at `src/lib/validation/auth.ts` with registerSchema (name, email, password) and loginSchema (email, password) using Zod
- [ ] T011 [P] Create property validation schemas at `src/lib/validation/property.ts` with createPropertySchema, updatePropertySchema, and propertyQuerySchema (all filter/sort params) using Zod
- [ ] T012 [P] Create message validation schemas at `src/lib/validation/message.ts` with createMessageSchema and messageQuerySchema using Zod
- [ ] T013 [P] Create blog validation schemas at `src/lib/validation/blog.ts` with createCommentSchema and blogQuerySchema using Zod
- [ ] T014 [P] Create review validation schemas at `src/lib/validation/review.ts` with createReviewSchema using Zod
- [ ] T015 Create JWT auth helper at `src/lib/auth.ts` with arrow function exports: generateToken, verifyToken, hashPassword, comparePassword, and getAuthUser middleware that extracts user from Authorization Bearer header
- [ ] T016 Create database seed script at `prisma/seed.ts` that transforms all existing static data from src/data/ (ListingData, AgentData, AgecyData, BlogData, PricingData, ServiceData, CategoryData) into database records using upsert — map StaticImageData to placeholder URLs from /public/ paths. Configure seed command in package.json
- [ ] T017 Run database seed via `pnpm prisma db seed` and verify data in Prisma Studio

**Checkpoint**: Foundation ready — auth helpers, validation schemas, and seed data all in place. User story implementation can begin.

---

## Phase 3: User Story 1 - Property Browsing & Search (Priority: P1) MVP

**Goal**: Visitors can browse, search, filter, sort, and paginate properties; view full property details with images, amenities, and similar listings.

**Independent Test**: Visit `/api/v1/properties` with various query params, view `/api/v1/properties/:id` for full details.

### Implementation for User Story 1

- [ ] T018 [US1] Implement GET /api/v1/properties (list with filtering, sorting, pagination) at `src/app/api/v1/properties/route.ts` — support all query params: page, limit, status, categoryId, city, minPrice, maxPrice, bedrooms, bathrooms, amenities, search, sort, featured. Return paginated ApiResponse with PaginationMeta
- [ ] T019 [US1] Implement GET /api/v1/properties/:id (single property with all relations) at `src/app/api/v1/properties/[id]/route.ts` — include images, amenities, floorPlans, nearbyPlaces, agent, category. Increment viewCount and create PropertyView record
- [ ] T020 [US1] Implement GET /api/v1/properties/:id/similar at `src/app/api/v1/properties/[id]/similar/route.ts` — find properties in same category and similar price range, exclude current property, limit 6
- [ ] T021 [P] [US1] Implement GET /api/v1/categories (list all with property counts) at `src/app/api/v1/categories/route.ts`
- [ ] T022 [P] [US1] Implement GET /api/v1/categories/:slug at `src/app/api/v1/categories/[slug]/route.ts` — return category with paginated properties
- [ ] T023 [P] [US1] Implement GET /api/v1/amenities (list all) at `src/app/api/v1/amenities/route.ts`
- [ ] T024 [P] [US1] Implement GET /api/v1/services (list active services ordered by `order`) and GET /api/v1/services/:slug at `src/app/api/v1/services/route.ts` and `src/app/api/v1/services/[slug]/route.ts`
- [ ] T025 [P] [US1] Implement GET /api/v1/pricing (list active pricing plans) at `src/app/api/v1/pricing/route.ts`

**Checkpoint**: Property browsing fully functional — visitors can search, filter, sort, paginate, and view details. MVP deliverable.

---

## Phase 4: User Story 2 - User Registration & Authentication (Priority: P2)

**Goal**: Users can register, log in, get their profile, update profile and password.

**Independent Test**: POST to `/api/v1/auth/register`, POST to `/api/v1/auth/login`, GET `/api/v1/auth/me` with token, PUT `/api/v1/users/:id`.

### Implementation for User Story 2

- [ ] T026 [US2] Implement POST /api/v1/auth/register at `src/app/api/v1/auth/register/route.ts` — validate with registerSchema, hash password with bcrypt, create user, return JWT token + user data in ApiResponse
- [ ] T027 [US2] Implement POST /api/v1/auth/login at `src/app/api/v1/auth/login/route.ts` — validate credentials, compare password hash, return JWT token + user data in ApiResponse
- [ ] T028 [US2] Implement POST /api/v1/auth/refresh at `src/app/api/v1/auth/refresh/route.ts` — verify existing token, issue new token
- [ ] T029 [US2] Implement GET /api/v1/auth/me at `src/app/api/v1/auth/me/route.ts` — extract user from JWT, return full user profile (exclude password)
- [ ] T030 [US2] Implement GET /api/v1/users/:id (public profile) at `src/app/api/v1/users/[id]/route.ts` — return public fields only (no email/password)
- [ ] T031 [US2] Implement PUT /api/v1/users/:id (update profile) at `src/app/api/v1/users/[id]/route.ts` — auth required, own profile only, support name, bio, phone, avatar, socialLinks, address, city, country, zipCode
- [ ] T032 [US2] Implement PUT /api/v1/users/:id/password at `src/app/api/v1/users/[id]/password/route.ts` — auth required, verify current password, hash new password

**Checkpoint**: Authentication fully functional — users can register, log in, view and update profile.

---

## Phase 5: User Story 3 - Property Management (Priority: P3)

**Goal**: Authenticated users can create, edit, and delete their own property listings with images.

**Independent Test**: Login, POST to `/api/v1/properties` to create, PUT to update, DELETE to remove. POST to `/api/v1/upload/sign` for image upload signature.

### Implementation for User Story 3

- [ ] T033 [US3] Implement POST /api/v1/properties (create) at `src/app/api/v1/properties/route.ts` — auth required, validate with createPropertySchema, auto-generate slug, create property with nested images, floorPlans, nearbyPlaces, and amenity connections in a single Prisma transaction
- [ ] T034 [US3] Implement PUT /api/v1/properties/:id (update) at `src/app/api/v1/properties/[id]/route.ts` — auth required, owner-only authorization check, validate with updatePropertySchema, support partial updates including image/amenity changes
- [ ] T035 [US3] Implement DELETE /api/v1/properties/:id at `src/app/api/v1/properties/[id]/route.ts` — auth required, owner-only, cascade delete images/floorPlans/nearbyPlaces/amenity connections/favorites/schedules
- [ ] T036 [US3] Implement POST /api/v1/upload/sign at `src/app/api/v1/upload/sign/route.ts` — auth required, generate Cloudinary signed upload params with folder and resourceType options
- [ ] T037 [US3] Implement POST /api/v1/schedules (book viewing) and GET /api/v1/schedules (list for property owner) at `src/app/api/v1/schedules/route.ts` — POST is public (guests allowed), GET is auth required (shows schedules for user's properties)

**Checkpoint**: Property management fully functional — users can create, edit, delete listings and upload images via Cloudinary.

---

## Phase 6: User Story 4 - Favorites & Saved Searches (Priority: P4)

**Goal**: Authenticated users can save properties to favorites and save search filter configurations.

**Independent Test**: Login, POST `/api/v1/favorites` to save a property, GET `/api/v1/favorites` to list, DELETE to remove. Same for saved searches.

### Implementation for User Story 4

- [ ] T038 [US4] Implement GET /api/v1/favorites (list user's favorites with pagination) and POST /api/v1/favorites (add to favorites, idempotent) at `src/app/api/v1/favorites/route.ts` — auth required, return favorited properties with full property data
- [ ] T039 [US4] Implement DELETE /api/v1/favorites/:propertyId at `src/app/api/v1/favorites/[propertyId]/route.ts` — auth required, remove from favorites
- [ ] T040 [US4] Implement GET /api/v1/saved-searches (list) and POST /api/v1/saved-searches (create) at `src/app/api/v1/saved-searches/route.ts` — auth required, store filter config as JSON
- [ ] T041 [US4] Implement DELETE /api/v1/saved-searches/:id at `src/app/api/v1/saved-searches/[id]/route.ts` — auth required, owner-only

**Checkpoint**: Favorites and saved searches fully functional.

---

## Phase 7: User Story 5 - Messaging System (Priority: P5)

**Goal**: Authenticated users can send, receive, and read messages with inbox folder organization.

**Independent Test**: Login as two users, send message from one to another, check inbox, open message to mark as read.

### Implementation for User Story 5

- [ ] T042 [US5] Implement GET /api/v1/messages (inbox with folder filtering: all/read/unread, pagination) and POST /api/v1/messages (send message) at `src/app/api/v1/messages/route.ts` — auth required, validate with createMessageSchema, include sender info in list response
- [ ] T043 [US5] Implement GET /api/v1/messages/:id (read single, auto-mark as read for receiver) and DELETE /api/v1/messages/:id at `src/app/api/v1/messages/[id]/route.ts` — auth required, sender or receiver only

**Checkpoint**: Messaging fully functional — users can send, receive, read, and delete messages.

---

## Phase 8: User Story 6 - Agent & Agency Directory (Priority: P6)

**Goal**: Visitors can browse agents and agencies; authenticated users can review agencies.

**Independent Test**: GET `/api/v1/agents` and `/api/v1/agencies` for listings, POST review to `/api/v1/agencies/:id/reviews`.

### Implementation for User Story 6

- [ ] T044 [US6] Implement GET /api/v1/agents (paginated list with user info and listing counts) and GET /api/v1/agents/:id (agent profile with properties and agency) at `src/app/api/v1/agents/route.ts` and `src/app/api/v1/agents/[id]/route.ts`
- [ ] T045 [US6] Implement GET /api/v1/agencies (paginated list with ratings) and GET /api/v1/agencies/:id (details with agents, properties, reviews) at `src/app/api/v1/agencies/route.ts` and `src/app/api/v1/agencies/[id]/route.ts`
- [ ] T046 [US6] Implement GET /api/v1/agencies/:id/reviews (paginated, sortable by newest/highest/lowest) and POST /api/v1/agencies/:id/reviews (submit review, auth required, one per user per agency) at `src/app/api/v1/agencies/[id]/reviews/route.ts` — validate with createReviewSchema, update agency averageRating and reviewCount

**Checkpoint**: Agent and agency directory fully functional with reviews.

---

## Phase 9: User Story 7 - Blog & Content Management (Priority: P7)

**Goal**: Visitors can browse blog posts with category/tag filters; authenticated users can comment.

**Independent Test**: GET `/api/v1/blog/posts`, GET by slug, POST comment with auth.

### Implementation for User Story 7

- [ ] T047 [US7] Implement GET /api/v1/blog/posts (paginated, filterable by category/tag/search) and GET /api/v1/blog/posts/:slug (single post with comments, author, tags) at `src/app/api/v1/blog/posts/route.ts` and `src/app/api/v1/blog/posts/[slug]/route.ts`
- [ ] T048 [P] [US7] Implement GET /api/v1/blog/categories (with post counts) and GET /api/v1/blog/tags (with post counts) at `src/app/api/v1/blog/categories/route.ts` and `src/app/api/v1/blog/tags/route.ts`
- [ ] T049 [US7] Implement POST /api/v1/blog/posts/:slug/comments (add comment, auth required) at `src/app/api/v1/blog/posts/[slug]/comments/route.ts` — validate with createCommentSchema

**Checkpoint**: Blog system fully functional with categories, tags, and comments.

---

## Phase 10: User Story 8 - Dashboard Analytics (Priority: P8)

**Goal**: Authenticated users see dashboard stats: property views, listing counts, favorites, messages.

**Independent Test**: Login, GET `/api/v1/dashboard/stats` and verify aggregated data.

### Implementation for User Story 8

- [ ] T050 [US8] Implement GET /api/v1/dashboard/stats at `src/app/api/v1/dashboard/stats/route.ts` — auth required, aggregate: totalProperties (user's), totalViews (sum of viewCount on user's properties), totalFavorites (count of favorites on user's properties), totalMessages, unreadMessages, recentViews (daily view counts from PropertyView for last 7 days)

**Checkpoint**: Dashboard analytics fully functional.

---

## Phase 11: Contact & Remaining Endpoints

**Purpose**: Public contact form endpoint

- [ ] T051 Implement POST /api/v1/contact at `src/app/api/v1/contact/route.ts` — public endpoint, validate name/email/subject/message with Zod, store as a Message or log (no auth required)

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Final quality pass across all stories

- [ ] T052 Add database indexes to `prisma/schema.prisma` for frequently queried fields: Property(city, status, price, categoryId, userId, slug), BlogPost(slug, categoryId, authorId), User(email), Agency(slug), and run migration
- [ ] T053 Verify all API endpoints return correct HTTP status codes per contracts (200, 201, 400, 401, 403, 404, 409, 422, 500) and all responses use the standardized ApiResponse<T> format
- [ ] T054 Add global error handling: create a shared `withErrorHandler` wrapper in `src/lib/api-response.ts` that catches unexpected errors and returns a consistent 500 ApiResponse with ApiErrorCode.INTERNAL_ERROR
- [ ] T055 Run full end-to-end verification: register user, login, create property with images, search properties, add to favorites, save search, send message, post review, post blog comment, check dashboard stats — verify all responses match contract format

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3-10 (User Stories)**: All depend on Phase 2 completion
  - US1 (Properties): Independent — can start first
  - US2 (Auth): Independent — can run parallel with US1
  - US3 (Property Mgmt): Depends on US2 (needs auth)
  - US4 (Favorites): Depends on US2 (needs auth)
  - US5 (Messaging): Depends on US2 (needs auth)
  - US6 (Agents/Agencies): Independent for GET; POST reviews depend on US2
  - US7 (Blog): Independent for GET; POST comments depend on US2
  - US8 (Dashboard): Depends on US1 (property views), US2 (auth)
- **Phase 11 (Contact)**: Independent after Phase 2
- **Phase 12 (Polish)**: Depends on all user stories

### Within Each User Story

- Validation schemas (Phase 2) before route handlers
- GET endpoints before POST/PUT/DELETE endpoints
- Core implementation before integration

### Parallel Opportunities

- T004, T005, T006 can run in parallel (different files)
- T010, T011, T012, T013, T014 can run in parallel (validation schemas)
- T021, T022, T023, T024, T025 can run in parallel (read-only endpoints)
- US1 and US2 can run in parallel after Phase 2
- US4, US5 can run in parallel after US2
- US6 GET and US7 GET can run parallel with US1

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1 (Property Browsing)
4. **STOP and VALIDATE**: Test property listing, filtering, details
5. Deploy/demo if ready — visitors can browse properties

### Incremental Delivery

1. Setup + Foundational → Foundation ready
2. US1 (Property Browsing) → MVP — visitors can browse
3. US2 (Auth) → Users can register/login
4. US3 (Property Mgmt) → Users can list properties
5. US4 (Favorites) → Users can save properties
6. US5 (Messaging) → Users can communicate
7. US6 (Agents/Agencies) → Directory with reviews
8. US7 (Blog) → Content management
9. US8 (Dashboard) → Analytics
10. Polish → Production ready

---

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- All API responses MUST use the user-provided ApiResponse<T> types
- All route handlers use arrow functions per constitution
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
