import type { CollectionConfig, Field } from 'payload'

import { editors, publishedOrStaff } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

export const publishedField: Field = {
  name: 'published',
  label: 'Show on website',
  type: 'checkbox',
  defaultValue: true,
  admin: { position: 'sidebar' },
}

export const orderField: Field = {
  name: 'order',
  label: 'Sort order (lower first)',
  type: 'number',
  defaultValue: 10,
  admin: { position: 'sidebar' },
}

/** Shared settings for content that editors manage and the public site reads. */
export const contentCollection = (
  config: Omit<CollectionConfig, 'access' | 'hooks'> & { hooks?: CollectionConfig['hooks'] },
): CollectionConfig => ({
  defaultSort: 'order',
  ...config,
  access: {
    read: publishedOrStaff,
    create: editors,
    update: editors,
    delete: editors,
  },
  hooks: {
    ...config.hooks,
    afterChange: [...(config.hooks?.afterChange ?? []), revalidateAfterChange],
    afterDelete: [...(config.hooks?.afterDelete ?? []), revalidateAfterDelete],
  },
})
