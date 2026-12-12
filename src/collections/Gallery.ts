import { contentCollection, orderField, publishedField } from './shared'

export const Gallery = contentCollection({
  slug: 'gallery',
  labels: { singular: 'Gallery item', plural: 'Photo & video gallery' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'area', 'published', 'order'],
    group: 'Content',
  },
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'area', label: 'Area label (e.g. Sauna, Garden)', type: 'text', localized: true },
    {
      name: 'media',
      label: 'Photo or video file',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'videoUrl',
      label: 'Or a YouTube link',
      type: 'text',
      admin: { description: 'Optional. Used instead of the file when set.' },
    },
    {
      name: 'size',
      type: 'select',
      defaultValue: 'normal',
      options: [
        { label: 'Normal', value: 'normal' },
        { label: 'Wide', value: 'wide' },
        { label: 'Tall', value: 'tall' },
      ],
    },
    publishedField,
    orderField,
  ],
})
