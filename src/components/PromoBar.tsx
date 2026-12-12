import React from 'react'

import type { Promotion } from '@/payload-types'

export function PromoBar({ promo }: { promo: Promotion }) {
  return (
    <a
      href={promo.ctaHref || '#book'}
      className="scope-brown fixed inset-x-0 top-0 z-50 flex h-10 items-center justify-center gap-3 bg-base px-4 text-center text-[13px] font-medium"
    >
      {promo.badge && <span className="rounded-full bg-fg px-2.5 py-0.5 text-[11px] font-bold text-[#66371b]">{promo.badge}</span>}
      <span className="truncate">{promo.title}</span>
      <span className="hidden font-semibold underline underline-offset-4 sm:inline">{promo.ctaLabel}</span>
    </a>
  )
}
