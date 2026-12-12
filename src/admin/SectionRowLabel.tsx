'use client'

import { useRowLabel } from '@payloadcms/ui'
import React from 'react'

const names: Record<string, string> = {
  journey: 'Thermal journey',
  about: 'About',
  facilities: 'Facilities & wellness',
  floorMap: 'Floor map',
  food: 'Food & drinks',
  spa: 'Spa & massage menu',
  pricing: 'Pricing & memberships',
  gallery: 'Gallery',
  booking: 'Online reservations',
  visit: 'Contact & location',
  policies: 'Policies',
}

/** Shows "03 · Spa & massage menu — hidden" instead of "Section 03" in the admin list. */
export function SectionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ type?: string; enabled?: boolean; title?: string }>()
  const n = String((rowNumber ?? 0) + 1).padStart(2, '0')
  const name = (data?.type && names[data.type]) || 'New section'
  return (
    <span>
      {n} · {name}
      {data?.title ? ` — “${data.title}”` : ''}
      {data?.enabled === false ? ' (hidden)' : ''}
    </span>
  )
}
