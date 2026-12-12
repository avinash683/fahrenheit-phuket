import React from 'react'

import type { Dict } from '@/i18n'
import { asMedia, mediaUrl } from '@/lib/data'
import type { Home } from '@/payload-types'
import { Mark } from './Logo'
import type { SectionMeta } from './SectionHead'

export function About({ home, meta }: { home: Home; meta: SectionMeta; t?: Dict }) {
  const image = asMedia(home.aboutImage)
  return (
    <section id={meta.id} className="border-y border-fg/10 bg-raised">
      <div className="section grid gap-12 py-24 sm:py-32 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-6">
          <span className="eyebrow">
            {meta.num}
            {meta.eyebrow ? ` — ${meta.eyebrow}` : ''}
          </span>
          {meta.title && <h2 className="h-display text-5xl sm:text-7xl">{meta.title}</h2>}
          {meta.intro && <p className="max-w-xl whitespace-pre-line text-lg leading-relaxed text-fg/80">{meta.intro}</p>}
          {!!home.highlights?.length && (
            <dl className="mt-6 grid grid-cols-3 gap-6 border-t border-fg/10 pt-8">
              {home.highlights.map((h) => (
                <div key={h.id ?? h.label} className="flex flex-col gap-1">
                  <dt className="order-2 text-[11px] uppercase tracking-[0.18em] text-muted">{h.label}</dt>
                  <dd className="h-display order-1 whitespace-nowrap text-4xl text-fg sm:text-5xl">{h.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-t-[999px] rounded-b-3xl bg-sunken">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl(image, 'card') ?? ''} alt={image.alt} loading="lazy" className="absolute inset-0 size-full object-cover" />
          ) : (
            <div aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
              <Mark className="h-1/3 w-auto text-gold/50" />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
