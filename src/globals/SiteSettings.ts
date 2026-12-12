import type { GlobalConfig } from 'payload'

import { anyone, editors } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Contact, hours & booking',
  admin: { group: 'Settings' },
  access: { read: anyone, update: editors },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Contact',
          fields: [
            { name: 'brandName', type: 'text', required: true, defaultValue: 'Fahrenheit Phuket' },
            { name: 'tagline', type: 'text', localized: true },
            {
              type: 'row',
              fields: [
                { name: 'phone', label: 'Phone (as shown)', type: 'text' },
                {
                  name: 'whatsapp',
                  label: 'WhatsApp number',
                  type: 'text',
                  admin: { description: 'International format, digits only, e.g. 66626652245' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email' },
                { name: 'lineId', label: 'LINE ID or link', type: 'text' },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'instagram', label: 'Instagram handle', type: 'text' },
                { name: 'facebook', label: 'Facebook URL', type: 'text' },
                { name: 'tiktok', label: 'TikTok URL', type: 'text' },
              ],
            },
            { name: 'address', type: 'textarea', localized: true },
            {
              name: 'mapsLink',
              label: 'Google Maps link (for “Directions”)',
              type: 'text',
            },
            {
              name: 'mapsEmbedQuery',
              label: 'Google Maps search for the embedded map',
              type: 'text',
              admin: { description: 'Place name or address, e.g. “Fahrenheit Phuket, Chalong”.' },
            },
          ],
        },
        {
          label: 'Opening hours',
          fields: [
            {
              name: 'hours',
              type: 'array',
              labels: { singular: 'Line', plural: 'Lines' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'days', type: 'text', required: true, localized: true },
                    { name: 'open', type: 'text', required: true, admin: { description: 'HH:MM' } },
                    { name: 'close', type: 'text', required: true, admin: { description: 'HH:MM' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Online booking',
          fields: [
            {
              name: 'booking',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'openTime', label: 'First arrival', type: 'text', defaultValue: '09:00' },
                    { name: 'lastEntryTime', label: 'Last arrival', type: 'text', defaultValue: '19:30' },
                    { name: 'slotMinutes', label: 'Slot length (min)', type: 'number', defaultValue: 30 },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'capacityPerSlot',
                      label: 'Max guests per slot',
                      type: 'number',
                      defaultValue: 12,
                    },
                    {
                      name: 'leadMinutes',
                      label: 'Book at least (min) ahead',
                      type: 'number',
                      defaultValue: 60,
                    },
                    { name: 'maxDaysAhead', label: 'Bookable days ahead', type: 'number', defaultValue: 60 },
                  ],
                },
                {
                  name: 'closedDates',
                  label: 'Closed dates (holidays, maintenance)',
                  type: 'array',
                  fields: [
                    { name: 'date', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly' } } },
                    { name: 'reason', type: 'text' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Policies',
          fields: [
            {
              name: 'policies',
              type: 'array',
              labels: { singular: 'Policy', plural: 'Policies' },
              fields: [
                { name: 'title', type: 'text', required: true, localized: true },
                { name: 'body', type: 'textarea', required: true, localized: true },
              ],
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            { name: 'seoTitle', type: 'text', localized: true },
            { name: 'seoDescription', type: 'textarea', localized: true },
            { name: 'ogImage', label: 'Share image', type: 'upload', relationTo: 'media' },
          ],
        },
      ],
    },
  ],
}
