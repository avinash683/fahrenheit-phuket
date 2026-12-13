/**
 * Postgres connection string. Accepts the names Vercel's Neon / Postgres integrations create,
 * including a custom prefix (e.g. STORAGE_DATABASE_URL).
 */
export function databaseUrl(): string {
  const env = process.env
  if (env.DATABASE_URL) return env.DATABASE_URL
  if (env.POSTGRES_URL) return env.POSTGRES_URL
  const key = Object.keys(env).find((k) => /(^|_)(DATABASE|POSTGRES)_URL$/.test(k) && env[k])
  return key ? (env[key] as string) : ''
}
