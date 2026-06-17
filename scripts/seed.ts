/**
 * Seeds MongoDB with realistic Asheville, NC listings + demo users.
 * Run: npm run seed   (reads MONGODB_URI from .env.local)
 */
import { config } from "dotenv";
config({ path: ".env.local" });

import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../src/server/models/user.model";
import { Property } from "../src/server/models/property.model";
import { Favorite } from "../src/server/models/favorite.model";
import type { Amenity, ListingType, PropertyType } from "../src/lib/types";

type Seed = {
  title: string;
  neighborhood: string;
  lat: number;
  lng: number;
  line1: string;
  zip: string;
  price: number;
  listingType: ListingType;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  sqft: number;
  lotAcres?: number;
  yearBuilt?: number;
  renovatedYear?: number;
  amenities: Amenity[];
  photos: { gradient: string; label: string }[];
  description: string;
};

// Real Asheville neighborhoods with approximate centers; each listing jitters
// slightly around its neighborhood so map pins spread naturally.
const N = {
  montford: { lat: 35.6075, lng: -82.5615, zip: "28801" },
  westAsheville: { lat: 35.5785, lng: -82.5985, zip: "28806" },
  oakley: { lat: 35.5575, lng: -82.5145, zip: "28803" },
  kenilworth: { lat: 35.5725, lng: -82.5355, zip: "28803" },
  northAsheville: { lat: 35.6265, lng: -82.5565, zip: "28804" },
  downtown: { lat: 35.5955, lng: -82.5515, zip: "28801" },
  riverArts: { lat: 35.5835, lng: -82.5665, zip: "28801" },
  hawCreek: { lat: 35.5945, lng: -82.4875, zip: "28805" },
  bevHills: { lat: 35.5905, lng: -82.5005, zip: "28805" },
  biltmoreForest: { lat: 35.5355, lng: -82.5395, zip: "28803" },
} as const;

const G = (gradient: string, label: string) => ({ gradient, label });

function jitter(base: number, i: number, span = 0.012): number {
  // deterministic spread so re-seeding is stable
  return base + (((i * 73) % 19) / 19 - 0.5) * span;
}

const RAW: Omit<Seed, "lat" | "lng">[] = [
  { title: "Renovated Craftsman in Montford", neighborhood: "montford", line1: "28 Birchwood Ln", zip: N.montford.zip, price: 612000, listingType: "sale", propertyType: "house", bedrooms: 4, bathrooms: 3, sqft: 2340, lotAcres: 0.4, yearBuilt: 1972, renovatedYear: 2023, amenities: ["backyard", "garage", "fireplace", "renovated"], photos: [G("porch", "front porch"), G("kitchen", "oak island kitchen"), G("garden", "west-facing yard"), G("living", "living room")], description: "Renovated craftsman on a tree-lined Montford street. Brand-new kitchen with an oak island, wrap-around porch, and a west-facing backyard that catches a sunset every single day. Ten minutes' walk to downtown." },
  { title: "Sunny West Asheville Bungalow", neighborhood: "westAsheville", line1: "114 Sage Ct", zip: N.westAsheville.zip, price: 485000, listingType: "sale", propertyType: "house", bedrooms: 3, bathrooms: 2, sqft: 1810, lotAcres: 0.22, yearBuilt: 1948, renovatedYear: 2019, amenities: ["backyard", "petFriendly", "fireplace"], photos: [G("garden", "garden view"), G("living", "sunlit living"), G("bedroom", "primary bedroom")], description: "Classic bungalow steps from Haywood Road's cafes and breweries. Original hardwoods, a cozy reading nook, and a fenced yard the dog will love." },
  { title: "Brick Ranch in Oakley", neighborhood: "oakley", line1: "9 Kentwood Dr", zip: N.oakley.zip, price: 559000, listingType: "sale", propertyType: "house", bedrooms: 3, bathrooms: 3, sqft: 2050, lotAcres: 0.31, yearBuilt: 1965, amenities: ["garage", "ac", "backyard"], photos: [G("brick", "brick facade"), G("kitchen", "eat-in kitchen"), G("deck", "rear deck")], description: "Solid all-brick ranch with great bones on a quiet Oakley cul-de-sac. Single-level living, oversized two-car garage, and room to make it your own." },
  { title: "Hillside Modern with Mountain Views", neighborhood: "kenilworth", line1: "301 Vista Rdg", zip: N.kenilworth.zip, price: 729000, listingType: "sale", propertyType: "house", bedrooms: 4, bathrooms: 4, sqft: 2780, lotAcres: 0.5, yearBuilt: 2015, amenities: ["view", "garage", "ac", "fireplace"], photos: [G("hillside", "hillside deck"), G("facade", "modern facade"), G("living", "great room"), G("bath", "spa bath")], description: "Contemporary build perched in Kenilworth with layered Blue Ridge views from nearly every room. Walls of glass, chef's kitchen, and a deck made for evenings." },
  { title: "Downtown Loft at Pack Square", neighborhood: "downtown", line1: "16 Biltmore Ave #4B", zip: N.downtown.zip, price: 2400, listingType: "rent", propertyType: "condo", bedrooms: 1, bathrooms: 1, sqft: 920, yearBuilt: 2008, amenities: ["ac", "view", "petFriendly"], photos: [G("living", "open loft"), G("kitchen", "galley kitchen")], description: "Live above it all in this airy loft on Pack Square. Exposed brick, twelve-foot ceilings, and the best people-watching balcony downtown." },
  { title: "River Arts District Live/Work", neighborhood: "riverArts", line1: "8 Foundy St #2", zip: N.riverArts.zip, price: 2950, listingType: "rent", propertyType: "condo", bedrooms: 2, bathrooms: 2, sqft: 1240, yearBuilt: 2019, amenities: ["ac", "view", "renovated"], photos: [G("facade", "industrial facade"), G("living", "studio space"), G("kitchen", "concrete kitchen")], description: "A maker's dream in the RAD: polished concrete floors, north-facing light, and the French Broad River a block away. Galleries and coffee at your door." },
  { title: "North Asheville Tudor", neighborhood: "northAsheville", line1: "42 Charlotte St", zip: N.northAsheville.zip, price: 845000, listingType: "sale", propertyType: "house", bedrooms: 5, bathrooms: 4, sqft: 3210, lotAcres: 0.45, yearBuilt: 1929, renovatedYear: 2021, amenities: ["fireplace", "garage", "backyard", "renovated"], photos: [G("facade", "tudor facade"), G("living", "formal living"), G("kitchen", "renovated kitchen"), G("garden", "terraced garden")], description: "Storybook Tudor in coveted North Asheville. Arched doorways, leaded glass, and a chef's kitchen that respects the home's 1929 character." },
  { title: "Haw Creek Family Home", neighborhood: "hawCreek", line1: "57 Beverly Rd", zip: N.hawCreek.zip, price: 524000, listingType: "sale", propertyType: "house", bedrooms: 4, bathrooms: 3, sqft: 2210, lotAcres: 0.38, yearBuilt: 1998, amenities: ["backyard", "garage", "ac", "petFriendly"], photos: [G("porch", "covered porch"), G("living", "family room"), G("garden", "level backyard")], description: "Move-in ready in the Haw Creek valley with easy highway access. Open main level, big bonus room upstairs, and a flat fenced yard ringed by trees." },
  { title: "Beverly Hills Mid-Century", neighborhood: "bevHills", line1: "120 Larchmont Rd", zip: N.bevHills.zip, price: 469000, listingType: "sale", propertyType: "house", bedrooms: 3, bathrooms: 2, sqft: 1690, lotAcres: 0.28, yearBuilt: 1958, amenities: ["fireplace", "backyard", "ac"], photos: [G("brick", "mid-century facade"), G("living", "sunken living"), G("kitchen", "retro kitchen")], description: "Time-capsule mid-century with terrazzo entry and a stone fireplace. A rare chance in Beverly Hills, close to the VA and parks." },
  { title: "Biltmore Forest Estate", neighborhood: "biltmoreForest", line1: "3 Stuyvesant Crescent", zip: N.biltmoreForest.zip, price: 1850000, listingType: "sale", propertyType: "house", bedrooms: 6, bathrooms: 6, sqft: 5400, lotAcres: 1.2, yearBuilt: 1936, renovatedYear: 2020, amenities: ["pool", "garage", "fireplace", "view", "renovated"], photos: [G("facade", "stone estate"), G("living", "grand salon"), G("kitchen", "catering kitchen"), G("deck", "pool terrace"), G("garden", "manicured grounds")], description: "A landmark estate in gated Biltmore Forest. Slate roof, restored millwork, saltwater pool, and over an acre of mature gardens minutes from the Biltmore Estate." },
  { title: "Cottage near UNCA", neighborhood: "northAsheville", line1: "11 Edgemont Rd", zip: N.northAsheville.zip, price: 1950, listingType: "rent", propertyType: "house", bedrooms: 2, bathrooms: 1, sqft: 980, yearBuilt: 1951, amenities: ["backyard", "petFriendly", "fireplace"], photos: [G("porch", "cottage porch"), G("living", "snug living")], description: "Charming rental cottage a short walk from UNCA. Fenced yard, gas fireplace, and a screened porch for slow mornings." },
  { title: "West Asheville Townhome", neighborhood: "westAsheville", line1: "205 Bear Creek Rd #7", zip: N.westAsheville.zip, price: 389000, listingType: "sale", propertyType: "townhouse", bedrooms: 2, bathrooms: 3, sqft: 1480, yearBuilt: 2017, amenities: ["garage", "ac", "renovated"], photos: [G("facade", "townhome row"), G("living", "open main"), G("bedroom", "loft bedroom")], description: "Low-maintenance townhome with an attached garage and a private rooftop deck. Lock-and-leave living minutes from the river district." },
  { title: "Kenilworth Apartment", neighborhood: "kenilworth", line1: "78 Caledonia Rd #3", zip: N.kenilworth.zip, price: 1650, listingType: "rent", propertyType: "apartment", bedrooms: 1, bathrooms: 1, sqft: 740, yearBuilt: 1986, renovatedYear: 2022, amenities: ["ac", "renovated", "petFriendly"], photos: [G("living", "bright unit"), G("kitchen", "updated kitchen")], description: "Freshly renovated one-bedroom in leafy Kenilworth. New everything, off-street parking, and a five-minute drive to Mission Hospital." },
  { title: "Downtown Penthouse", neighborhood: "downtown", line1: "21 Battery Park Ave #9A", zip: N.downtown.zip, price: 1290000, listingType: "sale", propertyType: "condo", bedrooms: 3, bathrooms: 3, sqft: 2100, yearBuilt: 2014, amenities: ["view", "ac", "garage", "renovated"], photos: [G("living", "penthouse living"), G("kitchen", "chef kitchen"), G("deck", "skyline terrace"), G("bath", "marble bath")], description: "Top-floor penthouse with 270° mountain and city views. Floor-to-ceiling glass, two parking spaces, and a wraparound terrace above Battery Park." },
  { title: "Oakley Starter Home", neighborhood: "oakley", line1: "33 Fairview Rd", zip: N.oakley.zip, price: 339000, listingType: "sale", propertyType: "house", bedrooms: 2, bathrooms: 1, sqft: 1100, lotAcres: 0.19, yearBuilt: 1955, amenities: ["backyard", "petFriendly"], photos: [G("brick", "brick cottage"), G("garden", "garden")], description: "Affordable entry into the Asheville market. Solid little home with a deep backyard, garden beds, and a workshop shed out back." },
  { title: "River Arts Studio Rental", neighborhood: "riverArts", line1: "1 Roberts St #11", zip: N.riverArts.zip, price: 1450, listingType: "rent", propertyType: "apartment", bedrooms: 1, bathrooms: 1, sqft: 560, yearBuilt: 2021, amenities: ["ac", "renovated", "view"], photos: [G("living", "studio")], description: "Compact, modern studio in the heart of the RAD. Big windows, in-unit laundry, and walkable to every gallery and taproom in the district." },
  { title: "Montford Victorian Duplex", neighborhood: "montford", line1: "64 Cumberland Ave", zip: N.montford.zip, price: 695000, listingType: "sale", propertyType: "townhouse", bedrooms: 4, bathrooms: 3, sqft: 2600, yearBuilt: 1905, renovatedYear: 2018, amenities: ["fireplace", "backyard", "renovated"], photos: [G("facade", "victorian facade"), G("living", "parlor"), G("kitchen", "shared kitchen"), G("porch", "wrap porch")], description: "Income-producing Victorian in the Montford historic district. Live in one side, rent the other — or restore to a single grand residence." },
  { title: "North Asheville Modern", neighborhood: "northAsheville", line1: "9 Griffing Blvd", zip: N.northAsheville.zip, price: 925000, listingType: "sale", propertyType: "house", bedrooms: 4, bathrooms: 3, sqft: 2950, lotAcres: 0.36, yearBuilt: 2022, amenities: ["view", "garage", "ac", "renovated", "fireplace"], photos: [G("facade", "modern build"), G("living", "great room"), G("kitchen", "waterfall island"), G("deck", "covered deck")], description: "New-construction modern with white-oak floors and a screened outdoor room. Energy-efficient, EV-ready garage, walk to Beaver Lake." },
  { title: "Haw Creek Ranch", neighborhood: "hawCreek", line1: "120 New Haw Creek Rd", zip: N.hawCreek.zip, price: 412000, listingType: "sale", propertyType: "house", bedrooms: 3, bathrooms: 2, sqft: 1560, lotAcres: 0.41, yearBuilt: 1976, amenities: ["backyard", "garage", "fireplace"], photos: [G("brick", "ranch facade"), G("living", "den"), G("garden", "creek-side lot")], description: "One-level ranch backing to a quiet creek. Big eat-in kitchen, wood-burning fireplace, and a carport plus detached garage." },
  { title: "Biltmore Village Condo", neighborhood: "biltmoreForest", line1: "10 Hendersonville Rd #204", zip: N.biltmoreForest.zip, price: 2200, listingType: "rent", propertyType: "condo", bedrooms: 2, bathrooms: 2, sqft: 1150, yearBuilt: 2010, amenities: ["ac", "garage", "renovated"], photos: [G("facade", "village condo"), G("living", "open plan"), G("kitchen", "granite kitchen")], description: "Walkable Biltmore Village living. Secure garage parking, elevator building, and steps from the train depot shops and restaurants." },
  { title: "West Asheville Fixer", neighborhood: "westAsheville", line1: "302 Vermont Ave", zip: N.westAsheville.zip, price: 365000, listingType: "sale", propertyType: "house", bedrooms: 3, bathrooms: 1, sqft: 1320, lotAcres: 0.2, yearBuilt: 1940, amenities: ["backyard", "petFriendly"], photos: [G("porch", "needs love porch"), G("kitchen", "original kitchen")], description: "Bring your vision. Great lot and location in West Asheville, priced for the work it needs. Sold as-is — equity is waiting." },
  { title: "Downtown Studio Rental", neighborhood: "downtown", line1: "55 Haywood St #7", zip: N.downtown.zip, price: 1395, listingType: "rent", propertyType: "apartment", bedrooms: 0, bathrooms: 1, sqft: 480, yearBuilt: 1925, renovatedYear: 2020, amenities: ["ac", "renovated"], photos: [G("living", "city studio")], description: "Efficient downtown studio in a restored 1920s building. Walk to everything; parking available next door. Perfect city pied-à-terre." },
  { title: "Kenilworth Bungalow", neighborhood: "kenilworth", line1: "14 Forest Hill Dr", zip: N.kenilworth.zip, price: 575000, listingType: "sale", propertyType: "house", bedrooms: 3, bathrooms: 2, sqft: 1880, lotAcres: 0.27, yearBuilt: 1939, renovatedYear: 2021, amenities: ["fireplace", "backyard", "renovated", "garage"], photos: [G("porch", "bungalow porch"), G("living", "living room"), G("kitchen", "white kitchen"), G("garden", "private yard")], description: "Beautifully updated bungalow on one of Kenilworth's prettiest streets. Arched ceilings, a chef's kitchen, and a fully fenced backyard." },
  { title: "Oakley Townhome", neighborhood: "oakley", line1: "88 Sweeten Creek Rd #12", zip: N.oakley.zip, price: 359000, listingType: "sale", propertyType: "townhouse", bedrooms: 3, bathrooms: 3, sqft: 1620, yearBuilt: 2020, amenities: ["garage", "ac", "petFriendly"], photos: [G("facade", "new townhome"), G("living", "open living"), G("bedroom", "primary suite")], description: "Like-new townhome with a one-car garage and a flex room on the ground floor. Low HOA, great commuter location south of town." },
];

async function run() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI not set (check .env.local)");
  }
  console.log("Connecting to MongoDB...");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected. Clearing collections...");
  await Promise.all([
    User.deleteMany({}),
    Property.deleteMany({}),
    Favorite.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash("Demo1234!", 10);
  const [agent, agent2, user] = await User.create([
    { name: "Julia Vance", email: "agent@nesthunt.dev", passwordHash, role: "agent", agentTitle: "Listing agent · ★ 4.9 · 86 sales" },
    { name: "Marcus Reed", email: "agent2@nesthunt.dev", passwordHash, role: "agent", agentTitle: "Listing agent · ★ 4.7 · 51 sales" },
    { name: "Demo Buyer", email: "user@nesthunt.dev", passwordHash, role: "user" },
  ]);

  const agents = [agent._id, agent2._id];
  const docs = RAW.map((r, i) => {
    const center = N[r.neighborhood as keyof typeof N];
    return {
      ...r,
      address: {
        line1: r.line1,
        neighborhood: r.neighborhood.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim(),
        city: "Asheville",
        state: "NC",
        zip: r.zip,
      },
      location: {
        type: "Point" as const,
        coordinates: [jitter(center.lng, i), jitter(center.lat, i + 3)] as [number, number],
      },
      status: "published" as const,
      agent: agents[i % 2],
    };
  });

  const created = await Property.insertMany(docs);
  console.log(`Inserted ${created.length} properties.`);

  // Give the demo user a couple of favorites to make the UI feel lived-in.
  await Favorite.create([
    { user: user._id, property: created[0]._id },
    { user: user._id, property: created[3]._id },
  ]);
  console.log("Seeded 2 favorites for the demo user.");

  await mongoose.disconnect();
  console.log("Done.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
