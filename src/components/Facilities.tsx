'use client'

import React, { useMemo, useState } from 'react'

import type { Dict } from '@/i18n'
import type { Facility, Media } from '@/payload-types'
import { Mark } from './Logo'
import { SectionHead, type SectionMeta } from './SectionHead'

type Zone = 'heat' | 'cold' | 'water' | 'rest'
const zoneStyle: Record<Zone, { text: string; tint: string }> = {
  heat: { text: 'text-warm', tint: 'bg-warm/10' },
  cold: { text: 'text-fg', tint: 'bg-sunken' },
  water: { text: 'text-cool', tint: 'bg-gold/15' },
  rest: { text: 'text-muted', tint: 'bg-raised' },
}

const img = (m: Facility['image']) => (m && typeof m === 'object' ? (m as Media) : null)

export function Facilities({ items, t, meta }: { items: Facility[]; t: Dict; meta: SectionMeta }) {
  const zones = useMemo(() => Array.from(new Set(items.map((f) => f.zone))) as Zone[], [items])
  const [zone, setZone] = useState<'all' | Zone>('all')
  const shown = zone === 'all' ? items : items.filter((f) => f.zone === zone)
  if (!items.length) return null

  return (
    <section id={meta.id} className="section py-24 sm:py-36">
      <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <SectionHead meta={meta} />
        <div className="flex flex-wrap gap-2" role="group" aria-label={meta.title ?? undefined}>
          {(['all', ...zones] as const).map((z) => (
            <button
              key={z}
              type="button"
              aria-pressed={zone === z}
              onClick={() => setZone(z)}
              className={`chip ${zone === z ? 'border-fg bg-fg text-base' : 'border-fg/20 text-fg hover:border-fg/50'}`}
            >
              {t.zones[z]}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((f) => {
          const z = zoneStyle[f.zone as Zone] ?? zoneStyle.rest
          const image = img(f.image)
          return (
            <li key={f.id} className="group overflow-hidden rounded-3xl border border-fg/10 bg-raised">
              <div className={`relative aspect-[4/3] overflow-hidden ${z.tint}`}>
                {image?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={image.sizes?.card?.url || image.url}
                    alt={image.alt}
                    loading="lazy"
                    className="size-full object-cover transition-[scale] duration-500 ease-out-soft group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center" aria-hidden="true">
                    {f.temperature ? (
                      <span className={`h-display text-7xl ${z.text}`}>{f.temperature}</span>
                    ) : (
                      <Mark className={`h-1/4 w-auto ${z.text} opacity-30`} />
                    )}
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full bg-base/70 px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] backdrop-blur">
                  <span className={z.text}>●</span> {t.zones[f.zone as Zone]}
                </span>
              </div>
              <div className="flex flex-col gap-2 p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-xl font-medium">{f.name}</h3>
                  {f.temperature && <span className={`text-sm ${z.text}`}>{f.temperature}</span>}
                </div>
                {f.description && <p className="text-[15px] leading-relaxed text-fg/80">{f.description}</p>}
                {f.benefit && <p className={`mt-1 text-[11px] uppercase tracking-[0.18em] ${z.text}`}>{f.benefit}</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
