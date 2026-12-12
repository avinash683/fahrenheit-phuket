import type { Payload } from 'payload'

import { addDays, nowInPhuket, toHHMM, toMinutes } from './time'

export type BookingRules = {
  openTime: string
  lastEntryTime: string
  slotMinutes: number
  capacityPerSlot: number
  leadMinutes: number
  maxDaysAhead: number
  closedDates: string[]
}

export type Slot = { time: string; remaining: number; booked: number; available: boolean }

export const DEFAULT_RULES: BookingRules = {
  openTime: '09:00',
  lastEntryTime: '19:30',
  slotMinutes: 30,
  capacityPerSlot: 12,
  leadMinutes: 60,
  maxDaysAhead: 60,
  closedDates: [],
}

export async function getBookingRules(payload: Payload): Promise<BookingRules> {
  const s = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
  const b = (s?.booking ?? {}) as Omit<Partial<BookingRules>, 'closedDates'> & {
    closedDates?: ({ date?: string | null } | string)[] | null
  }
  return {
    openTime: b.openTime || DEFAULT_RULES.openTime,
    lastEntryTime: b.lastEntryTime || DEFAULT_RULES.lastEntryTime,
    slotMinutes: b.slotMinutes || DEFAULT_RULES.slotMinutes,
    capacityPerSlot: b.capacityPerSlot || DEFAULT_RULES.capacityPerSlot,
    leadMinutes: b.leadMinutes ?? DEFAULT_RULES.leadMinutes,
    maxDaysAhead: b.maxDaysAhead || DEFAULT_RULES.maxDaysAhead,
    closedDates: (b.closedDates ?? [])
      .map((d) => (typeof d === 'string' ? d : d?.date?.slice(0, 10)))
      .filter((d): d is string => Boolean(d)),
  }
}

/** Why a date can't be booked, or null when it can. */
export function dateProblem(date: string, rules: BookingRules, now = new Date()): string | null {
  const today = nowInPhuket(now).date
  if (date < today) return 'past'
  if (date > addDays(today, rules.maxDaysAhead)) return 'too_far'
  if (rules.closedDates.includes(date)) return 'closed'
  return null
}

/** Every slot for a date with remaining capacity, based on confirmed + pending bookings. */
export async function getSlots(payload: Payload, date: string, rules: BookingRules, now = new Date()) {
  const problem = dateProblem(date, rules, now)
  if (problem) return { date, closed: true as const, reason: problem, slots: [] as Slot[] }

  const existing = await payload.find({
    collection: 'bookings',
    where: { and: [{ date: { equals: date } }, { status: { in: ['pending', 'confirmed'] } }] },
    limit: 1000,
    depth: 0,
    overrideAccess: true,
    select: { time: true, guests: true },
  })
  const taken = new Map<string, number>()
  for (const b of existing.docs) taken.set(b.time, (taken.get(b.time) ?? 0) + (b.guests ?? 1))

  const { date: today, minutes: nowMins } = nowInPhuket(now)
  const earliest = date === today ? nowMins + rules.leadMinutes : -1

  const slots: Slot[] = []
  for (let m = toMinutes(rules.openTime); m <= toMinutes(rules.lastEntryTime); m += rules.slotMinutes) {
    const time = toHHMM(m)
    const booked = taken.get(time) ?? 0
    const remaining = Math.max(0, rules.capacityPerSlot - booked)
    slots.push({ time, remaining, booked, available: m >= earliest && remaining > 0 })
  }
  return { date, closed: false as const, reason: null, slots }
}
