import React from 'react'

export type SectionMeta = {
  id: string
  num: string
  eyebrow?: string | null
  title?: string | null
  intro?: string | null
}

/** Eyebrow + title + intro, all coming from the admin. */
export function SectionHead({ meta, size = 'lg' }: { meta: SectionMeta; size?: 'lg' | 'md' }) {
  return (
    <div className="flex flex-col gap-5">
      {meta.eyebrow && <span className="eyebrow">{meta.eyebrow}</span>}
      {meta.title && <h2 className={`h-display ${size === 'lg' ? 'text-6xl sm:text-7xl' : 'text-5xl sm:text-6xl'}`}>{meta.title}</h2>}
      {meta.intro && <p className="max-w-md whitespace-pre-line text-lg leading-relaxed text-fg/75">{meta.intro}</p>}
    </div>
  )
}
