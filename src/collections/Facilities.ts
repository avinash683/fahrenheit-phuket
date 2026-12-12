import { contentCollection, orderField, publishedField } from './shared'

export const Facilities = contentCollection({
  slug: 'facilities',
  labels: { singular: 'Facility', plural: 'Facilities' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'zone', 'temperature', 'published', 'order'],
    group: 'Content',
    description: 'Sauna, steam, ice baths, pools, onsen, yoga… shown in “Facilities & Wellness”.',
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    {
      name: 'zone',
      type: 'select',
      required: true,
      defaultValue: 'heat',
      options: [
        { label: 'Heat', value: 'heat' },
        { label: 'Cold', value: 'cold' },
        { label: 'Water', value: 'water' },
        { label: 'Rest & movement', value: 'rest' },
      ],
    },
    {
      name: 'temperature',
      type: 'text',
      admin: { description: 'e.g. 85–95°C or 4°C. Leave empty to hide.' },
    },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'benefit', label: 'Key benefit (short)', type: 'text', localized: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    publishedField,
    orderField,
  ],
})
