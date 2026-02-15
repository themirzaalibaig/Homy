# Research: EstateVista Backend API

**Branch**: `001-backend-api-setup` | **Date**: 2026-02-14

## Technology Decisions

### 1. Database: PostgreSQL + Prisma ORM

**Decision**: Use PostgreSQL as the primary database with Prisma
as the ORM layer.

**Rationale**:
- User-specified requirement
- PostgreSQL handles relational data well (properties, users,
  agents, agencies with many relationships)
- Prisma provides type-safe database access, auto-generated
  types, and migration management
- Prisma integrates natively with Next.js API routes

**Alternatives considered**:
- MongoDB: Rejected — relational data model with many joins
  (favorites, messages, reviews) fits SQL better
- Drizzle ORM: Viable alternative but Prisma was user-specified

### 2. File Storage: Cloudinary

**Decision**: Use Cloudinary for all image and file uploads
(property images, avatars, floor plans).

**Rationale**:
- User-specified requirement
- Provides image transformations (resize, crop, optimize)
  out of the box
- CDN delivery for fast image loading
- Handles multiple upload formats
- Free tier available for development

**Alternatives considered**:
- AWS S3 + CloudFront: More complex setup, no built-in
  image transformations
- Local file storage: Not scalable, not suitable for
  production deployment

### 3. Authentication: JWT with NextAuth.js

**Decision**: Use NextAuth.js (Auth.js) with JWT strategy for
session management.

**Rationale**:
- Industry standard for Next.js authentication
- Supports credentials provider (email/password) out of the box
- JWT strategy avoids database session lookups on every request
- Extensible for future OAuth providers (Google, Facebook —
  already in the template UI)
- Built-in CSRF protection and secure cookie handling
- Prisma adapter available for user storage

**Alternatives considered**:
- Custom JWT implementation: More work, less secure by default
- Session-based auth: Requires session store, more complexity

### 4. API Structure: Next.js Route Handlers under /api/v1/

**Decision**: Use Next.js App Router route handlers (`route.ts`)
organized under `src/app/api/v1/`.

**Rationale**:
- Native to Next.js — no separate backend server needed
- Collocated with the frontend in a single deployment
- Supports all HTTP methods (GET, POST, PUT, DELETE, PATCH)
- Standardized response structure using the user-provided
  ApiResponse types

**Alternatives considered**:
- Separate Express/Fastify backend: Added complexity of
  managing two servers, CORS configuration, separate deployment
- tRPC: Type-safe but doesn't match the REST API requirement

### 5. Validation: Zod (Server-Side)

**Decision**: Use Zod for server-side request validation in API
routes, consistent with the constitution's Zod requirement.

**Rationale**:
- Already in use on the frontend (constitution requirement)
- Single validation library across the entire stack
- Generates TypeScript types from schemas
- Integrates with Prisma types for input validation

### 6. Password Hashing: bcrypt

**Decision**: Use bcrypt for password hashing.

**Rationale**:
- Industry standard, battle-tested
- Built-in salt generation
- Configurable work factor for future-proofing
- Widely supported in Node.js ecosystem

### 7. Image Upload Flow

**Decision**: Client uploads to Cloudinary via signed upload
preset, stores returned URL in database.

**Rationale**:
- Direct client-to-Cloudinary upload reduces server load
- Server generates signed upload parameters for security
- Cloudinary returns URL + public_id stored in database
- Supports eager transformations for thumbnails

**Flow**:
1. Client requests upload signature from `/api/v1/upload/sign`
2. Client uploads directly to Cloudinary with signature
3. Client sends Cloudinary response (URL, public_id) to the
   API when creating/updating a property
4. Server stores Cloudinary URLs in the database

### 8. Database Seeding Strategy

**Decision**: Create a Prisma seed script that transforms
existing static data from `src/data/` into database records.

**Rationale**:
- Preserves all 290+ existing template records
- Ensures the platform launches with content
- Maps StaticImageData references to placeholder Cloudinary
  URLs or local public/ paths during seeding
- Idempotent — can be re-run without duplicates (upsert)
