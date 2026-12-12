import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { getSiteData, asMedia, mediaUrl } from '@/lib/data'
import { htmlLang, isLocale, locales } from '@/i18n'
import '../globals.css'

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> }

export const viewport: Viewport = { themeColor: '#0e0d0c', width: 'device-width', initialScale: 1 }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const { settings } = await getSiteData(locale)
  const site = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  const og = mediaUrl(asMedia(settings.ogImage), 'hero')
  const title = settings.seoTitle || settings.brandName
  return {
    metadataBase: new URL(site),
    icons: { icon: '/favicon.svg' },
    title,
    description: settings.seoDescription ?? undefined,
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], `/${l}`])),
    },
    openGraph: {
      title,
      description: settings.seoDescription ?? undefined,
      siteName: settings.brandName,
      type: 'website',
      locale,
      images: og ? [{ url: og }] : undefined,
    },
  }
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return (
    <html lang={htmlLang[locale]}>
      <body>{children}</body>
    </html>
  )
}
