/**
 * Typed query-key factory.
 * Always use these instead of inline strings to keep cache invalidations
 * consistent and type-safe across the entire codebase.
 */
export const queryKeys = {
  // ── Properties ──────────────────────────────────────────────────────────
  properties: (params?: Record<string, unknown>) =>
    ['properties', params] as const,
  property: (id: string) => ['properties', id] as const,
  propertyBySlug: (slug: string) => ['properties', 'slug', slug] as const,
  similarProperties: (id: string) => ['properties', id, 'similar'] as const,
  propertyReviews: (id: string, params?: Record<string, unknown>) =>
    ['properties', id, 'reviews', params] as const,

  // ── Dashboard ────────────────────────────────────────────────────────────
  dashboardStats: () => ['dashboard', 'stats'] as const,
  userProperties: (userId: string, params?: Record<string, unknown>) =>
    ['properties', 'user', userId, params] as const,

  // ── Favorites ────────────────────────────────────────────────────────────
  favorites: (params?: Record<string, unknown>) =>
    ['favorites', params] as const,

  // ── Messages ─────────────────────────────────────────────────────────────
  messages: (folder: string, params?: Record<string, unknown>) =>
    ['messages', folder, params] as const,

  // ── Saved Searches ───────────────────────────────────────────────────────
  savedSearches: () => ['saved-searches'] as const,

  // ── Schedules ────────────────────────────────────────────────────────────
  schedules: () => ['schedules'] as const,

  // ── Auth / Profile ───────────────────────────────────────────────────────
  me: () => ['auth', 'me'] as const,

  // ── Agents & Agencies ────────────────────────────────────────────────────
  agents: (params?: Record<string, unknown>) => ['agents', params] as const,
  agent: (id: string) => ['agents', id] as const,
  agencies: (params?: Record<string, unknown>) =>
    ['agencies', params] as const,
  agency: (id: string) => ['agencies', id] as const,
  agencyReviews: (id: string) => ['agencies', id, 'reviews'] as const,

  // ── Blog ─────────────────────────────────────────────────────────────────
  blogPosts: (params?: Record<string, unknown>) =>
    ['blog', 'posts', params] as const,
  blogPost: (slug: string) => ['blog', 'posts', slug] as const,
  blogPostComments: (slug: string) =>
    ['blog', 'posts', slug, 'comments'] as const,
  blogCategories: () => ['blog', 'categories'] as const,
  blogTags: () => ['blog', 'tags'] as const,

  // ── Taxonomy ─────────────────────────────────────────────────────────────
  categories: () => ['categories'] as const,
  amenities: () => ['amenities'] as const,
  locations: () => ['locations'] as const,

  // ── Pricing & Subscription ───────────────────────────────────────────────
  pricing: () => ['pricing'] as const,
  subscription: () => ['subscription'] as const,

  // ── Services ─────────────────────────────────────────────────────────────
  services: (params?: Record<string, unknown>) =>
    ['services', params] as const,
  service: (slug: string) => ['services', slug] as const,

  // ── Admin ────────────────────────────────────────────────────────────────
  adminStats: () => ['admin', 'stats'] as const,
  adminProperties: (params?: Record<string, unknown>) =>
    ['admin', 'properties', params] as const,
  adminUsers: (params?: Record<string, unknown>) =>
    ['admin', 'users', params] as const,
  adminReviews: (params?: Record<string, unknown>) =>
    ['admin', 'reviews', params] as const,
  adminComments: (params?: Record<string, unknown>) =>
    ['admin', 'comments', params] as const,
  adminSchedules: (params?: Record<string, unknown>) =>
    ['admin', 'schedules', params] as const,
  adminSubscriptions: (params?: Record<string, unknown>) =>
    ['admin', 'subscriptions', params] as const,
} as const
