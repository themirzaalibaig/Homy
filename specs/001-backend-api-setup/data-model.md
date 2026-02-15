# Data Model: EstateVista Backend API

**Branch**: `001-backend-api-setup` | **Date**: 2026-02-14

## Entity Relationship Overview

```
User 1──N Property
User 1──N Favorite
User 1──N SavedSearch
User 1──N Message (sender)
User 1──N Message (receiver)
User 1──N Review
User 1──N Comment
User 1──N Schedule
User 1──0..1 Agent
Agent N──1 Agency
Property N──1 Category
Property N──N Amenity (via PropertyAmenity)
Property 1──N PropertyImage
Property 1──N FloorPlan
Property 1──N NearbyPlace
Property 1──N Favorite
Property 1──N Schedule
Agency 1──N Review
Agency 1──N Agent
BlogPost N──1 BlogCategory
BlogPost N──N BlogTag (via BlogPostTag)
BlogPost 1──N Comment
```

## Entities

### User

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| name | String | Required, max 100 |
| email | String | Required, unique |
| password | String | Required, hashed (bcrypt) |
| avatar | String? | Cloudinary URL |
| bio | String? | Max 500 |
| phone | String? | |
| role | Enum(USER, AGENT, ADMIN) | Default: USER |
| socialLinks | JSON? | { facebook?, twitter?, linkedin?, instagram? } |
| address | String? | |
| city | String? | |
| country | String? | |
| zipCode | String? | |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### Property

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK, auto-generated |
| title | String | Required, max 200 |
| description | String? | Text |
| slug | String | Unique, auto from title |
| status | Enum(FOR_RENT, FOR_SALE) | Required |
| type | String | e.g., "Apartment", "Villa" |
| price | Decimal | Required, >= 0 |
| priceText | String? | e.g., "/month" |
| sqft | Int | Required, >= 0 |
| bedrooms | Int | Required, >= 0 |
| bathrooms | Int | Required, >= 0 |
| kitchens | Int? | >= 0 |
| parkingLots | Int? | >= 0 |
| garden | Boolean | Default: false |
| address | String? | |
| city | String | Required |
| state | String? | |
| country | String | Default: "US" |
| zipCode | String? | |
| latitude | Decimal? | |
| longitude | Decimal? | |
| videoTourUrl | String? | |
| featured | Boolean | Default: false |
| viewCount | Int | Default: 0 |
| userId | UUID | FK → User |
| categoryId | UUID | FK → Category |
| agentId | UUID? | FK → Agent |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### PropertyImage

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| url | String | Required, Cloudinary URL |
| publicId | String | Required, Cloudinary public_id |
| alt | String? | |
| order | Int | Default: 0 |
| propertyId | UUID | FK → Property |
| createdAt | DateTime | Auto |

### FloorPlan

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| title | String? | e.g., "Ground Floor" |
| url | String | Required, Cloudinary URL |
| publicId | String | Required |
| propertyId | UUID | FK → Property |
| createdAt | DateTime | Auto |

### NearbyPlace

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required |
| type | String | e.g., "School", "Hospital" |
| distance | String? | e.g., "0.5 km" |
| propertyId | UUID | FK → Property |

### Category

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required, unique |
| slug | String | Required, unique |
| icon | String? | Icon class or URL |
| createdAt | DateTime | Auto |

### Amenity

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required, unique |
| icon | String? | Icon class |
| createdAt | DateTime | Auto |

### PropertyAmenity (Join Table)

| Field | Type | Constraints |
|-------|------|-------------|
| propertyId | UUID | FK → Property, composite PK |
| amenityId | UUID | FK → Amenity, composite PK |

### Agent

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| userId | UUID | FK → User, unique |
| agencyId | UUID? | FK → Agency |
| specializations | String[]? | e.g., ["Residential", "Commercial"] |
| licenseNumber | String? | |
| listingCount | Int | Default: 0 (computed) |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### Agency

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required |
| slug | String | Required, unique |
| description | String? | Text |
| logo | String? | Cloudinary URL |
| phone | String? | |
| email | String? | |
| website | String? | |
| address | String? | |
| city | String? | |
| country | String? | |
| averageRating | Decimal | Default: 0, computed |
| reviewCount | Int | Default: 0, computed |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### Review

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| rating | Int | Required, 1-5 |
| title | String? | Max 200 |
| comment | String | Required, max 1000 |
| userId | UUID | FK → User |
| agencyId | UUID | FK → Agency |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

**Unique constraint**: (userId, agencyId) — one review per
user per agency.

### Favorite

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| userId | UUID | FK → User |
| propertyId | UUID | FK → Property |
| createdAt | DateTime | Auto |

**Unique constraint**: (userId, propertyId) — idempotent.

### SavedSearch

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required, max 100 |
| filters | JSON | Required, serialized filter config |
| userId | UUID | FK → User |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### Message

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| subject | String | Required, max 200 |
| body | String | Required, text |
| isRead | Boolean | Default: false |
| senderId | UUID | FK → User |
| receiverId | UUID | FK → User |
| propertyId | UUID? | FK → Property (context) |
| createdAt | DateTime | Auto |

### BlogPost

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| title | String | Required, max 300 |
| slug | String | Required, unique |
| content | String | Required, text |
| excerpt | String? | Max 500 |
| coverImage | String? | Cloudinary URL |
| readingTime | Int? | Minutes |
| published | Boolean | Default: false |
| authorId | UUID | FK → User |
| categoryId | UUID? | FK → BlogCategory |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### BlogCategory

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required, unique |
| slug | String | Required, unique |
| createdAt | DateTime | Auto |

### BlogTag

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required, unique |
| slug | String | Required, unique |
| createdAt | DateTime | Auto |

### BlogPostTag (Join Table)

| Field | Type | Constraints |
|-------|------|-------------|
| postId | UUID | FK → BlogPost, composite PK |
| tagId | UUID | FK → BlogTag, composite PK |

### Comment

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| content | String | Required, max 2000 |
| authorId | UUID | FK → User |
| postId | UUID | FK → BlogPost |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### Schedule

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| date | DateTime | Required, must be future |
| time | String | Required |
| name | String | Required |
| email | String | Required |
| phone | String? | |
| message | String? | |
| userId | UUID? | FK → User (optional for guests) |
| propertyId | UUID | FK → Property |
| createdAt | DateTime | Auto |

### PricingPlan

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| name | String | Required |
| price | Decimal | Required, >= 0 |
| description | String? | |
| features | JSON | Array of feature strings |
| tier | Enum(FREE, GOLD, BUSINESS) | Required |
| isActive | Boolean | Default: true |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### Service

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| title | String | Required |
| slug | String | Required, unique |
| description | String | Required |
| icon | String? | Icon class or URL |
| order | Int | Default: 0 |
| isActive | Boolean | Default: true |
| createdAt | DateTime | Auto |
| updatedAt | DateTime | Auto |

### PropertyView (Analytics)

| Field | Type | Constraints |
|-------|------|-------------|
| id | UUID | PK |
| propertyId | UUID | FK → Property |
| viewedAt | DateTime | Auto |
| ipAddress | String? | For deduplication |

## Validation Rules

- Email: Valid email format, case-insensitive unique check
- Password: Minimum 8 characters, stored as bcrypt hash
- Price: Must be >= 0, stored as Decimal for precision
- Rating: Integer 1-5 inclusive
- Slug: Auto-generated from title, lowercase, hyphenated
- Coordinates: Latitude -90 to 90, Longitude -180 to 180
- Image URLs: Must be valid Cloudinary URLs in production
- All string fields trimmed of whitespace before storage

## State Transitions

### Property Status
- FOR_RENT / FOR_SALE — set at creation, updatable by owner

### Message Read Status
- Unread (default) → Read (when receiver opens)

### BlogPost Published
- Draft (false) → Published (true) → Draft (unpublish)
