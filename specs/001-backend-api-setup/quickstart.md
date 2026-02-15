# Quickstart: EstateVista Backend API

**Branch**: `001-backend-api-setup`

## Prerequisites

- Node.js 18+
- PostgreSQL 15+ (running locally or via Docker)
- Cloudinary account (free tier)
- pnpm or npm

## Setup Steps

### 1. Environment Variables

Create `.env` in the project root:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/estatevista"

# Authentication
JWT_SECRET="your-secure-jwt-secret-min-32-chars"
JWT_EXPIRES_IN="7d"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"

# Cloudinary
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

### 2. Install Dependencies

```bash
pnpm install
```

New dependencies added by this feature:
- `prisma` (dev) — ORM CLI
- `@prisma/client` — Database client
- `bcrypt` + `@types/bcrypt` — Password hashing
- `jsonwebtoken` + `@types/jsonwebtoken` — JWT auth
- `cloudinary` — Image upload
- `zod` — Server-side validation
- `next-auth` — Authentication framework
- `@auth/prisma-adapter` — NextAuth Prisma integration

### 3. Database Setup

```bash
# Generate Prisma client
pnpm prisma generate

# Run migrations
pnpm prisma migrate dev

# Seed database with template data
pnpm prisma db seed
```

### 4. Start Development Server

```bash
pnpm dev
```

The API is available at `http://localhost:3000/api/v1/`.

### 5. Verify Setup

```bash
# Check properties endpoint
curl http://localhost:3000/api/v1/properties

# Register a test user
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## Project Structure (New Files)

```
prisma/
├── schema.prisma        # Database schema
├── migrations/          # Migration files
└── seed.ts              # Database seeder

src/
├── app/api/v1/          # API route handlers
│   ├── auth/
│   │   ├── register/route.ts
│   │   ├── login/route.ts
│   │   ├── refresh/route.ts
│   │   └── me/route.ts
│   ├── properties/
│   │   ├── route.ts             # GET (list), POST (create)
│   │   └── [id]/
│   │       ├── route.ts         # GET, PUT, DELETE
│   │       └── similar/route.ts
│   ├── categories/route.ts
│   ├── amenities/route.ts
│   ├── favorites/
│   │   ├── route.ts
│   │   └── [propertyId]/route.ts
│   ├── saved-searches/
│   │   ├── route.ts
│   │   └── [id]/route.ts
│   ├── messages/
│   │   ├── route.ts
│   │   └── [id]/route.ts
│   ├── agents/
│   │   ├── route.ts
│   │   └── [id]/route.ts
│   ├── agencies/
│   │   ├── route.ts
│   │   └── [id]/
│   │       ├── route.ts
│   │       └── reviews/route.ts
│   ├── blog/
│   │   ├── posts/
│   │   │   ├── route.ts
│   │   │   └── [slug]/
│   │   │       ├── route.ts
│   │   │       └── comments/route.ts
│   │   ├── categories/route.ts
│   │   └── tags/route.ts
│   ├── schedules/route.ts
│   ├── upload/sign/route.ts
│   ├── dashboard/stats/route.ts
│   ├── services/
│   │   ├── route.ts
│   │   └── [slug]/route.ts
│   ├── pricing/route.ts
│   └── contact/route.ts
├── lib/
│   ├── prisma.ts                # Prisma client singleton
│   ├── auth.ts                  # JWT helpers + middleware
│   ├── cloudinary.ts            # Cloudinary config
│   ├── api-response.ts          # Standardized response helpers
│   └── validation/              # Shared Zod schemas
│       ├── auth.ts
│       ├── property.ts
│       ├── message.ts
│       └── common.ts
└── types/
    └── api.ts                   # ApiResponse types (user-provided)
```

## Common Tasks

### Run migrations after schema changes

```bash
pnpm prisma migrate dev --name descriptive-name
```

### Reset database

```bash
pnpm prisma migrate reset
```

### View database in browser

```bash
pnpm prisma studio
```

### Test API endpoints

Use the Prisma Studio or curl commands above. The seed data
populates 112+ properties, 48 agents, 40 agencies, 51 blog
posts, and all categories/amenities from the original template.
