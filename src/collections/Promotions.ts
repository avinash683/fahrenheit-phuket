import type { Where } from 'payload'

import { contentCollection, orderField } from './shared'

export const Promotions = contentCollection({
  slug: 'promotions',
  labels: { singular: 'Promotion', plural: 'Promotions' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'active', 'startsAt', 'endsAt'],
    group: 'Prices',
    description: 'Active promotions inside their dates show as the banner at the top of the website.',
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'badge', label: 'Badge (e.g. −20%)', type: 'text', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'startsAt', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
        { name: 'endsAt', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
      ],
    },
    { name: 'ctaLabel', type: 'text', localized: true, defaultValue: 'Book now' },
    {
      name: 'ctaHref',
      type: 'text',
      defaultValue: '#book',
      admin: { description: 'Link for the button. #book jumps to the booking form.' },
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'active', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    {
      // keep the shared publish filter working: promotions are "published" when active
      name: 'published',
      type: 'checkbox',
      defaultValue: true,
      admin: { hidden: true },
      hooks: { beforeChange: [({ siblingData }) => siblingData.active !== false] },
    },
    orderField,
  ],
})

/** Promotions that are switched on and inside their date window. */
export const livePromotionsWhere = (now = new Date()): Where => ({
  and: [
    { active: { equals: true } },
    { or: [{ startsAt: { exists: false } }, { startsAt: { less_than_equal: now.toISOString() } }] },
    { or: [{ endsAt: { exists: false } }, { endsAt: { greater_than_equal: now.toISOString() } }] },
  ],
})
