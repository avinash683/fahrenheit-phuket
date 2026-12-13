import type { MetadataRoute } from 'next'

import { siteUrl } from '@/lib/siteUrl'

import { locales } from '@/i18n'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  return locales.map((l) => ({
    url: `${base}/${l}`,
    changeFrequency: 'weekly',
    priority: l === 'en' ? 1 : 0.8,
    alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${base}/${x}`])) },
  }))
}
