/**
 * Seeds Fahrenheit Phuket's starting content (from fahrenheit-phuket.com) and a first admin.
 *   pnpm seed
 * Safe to re-run: each section is skipped when it already has content.
 * Prices are intentionally left empty — enter them in the admin (Prices → …).
 */
import config from '@payload-config'
import path from 'path'
import { getPayload } from 'payload'
import { fileURLToPath } from 'url'

const payload = await getPayload({ config })
const log = (m: string) => payload.logger.info(`[seed] ${m}`)

async function isEmpty(collection: 'users' | 'facilities' | 'passes' | 'treatments' | 'gallery' | 'media' | 'food') {
  const { totalDocs } = await payload.count({ collection, overrideAccess: true })
  return totalDocs === 0
}

// Seed only an empty database (first deploy). FORCE_SEED=1 refreshes the starter texts —
// careful: that overwrites Home page and Contact settings edited in the admin.
const alreadySeeded = (await payload.count({ collection: 'passes', overrideAccess: true })).totalDocs > 0
if (alreadySeeded && !process.env.FORCE_SEED) {
  log('Database already has content — nothing to do.')
  process.exit(0)
}

// ── First admin ────────────────────────────────────────────────
if (await isEmpty('users')) {
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    await payload.create({
      collection: 'users',
      data: { email, password, name: process.env.SEED_ADMIN_NAME || 'Admin', role: 'admin' },
      overrideAccess: true,
    })
    log(`Admin created → ${email} (password from SEED_ADMIN_PASSWORD)`)
  } else {
    log('No SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD set — open /admin and create the first user there.')
  }
}

// ── Brand photos (from the Fahrenheit brand identity PDF) ──────
const assets = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'assets')
const photo: Record<string, number | undefined> = {}
if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
  log('Skipping brand photos: connect a Vercel Blob store and redeploy to add them.')
} else if (await isEmpty('media')) {
  const files: [string, string][] = [
    ['sauna', 'Guest relaxing in the wooden sauna'],
    ['cold-tub', 'Stepping into the wooden cold-plunge tub'],
    ['towel', 'Fahrenheit towel on the sauna bench'],
    ['coconut', 'Fresh coconut'],
  ]
  for (const [name, alt] of files) {
    const doc = await payload.create({
      collection: 'media',
      overrideAccess: true,
      data: { alt },
      filePath: path.join(assets, `${name}.jpg`),
    })
    photo[name] = doc.id
  }
  log(`${files.length} brand photos uploaded`)
}

// ── Contact, hours, booking rules, policies ────────────────────
await payload.updateGlobal({
  slug: 'site-settings',
  overrideAccess: true,
  data: {
    brandName: 'Fahrenheit Phuket',
    tagline: 'Phuket Retreat Center',
    phone: '062-665-2245',
    whatsapp: '66626652245',
    instagram: 'fahrenheit.phuket',
    address: '98/9 Moo 5, Chalong,\nMueang Phuket District, Phuket 83130',
    mapsLink: 'https://www.google.com/maps/search/?api=1&query=Fahrenheit+Phuket+98%2F9+Moo+5+Chalong',
    mapsEmbedQuery: 'Fahrenheit Phuket, 98/9 Moo 5, Chalong, Phuket 83130',
    hours: [{ days: 'Every day', open: '09:00', close: '21:00' }],
    booking: {
      openTime: '09:00',
      lastEntryTime: '19:30',
      slotMinutes: 30,
      capacityPerSlot: 12,
      leadMinutes: 60,
      maxDaysAhead: 60,
    },
    policies: [
      {
        title: 'Age',
        body: 'Guests must be 12 or older. Guests under 18 must be accompanied by a parent or legal guardian.',
      },
      {
        title: 'House rules',
        body: 'Cannabis and illegal substances are not allowed anywhere on the property. Seating is given by availability and cannot be guaranteed.',
      },
      {
        title: 'Bookings & cancellations',
        body: 'All bookings are non-refundable. We hold your reservation for 30 minutes after the booked time. Changes within 15 days depend on availability, and rescheduling must be requested before your original time. No-shows are cancelled without refund.',
      },
      {
        title: 'Packages',
        body: 'Packages are non-transferable, cannot be combined with other promotions and are valid during operating hours only.',
      },
    ],
    seoTitle: 'Fahrenheit — Phuket Retreat Center · Sauna, Ice Bath & Onsen in Chalong',
    seoDescription:
      'Fahrenheit Phuket Retreat Center in Chalong: sauna, steam, ice baths and hot & cold onsen, with healthy lunch and dinner sets (vegan, keto, protein). Day Pass from 1,200 THB. Open daily 09:00–21:00.',
  },
})
log('Site settings saved')

// ── Home page: hero, section order/titles, journey, floor map ──
await payload.updateGlobal({
  slug: 'home',
  overrideAccess: true,
  data: {
    heroEyebrow: 'Phuket Retreat Center · Chalong',
    heroHeadline: 'Heat.\nIce.\nReset.',
    heroText:
      'Sauna, steam, ice baths and hot & cold onsen — with a healthy lunch or dinner set to finish the day. Move between hot and cold, then rest.',
    heroImage: photo.sauna,
    aboutImage: photo.towel,
    foodImage: photo.coconut,
    heroPrimaryLabel: 'Book now',
    heroSecondaryLabel: 'See prices',
    heroSecondaryHref: '#pricing',
    showTicker: true,
    sections: [
      {
        type: 'journey',
        navLabel: 'Journey',
        eyebrow: 'The method',
        title: 'The thermal journey',
        intro: 'One loop, repeated: heat, cold, steam, rest. Go round as many times as feels good.',
      },
      {
        type: 'about',
        showInNav: false,
        eyebrow: 'About Fahrenheit',
        title: 'Recovery, measured in degrees',
        intro:
          'Fahrenheit is a contrast-therapy retreat in Chalong. Alternating heat and cold trains the body to bounce back faster — better circulation, less inflammation, clearer breathing and a calmer mind. Fresh towels and showers are always included; you just bring yourself.',
      },
      {
        type: 'facilities',
        navLabel: 'Facilities',
        eyebrow: 'Facilities & wellness',
        title: 'Hot, cold & everything between',
        intro: 'Every zone is included with every pass.',
      },
      {
        type: 'floorMap',
        showInNav: false,
        eyebrow: 'Floor map',
        title: 'Find your way',
        intro:
          'Reception and changing rooms lead you in. The sauna, steam room and four ice baths sit around a central pool with hot and cold onsen.',
      },
      {
        type: 'pricing',
        navLabel: 'Pricing',
        eyebrow: 'Pricing & memberships',
        title: 'Choose your day',
        intro: 'Full access to the retreat, healthy food and everything you need — towels, lockers and showers included.',
      },
      {
        type: 'food',
        navLabel: 'Food',
        eyebrow: 'Kitchen',
        title: 'Eat well, recover better',
        intro: 'Healthy lunch and dinner sets — choose vegan, keto or high-protein. Included with the Day Pass.',
      },
      {
        type: 'spa',
        navLabel: 'Spa',
        eyebrow: 'Spa & massage menu',
        title: 'Add a treatment',
        intro: 'Finish your thermal day on the table.',
      },
      { type: 'gallery', navLabel: 'Gallery', eyebrow: 'Photo & video', title: 'Inside Fahrenheit' },
      {
        type: 'booking',
        showInNav: false,
        eyebrow: 'Online reservations',
        title: 'Reserve your visit',
        intro: 'Pick a time and we confirm on WhatsApp. All times are Phuket time.',
      },
      { type: 'visit', navLabel: 'Visit', eyebrow: 'Contact & location', title: 'Visit us' },
      { type: 'policies', showInNav: false, title: 'Good to know' },
    ],
    journey: [
      { title: 'Sauna', tone: 'hot', benefit: 'Increases circulation', text: 'Dry heat warms you through and gets the blood moving.' },
      { title: 'Ice bath', tone: 'cold', benefit: 'Reduces inflammation', text: 'A short, sharp cold plunge that wakes up every nerve.' },
      { title: 'Steam', tone: 'hot', benefit: 'Opens the airways', text: 'Soft, wet heat to breathe deeply and loosen up.' },
      { title: 'Recovery', tone: 'neutral', benefit: 'Reduces stress', text: 'Warm pools, the garden or the yoga deck — let everything settle.' },
    ],
    highlights: [
      { value: '4', label: 'Ice baths' },
      { value: '09–21', label: 'Open daily' },
      { value: '12+', label: 'Guest age' },
    ],
    mapCenter: 'Central pool',
    mapCenterLeft: 'Hot onsen',
    mapCenterRight: 'Cold onsen',
    mapAreas: [
      { label: 'Reception', tone: 'neutral', row: 'top' },
      { label: 'Changing rooms', tone: 'neutral', row: 'top' },
      { label: 'Sauna', tone: 'hot', row: 'top' },
      { label: 'Steam room', tone: 'warm', row: 'bottom' },
      { label: 'Ice baths ×4', tone: 'cold', row: 'bottom' },
      { label: 'Garden · Yoga', tone: 'green', row: 'bottom' },
    ],
  },
})
log('Home page saved')

// ── Facilities ────────────────────────────────────────────────
if (await isEmpty('facilities')) {
  const facilities = [
    { name: 'Sauna', zone: 'heat', benefit: 'Circulation', description: 'Dry heat to warm the whole body before the cold.', image: photo.sauna },
    { name: 'Steam room', zone: 'heat', benefit: 'Breathing', description: 'Humid heat that opens the airways.' },
    { name: 'Ice baths ×4', zone: 'cold', benefit: 'Inflammation', description: 'Four ice baths, so there is rarely a wait.', image: photo['cold-tub'] },
    { name: 'Cold plunge', zone: 'cold', benefit: 'Alertness', description: 'A quick full-body reset between heat rounds.' },
    { name: 'Hot & cold onsen', zone: 'water', benefit: 'Contrast', description: 'Japanese-style soaking pools, one hot and one cold.' },
    { name: 'Warm pools', zone: 'water', benefit: 'Relaxation', description: 'Warm water to float and slow your breathing.' },
    { name: 'Central pool', zone: 'water', benefit: 'Unwind', description: 'The heart of Fahrenheit, with the pool deck around it.' },
    { name: 'Yoga area', zone: 'rest', benefit: 'Mobility', description: 'Space to stretch and move between rounds.' },
    { name: 'Relaxation area & garden', zone: 'rest', benefit: 'Calm', description: 'Shade, quiet and somewhere to lie down.' },
    { name: 'Lockers & showers', zone: 'rest', benefit: 'Comfort', description: 'Lockers, showers, towels and hand towels for every guest.', image: photo.towel },
  ] as const
  for (const [i, f] of facilities.entries()) {
    await payload.create({ collection: 'facilities', overrideAccess: true, data: { ...f, order: i } })
  }
  log(`${facilities.length} facilities created`)
}

// ── Day passes (from the Fahrenheit brand identity, Dec 2026) ──
if (await isEmpty('passes')) {
  const facilities = 'Sauna, steam, ice bath, hot onsen & cold onsen'
  const comfort = ['Towel & hand towel', 'Locker & shower']
  await payload.create({
    collection: 'passes',
    overrideAccess: true,
    data: {
      name: 'Day Pass · Full Board',
      kind: 'pass',
      price: 1750,
      period: 'person',
      duration: '1 day',
      summary: 'Lunch set and dinner set — vegan, keto or protein.',
      inclusions: ['Welcome drink', 'Lunch set & dinner set + water', facilities, ...comfort].map((item) => ({ item })),
      featured: true,
      order: 0,
    },
  })
  await payload.create({
    collection: 'passes',
    overrideAccess: true,
    data: {
      name: 'Day Pass · Half Board',
      kind: 'pass',
      price: 1200,
      period: 'person',
      duration: '1 day',
      summary: 'Lunch set — vegan, keto or protein.',
      inclusions: ['Welcome drink', 'Lunch set + water', facilities, ...comfort].map((item) => ({ item })),
      order: 1,
    },
  })
  await payload.create({
    collection: 'passes',
    overrideAccess: true,
    data: {
      name: 'Monthly Membership',
      kind: 'membership',
      duration: '1 month',
      period: 'month',
      summary: 'For people who live here — or stay long.',
      inclusions: [facilities, ...comfort, 'Visit every day'].map((item) => ({ item })),
      published: false, // switch on in the admin once the price is set
      order: 2,
    },
  })
  log('Day passes created (Full Board 1,750 · Half Board 1,200); monthly membership saved as hidden')
}

// ── Food ──────────────────────────────────────────────────────
if (await isEmpty('food')) {
  const diets: ('vegan' | 'keto' | 'protein')[] = ['vegan', 'keto', 'protein']
  const items = [
    { name: 'Lunch set', course: 'lunch', description: 'A balanced lunch with water — pick vegan, keto or high-protein.', diets, includedIn: 'Half & Full Board' },
    { name: 'Dinner set', course: 'dinner', description: 'A full dinner with water — pick vegan, keto or high-protein.', diets, includedIn: 'Full Board' },
    { name: 'Welcome drink', course: 'drinks', description: 'Served when you arrive.', includedIn: 'Every Day Pass' },
  ] as const
  for (const [i, f] of items.entries()) {
    await payload.create({ collection: 'food', overrideAccess: true, data: { ...f, diets: 'diets' in f ? [...f.diets] : [], order: i } })
  }
  log(`${items.length} food items created`)
}

// ── Spa & massage menu (placeholders — replace with the real menu) ──
if (await isEmpty('treatments')) {
  const treatments = [
    { name: 'Thai massage', category: 'massage', description: 'Traditional stretching and pressure along the body’s energy lines.', minutes: [60, 90] },
    { name: 'Aromatherapy oil massage', category: 'massage', description: 'Long, slow strokes with warm essential oils.', minutes: [60, 90] },
    { name: 'Deep tissue / sports massage', category: 'massage', description: 'Firm work for tight muscles — ideal after training.', minutes: [60, 90] },
    { name: 'Foot massage', category: 'massage', description: 'Pressure-point foot and lower-leg massage.', minutes: [30, 60] },
  ] as const
  for (const [i, t] of treatments.entries()) {
    await payload.create({
      collection: 'treatments',
      overrideAccess: true,
      data: {
        name: t.name,
        category: t.category,
        description: t.description,
        options: t.minutes.map((minutes) => ({ minutes })),
        order: i,
      },
    })
  }
  log(`${treatments.length} placeholder treatments created — replace with the real spa menu`)
}

// ── Gallery labels (upload the photos in the admin) ────────────
if (await isEmpty('gallery')) {
  const areas = ['Sauna', 'Steam', 'Ice Bath', 'Warm Pool', 'Yoga', 'Relaxation', 'Garden']
  for (const [i, area] of areas.entries()) {
    await payload.create({
      collection: 'gallery',
      overrideAccess: true,
      data: {
        title: area,
        area,
        order: i,
        size: i === 0 ? 'wide' : i === 3 ? 'tall' : 'normal',
        media: area === 'Sauna' ? photo.sauna : area === 'Ice Bath' ? photo['cold-tub'] : area === 'Relaxation' ? photo.towel : undefined,
      },
    })
  }
  log('Gallery areas created — upload photos to each in the admin')
}

log('Done ✔')
process.exit(0)
