'use client'

export type BookingSelection = { relationTo: 'passes' | 'treatments'; id: number | string; minutes?: number }

const EVENT = 'fh:select'

/** Pre-fill the booking form with a pass/treatment and scroll to it. */
export function selectForBooking(sel: BookingSelection) {
  window.dispatchEvent(new CustomEvent<BookingSelection>(EVENT, { detail: sel }))
  document.getElementById('book')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function onBookingSelect(fn: (sel: BookingSelection) => void) {
  const handler = (e: Event) => fn((e as CustomEvent<BookingSelection>).detail)
  window.addEventListener(EVENT, handler)
  return () => window.removeEventListener(EVENT, handler)
}
