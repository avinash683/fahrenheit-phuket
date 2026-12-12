import React from 'react'

import { asMedia, mediaUrl } from '@/lib/data'
import type { Home } from '@/payload-types'
import { SectionHead, type SectionMeta } from './SectionHead'

const tone: Record<string, string> = {
  neutral: 'border-fg/25',
  hot: 'border-warm/70 text-warm',
  warm: 'border-warm/40 text-warm',
  cold: 'border-fg/60 text-fg',
  green: 'border-gold text-cool',
}

type Area = NonNullable<Home['mapAreas']>[number]

function AreaRow({ items }: { items: Area[] }) {
  if (!items.length) return null
  return (
    <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.min(items.length, 4)}, minmax(0, 1fr))` }}>
      {items.map((a) => (
        <div key={a.id ?? a.label} className={`flex min-h-20 items-center justify-center rounded-2xl border p-3 text-center text-sm ${tone[a.tone ?? 'neutral']}`}>
          {a.label}
        </div>
      ))}
    </div>
  )
}

/** "Find your way": an uploaded floor plan, or a schematic drawn from the areas set in the admin. */
export function FloorMap({ home, meta }: { home: Home; meta: SectionMeta }) {
  const image = asMedia(home.floorMapImage)
  const areas = home.mapAreas ?? []
  const top = areas.filter((a) => a.row !== 'bottom')
  const bottom = areas.filter((a) => a.row === 'bottom')
  const hasDrawing = areas.length > 0 || home.mapCenter

  return (
    <section id={meta.id} className="section pb-24 sm:pb-36">
      <div className="grid items-center gap-12 rounded-[2rem] border border-fg/10 bg-raised p-6 sm:p-12 lg:grid-cols-[1fr_1.2fr]">
        <SectionHead meta={meta} size="md" />

        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={mediaUrl(image, 'card') ?? ''} alt={image.alt} loading="lazy" className="w-full rounded-2xl" />
        ) : hasDrawing ? (
          <div className="flex flex-col gap-3" role="img" aria-label={meta.intro ?? meta.title ?? 'Floor map'}>
            <AreaRow items={top} />
            {home.mapCenter && (
              <div className="flex flex-wrap items-center justify-center gap-3 rounded-[2.5rem] border border-cool/30 bg-cool/5 p-6 sm:p-10">
                {home.mapCenterLeft && (
                  <span className="flex size-20 items-center justify-center rounded-full border border-warm/60 bg-warm/10 p-2 text-center text-xs text-warm sm:size-24">
                    {home.mapCenterLeft}
                  </span>
                )}
                <span className="h-display px-2 text-center text-3xl sm:text-4xl">{home.mapCenter}</span>
                {home.mapCenterRight && (
                  <span className="flex size-20 items-center justify-center rounded-full border border-cool/60 bg-cool/10 p-2 text-center text-xs text-cool sm:size-24">
                    {home.mapCenterRight}
                  </span>
                )}
              </div>
            )}
            <AreaRow items={bottom} />
          </div>
        ) : null}
      </div>
    </section>
  )
}
