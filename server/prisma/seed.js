require('dotenv').config();
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SEED_AGENT_EMAIL = 'seed-agent@marinaheights.ae';

const PROPERTIES = [
  {
    title: 'Waterfront 2BR Apartment with Marina Views',
    description: 'Bright two-bedroom apartment on a high floor overlooking Dubai Marina, walking distance to the promenade and metro.',
    price: 2100000,
    location: 'Dubai Marina, Dubai',
    type: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1350,
    images: ['https://images.marinaheights.ae/seed/marina-1.jpg', 'https://images.marinaheights.ae/seed/marina-2.jpg'],
    tourUrl: null,
  },
  {
    title: 'Signature Villa on Palm Jumeirah',
    description: 'Six-bedroom beachfront villa with private pool, direct beach access and skyline views across the Palm.',
    price: 18500000,
    location: 'Palm Jumeirah, Dubai',
    type: 'Villa',
    bedrooms: 5,
    bathrooms: 6,
    sqft: 8200,
    images: ['https://images.marinaheights.ae/seed/palm-1.jpg', 'https://images.marinaheights.ae/seed/palm-2.jpg'],
    tourUrl: 'https://my.matterport.com/show/?m=seed-palm-villa',
  },
  {
    title: 'Downtown Dubai Burj Khalifa View Penthouse',
    description: 'Three-bedroom penthouse with wraparound terrace and direct views of Burj Khalifa and the Dubai Fountain.',
    price: 9750000,
    location: 'Downtown Dubai, Dubai',
    type: 'Penthouse',
    bedrooms: 3,
    bathrooms: 4,
    sqft: 3100,
    images: ['https://images.marinaheights.ae/seed/downtown-1.jpg'],
    tourUrl: 'https://my.matterport.com/show/?m=seed-downtown-penthouse',
  },
  {
    title: 'Modern Studio in Business Bay',
    description: 'Efficient studio in a new-build tower, close to the canal and metro, ideal for first-time investors.',
    price: 950000,
    location: 'Business Bay, Dubai',
    type: 'Apartment',
    bedrooms: 0,
    bathrooms: 1,
    sqft: 480,
    images: ['https://images.marinaheights.ae/seed/businessbay-1.jpg'],
    tourUrl: null,
  },
  {
    title: 'Creek Harbour 3BR with Skyline Views',
    description: 'Family-sized three-bedroom apartment overlooking Dubai Creek Harbour and the future tower district.',
    price: 2850000,
    location: 'Dubai Creek Harbour, Dubai',
    type: 'Apartment',
    bedrooms: 3,
    bathrooms: 3,
    sqft: 1800,
    images: ['https://images.marinaheights.ae/seed/creekharbour-1.jpg'],
    tourUrl: null,
  },
  {
    title: 'Family Townhouse in Jumeirah Village Circle',
    description: 'Three-bedroom townhouse with private garden in a quiet, family-friendly JVC community.',
    price: 1650000,
    location: 'Jumeirah Village Circle, Dubai',
    type: 'Townhouse',
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2100,
    images: ['https://images.marinaheights.ae/seed/jvc-1.jpg'],
    tourUrl: null,
  },
  {
    title: 'Corniche-Facing Apartment, Abu Dhabi',
    description: 'Two-bedroom apartment with unobstructed sea views along the Abu Dhabi Corniche.',
    price: 1950000,
    location: 'Corniche Road, Abu Dhabi',
    type: 'Apartment',
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1400,
    images: ['https://images.marinaheights.ae/seed/corniche-1.jpg'],
    tourUrl: null,
  },
  {
    title: 'Beachfront Villa on Saadiyat Island',
    description: 'Four-bedroom villa steps from the beach on Saadiyat Island, close to the cultural district and international schools.',
    price: 12300000,
    location: 'Saadiyat Island, Abu Dhabi',
    type: 'Villa',
    bedrooms: 4,
    bathrooms: 5,
    sqft: 5600,
    images: ['https://images.marinaheights.ae/seed/saadiyat-1.jpg'],
    tourUrl: 'https://my.matterport.com/show/?m=seed-saadiyat-villa',
  },
];

async function main() {
  const passwordHash = await bcrypt.hash('SeedAgent123!', 10);

  const agent = await prisma.user.upsert({
    where: { email: SEED_AGENT_EMAIL },
    update: {},
    create: {
      name: 'Marina Heights Seed Agent',
      email: SEED_AGENT_EMAIL,
      passwordHash,
      role: 'AGENT',
      phone: '+9715550000',
    },
  });

  // Idempotent: wipe this agent's previously seeded listings before recreating them.
  await prisma.property.deleteMany({ where: { agentId: agent.id } });

  await prisma.property.createMany({
    data: PROPERTIES.map((p) => ({ ...p, agentId: agent.id })),
  });

  console.log(`Seeded ${PROPERTIES.length} properties for agent ${agent.email} (id: ${agent.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
