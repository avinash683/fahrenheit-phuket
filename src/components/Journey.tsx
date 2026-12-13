'use client'

import React, { useId, useRef, useState } from 'react'

import type { Dict } from '@/i18n'
import type { Home } from '@/payload-types'
import { SectionHead, type SectionMeta } from './SectionHead'

type Step = NonNullable<Home['journey']>[number]

const toneClass = {
  hot: { text: 'text-warm', ring: 'border-warm', bg: 'bg-warm' },
  cold: { text: 'text-cool', ring: 'border-cool', bg: 'bg-cool' },
  neutral: { text: 'text-muted', ring: 'border-gold', bg: 'bg-gold' },
} as const

/** The heat → cold → steam → rest loop as an interactive thermometer. */
export function Journey({ meta, steps, t }: { meta: SectionMeta; steps: Step[]; t: Dict }) {
  const [active, setActive] = useState(0)
  const uid = useId()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  if (!steps.length) return null
  const go = (i: number, focus = false) => {
    const n = (i + steps.length) % steps.length
    setActive(n)
    if (focus) tabs.current[n]?.focus()
  }
  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: steps.length - 1 }
    if (e.key in map) {
      e.preventDefault()
      go(map[e.key]!, true)
    }
  }
  const current = steps[active]!
  const tone = toneClass[(current.tone as keyof typeof toneClass) || 'neutral']

  return (
    <section id={meta.id} className="section py-24 sm:py-36">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <SectionHead meta={meta} />

        <div className="flex flex-col gap-8">
          {/* Thermometer rail */}
          <div className="relative" role="tablist" aria-label={meta.title ?? undefined} onKeyDown={onKey}>
            <div className="gold-line absolute left-0 right-0 top-[22px]" />
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
              {steps.map((s, i) => {
                const st = toneClass[(s.tone as keyof typeof toneClass) || 'neutral']
                const on = i === active
                return (
                  <button
                    key={s.id ?? i}
                    ref={(el) => {
                      tabs.current[i] = el
                    }}
                    id={`${uid}-tab-${i}`}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls={`${uid}-panel`}
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    className="group flex flex-col items-start gap-3 text-left"
                  >
                    <span
                      className={`flex size-11 items-center justify-center rounded-full border bg-base text-xs transition-[scale,border-color,color] duration-200 ease-out-soft motion-reduce:transition-colors ${
                        on ? `${st.ring} ${st.text} scale-110 motion-reduce:scale-100` : 'border-fg/25 text-muted group-hover:border-fg/60'
                      }`}
                    >
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className={`text-sm font-medium transition-colors sm:text-base ${on ? 'text-fg' : 'text-muted'}`}>{s.title}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Detail card */}
          <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${active}`} tabIndex={0} className="relative overflow-hidden rounded-3xl border border-fg/10 bg-raised p-8 sm:p-10">
            <span className={`absolute inset-x-0 top-0 h-1 ${tone.bg}`} aria-hidden="true" />
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="h-display text-5xl sm:text-6xl">{current.title}</h3>
              {current.temperature && <span className={`text-3xl ${tone.text}`}>{current.temperature}</span>}
            </div>
            {current.benefit && <p className={`mt-4 text-xs uppercase tracking-[0.2em] ${tone.text}`}>{current.benefit}</p>}
            {current.text && <p className="mt-5 max-w-lg text-lg leading-relaxed text-fg/80">{current.text}</p>}
            {current.duration && <p className="mt-6 text-sm text-muted">{current.duration}</p>}
            <div className="mt-8 flex gap-2">
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label={t.previous}
                className="chip border-fg/20 text-sm"
              >
                ←
              </button>
              <button type="button" onClick={() => go(active + 1)} className="chip border-fg/20 text-sm">
                {t.next} →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
