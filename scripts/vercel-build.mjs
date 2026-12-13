#!/usr/bin/env node
/**
 * Vercel build: check settings → migrate database → seed once → build the site.
 * Run by Vercel automatically (package.json "vercel-build"). Fails early with plain instructions.
 */
import { spawnSync } from 'node:child_process'

const env = process.env
const findDb = (unpooled) => {
  const names = Object.keys(env).filter((k) => env[k])
  const pick = (re) => names.find((k) => re.test(k))
  if (unpooled) {
    const k = pick(/(^|_)(DATABASE_URL_UNPOOLED|POSTGRES_URL_NON_POOLING)$/)
    if (k) return env[k]
  }
  return env.DATABASE_URL || env.POSTGRES_URL || (pick(/(^|_)(DATABASE|POSTGRES)_URL$/) ? env[pick(/(^|_)(DATABASE|POSTGRES)_URL$/)] : '')
}

const problems = []
if (!env.PAYLOAD_SECRET || env.PAYLOAD_SECRET.length < 16)
  problems.push(
    'PAYLOAD_SECRET is missing (or shorter than 16 characters).\n' +
      '   → Vercel → Project → Settings → Environment Variables → add PAYLOAD_SECRET = a long random string\n' +
      '     (e.g. run  openssl rand -hex 32  or use any password generator, 32+ characters), for all environments.',
  )
if (!findDb(false))
  problems.push(
    'No database connection (DATABASE_URL / POSTGRES_URL).\n' +
      '   → Vercel → Project → Storage → Create Database → Neon (Postgres) → Connect to this project (all environments).',
  )

if (env.VERCEL && !env.BLOB_READ_WRITE_TOKEN)
  problems.push(
    'No photo storage (BLOB_READ_WRITE_TOKEN). Vercel has no permanent disk, so uploads need Blob.\n' +
      '   → Vercel → Project → Storage → Create → Blob → Connect to this project (all environments).',
  )

if (problems.length) {
  console.error('\n✖ Fahrenheit build stopped — settings missing in Vercel:\n')
  problems.forEach((p, i) => console.error(`${i + 1}. ${p}\n`))
  console.error('Then Deployments → ⋯ → Redeploy.\n')
  process.exit(1)
}
if (!env.SEED_ADMIN_EMAIL || !env.SEED_ADMIN_PASSWORD)
  console.warn('⚠ SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set — create the first admin at /admin after deploy.\n')

// Migrations & seed use the direct (unpooled) connection when the integration provides one.
const dbEnv = { ...env, DATABASE_URL: findDb(true), NODE_OPTIONS: '--no-deprecation' }
const run = (label, cmd, args, extraEnv = env) => {
  console.log(`\n▶ ${label}`)
  const r = spawnSync(cmd, args, { stdio: 'inherit', env: extraEnv, shell: process.platform === 'win32' })
  if (r.status !== 0) {
    console.error(`\n✖ ${label} failed (exit ${r.status}). See the lines above.`)
    process.exit(r.status ?? 1)
  }
}

run('Database migrations', 'pnpm', ['exec', 'payload', 'migrate'], dbEnv)
run('Starter content (only on an empty database)', 'pnpm', ['exec', 'payload', 'run', 'src/seed/index.ts'], dbEnv)
run('Build website', 'pnpm', ['run', 'build'])
