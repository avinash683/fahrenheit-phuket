/**
 * Public URL of the site. Set NEXT_PUBLIC_SERVER_URL for your own domain;
 * on Vercel it falls back to the project's production URL automatically.
 */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SERVER_URL) return process.env.NEXT_PUBLIC_SERVER_URL.replace(/\/$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  return 'http://localhost:3000'
}

/** Every origin allowed to use the admin (production, this deployment, and preview URLs). */
export function allowedOrigins(): string[] {
  const list = [siteUrl()]
  if (process.env.VERCEL_URL) list.push(`https://${process.env.VERCEL_URL}`)
  if (process.env.VERCEL_BRANCH_URL) list.push(`https://${process.env.VERCEL_BRANCH_URL}`)
  return Array.from(new Set(list))
}
