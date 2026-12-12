import React from 'react'

import type { Dict } from '@/i18n'
import { asMedia, isVideo, mediaUrl } from '@/lib/data'
import type { Facility, Home, SiteSetting } from '@/payload-types'
import { Mark } from './Logo'
import { OpenStatus } from './OpenStatus'

type Props = { home: Home; settings: SiteSetting; facilities: Facility[]; t: Dict; hasPromo: boolean }

/** Olive hero like the Day Pass posters: headline left, portrait photo right (photo behind the text on phones). */
export function Hero({ home, settings, facilities, t, hasPromo }: Props) {
  const image = asMedia(home.heroImage)
  const video = asMedia(home.heroVideo)
  const lines = (home.heroHeadline || '').split('\n').filter(Boolean)
  const today = settings.hours?.[0]
  const tickerItems = facilities.map((f) => (f.temperature ? `${f.name} ${f.temperature}` : f.name))

  const media =
    video && isVideo(video) ? (
      <video className="size-full object-cover" src={video.url ?? undefined} poster={mediaUrl(image, 'hero') ?? undefined} autoPlay muted loop playsInline />
    ) : image ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={mediaUrl(image, 'hero') ?? ''} alt={image.alt} className="size-full object-cover" fetchPriority="high" />
    ) : (
      <div className="flex size-full items-center justify-center bg-raised" aria-hidden="true">
        <Mark className="h-1/3 w-auto text-gold/40" />
      </div>
    )

  return (
    <section id="top" className={`scope-dark relative overflow-hidden bg-base ${hasPromo ? 'pt-10' : ''}`}>
      <div className="relative lg:section lg:grid lg:min-h-[100svh] lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:pb-16 lg:pt-28">
        {/* Photo: full-bleed behind the text on phones, a tall framed portrait on desktop */}
        <div className="absolute inset-0 lg:relative lg:inset-auto lg:order-2 lg:aspect-[4/5] lg:overflow-hidden lg:rounded-t-[999px] lg:rounded-b-3xl">
          {media}
          <div className="absolute inset-0 bg-gradient-to-b from-base/40 via-base/30 to-base lg:hidden" />
        </div>

        <div className="section relative flex min-h-[100svh] flex-col justify-end gap-7 pb-12 pt-28 lg:order-1 lg:min-h-0 lg:max-w-none lg:px-0 lg:py-0">
          <div className="flex flex-wrap items-center gap-3">
            {home.heroEyebrow && <span className="eyebrow">{home.heroEyebrow}</span>}
            <OpenStatus open={today?.open} close={today?.close} labels={t} />
          </div>
          <h1 className="h-display text-[clamp(3.6rem,9vw,7.5rem)]">
            {lines.map((line, i) => (
              <span key={i} className={`block ${i === 1 ? 'text-warm' : ''}`}>
                {line}
              </span>
            ))}
          </h1>
          {home.heroText && <p className="max-w-md text-base leading-relaxed text-fg/85 sm:text-lg">{home.heroText}</p>}
          <div className="flex flex-wrap gap-3">
            <a href="#book" className="btn-hot">
              {home.heroPrimaryLabel || t.book}
            </a>
            {home.heroSecondaryLabel && (
              <a href={home.heroSecondaryHref || '#pricing'} className="btn-ghost">
                {home.heroSecondaryLabel}
              </a>
            )}
          </div>
        </div>
      </div>

      {home.showTicker !== false && tickerItems.length > 0 && (
        <div className="relative overflow-hidden border-t border-fg/10 bg-sunken py-4" aria-hidden="true">
          <div className="ticker flex w-max gap-10 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.24em] text-muted">
            {[...tickerItems, ...tickerItems].map((item, i) => (
              <span key={i} className="flex items-center gap-10">
                {item}
                <Mark className="h-3 w-auto text-gold" />
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
