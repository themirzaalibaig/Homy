# Implementation Plan: EstateVista Backend API

**Branch**: `001-backend-api-setup` | **Date**: 2026-02-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-backend-api-setup/spec.md`

## Summary

Transform the EstateVista real estate template from a static
frontend into a full-stack application with a PostgreSQL database
(via Prisma ORM), RESTful API endpoints under `/api/v1/`, JWT
authentication, Cloudinary image uploads, and standardized API
response types. All existing template data (112 properties,
48 agents, 40 agencies, 51 blog posts) will be seeded into the
database.

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 18+
**Primary Dependencies**: Next.js 14 (App Router), Prisma,
NextAuth.js, Cloudinary, Zod, bcrypt, jsonwebtoken
**Storage**: PostgreSQL 15+ via Prisma ORM
**Testing**: Manual verification via curl/Prisma Studio
(automated tests not in scope for this feature)
**Target Platform**: Web (Node.js server, Vercel-compatible)
**Project Type**: Single full-stack Next.js application
**Performance Goals**: <2s response time for filtered property
searches with 10,000+ listings
**Constraints**: Must preserve all existing frontend pages and
template data; standard API response structure provided by user
**Scale/Scope**: ~290 seed records, 14 database entities,
~35 API endpoints

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after
Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. DRY & Best Practices | PASS | Shared `api-response.ts` helper for all endpoints; shared Prisma client singleton; shared validation schemas |
| II. Arrow Functions & Named Exports | PASS | All API helpers, lib functions, and utilities use arrow functions with named exports. Route handlers use Next.js conventions. |
| III. Custom Hooks & Logic Separation | PASS | Backend code (API routes, lib/) has no JSX. Frontend hooks will be updated in subsequent features to call APIs instead of static data. |
| IV. Co-located Feature Structure | PASS | API routes follow co-located structure: `api/v1/<resource>/route.ts`. Validation schemas co-located in `src/lib/validation/`. |
| V. Form Validation with Zod | PASS | All API input validation uses Zod schemas. Zod schemas reusable between server and client. |
| VI. Simplicity & YAGNI | PASS | No unnecessary abstractions. Direct Prisma queries in route handlers (no repository pattern). Helpers only where genuinely reused. |
| VII. Type Safety | PASS | User-provided `ApiResponse<T>` types used throughout. Prisma generates types from schema. All route handlers fully typed. |

**Gate result: ALL PASS** — no violations, no complexity
tracking needed.

## Project Structure

### Documentation (this feature)

```text
specs/001-backend-api-setup/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── api-endpoints.md
└── tasks.md              (created by /speckit.tasks)
```

### Source Code (repository root)

```text
prisma/
├── schema.prisma              # Full database schema
├── migrations/                # Auto-generated migrations
└── seed.ts                    # Database seeder (template data)

src/
├── app/api/v1/                # RESTful API route handlers
│   ├── auth/
│   │   ├── register/route.ts
│   │   ├── login/route.ts
│   │   ├── refresh/route.ts
│   │   └── me/route.ts
│   ├── properties/
│   │   ├── route.ts
│   │   └── [id]/
│   │       ├── route.ts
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
│   ├── prisma.ts              # Prisma client singleton
│   ├── auth.ts                # JWT helpers + auth middleware
│   ├── cloudinary.ts          # Cloudinary config + helpers
│   ├── api-response.ts        # Standardized response builders
│   └── validation/            # Shared Zod schemas
│       ├── auth.ts
│       ├── property.ts
│       ├── message.ts
│       ├── blog.ts
│       ├── review.ts
│       └── common.ts
└── types/
    └── api.ts                 # User-provided API response types
```

**Structure Decision**: Single full-stack Next.js application.
Backend API routes live under `src/app/api/v1/`. Shared backend
logic lives in `src/lib/`. This avoids a separate backend
server while keeping clear separation between API and frontend
code. The `src/lib/` directory is new and dedicated to
server-side utilities (Prisma, auth, Cloudinary) that are never
imported by client components.

## Complexity Tracking

> No violations detected — no entries needed.
