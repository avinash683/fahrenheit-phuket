'use client'

import React, { useMemo, useState } from 'react'

import type { Dict, Locale } from '@/i18n'
import { selectForBooking } from '@/lib/bookingBus'
import type { Treatment } from '@/payload-types'
import { SectionHead, type SectionMeta } from './SectionHead'

type Cat = Treatment['category']

const thb = (n: number, locale: Locale) =>
  new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : locale, { style: 'currency', currency: 'THB', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n)

export function SpaMenu({ items, t, locale, meta }: { items: Treatment[]; t: Dict; locale: Locale; meta: SectionMeta }) {
  const cats = useMemo(() => Array.from(new Set(items.map((i) => i.category))) as Cat[], [items])
  const [cat, setCat] = useState<Cat | undefined>(cats[0])
  if (!items.length) return null
  const shown = items.filter((i) => i.category === cat)

  return (
    <section id={meta.id} className="border-y border-fg/10 bg-raised">
      <div className="section grid gap-12 py-24 sm:py-36 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="flex flex-col gap-6 lg:sticky lg:top-28 lg:self-start">
          <SectionHead meta={meta} />
          {cats.length > 1 && (
            <div className="mt-2 flex flex-wrap gap-2" role="tablist" aria-label={meta.title ?? undefined}>
              {cats.map((c) => (
                <button
                  key={c}
                  role="tab"
                  aria-selected={c === cat}
                  onClick={() => setCat(c)}
                  className={`chip ${c === cat ? 'border-warm bg-warm text-base' : 'border-fg/20 hover:border-fg/50'}`}
                >
                  {t.categories[c]}
                </button>
              ))}
            </div>
          )}
        </div>

        <ul className="flex flex-col" role="tabpanel">
          {shown.map((tr) => (
            <li key={tr.id} className="flex flex-col gap-4 border-b border-fg/10 py-7 first:pt-0">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="h-display text-3xl sm:text-4xl">
                  {tr.name}
                  {tr.signature && <span className="ml-3 align-middle text-[10px] uppercase tracking-[0.2em] text-warm">Signature</span>}
                </h3>
                {tr.provider && <span className="text-[11px] uppercase tracking-[0.16em] text-muted">{tr.provider}</span>}
              </div>
              {tr.description && <p className="max-w-xl text-[15px] leading-relaxed text-fg/80">{tr.description}</p>}
              <div className="flex flex-wrap gap-2">
                {(tr.options ?? []).map((o) => (
                  <button
                    key={o.id ?? o.minutes}
                    type="button"
                    onClick={() => selectForBooking({ relationTo: 'treatments', id: tr.id, minutes: o.minutes })}
                    className="chip gap-3 border-fg/15 bg-base/40 hover:border-warm"
                  >
                    <span className="text-xs text-muted">
                      {o.minutes} {t.min}
                    </span>
                    <span className="font-medium">{o.price != null ? thb(o.price, locale) : t.priceOnRequest}</span>
                    <span aria-hidden="true" className="text-warm">→</span>
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
