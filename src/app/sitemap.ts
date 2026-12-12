import type { MetadataRoute } from 'next'

import { locales } from '@/i18n'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  return locales.map((l) => ({
    url: `${base}/${l}`,
    changeFrequency: 'weekly',
    priority: l === 'en' ? 1 : 0.8,
    alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${base}/${x}`])) },
  }))
}
