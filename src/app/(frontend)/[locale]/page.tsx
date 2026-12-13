import { notFound } from 'next/navigation'
import React from 'react'

import { About } from '@/components/About'
import { BookingForm, type BookableOption } from '@/components/BookingForm'
import { Facilities } from '@/components/Facilities'
import { FloorMap } from '@/components/FloorMap'
import { FoodSection } from '@/components/FoodSection'
import { Footer, Policies, WhatsAppFab } from '@/components/Footer'
import { GalleryGrid } from '@/components/GalleryGrid'
import { Header, type NavItem } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Journey } from '@/components/Journey'
import { Pricing } from '@/components/Pricing'
import { PromoBar } from '@/components/PromoBar'
import { SectionHead, type SectionMeta } from '@/components/SectionHead'
import { SpaMenu } from '@/components/SpaMenu'
import { Visit } from '@/components/Visit'
import type { SectionType } from '@/globals/HomePage'
import { getDict, isLocale, type Dict } from '@/i18n'
import { formatTHB, getSiteData } from '@/lib/data'
import { siteUrl } from '@/lib/siteUrl'

// Everything comes from the admin, so always render fresh.
export const dynamic = 'force-dynamic'

/** Anchor id for each section type (used by the menu and buttons like "#book"). */
const anchor: Record<SectionType, string> = {
  journey: 'journey',
  about: 'about',
  facilities: 'facilities',
  floorMap: 'map',
  food: 'food',
  spa: 'spa',
  pricing: 'pricing',
  gallery: 'gallery',
  booking: 'book',
  visit: 'visit',
  policies: 'policies',
}

/** Used only if the admin's section list is empty. */
const fallbackSections = (t: Dict): { type: SectionType; title: string }[] => [
  { type: 'journey', title: t.nav.journey },
  { type: 'about', title: t.about },
  { type: 'facilities', title: t.facilitiesTitle },
  { type: 'floorMap', title: '' },
  { type: 'food', title: '' },
  { type: 'spa', title: t.spaTitle },
  { type: 'pricing', title: t.pricingTitle },
  { type: 'gallery', title: t.galleryTitle },
  { type: 'booking', title: t.reserveTitle },
  { type: 'visit', title: t.visitTitle },
  { type: 'policies', title: t.policiesTitle },
]

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDict(locale)
  const { settings, home, facilities, passes, treatments, promotions, gallery, food } = await getSiteData(locale)
  const promo = promotions[0]

  // Section order, visibility and text — all from Admin → Home page → Sections & order.
  const configured = (home.sections ?? []).filter((s) => s.type && s.enabled !== false)
  const sections = configured.length ? configured : fallbackSections(t)
  let n = 0
  const metas = sections.map((s) => {
    const sec = s as { type: SectionType; title?: string | null; eyebrow?: string | null; intro?: string | null; navLabel?: string | null; showInNav?: boolean | null }
    const meta: SectionMeta = {
      id: anchor[sec.type],
      num: String(++n).padStart(2, '0'),
      eyebrow: sec.eyebrow,
      title: sec.title,
      intro: sec.intro,
    }
    return { ...sec, meta }
  })

  const nav: NavItem[] = metas
    .filter((s) => s.showInNav !== false && (s.navLabel || s.title))
    .map((s) => ({ href: `#${s.meta.id}`, label: (s.navLabel || s.title) as string }))
  const bookLabel = home.heroPrimaryLabel || t.book

  const options: BookableOption[] = [
    ...passes
      .filter((p) => p.bookable !== false)
      .map((p) => ({
        value: `passes:${p.id}`,
        label: [p.name, formatTHB(p.price, locale)].filter(Boolean).join(' · '),
        group: t.kinds[p.kind],
      })),
    ...treatments.flatMap((tr) =>
      (tr.options ?? []).map((o) => ({
        value: `treatments:${tr.id}:${o.minutes}`,
        label: [`${tr.name} — ${o.minutes} ${t.min}`, formatTHB(o.price, locale)].filter(Boolean).join(' · '),
        group: t.categories[tr.category],
      })),
    ),
  ]

  const render = (type: SectionType, meta: SectionMeta) => {
    switch (type) {
      case 'journey':
        return <Journey meta={meta} steps={home.journey ?? []} t={t} />
      case 'about':
        return <About meta={meta} home={home} />
      case 'facilities':
        return <Facilities meta={meta} items={facilities} t={t} />
      case 'floorMap':
        return <FloorMap meta={meta} home={home} />
      case 'food':
        return <FoodSection meta={meta} items={food} home={home} t={t} locale={locale} />
      case 'spa':
        return <SpaMenu meta={meta} items={treatments} t={t} locale={locale} />
      case 'pricing':
        return <Pricing meta={meta} items={passes} t={t} locale={locale} />
      case 'gallery':
        return <GalleryGrid meta={meta} items={gallery} t={t} instagram={settings.instagram} />
      case 'booking':
        return (
          <section id={meta.id} className="scope-brown bg-base">
            <div className="section grid gap-12 py-24 sm:py-36 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
              <div className="lg:sticky lg:top-28 lg:self-start">
                <SectionHead meta={meta} />
              </div>
              <BookingForm t={t} locale={locale} options={options} whatsapp={settings.whatsapp} maxDaysAhead={settings.booking?.maxDaysAhead ?? 60} />
            </div>
          </section>
        )
      case 'visit':
        return <Visit meta={meta} settings={settings} t={t} />
      case 'policies':
        return <Policies meta={meta} settings={settings} />
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'HealthClub',
    name: settings.brandName,
    description: settings.seoDescription ?? undefined,
    telephone: settings.phone ?? undefined,
    address: settings.address ?? undefined,
    url: siteUrl(),
    sameAs: settings.instagram ? [`https://instagram.com/${settings.instagram.replace('@', '')}`] : undefined,
    openingHoursSpecification: (settings.hours ?? []).map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: h.open,
      closes: h.close,
    })),
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      {promo && <PromoBar promo={promo} />}
      <Header locale={locale} t={t} brand={settings.brandName} hasPromo={Boolean(promo)} nav={nav} bookLabel={bookLabel} />
      <main>
        <Hero home={home} settings={settings} facilities={facilities} t={t} hasPromo={Boolean(promo)} />
        {metas.map((s, i) => (
          <React.Fragment key={`${s.type}-${i}`}>{render(s.type, s.meta)}</React.Fragment>
        ))}
      </main>
      <Footer settings={settings} t={t} locale={locale} />
      <WhatsAppFab settings={settings} t={t} />
    </>
  )
}
