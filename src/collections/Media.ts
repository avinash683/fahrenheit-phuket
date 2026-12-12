import type { CollectionConfig } from 'payload'

import { anyone, editors } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo / video', plural: 'Media library' },
  admin: { group: 'Content' },
  access: {
    read: anyone,
    create: editors,
    update: editors,
    delete: editors,
  },
  fields: [
    {
      name: 'alt',
      label: 'Description (for accessibility & Google)',
      type: 'text',
      required: true,
      localized: true,
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'video/mp4', 'video/webm'],
    focalPoint: true,
    imageSizes: [
      { name: 'thumb', width: 480, height: 360, position: 'centre' },
      { name: 'card', width: 960, height: 720, position: 'centre' },
      { name: 'hero', width: 2200, position: 'centre' },
    ],
    adminThumbnail: 'thumb',
    formatOptions: { format: 'webp', options: { quality: 80 } },
  },
}
