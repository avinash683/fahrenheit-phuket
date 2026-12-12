import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import { livePromotionsWhere } from '../collections/Promotions'
import type { Locale } from '../i18n'
import type { Facility, Food, Gallery, Home, Media, Pass, Promotion, SiteSetting, Treatment } from '../payload-types'

export type SiteData = {
  settings: SiteSetting
  home: Home
  facilities: Facility[]
  passes: Pass[]
  treatments: Treatment[]
  promotions: Promotion[]
  gallery: Gallery[]
  food: Food[]
}

/** Everything the public page needs, in one round-trip per request (deduped per render). */
export const getSiteData = cache(async (locale: Locale): Promise<SiteData> => {
  const payload = await getPayload({ config })
  const common = { locale, depth: 1, overrideAccess: false, limit: 100, pagination: false } as const

  const [settings, home, facilities, passes, treatments, promotions, gallery, food] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', locale, depth: 1 }),
    payload.findGlobal({ slug: 'home', locale, depth: 1 }),
    payload.find({ collection: 'facilities', ...common, sort: 'order' }),
    payload.find({ collection: 'passes', ...common, sort: 'order' }),
    payload.find({ collection: 'treatments', ...common, sort: 'order' }),
    payload.find({ collection: 'promotions', ...common, sort: 'order', where: livePromotionsWhere() }),
    payload.find({ collection: 'gallery', ...common, sort: 'order' }),
    payload.find({ collection: 'food', ...common, sort: 'order' }),
  ])

  return {
    settings,
    home,
    facilities: facilities.docs,
    passes: passes.docs,
    treatments: treatments.docs,
    promotions: promotions.docs,
    gallery: gallery.docs,
    food: food.docs,
  }
})

/** Narrow a relationship/upload field to a populated media doc. */
export const asMedia = (m: unknown): Media | null =>
  m && typeof m === 'object' && 'url' in (m as Media) ? (m as Media) : null

/** Best URL for a size, falling back to the original. */
export const mediaUrl = (m: Media | null, size?: 'thumb' | 'card' | 'hero'): string | null =>
  (size && m?.sizes?.[size]?.url) || m?.url || null

export const isVideo = (m: Media | null) => Boolean(m?.mimeType?.startsWith('video/'))

export const formatTHB = (n: number | null | undefined, locale: Locale) =>
  n == null
    ? null
    : new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : locale, {
        style: 'currency',
        currency: 'THB', currencyDisplay: 'narrowSymbol',
        maximumFractionDigits: 0,
      }).format(n)

export const waLink = (number: string | null | undefined, text?: string) => {
  const digits = (number ?? '').replace(/\D/g, '')
  if (!digits) return null
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
