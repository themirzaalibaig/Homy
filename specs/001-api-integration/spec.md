# Feature Specification: API Integration — Admin Panel & Public Pages

**Feature Branch**: `001-api-integration`
**Created**: 2026-02-20
**Status**: Draft
**Input**: User description: "integrate all the apis's in the admin panel and in the plublic pages"

## Overview

The platform currently has a complete backend API layer and a set of frontend pages, but the pages display static mock data instead of live data from the APIs. This feature replaces all mock/static data with real API-driven data across three surface areas:

1. **Public pages** — property listings, search, detail views, agents, agencies, blog, pricing, services, contact
2. **User dashboard** — authenticated users managing their listings, messages, favorites, saved searches, schedules, profile, and subscription
3. **Admin panel** — a new management area (currently absent) where administrators manage all platform content and users

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Public Property Browsing Reflects Real Listings (Priority: P1)

A site visitor opens the homepage or a property listing page and sees live property data — real listings, accurate counts, up-to-date filters, and working search — not hard-coded demo cards.

**Why this priority**: The homepage and listing pages are the platform's primary entry point. Showing fake data destroys trust and prevents any real-world use of the platform.

**Independent Test**: Can be fully tested by visiting the homepage and a listing page anonymously and verifying that displayed properties, counts, and filter results match what exists in the database.

**Acceptance Scenarios**:

1. **Given** a visitor opens the homepage, **When** the page loads, **Then** featured properties, agent spotlights, category filters, and statistics reflect current database records.
2. **Given** a visitor navigates to a property listing page, **When** they apply filters (location, price range, bedrooms, category, amenities), **Then** the results update to show only matching real properties.
3. **Given** a visitor searches for a keyword, **When** results are returned, **Then** only properties matching that keyword are shown, with correct pagination.
4. **Given** no properties match the active filters, **When** results are rendered, **Then** a clear empty-state message is displayed rather than an error.

---

### User Story 2 — Property Detail Page Shows Live Data (Priority: P1)

A visitor clicks on a property card and lands on its detail page, which displays all real data: full description, accurate price, images, floor plans, amenities, nearby places, the assigned agent's details, similar properties, and user reviews.

**Why this priority**: The detail page is the conversion point — if it shows wrong or missing data, users cannot make informed decisions and the platform fails its core purpose.

**Independent Test**: Can be tested by opening a single known property's detail page and verifying every visible field against that property's database record.

**Acceptance Scenarios**:

1. **Given** a valid property URL, **When** the page loads, **Then** all property fields (price, location, specs, description, images, amenities, floor plans, nearby places) reflect the real record.
2. **Given** a property detail page is loaded, **When** the page renders, **Then** the property's view count increments by one.
3. **Given** a visitor views a property, **When** the reviews section loads, **Then** real submitted reviews and aggregate rating are displayed.
4. **Given** a visitor views a property, **When** the "similar properties" section loads, **Then** real related listings from the database are shown.
5. **Given** an invalid or deleted property URL, **When** the page is accessed, **Then** a 404 page is shown rather than a broken UI.

---

### User Story 3 — Agents, Agencies, Blog & Supporting Pages Use Real Data (Priority: P2)

Every public-facing informational page — agent directory, agency directory, blog listing, blog detail, services, and pricing — displays live records from the database instead of hard-coded arrays.

**Why this priority**: These pages are needed for a complete, trustworthy public presence; however, they are secondary to the core property search flow.

**Independent Test**: Each sub-page (agents, agencies, blog, pricing) can be tested in isolation by verifying its displayed content matches what exists in the corresponding database tables.

**Acceptance Scenarios**:

1. **Given** a visitor opens the agent directory, **When** the page loads, **Then** real agent profiles with accurate contact details and listings counts are shown.
2. **Given** a visitor opens an agent's profile, **When** the page loads, **Then** the agent's real listings and agency affiliation are displayed.
3. **Given** a visitor opens the blog, **When** the page loads, **Then** only published posts appear, in reverse-chronological order with correct category and tag labels.
4. **Given** a visitor opens a blog post, **When** it loads, **Then** the full post body, author details, comments, and related posts are pulled from the API.
5. **Given** a visitor opens the pricing page, **When** it loads, **Then** the active pricing tiers and their features reflect the live pricing plans in the database.
6. **Given** a visitor submits the contact form, **When** they click submit, **Then** the form data is sent to the API, the visitor receives a success confirmation, and the submission is recorded.

---

### User Story 4 — Authenticated Users Fully Operate Their Dashboard (Priority: P2)

A logged-in user (buyer, seller, or agent) uses the dashboard to manage their own content: add or edit property listings, view their messages, manage favorites, track saved searches, book and view property tours, and update their profile and subscription — all backed by live API calls.

**Why this priority**: Without a functional dashboard, paying users and agents cannot carry out the core tasks the platform promises them.

**Independent Test**: Each dashboard section can be tested in isolation while logged in as a regular user, verifying that actions taken persist and are reflected immediately.

**Acceptance Scenarios**:

1. **Given** a logged-in user opens the dashboard home, **When** it loads, **Then** real stats (property count, view counts, message count, favorites count) are displayed.
2. **Given** a user submits the "Add Property" form, **When** the form is valid, **Then** a new property is created via the API and immediately appears in their properties list.
3. **Given** a user's inbox is open, **When** it loads, **Then** real messages are displayed grouped by folder (inbox, sent, important); sending a new message persists via the API.
4. **Given** a user opens their favorites, **When** the page loads, **Then** their saved properties are listed; removing a favorite updates the list immediately.
5. **Given** a user opens saved searches, **When** the page loads, **Then** their real saved search filters are listed; deleting one removes it permanently.
6. **Given** a user books a property tour, **When** the schedule form is submitted, **Then** the appointment is created via the API and appears in the user's schedules list.
7. **Given** a user updates their profile or changes their password, **When** they save, **Then** the changes are persisted via the API and reflected on next page load.
8. **Given** a user opens the membership page, **When** it loads, **Then** their current subscription tier and available upgrade options are shown from the live pricing API.

---

### User Story 5 — Administrators Manage All Platform Content via a Dedicated Admin Panel (Priority: P3)

A user with the ADMIN role can access a dedicated admin area — separate from the regular user dashboard — where they can manage every resource on the platform: properties, users, agents, agencies, categories, amenities, blog content, reviews, schedules, subscriptions, and pricing plans.

**Why this priority**: Platform management is critical but is an operational need that comes after the platform is publicly usable; it can be delivered in a later phase without blocking public launch.

**Independent Test**: Can be tested independently by logging in as an admin and verifying that each management section (properties, users, blog, etc.) loads real records and that CRUD actions (create, edit, delete, status change) persist correctly.

**Acceptance Scenarios**:

1. **Given** a non-admin user tries to access any admin URL, **When** the request is made, **Then** they are redirected to an access-denied or home page.
2. **Given** an admin opens the admin panel home, **When** it loads, **Then** platform-wide statistics (total users, properties, messages, revenue) are displayed from live data.
3. **Given** an admin views the properties list, **When** it loads, **Then** all platform properties are listed with status; the admin can approve, reject, feature, or delete any property.
4. **Given** an admin views the users list, **When** it loads, **Then** all accounts are shown with role and status; the admin can change a user's role or deactivate their account.
5. **Given** an admin manages categories or amenities, **When** they add, edit, or delete an entry, **Then** the change is immediately reflected on public-facing property filters.
6. **Given** an admin manages blog posts, **When** they publish, edit, or unpublish a post, **Then** the post's availability on the public blog reflects the change immediately.
7. **Given** an admin reviews submitted reviews or comments, **When** they approve or delete one, **Then** the moderation action is applied and the public page reflects the update.
8. **Given** an admin manages pricing plans, **When** they update a plan's features or price, **Then** the pricing page and subscription flows reflect the updated plan.

---

### Edge Cases

- What happens when an API call fails mid-page-load — does the page show a partial state, an error boundary, or retry?
- How does a listing page behave when the database returns zero properties for a valid filter combination?
- What happens if a user's session expires while they are editing a property form — is their draft preserved?
- What happens if an admin deletes a property that is currently in another user's favorites or saved searches?
- What happens when a user tries to submit the contact or schedule form twice in rapid succession (duplicate submissions)?
- How are image upload failures handled during property creation — is the property still saved without images?

---

## Requirements *(mandatory)*

### Functional Requirements

**Public Pages**

- **FR-001**: All property listing pages MUST fetch and display real properties from the API, supporting all documented filter and sort parameters.
- **FR-002**: The homepage MUST display live counts, featured properties, and category data sourced from the API.
- **FR-003**: Property detail pages MUST load all property fields, images, floor plans, amenities, nearby places, assigned agent info, similar properties, and reviews from the API.
- **FR-004**: The agent and agency directory pages MUST display real profiles with accurate listing counts and contact details.
- **FR-005**: The blog listing and post detail pages MUST display only published content, fetched from the API with working category and tag filters.
- **FR-006**: The pricing page MUST render active pricing plans and feature lists from the live API.
- **FR-007**: The contact form MUST submit data to the API and display a success or error message to the user.
- **FR-008**: The tour scheduling form on property pages MUST submit to the API (supporting both guest and authenticated requests).
- **FR-009**: All public list pages MUST implement pagination and update results without full page reload.

**User Dashboard**

- **FR-010**: The dashboard home MUST display the authenticated user's real statistics (owned properties, views, messages, favorites).
- **FR-011**: The add/edit property flow MUST submit to the API including image uploads; created/updated properties MUST appear immediately in the user's listings list.
- **FR-012**: The message inbox MUST load and paginate messages by folder from the API; composing and sending a message MUST persist via the API.
- **FR-013**: The favorites page MUST load the user's saved properties from the API; adding and removing favorites MUST update the API immediately.
- **FR-014**: The saved searches page MUST load and display the user's saved filters; deleting a saved search MUST remove it via the API.
- **FR-015**: The schedules page MUST display the user's booked tours from the API.
- **FR-016**: Profile and account settings pages MUST read the user's current data from the API and persist changes (including password updates) via the API.
- **FR-017**: The membership page MUST display the user's active subscription and all available plans from the pricing API.
- **FR-018**: All dashboard pages MUST handle authentication errors by redirecting unauthenticated visitors to the login page.

**Admin Panel**

- **FR-019**: An admin-specific area MUST be accessible only to users with the ADMIN role; all other users MUST be denied access.
- **FR-020**: The admin panel MUST provide a dashboard overview with platform-wide statistics sourced from the API.
- **FR-021**: Administrators MUST be able to list, search, filter, view, approve, reject, feature, and delete any property via the API.
- **FR-022**: Administrators MUST be able to list, view, update roles, and deactivate/reactivate any user account via the API.
- **FR-023**: Administrators MUST be able to create, edit, and delete property categories and amenities via the API.
- **FR-024**: Administrators MUST be able to create, publish, edit, and unpublish blog posts, categories, and tags via the API.
- **FR-025**: Administrators MUST be able to view, approve, and delete reviews (property and agency) and blog comments via the API.
- **FR-026**: Administrators MUST be able to view and manage all scheduled property tours via the API.
- **FR-027**: Administrators MUST be able to view and edit pricing plans via the API.
- **FR-028**: Administrators MUST be able to view all user subscriptions via the API.

### Key Entities

- **Property**: A real estate listing with images, floor plans, amenities, nearby places, location, price, status (pending/approved/rejected/featured), and an owning user.
- **User**: A platform account with a role (USER, AGENT, ADMIN), profile details, subscription, favorites, messages, and saved searches.
- **Agent**: An extended user profile representing a real estate agent, linked to an agency and owning property listings.
- **Agency**: An organization of agents with a profile, reviews, and associated listings.
- **Category / Amenity**: Taxonomy entries used to classify and filter properties.
- **BlogPost**: An article with a slug, author, publication status, categories, tags, and associated comments.
- **Message**: A direct message between two users, organized into folders (inbox, sent, important, trash).
- **Schedule**: A property viewing appointment, linked to a property and optionally to an authenticated user.
- **PricingPlan / Subscription**: A tier definition and a user's active subscription to that tier.
- **Review**: A rating and comment, associated with either a property or an agency.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All public pages load with real content within 3 seconds on a standard broadband connection, with no visible mock or placeholder data remaining.
- **SC-002**: Property search and filter operations return results in under 2 seconds for any combination of active filters.
- **SC-003**: 100% of user dashboard actions (add property, send message, manage favorites, book tour, update profile) successfully persist to the backend with no data loss.
- **SC-004**: The admin panel grants access exclusively to ADMIN-role users — zero unauthorized access events from non-admin accounts in testing.
- **SC-005**: Admin CRUD operations (create, update, delete) on any managed resource are reflected on the corresponding public or dashboard page within one page refresh.
- **SC-006**: All form submissions (contact, schedule, property create/edit, profile update) display clear success or error feedback to the user within 5 seconds of submission.
- **SC-007**: No public page displays static mock data after the integration is complete — verified by comparing displayed records against the live database for each page type.
- **SC-008**: The platform supports at least 50 concurrent authenticated users operating their dashboards without visible degradation.

---

## Assumptions

- The existing API routes are production-ready and do not require significant changes for this feature; only the frontend connection layer is being built.
- Authentication uses the existing JWT/session mechanism already in place; no changes to the auth flow are required.
- The admin panel will be a new route group (e.g., `/admin/...`) separate from the user dashboard (`/dashboard/...`).
- Role-based access control for the admin area will rely on the existing `ADMIN` role value in the User model.
- Image uploads from the dashboard will continue to use the existing Cloudinary integration via the upload-sign API.
- Pagination defaults to 12 items per page for property listings and 10 items per page for other lists, unless a user changes it.
- Admin-level API operations (e.g., changing user roles, approving properties) may require new API endpoints if the current ones do not expose those actions for the admin role.
- The multiple homepage and listing page variants (home-two through home-seven, listing_01 through listing_17) will share a common data-fetching layer; not every variant will be individually connected if they are structurally identical.
- Static informational content (FAQs, about us text) that has no corresponding database table will remain as managed content files, not API-driven.
