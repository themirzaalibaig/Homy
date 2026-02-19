'use client'
import { useApi } from '@/hooks/useApi'
import { queryKeys } from '@/hooks/queryKeys'
import type { ApiResponse } from '@/types/api'

interface PropertyImage {
  id: string
  url: string
  alt: string | null
  order: number
}

interface FloorPlan {
  id: string
  title: string | null
  url: string
}

interface NearbyPlace {
  id: string
  name: string
  type: string
  distance: string | null
}

interface AmenityItem {
  amenity: { id: string; name: string; icon: string | null }
}

interface PropertyDetail {
  id: string
  title: string
  slug: string
  status: string
  type: string
  price: number
  priceText: string | null
  sqft: number
  bedrooms: number
  bathrooms: number
  kitchens: number
  parkingLots: number
  garden: boolean
  description: string | null
  address: string | null
  city: string
  state: string | null
  country: string
  zipCode: string | null
  latitude: number | null
  longitude: number | null
  videoTourUrl: string | null
  featured: boolean
  viewCount: number
  createdAt: string
  images: PropertyImage[]
  floorPlans: FloorPlan[]
  nearbyPlaces: NearbyPlace[]
  amenities: AmenityItem[]
  category: { id: string; name: string; slug: string }
  user: { id: string; name: string; avatar: string | null; phone: string | null }
}

interface PropertyReview {
  id: string
  rating: number
  title: string | null
  comment: string
  createdAt: string
  user: { id: string; name: string; avatar: string | null }
}

interface PropertyListItem {
  id: string
  title: string
  slug: string
  price: number
  city: string
  bedrooms: number
  bathrooms: number
  images: PropertyImage[]
  category: { id: string; name: string; slug: string }
}

export const usePropertyDetail = (slug: string) => {
  // Main property fetch by slug
  const propertyQuery = useApi<ApiResponse<PropertyDetail>>(
    queryKeys.propertyBySlug(slug),
    `/api/v1/properties/slug/${slug}`,
    { enabled: Boolean(slug) },
  )

  const propertyId = propertyQuery.data?.data?.id

  // Similar properties — only fetch once we have the property ID
  const similarQuery = useApi<ApiResponse<PropertyListItem[]>>(
    queryKeys.similarProperties(propertyId ?? ''),
    `/api/v1/properties/${propertyId}/similar`,
    { enabled: Boolean(propertyId) },
  )

  // First page of reviews
  const reviewsQuery = useApi<ApiResponse<PropertyReview[]>>(
    queryKeys.propertyReviews(propertyId ?? ''),
    `/api/v1/properties/${propertyId}/reviews`,
    { enabled: Boolean(propertyId) },
  )

  return {
    property: propertyQuery.data?.data,
    isLoading: propertyQuery.isLoading,
    isError: propertyQuery.isError,
    notFound: propertyQuery.isError,
    similarProperties: similarQuery.data?.data ?? [],
    reviews: reviewsQuery.data?.data ?? [],
    reviewsPagination: reviewsQuery.meta?.pagination,
  }
}
