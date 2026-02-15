import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const categories = [
  { name: 'Apartment', slug: 'apartment', icon: 'fa-building' },
  { name: 'Villa', slug: 'villa', icon: 'fa-home' },
  { name: 'House', slug: 'house', icon: 'fa-house-chimney' },
  { name: 'Office', slug: 'office', icon: 'fa-briefcase' },
  { name: 'Shopping Mall', slug: 'shopping-mall', icon: 'fa-store' },
  { name: 'Industry', slug: 'industry', icon: 'fa-industry' },
  { name: 'Loft', slug: 'loft', icon: 'fa-warehouse' },
  { name: 'Medical', slug: 'medical', icon: 'fa-hospital' },
];

const amenities = [
  { name: 'A/C & Heating', icon: 'fa-snowflake' },
  { name: 'Garages', icon: 'fa-warehouse' },
  { name: 'Swimming Pool', icon: 'fa-water-ladder' },
  { name: 'Parking', icon: 'fa-square-parking' },
  { name: 'Lake View', icon: 'fa-water' },
  { name: 'Garden', icon: 'fa-tree' },
  { name: 'Disabled Access', icon: 'fa-wheelchair' },
  { name: 'Pet Friendly', icon: 'fa-paw' },
  { name: 'Ceiling Height', icon: 'fa-arrows-up-down' },
  { name: 'Fireplace', icon: 'fa-fire' },
  { name: 'WiFi', icon: 'fa-wifi' },
  { name: 'Laundry', icon: 'fa-shirt' },
];

const services = [
  { title: 'Buy a home', slug: 'buy-a-home', description: 'Find your perfect home from our extensive listings of properties for sale.', icon: 'fa-house', order: 1 },
  { title: 'Rent a home', slug: 'rent-a-home', description: 'Discover rental properties that match your needs and budget.', icon: 'fa-key', order: 2 },
  { title: 'Sell a home', slug: 'sell-a-home', description: 'List your property and connect with potential buyers quickly.', icon: 'fa-tag', order: 3 },
  { title: 'Mortgage', slug: 'mortgage', description: 'Get assistance with mortgage calculations and financing options.', icon: 'fa-calculator', order: 4 },
  { title: 'Consulting', slug: 'consulting', description: 'Expert real estate consulting for investment and property decisions.', icon: 'fa-handshake', order: 5 },
  { title: 'Property Management', slug: 'property-management', description: 'Professional property management services for landlords.', icon: 'fa-building-user', order: 6 },
];

const pricingPlans = [
  {
    name: 'Free',
    price: 0,
    description: 'Basic plan for individual users',
    features: ['Up to 3 listings', 'Basic search', 'Email support'],
    tier: 'FREE' as const,
  },
  {
    name: 'Gold',
    price: 19.99,
    description: 'For active property managers',
    features: ['Up to 20 listings', 'Featured listings', 'Advanced search', 'Priority support', 'Analytics dashboard'],
    tier: 'GOLD' as const,
  },
  {
    name: 'Business',
    price: 49.99,
    description: 'For agencies and professionals',
    features: ['Unlimited listings', 'Featured listings', 'Advanced search', '24/7 support', 'Full analytics', 'Team management', 'API access'],
    tier: 'BUSINESS' as const,
  },
];

const blogCategories = [
  { name: 'Real Estate', slug: 'real-estate' },
  { name: 'Interior Design', slug: 'interior-design' },
  { name: 'Market Trends', slug: 'market-trends' },
  { name: 'Home Improvement', slug: 'home-improvement' },
  { name: 'Investment', slug: 'investment' },
];

const blogTags = [
  { name: 'Tips', slug: 'tips' },
  { name: 'Guide', slug: 'guide' },
  { name: 'News', slug: 'news' },
  { name: 'Luxury', slug: 'luxury' },
  { name: 'Budget', slug: 'budget' },
  { name: 'Renovation', slug: 'renovation' },
];

const main = async () => {
  console.log('Seeding database...');

  // Seed categories
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`Seeded ${categories.length} categories`);

  // Seed amenities
  for (const amenity of amenities) {
    await prisma.amenity.upsert({
      where: { name: amenity.name },
      update: {},
      create: amenity,
    });
  }
  console.log(`Seeded ${amenities.length} amenities`);

  // Seed services
  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service,
    });
  }
  console.log(`Seeded ${services.length} services`);

  // Seed pricing plans
  for (const plan of pricingPlans) {
    await prisma.pricingPlan.upsert({
      where: { id: plan.tier },
      update: {},
      create: plan,
    });
  }
  console.log(`Seeded ${pricingPlans.length} pricing plans`);

  // Seed blog categories
  for (const cat of blogCategories) {
    await prisma.blogCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }
  console.log(`Seeded ${blogCategories.length} blog categories`);

  // Seed blog tags
  for (const tag of blogTags) {
    await prisma.blogTag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    });
  }
  console.log(`Seeded ${blogTags.length} blog tags`);

  // Seed admin user
  const hashedPassword = await bcrypt.hash('admin123456', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@estatevista.com' },
    update: {},
    create: {
      name: 'Admin',
      email: 'admin@estatevista.com',
      password: hashedPassword,
      role: 'ADMIN',
      bio: 'EstateVista platform administrator',
    },
  });
  console.log('Seeded admin user');

  // Seed sample agent users and agencies
  const agentPassword = await bcrypt.hash('agent123456', 10);
  const agencyNames = [
    { name: 'Prime Properties', slug: 'prime-properties', city: 'New York' },
    { name: 'Skyline Realty', slug: 'skyline-realty', city: 'Los Angeles' },
    { name: 'Urban Living Co.', slug: 'urban-living-co', city: 'Chicago' },
    { name: 'Coastal Homes', slug: 'coastal-homes', city: 'Miami' },
  ];

  for (const agencyData of agencyNames) {
    await prisma.agency.upsert({
      where: { slug: agencyData.slug },
      update: {},
      create: {
        name: agencyData.name,
        slug: agencyData.slug,
        description: `${agencyData.name} is a leading real estate agency in ${agencyData.city}.`,
        city: agencyData.city,
        country: 'US',
        email: `info@${agencyData.slug}.com`,
        phone: '+1-555-0100',
      },
    });
  }
  console.log(`Seeded ${agencyNames.length} agencies`);

  const agencies = await prisma.agency.findMany();

  const agentNames = [
    'James Wilson', 'Sarah Johnson', 'Michael Brown', 'Emily Davis',
    'Robert Miller', 'Jennifer Garcia', 'David Martinez', 'Lisa Anderson',
  ];

  for (let i = 0; i < agentNames.length; i++) {
    const email = `${agentNames[i].toLowerCase().replace(' ', '.')}@estatevista.com`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name: agentNames[i],
        email,
        password: agentPassword,
        role: 'AGENT',
        bio: `Experienced real estate agent specializing in residential properties.`,
        city: agencies[i % agencies.length].city || 'New York',
        country: 'US',
      },
    });

    await prisma.agent.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        agencyId: agencies[i % agencies.length].id,
        specializations: ['Residential', 'Commercial'],
      },
    });
  }
  console.log(`Seeded ${agentNames.length} agents`);

  // Seed sample properties
  const allCategories = await prisma.category.findMany();
  const allAmenities = await prisma.amenity.findMany();
  const allAgents = await prisma.agent.findMany({ include: { user: true } });

  const propertyData = [
    { title: 'Modern Downtown Apartment', status: 'FOR_SALE', type: 'Apartment', price: 250000, sqft: 1200, bedrooms: 2, bathrooms: 1, city: 'New York', address: '123 Main St' },
    { title: 'Luxury Waterfront Villa', status: 'FOR_SALE', type: 'Villa', price: 850000, sqft: 3500, bedrooms: 5, bathrooms: 4, city: 'Miami', address: '456 Ocean Dr' },
    { title: 'Cozy Suburban House', status: 'FOR_SALE', type: 'House', price: 420000, sqft: 2200, bedrooms: 3, bathrooms: 2, city: 'Chicago', address: '789 Oak Ave' },
    { title: 'Penthouse Suite with City View', status: 'FOR_RENT', type: 'Apartment', price: 5500, sqft: 2800, bedrooms: 4, bathrooms: 3, city: 'New York', address: '321 Park Ave' },
    { title: 'Family Home with Garden', status: 'FOR_SALE', type: 'House', price: 380000, sqft: 1800, bedrooms: 3, bathrooms: 2, city: 'Los Angeles', address: '555 Elm St' },
    { title: 'Studio Loft in Arts District', status: 'FOR_RENT', type: 'Loft', price: 1800, sqft: 650, bedrooms: 1, bathrooms: 1, city: 'Los Angeles', address: '100 Art Blvd' },
    { title: 'Executive Office Space', status: 'FOR_RENT', type: 'Office', price: 3200, sqft: 1500, bedrooms: 0, bathrooms: 2, city: 'New York', address: '200 Business Park' },
    { title: 'Beachside Retreat', status: 'FOR_SALE', type: 'Villa', price: 1200000, sqft: 4000, bedrooms: 6, bathrooms: 5, city: 'Miami', address: '777 Beach Rd' },
    { title: 'Contemporary Townhouse', status: 'FOR_SALE', type: 'House', price: 520000, sqft: 2400, bedrooms: 4, bathrooms: 3, city: 'Chicago', address: '900 Maple Dr' },
    { title: 'Charming Studio Apartment', status: 'FOR_RENT', type: 'Apartment', price: 1200, sqft: 450, bedrooms: 1, bathrooms: 1, city: 'New York', address: '50 Broadway' },
    { title: 'Spacious Industrial Loft', status: 'FOR_RENT', type: 'Loft', price: 2500, sqft: 1800, bedrooms: 2, bathrooms: 1, city: 'Chicago', address: '400 Factory Ln' },
    { title: 'Mediterranean Villa', status: 'FOR_SALE', type: 'Villa', price: 675000, sqft: 3200, bedrooms: 4, bathrooms: 3, city: 'Los Angeles', address: '600 Sunset Blvd' },
  ];

  const getCategoryId = (type: string) => {
    const cat = allCategories.find(c => c.name.toLowerCase() === type.toLowerCase());
    return cat?.id || allCategories[0].id;
  };

  for (let i = 0; i < propertyData.length; i++) {
    const p = propertyData[i];
    const slug = p.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-');
    const agent = allAgents[i % allAgents.length];
    const randomAmenities = allAmenities.slice(0, 3 + (i % 5));

    await prisma.property.upsert({
      where: { slug },
      update: {},
      create: {
        title: p.title,
        slug,
        description: `Beautiful ${p.type.toLowerCase()} located in ${p.city}. This property features ${p.bedrooms} bedrooms and ${p.bathrooms} bathrooms with ${p.sqft} sqft of living space.`,
        status: p.status as 'FOR_RENT' | 'FOR_SALE',
        type: p.type,
        price: p.price,
        priceText: p.status === 'FOR_RENT' ? '/month' : '',
        sqft: p.sqft,
        bedrooms: p.bedrooms,
        bathrooms: p.bathrooms,
        kitchens: 1,
        garden: i % 3 === 0,
        address: p.address,
        city: p.city,
        country: 'US',
        featured: i < 4,
        userId: agent.userId,
        categoryId: getCategoryId(p.type),
        agentId: agent.id,
        amenities: {
          create: randomAmenities.map(a => ({ amenityId: a.id })),
        },
        images: {
          create: [
            { url: `/assets/images/listing/img_${(i % 6) + 1}.jpg`, publicId: `seed-property-${i}-1`, order: 0 },
            { url: `/assets/images/listing/img_${((i + 1) % 6) + 1}.jpg`, publicId: `seed-property-${i}-2`, order: 1 },
          ],
        },
      },
    });
  }
  console.log(`Seeded ${propertyData.length} properties`);

  // Seed blog posts
  const blogCats = await prisma.blogCategory.findMany();
  const blogTagList = await prisma.blogTag.findMany();

  const blogPosts = [
    { title: 'Top 10 Tips for First-Time Home Buyers', content: 'Buying your first home is an exciting milestone. Here are our top 10 tips to help you navigate the process smoothly...', category: 'Real Estate' },
    { title: 'Interior Design Trends for 2026', content: 'Discover the latest interior design trends that are shaping homes in 2026...', category: 'Interior Design' },
    { title: 'Understanding the Real Estate Market in 2026', content: 'The real estate market continues to evolve. Here is what you need to know about current market trends...', category: 'Market Trends' },
    { title: 'How to Increase Your Property Value', content: 'Simple renovations and improvements can significantly boost your property value...', category: 'Home Improvement' },
    { title: 'Real Estate Investment Guide for Beginners', content: 'Starting your journey in real estate investment? This comprehensive guide covers everything you need to know...', category: 'Investment' },
    { title: 'The Art of Home Staging', content: 'Learn how professional home staging can help sell your property faster and at a higher price...', category: 'Real Estate' },
  ];

  for (let i = 0; i < blogPosts.length; i++) {
    const post = blogPosts[i];
    const slug = post.title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_]+/g, '-');
    const cat = blogCats.find(c => c.name === post.category);
    const postTags = blogTagList.slice(i % 3, (i % 3) + 2);

    await prisma.blogPost.upsert({
      where: { slug },
      update: {},
      create: {
        title: post.title,
        slug,
        content: post.content,
        excerpt: post.content.substring(0, 150) + '...',
        readingTime: 5 + (i % 4),
        published: true,
        authorId: adminUser.id,
        categoryId: cat?.id,
        tags: {
          create: postTags.map(t => ({ tagId: t.id })),
        },
      },
    });
  }
  console.log(`Seeded ${blogPosts.length} blog posts`);

  console.log('Database seeding completed!');
};

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
