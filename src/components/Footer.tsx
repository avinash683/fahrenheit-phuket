import React from 'react'

import { localeNames, locales, type Dict, type Locale } from '@/i18n'
import { waLink } from '@/lib/data'
import type { SiteSetting } from '@/payload-types'
import { Icon } from './Icon'
import { Logo } from './Logo'
import type { SectionMeta } from './SectionHead'

export function Policies({ settings, meta }: { settings: SiteSetting; meta: SectionMeta }) {
  if (!settings.policies?.length) return null
  return (
    <section id={meta.id} className="border-t border-fg/10 bg-raised">
      <div className="section grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="flex flex-col gap-4">
          {meta.eyebrow && <span className="eyebrow">{meta.eyebrow}</span>}
          <h2 className="h-display text-5xl">{meta.title}</h2>
          {meta.intro && <p className="max-w-sm text-fg/75">{meta.intro}</p>}
        </div>
        <div className="flex flex-col">
          {settings.policies.map((p) => (
            <details key={p.id ?? p.title} className="group border-b border-fg/10 py-5">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg">
                {p.title}
                <span className="text-warm transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-2xl whitespace-pre-line leading-relaxed text-fg/75">{p.body}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer({ settings, t, locale }: { settings: SiteSetting; t: Dict; locale: Locale }) {
  const year = new Date().getFullYear()
  return (
    <footer className="scope-dark bg-base">
      <div className="section flex flex-col items-center gap-12 py-20 text-center">
        <Logo className="text-[88px] text-gold sm:text-[120px]" tagline={null} />
        <p className="text-sm tracking-[0.08em] text-muted">Phuket Retreat Center · ฟาร์เรนไฮต์</p>
        <div className="gold-line w-full max-w-xl" />
        <div className="flex w-full flex-col items-center justify-between gap-6 text-sm text-muted md:flex-row">
          <div className="flex flex-col gap-1 md:items-start">
            {settings.tagline && <span className="font-semibold uppercase tracking-[0.2em]">{settings.tagline}</span>}
            <span>
              © {year} {settings.brandName}. {t.rights}
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-1">
            {locales.map((l) => (
              <a key={l} href={`/${l}`} className={`chip border-transparent ${l === locale ? 'text-warm' : 'hover:text-fg'}`}>
                {localeNames[l]}
              </a>
            ))}
            {settings.instagram && (
              <a href={`https://instagram.com/${settings.instagram.replace('@', '')}`} target="_blank" rel="noopener" aria-label="Instagram" className="flex size-11 items-center justify-center rounded-full border border-fg/20 hover:text-fg">
                <Icon name="instagram" size={18} />
              </a>
            )}
            {settings.facebook && (
              <a href={settings.facebook} target="_blank" rel="noopener" className="chip border-fg/20 hover:text-fg">
                Facebook
              </a>
            )}
            {settings.tiktok && (
              <a href={settings.tiktok} target="_blank" rel="noopener" className="chip border-fg/20 hover:text-fg">
                TikTok
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}

export function WhatsAppFab({ settings, t }: { settings: SiteSetting; t: Dict }) {
  const href = waLink(settings.whatsapp, t.waGeneral)
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      aria-label="WhatsApp"
      className="fixed bottom-5 right-5 z-30 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-[#0b2a14] shadow-[0_12px_32px_rgba(0,0,0,0.45)] transition-[scale] duration-200 ease-out-soft hover:scale-105 motion-reduce:hover:scale-100"
    >
      <Icon name="whatsapp" size={26} />
    </a>
  )
}
