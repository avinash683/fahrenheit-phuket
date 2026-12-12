import type { CollectionConfig } from 'payload'

import { admins, adminsField } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Settings',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    // Everyone can sign in and see their own profile; only admins manage the team.
    read: ({ req }) => {
      if (!req.user) return false
      if ((req.user as { role?: string }).role === 'admin') return true
      return { id: { equals: req.user.id } }
    },
    create: admins,
    delete: admins,
    update: ({ req }) => {
      if (!req.user) return false
      if ((req.user as { role?: string }).role === 'admin') return true
      return { id: { equals: req.user.id } }
    },
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      access: { update: adminsField, create: adminsField },
      options: [
        { label: 'Admin — everything, incl. team', value: 'admin' },
        { label: 'Editor — prices, promos, content, gallery', value: 'editor' },
        { label: 'Reception — bookings only', value: 'reception' },
      ],
    },
  ],
}
