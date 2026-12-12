import Link from 'next/link'
import type { Payload } from 'payload'
import React from 'react'

import { nowInPhuket } from '../lib/time'

type Props = { payload: Payload; user?: { name?: string } | null }

const tiles = [
  { href: '/admin/collections/bookings', title: 'Reservations', text: 'Confirm, cancel or mark arrivals.' },
  { href: '/admin/collections/passes', title: 'Prices & memberships', text: 'Day passes, memberships, packages.' },
  { href: '/admin/collections/treatments', title: 'Spa & massage menu', text: 'Treatments, durations and prices.' },
  { href: '/admin/collections/food', title: 'Food & drinks', text: 'Lunch & dinner sets, diet options.' },
  { href: '/admin/collections/promotions', title: 'Promotions', text: 'The banner at the top of the website.' },
  { href: '/admin/globals/home', title: 'Home page', text: 'Hero, section order, titles and texts.' },
  { href: '/admin/collections/gallery', title: 'Gallery', text: 'Photos and videos by area.' },
  { href: '/admin/collections/facilities', title: 'Facilities', text: 'Sauna, ice baths, pools…' },
  { href: '/admin/globals/site-settings', title: 'Contact, hours & booking', text: 'Phone, WhatsApp, map, rules.' },
]

/** First thing the team sees after logging in. */
export async function Welcome({ payload, user }: Props) {
  const { date } = nowInPhuket()
  let today = 0
  let pending = 0
  try {
    ;[today, pending] = await Promise.all([
      payload
        .count({ collection: 'bookings', where: { and: [{ date: { equals: date } }, { status: { in: ['pending', 'confirmed'] } }] } })
        .then((r) => r.totalDocs),
      payload.count({ collection: 'bookings', where: { status: { equals: 'pending' } } }).then((r) => r.totalDocs),
    ])
  } catch {
    // counts are a convenience; never block the dashboard
  }

  return (
    <div style={{ marginBottom: 40 }}>
      <h1 style={{ margin: '0 0 6px' }}>Hi{user?.name ? ` ${user.name}` : ''} 👋</h1>
      <p style={{ margin: '0 0 24px', opacity: 0.75 }}>
        Everything on the website is edited here. Changes go live as soon as you press Save.{' '}
        <a href="/" target="_blank" rel="noopener">
          Open the website ↗
        </a>
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 24 }}>
        <Link href={`/admin/collections/bookings?where[date][equals]=${date}`} style={stat}>
          <strong style={{ fontSize: 28 }}>{today}</strong>
          <span>guests booked today</span>
        </Link>
        <Link href="/admin/collections/bookings?where[status][equals]=pending" style={{ ...stat, borderColor: pending ? '#ff5b2e' : undefined }}>
          <strong style={{ fontSize: 28 }}>{pending}</strong>
          <span>waiting for confirmation</span>
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
        {tiles.map((t) => (
          <Link key={t.href} href={t.href} style={tile}>
            <strong>{t.title}</strong>
            <span style={{ opacity: 0.7, fontSize: 13 }}>{t.text}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

const stat: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '18px 22px',
  minWidth: 200,
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 12,
  textDecoration: 'none',
}
const tile: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  padding: 18,
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 12,
  textDecoration: 'none',
}
