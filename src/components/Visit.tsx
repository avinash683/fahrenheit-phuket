import React from 'react'

import type { Dict } from '@/i18n'
import { waLink } from '@/lib/data'
import type { SiteSetting } from '@/payload-types'
import { Icon } from './Icon'
import { SectionHead, type SectionMeta } from './SectionHead'

export function Visit({ settings, t, meta }: { settings: SiteSetting; t: Dict; meta: SectionMeta }) {
  const s = settings
  const wa = waLink(s.whatsapp, t.waGeneral)
  const tel = s.phone ? `tel:${s.phone.replace(/[^\d+]/g, '').replace(/^0/, '+66')}` : null
  const ig = s.instagram ? `https://instagram.com/${s.instagram.replace('@', '')}` : null
  const line = s.lineId ? (s.lineId.startsWith('http') ? s.lineId : `https://line.me/ti/p/~${s.lineId.replace('@', '')}`) : null
  const embed = s.mapsEmbedQuery ? `https://maps.google.com/maps?q=${encodeURIComponent(s.mapsEmbedQuery)}&z=15&output=embed` : null

  return (
    <section id={meta.id} className="section py-24 sm:py-36">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div className="flex flex-col gap-10">
          <SectionHead meta={meta} />

          <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
            {s.address && (
              <div className="flex flex-col gap-2">
                <dt className="eyebrow flex items-center gap-2">
                  <Icon name="pin" size={14} /> {t.address}
                </dt>
                <dd className="whitespace-pre-line text-lg leading-relaxed">{s.address}</dd>
              </div>
            )}
            {!!s.hours?.length && (
              <div className="flex flex-col gap-2">
                <dt className="eyebrow flex items-center gap-2">
                  <Icon name="clock" size={14} /> {t.hours}
                </dt>
                {s.hours.map((h) => (
                  <dd key={h.id ?? h.days} className="flex justify-between gap-6 text-lg">
                    <span>{h.days}</span>
                    <span className="tabular-nums">
                      {h.open}–{h.close}
                    </span>
                  </dd>
                ))}
              </div>
            )}
          </dl>

          <div className="flex flex-wrap gap-3">
            {s.mapsLink && (
              <a href={s.mapsLink} target="_blank" rel="noopener" className="btn-hot">
                <Icon name="pin" size={18} /> {t.directions}
              </a>
            )}
            {wa && (
              <a href={wa} target="_blank" rel="noopener" className="btn bg-[#25D366] text-[#0b2a14] hover:bg-[#3ee07c]">
                <Icon name="whatsapp" size={18} /> WhatsApp
              </a>
            )}
            {tel && (
              <a href={tel} className="btn-ghost">
                <Icon name="phone" size={18} /> {s.phone}
              </a>
            )}
            {ig && (
              <a href={ig} target="_blank" rel="noopener" className="btn-ghost">
                <Icon name="instagram" size={18} /> Instagram
              </a>
            )}
            {line && (
              <a href={line} target="_blank" rel="noopener" className="btn-ghost">
                <Icon name="line" size={18} /> LINE
              </a>
            )}
          </div>
        </div>

        <div className="relative min-h-[420px] overflow-hidden rounded-3xl border border-fg/10 bg-raised">
          {embed && (
            <iframe
              title={`${s.brandName} — Google Maps`}
              src={embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 size-full grayscale-[0.4] sepia-[0.25]"
            />
          )}
        </div>
      </div>
    </section>
  )
}
