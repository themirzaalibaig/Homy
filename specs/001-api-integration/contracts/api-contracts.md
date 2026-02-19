# API Contracts

**Date**: 2026-02-20 | **Base URL**: `/api/v1`

All responses follow the `ApiResponse<T>` envelope:
```json
{ "success": true, "message": "...", "data": <T>, "meta": { "pagination": {...} }, "timestamp": "..." }
```

Paginated list endpoints accept `?page=1&limit=12` and return `meta.pagination`.

---

## Auth

| Method | Path | Auth | Body / Params | Returns |
|--------|------|------|---------------|---------|
| POST | `/auth/register` | — | `{ name, email, password }` | `{ user, token }` |
| POST | `/auth/login` | — | `{ email, password }` | `{ user, token }` |
| GET  | `/auth/me` | Bearer | — | `User` |
| POST | `/auth/refresh` | Bearer | — | `{ token }` |
| POST | `/auth/forgot-password` | — | `{ email }` | `{ message }` |

---

## Properties

| Method | Path | Auth | Body / Params | Returns |
|--------|------|------|---------------|---------|
| GET  | `/properties` | — | `?page&limit&status&categoryId&city&minPrice&maxPrice&bedrooms&bathrooms&amenities&search&sort&featured&userId&type&minSqft&maxSqft` | `PropertyListItem[]` + pagination |
| POST | `/properties` | Bearer | `CreatePropertyInput` | `PropertyDetail` |
| GET  | `/properties/:id` | — | — | `PropertyDetail` |
| PUT  | `/properties/:id` | Bearer (owner) | `UpdatePropertyInput` | `PropertyDetail` |
| DELETE | `/properties/:id` | Bearer (owner/admin) | — | `{ message }` |
| GET  | `/properties/:id/reviews` | — | `?page&limit&sort` | `PropertyReview[]` + pagination |
| POST | `/properties/:id/reviews` | Bearer | `{ rating, title?, comment }` | `PropertyReview` |
| GET  | `/properties/:id/similar` | — | — | `PropertyListItem[]` |
| GET  | `/properties/slug/:slug` | — | — | `PropertyDetail` |

---

## Categories & Amenities

| Method | Path | Auth | Returns |
|--------|------|------|---------|
| GET | `/categories` | — | `Category[]` |
| GET | `/categories/:slug` | — | `Category` |
| GET | `/amenities` | — | `Amenity[]` |
| GET | `/locations` | — | `string[]` (distinct cities) |

---

## Agents & Agencies

| Method | Path | Auth | Params | Returns |
|--------|------|------|--------|---------|
| GET | `/agents` | — | `?page&limit` | `AgentProfile[]` + pagination |
| GET | `/agents/:id` | — | — | `AgentProfile` |
| GET | `/agencies` | — | `?page&limit` | `Agency[]` + pagination |
| GET | `/agencies/:id` | — | — | `Agency` |
| GET | `/agencies/:id/reviews` | — | `?page&limit` | `Review[]` + pagination |
| POST | `/agencies/:id/reviews` | Bearer | `{ rating, title?, comment }` | `Review` |

---

## Blog

| Method | Path | Auth | Params / Body | Returns |
|--------|------|------|---------------|---------|
| GET  | `/blog/posts` | — | `?page&limit&categoryId&tagId&search` | `BlogPostListItem[]` + pagination |
| GET  | `/blog/posts/:slug` | — | — | `BlogPostDetail` |
| GET  | `/blog/posts/:slug/comments` | — | `?page&limit` | `Comment[]` + pagination |
| POST | `/blog/posts/:slug/comments` | Bearer | `{ content }` | `Comment` |
| GET  | `/blog/categories` | — | — | `BlogCategory[]` |
| GET  | `/blog/tags` | — | — | `BlogTag[]` |

---

## Dashboard (Authenticated Users)

| Method | Path | Auth | Params / Body | Returns |
|--------|------|------|---------------|---------|
| GET  | `/dashboard/stats` | Bearer | — | `DashboardStats` |
| GET  | `/favorites` | Bearer | `?page&limit` | `PropertyListItem[]` + pagination |
| POST | `/favorites` | Bearer | `{ propertyId }` | `Favorite` |
| DELETE | `/favorites/:propertyId` | Bearer | — | `{ message }` |
| GET  | `/messages` | Bearer | `?page&limit&folder` | `Message[]` + pagination |
| POST | `/messages` | Bearer | `{ receiverId, subject, body, propertyId? }` | `Message` |
| GET  | `/messages/:id` | Bearer | — | `Message` |
| PUT  | `/messages/:id` | Bearer | `{ isRead?, isImportant?, isTrashed? }` | `Message` |
| DELETE | `/messages/:id` | Bearer | — | `{ message }` |
| GET  | `/saved-searches` | Bearer | — | `SavedSearch[]` |
| POST | `/saved-searches` | Bearer | `{ name, filters }` | `SavedSearch` |
| DELETE | `/saved-searches/:id` | Bearer | — | `{ message }` |
| GET  | `/schedules` | Bearer | — | `Schedule[]` |
| POST | `/schedules` | — (guests allowed) | `{ propertyId, date, time, name, email, phone?, message? }` | `Schedule` |
| GET  | `/subscriptions` | Bearer | — | `Subscription` |
| POST | `/subscriptions` | Bearer | `{ planId }` | `Subscription` |
| DELETE | `/subscriptions` | Bearer | — | `{ message }` |
| GET  | `/users/:id` | — | — | `UserProfile` |
| PUT  | `/users/:id` | Bearer (owner) | `UpdateProfileInput` | `UserProfile` |
| PUT  | `/users/:id/password` | Bearer (owner) | `{ currentPassword, newPassword }` | `{ message }` |

---

## Public / Misc

| Method | Path | Auth | Body | Returns |
|--------|------|------|------|---------|
| POST | `/contact` | — | `{ name, email, subject, message }` | `{ message }` |
| GET  | `/pricing` | — | — | `PricingPlan[]` |
| GET  | `/services` | — | `?page&limit` | `Service[]` |
| GET  | `/services/:slug` | — | — | `Service` |
| GET  | `/upload/sign` | Bearer | `?folder&resourceType` | `{ signature, timestamp, cloudName, apiKey, folder }` |

---

## Admin Panel (ADMIN role — new endpoints needed)

These endpoints need to be **added** to the existing API; they do not currently exist:

| Method | Path | Auth | Body / Params | Returns |
|--------|------|------|---------------|---------|
| GET  | `/admin/stats` | Admin | — | `AdminStats` |
| GET  | `/admin/properties` | Admin | `?page&limit&status&search` | `PropertyListItem[]` + pagination |
| PATCH | `/admin/properties/:id/status` | Admin | `{ status: 'PENDING'\|'APPROVED'\|'REJECTED'\|'FEATURED' }` | `Property` |
| GET  | `/admin/users` | Admin | `?page&limit&role&search` | `UserProfile[]` + pagination |
| PATCH | `/admin/users/:id/role` | Admin | `{ role: 'USER'\|'AGENT'\|'ADMIN' }` | `UserProfile` |
| PATCH | `/admin/users/:id/status` | Admin | `{ isActive: boolean }` | `UserProfile` |
| GET  | `/admin/reviews` | Admin | `?page&limit&approved` | `Review[]` + pagination |
| PATCH | `/admin/reviews/:id/approve` | Admin | — | `Review` |
| DELETE | `/admin/reviews/:id` | Admin | — | `{ message }` |
| GET  | `/admin/comments` | Admin | `?page&limit&approved` | `Comment[]` + pagination |
| PATCH | `/admin/comments/:id/approve` | Admin | — | `Comment` |
| DELETE | `/admin/comments/:id` | Admin | — | `{ message }` |
| GET  | `/admin/schedules` | Admin | `?page&limit&date&propertyId` | `Schedule[]` + pagination |
| GET  | `/admin/subscriptions` | Admin | `?page&limit&tier` | `Subscription[]` + pagination |
| POST | `/categories` | Admin | `{ name, slug?, icon? }` | `Category` |
| PUT  | `/categories/:id` | Admin | `{ name?, slug?, icon? }` | `Category` |
| DELETE | `/categories/:id` | Admin | — | `{ message }` |
| POST | `/amenities` | Admin | `{ name, icon? }` | `Amenity` |
| PUT  | `/amenities/:id` | Admin | `{ name?, icon? }` | `Amenity` |
| DELETE | `/amenities/:id` | Admin | — | `{ message }` |
| POST | `/blog/posts` | Admin | `CreateBlogPostInput` | `BlogPost` |
| PUT  | `/blog/posts/:slug` | Admin | `UpdateBlogPostInput` | `BlogPost` |
| DELETE | `/blog/posts/:slug` | Admin | — | `{ message }` |
| PUT  | `/pricing/:id` | Admin | `UpdatePricingPlanInput` | `PricingPlan` |

---

## Admin DTO Shapes

```ts
interface AdminStats {
  totalUsers: number
  totalProperties: number
  totalAgencies: number
  totalMessages: number
  totalRevenue: number
  pendingProperties: number
  pendingReviews: number
  newUsersThisMonth: number
}

interface CreateBlogPostInput {
  title: string
  slug?: string
  content: string
  excerpt?: string
  featuredImage?: string
  published?: boolean
  categoryIds?: string[]
  tagIds?: string[]
}
```
