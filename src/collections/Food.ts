import { contentCollection, orderField, publishedField } from './shared'

export const DIETS = [
  { label: 'Vegan', value: 'vegan' },
  { label: 'Vegetarian', value: 'vegetarian' },
  { label: 'Keto', value: 'keto' },
  { label: 'High protein', value: 'protein' },
  { label: 'Gluten-free', value: 'gluten-free' },
] as const

export const Food = contentCollection({
  slug: 'food',
  labels: { singular: 'Food & drink item', plural: 'Food & drinks' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'course', 'diets', 'published', 'order'],
    group: 'Content',
    description: 'Lunch & dinner sets, drinks… shown in the Food section. Price is optional (e.g. when included in a pass).',
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    {
      name: 'course',
      type: 'select',
      required: true,
      defaultValue: 'lunch',
      options: [
        { label: 'Lunch', value: 'lunch' },
        { label: 'Dinner', value: 'dinner' },
        { label: 'Drinks', value: 'drinks' },
        { label: 'Snacks', value: 'snacks' },
      ],
    },
    { name: 'description', type: 'textarea', localized: true },
    { name: 'diets', label: 'Options', type: 'select', hasMany: true, options: [...DIETS] },
    {
      type: 'row',
      fields: [
        { name: 'price', label: 'Price (THB, optional)', type: 'number', min: 0 },
        { name: 'includedIn', label: 'Included in (e.g. Full Board)', type: 'text', localized: true },
      ],
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    publishedField,
    orderField,
  ],
})
