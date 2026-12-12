import type { GlobalConfig } from 'payload'

import { anyone, editors } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const SECTION_TYPES = [
  { label: 'Thermal journey', value: 'journey' },
  { label: 'About', value: 'about' },
  { label: 'Facilities & wellness', value: 'facilities' },
  { label: 'Floor map (find your way)', value: 'floorMap' },
  { label: 'Food & drinks', value: 'food' },
  { label: 'Spa & massage menu', value: 'spa' },
  { label: 'Pricing & memberships', value: 'pricing' },
  { label: 'Photo & video gallery', value: 'gallery' },
  { label: 'Online reservations', value: 'booking' },
  { label: 'Contact & location (map)', value: 'visit' },
  { label: 'Policies (good to know)', value: 'policies' },
] as const

export type SectionType = (typeof SECTION_TYPES)[number]['value']

export const HomePage: GlobalConfig = {
  slug: 'home',
  label: 'Home page',
  admin: {
    group: 'Content',
    description: 'Everything on the website: hero, the order of sections, their titles and texts.',
  },
  access: { read: anyone, update: editors },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero (top of page)',
          fields: [
            { name: 'heroEyebrow', label: 'Small line above the headline', type: 'text', localized: true },
            {
              name: 'heroHeadline',
              label: 'Headline',
              type: 'textarea',
              required: true,
              localized: true,
              admin: { description: 'Each line is shown on its own line. Line 1 is orange, line 2 is ice-blue.' },
            },
            { name: 'heroText', label: 'Text under the headline', type: 'textarea', localized: true },
            {
              type: 'row',
              fields: [
                { name: 'heroPrimaryLabel', label: 'Main button text', type: 'text', localized: true },
                { name: 'heroSecondaryLabel', label: 'Second button text', type: 'text', localized: true },
                {
                  name: 'heroSecondaryHref',
                  label: 'Second button link',
                  type: 'text',
                  defaultValue: '#pricing',
                  admin: { description: 'e.g. #pricing, #spa or a full URL' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'heroImage', label: 'Hero photo', type: 'upload', relationTo: 'media' },
                {
                  name: 'heroVideo',
                  label: 'Hero video (mp4, plays muted on loop)',
                  type: 'upload',
                  relationTo: 'media',
                },
              ],
            },
            {
              name: 'showTicker',
              label: 'Show the moving facilities strip under the hero',
              type: 'checkbox',
              defaultValue: true,
            },
          ],
        },
        {
          label: 'Sections & order',
          description:
            'Drag to reorder the website. Switch a section off to hide it. Titles and texts here are what visitors see.',
          fields: [
            {
              name: 'sections',
              type: 'array',
              labels: { singular: 'Section', plural: 'Sections' },
              admin: {
                initCollapsed: true,
                components: { RowLabel: '@/admin/SectionRowLabel#SectionRowLabel' },
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'type',
                      label: 'Section',
                      type: 'select',
                      required: true,
                      options: [...SECTION_TYPES],
                      admin: { width: '40%' },
                    },
                    { name: 'enabled', label: 'Show on website', type: 'checkbox', defaultValue: true },
                    { name: 'showInNav', label: 'Show in top menu', type: 'checkbox', defaultValue: true },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'navLabel', label: 'Menu label', type: 'text', localized: true },
                    { name: 'eyebrow', label: 'Small label above title', type: 'text', localized: true },
                  ],
                },
                { name: 'title', type: 'text', localized: true },
                { name: 'intro', label: 'Text', type: 'textarea', localized: true },
              ],
            },
          ],
        },
        {
          label: 'Thermal journey steps',
          fields: [
            {
              name: 'journey',
              type: 'array',
              labels: { singular: 'Step', plural: 'Steps' },
              admin: { initCollapsed: false },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', type: 'text', required: true, localized: true },
                    {
                      name: 'tone',
                      label: 'Colour',
                      type: 'select',
                      defaultValue: 'hot',
                      options: [
                        { label: 'Hot (orange)', value: 'hot' },
                        { label: 'Cold (blue)', value: 'cold' },
                        { label: 'Neutral (green)', value: 'neutral' },
                      ],
                    },
                    { name: 'temperature', type: 'text', admin: { description: 'e.g. 90°C' } },
                    { name: 'duration', type: 'text', localized: true, admin: { description: 'e.g. 10–15 min' } },
                  ],
                },
                { name: 'benefit', type: 'text', localized: true },
                { name: 'text', type: 'textarea', localized: true },
              ],
            },
          ],
        },
        {
          label: 'About extras',
          fields: [
            { name: 'aboutImage', label: 'About photo', type: 'upload', relationTo: 'media' },
            {
              name: 'highlights',
              label: 'Key numbers',
              type: 'array',
              maxRows: 4,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', label: 'Number', type: 'text', required: true },
                    { name: 'label', type: 'text', required: true, localized: true },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Food',
          fields: [{ name: 'foodImage', label: 'Food section photo', type: 'upload', relationTo: 'media' }],
        },
        {
          label: 'Floor map',
          fields: [
            {
              name: 'floorMapImage',
              label: 'Floor plan image (optional — replaces the drawn map)',
              type: 'upload',
              relationTo: 'media',
            },
            {
              type: 'row',
              fields: [
                { name: 'mapCenter', label: 'Centre label', type: 'text', localized: true },
                { name: 'mapCenterLeft', label: 'Left circle', type: 'text', localized: true },
                { name: 'mapCenterRight', label: 'Right circle', type: 'text', localized: true },
              ],
            },
            {
              name: 'mapAreas',
              label: 'Areas around the centre',
              type: 'array',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, localized: true },
                    {
                      name: 'tone',
                      label: 'Colour',
                      type: 'select',
                      defaultValue: 'neutral',
                      options: [
                        { label: 'Neutral', value: 'neutral' },
                        { label: 'Hot', value: 'hot' },
                        { label: 'Warm', value: 'warm' },
                        { label: 'Cold', value: 'cold' },
                        { label: 'Green', value: 'green' },
                      ],
                    },
                    {
                      name: 'row',
                      label: 'Position',
                      type: 'select',
                      defaultValue: 'top',
                      options: [
                        { label: 'Above the centre', value: 'top' },
                        { label: 'Below the centre', value: 'bottom' },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
