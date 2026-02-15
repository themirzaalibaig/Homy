# API Contracts: EstateVista Backend

**Base URL**: `/api/v1`
**Auth**: JWT Bearer token via `Authorization: Bearer <token>`
**Response Format**: All endpoints use the standardized
`ApiResponse<T>` interface.

## Response Types Reference

```typescript
// All responses follow this structure
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: ValidationError[];
  meta?: ResponseMeta;
  timestamp: string;
}
```

---

## Auth Endpoints

### POST /api/v1/auth/register

Register a new user account.

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Success (201)**:
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": { "id", "name", "email", "role", "createdAt" },
    "token": "jwt-token"
  },
  "timestamp": "2026-02-14T12:00:00.000Z"
}
```

**Error (409)**: Email already exists
**Error (422)**: Validation errors

### POST /api/v1/auth/login

Authenticate an existing user.

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Success (200)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "id", "name", "email", "role", "avatar" },
    "token": "jwt-token"
  },
  "timestamp": "..."
}
```

**Error (401)**: Invalid credentials

### POST /api/v1/auth/refresh

Refresh an expired JWT token.

**Headers**: `Authorization: Bearer <refresh-token>`

**Success (200)**: New token pair
**Error (401)**: Invalid/expired refresh token

### GET /api/v1/auth/me

Get current authenticated user profile. **Auth required**.

**Success (200)**: Full user object

---

## User Endpoints

### GET /api/v1/users/:id

Get a public user profile.

**Success (200)**: Public user fields (no email/password)

### PUT /api/v1/users/:id

Update user profile. **Auth required** (own profile only).

**Request Body**:
```json
{
  "name": "Updated Name",
  "bio": "Real estate enthusiast",
  "phone": "+1234567890",
  "avatar": "cloudinary-url",
  "socialLinks": {
    "facebook": "https://...",
    "twitter": "https://..."
  },
  "address": "123 Main St",
  "city": "New York",
  "country": "US",
  "zipCode": "10001"
}
```

**Success (200)**: Updated user object
**Error (403)**: Not own profile

### PUT /api/v1/users/:id/password

Change password. **Auth required** (own profile only).

**Request Body**:
```json
{
  "currentPassword": "old-password",
  "newPassword": "new-password"
}
```

**Success (200)**: Password changed confirmation
**Error (400)**: Current password incorrect

---

## Property Endpoints

### GET /api/v1/properties

List properties with filtering, sorting, and pagination.

**Query Parameters**:
| Param | Type | Description |
|-------|------|-------------|
| page | number | Default: 1 |
| limit | number | Default: 12, max: 50 |
| status | string | FOR_RENT, FOR_SALE |
| categoryId | string | Filter by category UUID |
| city | string | Filter by city |
| minPrice | number | Minimum price |
| maxPrice | number | Maximum price |
| bedrooms | number | Minimum bedrooms |
| bathrooms | number | Minimum bathrooms |
| amenities | string | Comma-separated amenity IDs |
| search | string | Keyword search (title, description, address) |
| sort | string | newest, price_asc, price_desc, popular |
| featured | boolean | Featured properties only |

**Success (200)**:
```json
{
  "success": true,
  "message": "Properties retrieved successfully",
  "data": [ { ...property, images: [...], category: {...} } ],
  "meta": {
    "pagination": {
      "currentPage": 1,
      "totalPages": 10,
      "totalItems": 112,
      "itemsPerPage": 12,
      "hasNextPage": true,
      "hasPrevPage": false,
      "nextPage": 2,
      "prevPage": null
    }
  },
  "timestamp": "..."
}
```

### GET /api/v1/properties/:id

Get a single property with all details.

**Success (200)**: Full property object with images, amenities,
floor plans, nearby places, agent, similar properties.

### POST /api/v1/properties

Create a new property. **Auth required**.

**Request Body**:
```json
{
  "title": "Modern Apartment in Downtown",
  "description": "...",
  "status": "FOR_SALE",
  "type": "Apartment",
  "price": 250000,
  "priceText": "",
  "sqft": 1200,
  "bedrooms": 2,
  "bathrooms": 1,
  "kitchens": 1,
  "parkingLots": 1,
  "garden": false,
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "country": "US",
  "zipCode": "10001",
  "latitude": 40.7128,
  "longitude": -74.0060,
  "videoTourUrl": "https://...",
  "categoryId": "uuid",
  "amenityIds": ["uuid1", "uuid2"],
  "images": [
    { "url": "cloudinary-url", "publicId": "...", "order": 0 }
  ],
  "floorPlans": [
    { "title": "Ground Floor", "url": "...", "publicId": "..." }
  ],
  "nearbyPlaces": [
    { "name": "Central School", "type": "School", "distance": "0.5 km" }
  ]
}
```

**Success (201)**: Created property with all relations
**Error (422)**: Validation errors

### PUT /api/v1/properties/:id

Update a property. **Auth required** (owner only).

**Request Body**: Same as POST (partial update supported)

**Success (200)**: Updated property
**Error (403)**: Not property owner
**Error (404)**: Property not found

### DELETE /api/v1/properties/:id

Delete a property. **Auth required** (owner only).

**Success (200)**: Deletion confirmation
**Error (403)**: Not property owner

### GET /api/v1/properties/:id/similar

Get similar properties (same category, price range, location).

**Success (200)**: Array of similar properties (max 6)

---

## Category Endpoints

### GET /api/v1/categories

List all property categories.

**Success (200)**: Array of categories with property counts

### GET /api/v1/categories/:slug

Get a single category by slug.

**Success (200)**: Category with associated properties

---

## Amenity Endpoints

### GET /api/v1/amenities

List all amenities.

**Success (200)**: Array of amenities

---

## Favorite Endpoints

### GET /api/v1/favorites

List user's favorite properties. **Auth required**.

**Query**: page, limit

**Success (200)**: Paginated list of favorited properties

### POST /api/v1/favorites

Add property to favorites. **Auth required**.

**Request Body**:
```json
{ "propertyId": "uuid" }
```

**Success (201)**: Favorite created
**Error (409)**: Already favorited (idempotent — return 200)

### DELETE /api/v1/favorites/:propertyId

Remove from favorites. **Auth required**.

**Success (200)**: Favorite removed

---

## Saved Search Endpoints

### GET /api/v1/saved-searches

List user's saved searches. **Auth required**.

**Success (200)**: Array of saved searches

### POST /api/v1/saved-searches

Save a search configuration. **Auth required**.

**Request Body**:
```json
{
  "name": "Downtown apartments under 300k",
  "filters": {
    "city": "New York",
    "status": "FOR_SALE",
    "maxPrice": 300000,
    "type": "Apartment"
  }
}
```

**Success (201)**: Created saved search

### DELETE /api/v1/saved-searches/:id

Delete a saved search. **Auth required** (owner only).

**Success (200)**: Deleted confirmation

---

## Message Endpoints

### GET /api/v1/messages

List user's messages (inbox). **Auth required**.

**Query Parameters**:
| Param | Type | Description |
|-------|------|-------------|
| page | number | Default: 1 |
| limit | number | Default: 20 |
| folder | string | all, read, unread |

**Success (200)**: Paginated messages with sender info

### GET /api/v1/messages/:id

Get a single message. **Auth required** (sender or receiver).
Marks as read if receiver opens it.

**Success (200)**: Full message with sender/receiver info

### POST /api/v1/messages

Send a new message. **Auth required**.

**Request Body**:
```json
{
  "receiverId": "uuid",
  "subject": "Interested in your property",
  "body": "Hello, I'd like to schedule a viewing...",
  "propertyId": "uuid"
}
```

**Success (201)**: Created message
**Error (404)**: Receiver not found

### DELETE /api/v1/messages/:id

Delete a message. **Auth required** (sender or receiver).

**Success (200)**: Deleted confirmation

---

## Agent Endpoints

### GET /api/v1/agents

List all agents with profiles.

**Query**: page, limit

**Success (200)**: Paginated agents with user info and
listing counts

### GET /api/v1/agents/:id

Get agent profile with listings.

**Success (200)**: Agent with user info, properties, agency

---

## Agency Endpoints

### GET /api/v1/agencies

List all agencies.

**Query**: page, limit

**Success (200)**: Paginated agencies with ratings

### GET /api/v1/agencies/:id

Get agency details with agents and reviews.

**Success (200)**: Agency with agents, properties, reviews

### GET /api/v1/agencies/:id/reviews

List reviews for an agency.

**Query**: page, limit, sort (newest, highest, lowest)

**Success (200)**: Paginated reviews with user info

### POST /api/v1/agencies/:id/reviews

Submit a review for an agency. **Auth required**.

**Request Body**:
```json
{
  "rating": 5,
  "title": "Excellent service",
  "comment": "Very professional team..."
}
```

**Success (201)**: Created review
**Error (409)**: Already reviewed this agency

---

## Blog Endpoints

### GET /api/v1/blog/posts

List blog posts with filtering.

**Query Parameters**:
| Param | Type | Description |
|-------|------|-------------|
| page | number | Default: 1 |
| limit | number | Default: 10 |
| categoryId | string | Filter by category |
| tagId | string | Filter by tag |
| search | string | Keyword search |

**Success (200)**: Paginated posts with author, category, tags

### GET /api/v1/blog/posts/:slug

Get a single blog post by slug.

**Success (200)**: Full post with comments, author, tags

### GET /api/v1/blog/categories

List blog categories with post counts.

**Success (200)**: Array of categories

### GET /api/v1/blog/tags

List blog tags with post counts.

**Success (200)**: Array of tags

### POST /api/v1/blog/posts/:slug/comments

Add a comment to a blog post. **Auth required**.

**Request Body**:
```json
{ "content": "Great article!" }
```

**Success (201)**: Created comment with author info

---

## Schedule Endpoints

### POST /api/v1/schedules

Book a property viewing. Auth optional (guests allowed).

**Request Body**:
```json
{
  "propertyId": "uuid",
  "date": "2026-03-01",
  "time": "14:00",
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "message": "I'd like to see the apartment"
}
```

**Success (201)**: Created schedule

### GET /api/v1/schedules

List schedules for user's properties. **Auth required**.

**Success (200)**: Paginated schedules

---

## Upload Endpoints

### POST /api/v1/upload/sign

Generate a Cloudinary upload signature. **Auth required**.

**Request Body**:
```json
{
  "folder": "properties",
  "resourceType": "image"
}
```

**Success (200)**:
```json
{
  "success": true,
  "message": "Upload signature generated",
  "data": {
    "signature": "...",
    "timestamp": 1234567890,
    "cloudName": "...",
    "apiKey": "...",
    "folder": "estatevista/properties"
  },
  "timestamp": "..."
}
```

---

## Dashboard Endpoints

### GET /api/v1/dashboard/stats

Get dashboard statistics. **Auth required**.

**Success (200)**:
```json
{
  "success": true,
  "message": "Dashboard stats retrieved",
  "data": {
    "totalProperties": 5,
    "totalViews": 1234,
    "totalFavorites": 42,
    "totalMessages": 15,
    "unreadMessages": 3,
    "recentViews": [
      { "date": "2026-02-14", "count": 45 },
      { "date": "2026-02-13", "count": 38 }
    ]
  },
  "timestamp": "..."
}
```

---

## Service Endpoints

### GET /api/v1/services

List all services.

**Success (200)**: Array of active services ordered by `order`

### GET /api/v1/services/:slug

Get a single service by slug.

**Success (200)**: Full service details

---

## Pricing Endpoints

### GET /api/v1/pricing

List all pricing plans.

**Success (200)**: Array of active pricing plans

---

## Contact Endpoint

### POST /api/v1/contact

Submit a contact form message (public, no auth).

**Request Body**:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "subject": "General Inquiry",
  "message": "I have a question about..."
}
```

**Success (200)**: Confirmation message
