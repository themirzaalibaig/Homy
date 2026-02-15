import { z } from 'zod';

export const createPropertySchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().optional(),
  status: z.enum(['FOR_RENT', 'FOR_SALE']),
  type: z.string().min(1).max(50),
  price: z.number().min(0, 'Price must be positive'),
  priceText: z.string().max(50).optional(),
  sqft: z.number().int().min(0),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().int().min(0),
  kitchens: z.number().int().min(0).optional(),
  parkingLots: z.number().int().min(0).optional(),
  garden: z.boolean().default(false),
  address: z.string().optional(),
  city: z.string().min(1, 'City is required').max(100),
  state: z.string().max(100).optional(),
  country: z.string().max(100).default('US'),
  zipCode: z.string().max(20).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  videoTourUrl: z.string().url().optional(),
  categoryId: z.string().uuid(),
  amenityIds: z.array(z.string().uuid()).optional(),
  images: z.array(z.object({
    url: z.string(),
    publicId: z.string(),
    alt: z.string().optional(),
    order: z.number().int().default(0),
  })).optional(),
  floorPlans: z.array(z.object({
    title: z.string().optional(),
    url: z.string(),
    publicId: z.string(),
  })).optional(),
  nearbyPlaces: z.array(z.object({
    name: z.string(),
    type: z.string(),
    distance: z.string().optional(),
  })).optional(),
});

export const updatePropertySchema = createPropertySchema.partial();

export const propertyQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  status: z.enum(['FOR_RENT', 'FOR_SALE']).optional(),
  categoryId: z.string().uuid().optional(),
  city: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  bedrooms: z.coerce.number().int().min(0).optional(),
  bathrooms: z.coerce.number().int().min(0).optional(),
  amenities: z.string().optional(),
  search: z.string().optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'popular']).default('newest'),
  featured: z.coerce.boolean().optional(),
  userId: z.string().uuid().optional(),
  type: z.string().optional(),
  minSqft: z.coerce.number().int().min(0).optional(),
  maxSqft: z.coerce.number().int().min(0).optional(),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export type PropertyQueryInput = z.infer<typeof propertyQuerySchema>;
