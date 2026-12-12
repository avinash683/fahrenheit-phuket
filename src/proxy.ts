import { NextResponse, type NextRequest } from 'next/server'

import { defaultLocale, isLocale, locales } from './i18n'

/** Sends "/" to the visitor's language (/en, /th, /ru, /zh). */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const first = pathname.split('/')[1] ?? ''
  if (isLocale(first)) return NextResponse.next()

  const cookie = req.cookies.get('locale')?.value
  const accepted = (req.headers.get('accept-language') ?? '')
    .split(',')
    .map((p) => p.split(';')[0]?.trim().slice(0, 2).toLowerCase())
  const locale =
    (cookie && isLocale(cookie) && cookie) || accepted.find((l): l is (typeof locales)[number] => isLocale(l ?? '')) || defaultLocale

  const url = req.nextUrl.clone()
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Skip the admin, the API, Next internals and any file with an extension.
  matcher: ['/((?!admin|api|_next|.*\\..*).*)'],
}
