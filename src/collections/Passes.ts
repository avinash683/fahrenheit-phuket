import { contentCollection, orderField, publishedField } from './shared'

export const Passes = contentCollection({
  slug: 'passes',
  labels: { singular: 'Pass / membership', plural: 'Pricing & memberships' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'price', 'published', 'order'],
    group: 'Prices',
    description: 'Day passes, multi-day passes and memberships. Leave price empty to show “Price on request”.',
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'pass',
      options: [
        { label: 'Pass', value: 'pass' },
        { label: 'Membership', value: 'membership' },
        { label: 'Spa & wellness package', value: 'package' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'price', label: 'Price (THB)', type: 'number', min: 0 },
        { name: 'compareAtPrice', label: 'Was (THB) — for offers', type: 'number', min: 0 },
        { name: 'period', label: 'Per (e.g. visit, month)', type: 'text', localized: true },
      ],
    },
    { name: 'duration', label: 'Validity (e.g. 1 day, 30 days)', type: 'text', localized: true },
    { name: 'summary', type: 'textarea', localized: true },
    {
      name: 'inclusions',
      type: 'array',
      labels: { singular: 'Inclusion', plural: 'Inclusions' },
      fields: [{ name: 'item', type: 'text', required: true, localized: true }],
    },
    { name: 'featured', label: 'Highlight as “Most popular”', type: 'checkbox', defaultValue: false },
    {
      name: 'bookable',
      label: 'Can be booked online',
      type: 'checkbox',
      defaultValue: true,
    },
    publishedField,
    orderField,
  ],
})
