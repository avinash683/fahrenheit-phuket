'use client'

import React, { useMemo, useState } from 'react'

import type { Dict, Locale } from '@/i18n'
import { selectForBooking } from '@/lib/bookingBus'
import type { Pass } from '@/payload-types'
import { Icon } from './Icon'
import { SectionHead, type SectionMeta } from './SectionHead'

type Kind = Pass['kind']

const thb = (n: number, locale: Locale) =>
  new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : locale, { style: 'currency', currency: 'THB', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(n)

export function Pricing({ items, t, locale, meta }: { items: Pass[]; t: Dict; locale: Locale; meta: SectionMeta }) {
  const kinds = useMemo(() => Array.from(new Set(items.map((p) => p.kind))) as Kind[], [items])
  const [kind, setKind] = useState<'all' | Kind>('all')
  if (!items.length) return null
  const shown = kind === 'all' ? items : items.filter((p) => p.kind === kind)

  return (
    <section id={meta.id} className="section py-24 sm:py-36">
      <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
        <SectionHead meta={meta} />
        {kinds.length > 1 && (
          <div className="flex rounded-full border border-fg/15 p-1" role="group" aria-label={meta.title ?? undefined}>
            {(['all', ...kinds] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={k === kind}
                onClick={() => setKind(k)}
                className={`min-h-11 rounded-full px-4 text-sm transition-colors ${k === kind ? 'bg-fg text-base' : 'text-fg/80 hover:text-fg'}`}
              >
                {k === 'all' ? t.zones.all : t.kinds[k]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={`mt-14 grid gap-4 md:grid-cols-2 ${shown.length >= 3 ? 'lg:grid-cols-3' : 'max-w-4xl'}`}>
        {shown.map((p) => {
          const hot = Boolean(p.featured)
          return (
            <article
              key={p.id}
              className={`relative flex flex-col gap-6 overflow-hidden rounded-3xl border p-8 ${
                hot ? 'scope-dark border-gold/50 bg-base' : 'border-fg/10 bg-raised'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] uppercase tracking-[0.2em] text-muted">{t.kinds[p.kind]}</span>
                {hot && <span className="rounded-full bg-warm px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-base">{t.popular}</span>}
              </div>
              <div>
                <h3 className="h-display text-4xl">{p.name}</h3>
                {p.duration && <p className="mt-1 text-sm text-muted">{p.duration}</p>}
              </div>
              <div className="flex items-baseline gap-2">
                {p.price != null ? (
                  <>
                    <span className="h-display text-6xl">{thb(p.price, locale)}</span>
                    {p.period && <span className="text-sm text-muted">/ {p.period}</span>}
                    {p.compareAtPrice != null && (
                      <s className="ml-2 text-sm text-muted">{thb(p.compareAtPrice, locale)}</s>
                    )}
                  </>
                ) : (
                  <span className="h-display text-4xl text-fg/80">{t.priceOnRequest}</span>
                )}
              </div>
              {p.summary && <p className="text-[15px] leading-relaxed text-fg/75">{p.summary}</p>}
              {!!p.inclusions?.length && (
                <ul className="flex flex-col gap-2.5 border-t border-fg/10 pt-6 text-[15px]">
                  {p.inclusions.map((inc) => (
                    <li key={inc.id ?? inc.item} className="flex gap-3">
                      <Icon name="check" size={18} className="mt-0.5 shrink-0 text-warm" />
                      {inc.item}
                    </li>
                  ))}
                </ul>
              )}
              {p.bookable !== false && (
                <button
                  type="button"
                  onClick={() => selectForBooking({ relationTo: 'passes', id: p.id })}
                  className={`${hot ? 'btn-hot' : 'btn-ghost'} mt-auto`}
                >
                  {t.choose} <Icon name="arrow" size={18} />
                </button>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
