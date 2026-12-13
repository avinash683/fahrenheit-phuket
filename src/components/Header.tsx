'use client'

import React, { useEffect, useState } from 'react'

import { localeNames, locales, type Dict, type Locale } from '@/i18n'
import { Icon } from './Icon'
import { Mark, Wordmark } from './Logo'

export type NavItem = { href: string; label: string }

/** Remember the chosen language for the next visit to "/". */
function setLocaleCookie(l: Locale) {
  document.cookie = `locale=${l}; path=/; max-age=31536000; samesite=lax`
}

type Props = { locale: Locale; t: Dict; brand: string; hasPromo: boolean; nav: NavItem[]; bookLabel: string }

export function Header({ locale, t, brand, hasPromo, nav, bookLabel }: Props) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Over the olive hero the header is olive; once scrolled (or menu open) it turns cream.
  const solid = scrolled || open

  return (
    <header
      className={`fixed inset-x-0 z-40 top-0 transition-[background-color,translate,box-shadow] duration-200 ease-out-soft motion-reduce:transition-[background-color,box-shadow] ${hasPromo && !scrolled ? 'translate-y-10' : 'translate-y-0'} ${
        solid ? 'bg-base/95 shadow-[0_1px_0_rgba(57,57,22,0.12)] backdrop-blur-xl' : 'scope-dark bg-transparent'
      }`}
    >
      <div className="section flex h-16 items-center justify-between gap-6 sm:h-20">
        <a href="#top" className="flex items-center gap-3 text-fg" aria-label={brand}>
          <Mark className="h-9 w-auto text-gold" />
          <span className="flex flex-col">
            <Wordmark className="h-3.5 w-auto" />
            <span className="mt-1 hidden text-[11px] tracking-[0.04em] text-muted sm:block">Phuket Retreat Center</span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-[13px] font-medium text-fg/85 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="transition-colors hover:text-fg">
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center text-[11px] font-semibold sm:flex">
            {locales.map((l) => (
              <a
                key={l}
                href={`/${l}`}
                onClick={() => setLocaleCookie(l)}
                aria-current={l === locale ? 'true' : undefined}
                className={`flex min-h-11 items-center px-2 ${l === locale ? 'text-warm' : 'text-muted hover:text-fg'}`}
              >
                {localeNames[l]}
              </a>
            ))}
          </div>
          <a href="#book" className="btn-hot hidden sm:inline-flex">
            {bookLabel}
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? t.close : t.menu}
            className="flex size-11 items-center justify-center rounded-full border border-fg/25 text-fg lg:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="section flex h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto pb-10 pt-4 lg:hidden">
          {nav.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="h-display border-b border-fg/10 py-4 text-4xl">
              {n.label}
            </a>
          ))}
          <div className="mt-6 flex flex-wrap gap-2 text-sm">
            {locales.map((l) => (
              <a
                key={l}
                href={`/${l}`}
                onClick={() => setLocaleCookie(l)}
                className={`chip ${l === locale ? 'border-fg bg-fg text-base' : 'border-fg/25 text-fg'}`}
              >
                {localeNames[l]}
              </a>
            ))}
          </div>
          <a href="#book" onClick={() => setOpen(false)} className="btn-hot mt-6">
            {bookLabel}
          </a>
        </div>
      )}
    </header>
  )
}
