'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { Dict } from '@/i18n'
import type { Gallery, Media } from '@/payload-types'
import { Icon } from './Icon'
import { SectionHead, type SectionMeta } from './SectionHead'

const media = (m: Gallery['media']) => (m && typeof m === 'object' ? (m as Media) : null)

const youtubeId = (url?: string | null) => url?.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/)?.[1] ?? null

const span = { normal: '', wide: 'sm:col-span-2', tall: 'sm:row-span-2' } as const
const tints = ['bg-warm/10', 'bg-cool/10', 'bg-sunken', 'bg-gold/10']

export function GalleryGrid({ items, t, instagram, meta }: { items: Gallery[]; t: Dict; instagram?: string | null; meta: SectionMeta }) {
  const [open, setOpen] = useState<number | null>(null)
  // Areas without a photo or video yet stay in the admin but are not shown publicly.
  const viewable = items.filter((g) => media(g.media)?.url || youtubeId(g.videoUrl))
  const dialog = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const isOpen = open !== null

  const close = useCallback(() => setOpen(null), [])
  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + viewable.length) % viewable.length)),
    [viewable.length],
  )

  // Move focus into the dialog, keep Tab inside it, and give focus back on close.
  useEffect(() => {
    if (!isOpen) return
    opener.current = document.activeElement as HTMLElement | null
    dialog.current?.querySelector<HTMLElement>('button')?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
      opener.current?.focus()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'Tab' && dialog.current) {
        const f = [...dialog.current.querySelectorAll<HTMLElement>('button, iframe, video, a[href]')]
        if (!f.length) return
        const first = f[0]!
        const last = f[f.length - 1]!
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, close, step])

  if (!viewable.length) return null
  const current = open !== null ? viewable[open] : null

  return (
    <section id={meta.id} className="section py-24 sm:py-36">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <SectionHead meta={meta} />
        {instagram && (
          <a href={`https://instagram.com/${instagram.replace('@', '')}`} target="_blank" rel="noopener" className="btn-ghost self-start">
            <Icon name="instagram" size={18} /> @{instagram.replace('@', '')}
          </a>
        )}
      </div>

      <ul className="mt-14 grid grid-flow-row-dense auto-rows-[240px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {viewable.map((g, i) => {
          const m = media(g.media)
          const yt = youtubeId(g.videoUrl)
          const canOpen = Boolean(m?.url || yt)
          const thumb = m?.mimeType?.startsWith('image/') ? m.sizes?.card?.url || m.url : yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null
          const isVid = Boolean(yt || m?.mimeType?.startsWith('video/'))
          const body = (
            <>
              {thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt={m?.alt || g.title} loading="lazy" className="absolute inset-0 size-full object-cover transition-[scale] duration-500 ease-out-soft group-hover:scale-[1.03] motion-reduce:group-hover:scale-100" />
              ) : m?.mimeType?.startsWith('video/') ? (
                <video src={m.url ?? undefined} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-[11px] uppercase tracking-[0.2em] text-muted/70">
                  {t.photoComing}
                </span>
              )}
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-base/95 via-base/60 to-transparent p-5 pt-16 text-left">
                <span className="h-display text-2xl">{g.title}</span>
                {isVid && (
                  <span className="flex size-11 items-center justify-center rounded-full border border-fg/40">
                    <Icon name="play" size={16} />
                  </span>
                )}
              </span>
            </>
          )
          return (
            <li key={g.id} className={`group relative overflow-hidden rounded-3xl ${tints[i % tints.length]} ${span[(g.size as keyof typeof span) ?? 'normal']}`}>
              {canOpen ? (
                <button type="button" className="absolute inset-0" onClick={() => setOpen(i)} aria-label={g.title}>
                  {body}
                </button>
              ) : (
                body
              )}
            </li>
          )
        })}
      </ul>

      {current && (
        <div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-base/95 p-4 backdrop-blur transition-[opacity,scale] duration-200 ease-out-soft starting:scale-[0.97] starting:opacity-0 motion-reduce:starting:scale-100"
        >
          <button type="button" onClick={close} aria-label={t.close} className="absolute right-4 top-4 flex size-12 items-center justify-center rounded-full border border-fg/20">
            <Icon name="close" />
          </button>
          {viewable.length > 1 && (
            <>
              <button type="button" onClick={() => step(-1)} aria-label={t.previous} className="absolute left-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full border border-fg/20 bg-base/60">
                <Icon name="left" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label={t.next} className="absolute right-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full border border-fg/20 bg-base/60">
                <Icon name="right" />
              </button>
            </>
          )}
          <figure className="flex max-h-full w-full max-w-5xl flex-col items-center gap-4">
            {youtubeId(current.videoUrl) ? (
              <iframe
                className="aspect-video w-full rounded-2xl"
                src={`https://www.youtube-nocookie.com/embed/${youtubeId(current.videoUrl)}?autoplay=1`}
                title={current.title}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : media(current.media)?.mimeType?.startsWith('video/') ? (
              <video src={media(current.media)?.url ?? undefined} controls autoPlay playsInline className="max-h-[80vh] w-full rounded-2xl" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={media(current.media)?.sizes?.hero?.url || media(current.media)?.url || ''} alt={media(current.media)?.alt || current.title} className="max-h-[80vh] w-auto rounded-2xl object-contain" />
            )}
            <figcaption className="h-display text-2xl">{current.title}</figcaption>
          </figure>
        </div>
      )}
    </section>
  )
}
