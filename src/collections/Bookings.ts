import type { CollectionConfig } from 'payload'

import { admins, frontDesk } from '../access'
import { availabilityEndpoint, reserveEndpoint } from '../endpoints/bookings'

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: { singular: 'Reservation', plural: 'Reservations' },
  admin: {
    useAsTitle: 'reference',
    defaultColumns: ['reference', 'name', 'date', 'time', 'guests', 'item', 'status'],
    group: 'Reservations',
    listSearchableFields: ['reference', 'name', 'phone', 'email'],
    description: 'Online reservations. Confirm them here after you contact the guest on WhatsApp.',
  },
  defaultSort: '-createdAt',
  access: {
    // Public can never read or write bookings directly — only through /api/bookings/reserve.
    read: frontDesk,
    create: frontDesk,
    update: frontDesk,
    delete: admins,
  },
  endpoints: [reserveEndpoint, availabilityEndpoint],
  fields: [
    {
      name: 'reference',
      type: 'text',
      unique: true,
      index: true,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'pending',
      index: true,
      admin: { position: 'sidebar' },
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Arrived', value: 'arrived' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'No-show', value: 'no-show' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'date',
          type: 'text',
          required: true,
          index: true,
          admin: { description: 'YYYY-MM-DD (Phuket time)' },
        },
        { name: 'time', type: 'text', required: true, admin: { description: 'HH:MM' } },
        { name: 'guests', type: 'number', required: true, min: 1, max: 20, defaultValue: 1 },
      ],
    },
    {
      name: 'item',
      label: 'Pass or treatment',
      type: 'relationship',
      relationTo: ['passes', 'treatments'],
    },
    { name: 'durationMinutes', label: 'Treatment length (min)', type: 'number' },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'phone', label: 'Phone / WhatsApp', type: 'text', required: true },
        { name: 'email', type: 'email' },
      ],
    },
    { name: 'hotel', label: 'Staying at', type: 'text' },
    { name: 'notes', type: 'textarea' },
    { name: 'staffNotes', label: 'Internal notes', type: 'textarea' },
    {
      name: 'locale',
      type: 'text',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'acceptedPolicies',
      type: 'checkbox',
      admin: { readOnly: true, position: 'sidebar' },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation }) => {
        if (operation === 'create' && !data.reference) {
          data.reference = makeReference()
        }
        return data
      },
    ],
  },
}

/** Short, readable, hard-to-guess reference like FH-7K3QX9. */
export function makeReference(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return 'FH-' + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}
