import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Bookings } from './collections/Bookings'
import { Facilities } from './collections/Facilities'
import { Food } from './collections/Food'
import { Gallery } from './collections/Gallery'
import { Media } from './collections/Media'
import { Passes } from './collections/Passes'
import { Promotions } from './collections/Promotions'
import { Treatments } from './collections/Treatments'
import { Users } from './collections/Users'
import { HomePage } from './globals/HomePage'
import { migrations } from './migrations'
import { SiteSettings } from './globals/SiteSettings'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const smtpConfigured = Boolean(process.env.SMTP_HOST)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    avatar: 'default',
    meta: { titleSuffix: ' · Fahrenheit Admin' },
    components: {
      beforeDashboard: ['@/admin/Welcome#Welcome'],
      graphics: { Logo: '@/admin/Brand#AdminLogo', Icon: '@/admin/Brand#AdminIcon' },
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Bookings, Passes, Treatments, Promotions, Food, Facilities, Gallery, Media, Users],
  globals: [HomePage, SiteSettings],
  localization: {
    locales: [
      { code: 'en', label: 'English' },
      { code: 'th', label: 'ไทย' },
      { code: 'ru', label: 'Русский' },
      { code: 'zh', label: '中文' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Dev: schema auto-syncs. Production: migrations in src/migrations run automatically on start.
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  email: smtpConfigured
    ? nodemailerAdapter({
        defaultFromAddress: process.env.SMTP_FROM || 'no-reply@fahrenheit-phuket.com',
        defaultFromName: 'Fahrenheit Phuket',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        },
      })
    : undefined,
  sharp,
  cors: [process.env.NEXT_PUBLIC_SERVER_URL || ''].filter(Boolean),
  csrf: [process.env.NEXT_PUBLIC_SERVER_URL || ''].filter(Boolean),
})
