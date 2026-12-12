import { contentCollection, orderField, publishedField } from './shared'

export const Treatments = contentCollection({
  slug: 'treatments',
  labels: { singular: 'Treatment', plural: 'Spa & massage menu' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'published', 'order'],
    group: 'Prices',
    description: 'Each treatment can have several durations, each with its own price.',
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      defaultValue: 'massage',
      options: [
        { label: 'Massage', value: 'massage' },
        { label: 'Body', value: 'body' },
        { label: 'Facial', value: 'facial' },
        { label: 'Package', value: 'package' },
      ],
    },
    { name: 'description', type: 'textarea', localized: true },
    {
      name: 'options',
      label: 'Durations & prices',
      type: 'array',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'minutes', type: 'number', required: true, min: 5 },
            { name: 'price', label: 'Price (THB)', type: 'number', min: 0 },
          ],
        },
      ],
    },
    {
      name: 'provider',
      label: 'Provided by (optional, e.g. partner spa)',
      type: 'text',
    },
    { name: 'signature', label: 'Signature treatment', type: 'checkbox', defaultValue: false },
    publishedField,
    orderField,
  ],
})
