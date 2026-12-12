import React from 'react'

import type { Dict, Locale } from '@/i18n'
import { asMedia, formatTHB, mediaUrl } from '@/lib/data'
import type { Food, Home } from '@/payload-types'
import { Mark } from './Logo'
import { SectionHead, type SectionMeta } from './SectionHead'

/** Olive "Kitchen" block — lunch & dinner sets with diet options. */
export function FoodSection({ meta, items, home, t, locale }: { meta: SectionMeta; items: Food[]; home: Home; t: Dict; locale: Locale }) {
  if (!items.length) return null
  const image = asMedia(home.foodImage)
  const courses = Array.from(new Set(items.map((f) => f.course)))

  return (
    <section id={meta.id} className="scope-dark bg-base">
      <div className="section grid gap-12 py-24 sm:py-32 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="flex flex-col gap-8">
          <SectionHead meta={meta} />
          <div className="relative aspect-[4/5] max-h-[560px] overflow-hidden rounded-t-[999px] rounded-b-3xl bg-raised">
            {image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={mediaUrl(image, 'card') ?? ''} alt={image.alt} loading="lazy" className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center" aria-hidden="true">
                <Mark className="h-1/4 w-auto text-gold/40" />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-12 lg:pt-24">
          {courses.map((course) => (
            <div key={course} className="flex flex-col">
              <h3 className="eyebrow mb-2">{t.courses[course]}</h3>
              {items
                .filter((f) => f.course === course)
                .map((f) => (
                  <article key={f.id} className="flex flex-col gap-3 border-b border-fg/15 py-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h4 className="h-display text-3xl sm:text-4xl">{f.name}</h4>
                      {f.price != null ? (
                        <span className="text-lg font-semibold text-warm">{formatTHB(f.price, locale)}</span>
                      ) : f.includedIn ? (
                        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-warm">{f.includedIn}</span>
                      ) : null}
                    </div>
                    {f.description && <p className="max-w-lg leading-relaxed text-muted">{f.description}</p>}
                    {!!f.diets?.length && (
                      <ul className="flex flex-wrap gap-2" aria-label={t.dietOptions}>
                        {f.diets.map((d) => (
                          <li key={d} className="rounded-full border border-gold/60 px-3 py-1 text-xs font-semibold">
                            {t.diets[d as keyof Dict['diets']] ?? d}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
