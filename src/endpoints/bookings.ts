import type { Endpoint, PayloadRequest } from 'payload'
import { z } from 'zod'

import { dateProblem, getBookingRules, getSlots } from '../lib/availability'
import { isValidDate, isValidHHMM } from '../lib/time'
import { rateLimit } from '../lib/rateLimit'

const LOCALES = ['en', 'th', 'ru', 'zh'] as const

const ReserveSchema = z.object({
  date: z.string().refine(isValidDate, 'Invalid date'),
  time: z.string().refine(isValidHHMM, 'Invalid time'),
  guests: z.coerce.number().int().min(1).max(10),
  item: z
    .object({
      relationTo: z.enum(['passes', 'treatments']),
      value: z.union([z.string(), z.number()]),
    })
    .optional()
    .nullable(),
  durationMinutes: z.coerce.number().int().min(5).max(600).optional().nullable(),
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(30)
    .regex(/^[+\d][\d\s()-]+$/, 'Invalid phone number'),
  email: z.union([z.literal(''), z.string().trim().email().max(120)]).optional(),
  hotel: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(1000).optional(),
  acceptedPolicies: z.literal(true),
  locale: z.enum(LOCALES).optional(),
  // honeypot: real people never fill this hidden field
  company: z.string().max(0).optional(),
})

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

const clientIp = (req: PayloadRequest) =>
  req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('x-real-ip') || 'unknown'

/** GET /api/bookings/availability?date=YYYY-MM-DD */
export const availabilityEndpoint: Endpoint = {
  path: '/availability',
  method: 'get',
  handler: async (req) => {
    const date = String(req.query?.date ?? '')
    if (!isValidDate(date)) return json({ error: 'invalid_date' }, 400)
    const rules = await getBookingRules(req.payload)
    return json(await getSlots(req.payload, date, rules))
  },
}

/** POST /api/bookings/reserve — public booking form. */
export const reserveEndpoint: Endpoint = {
  path: '/reserve',
  method: 'post',
  handler: async (req) => {
    if (!rateLimit(`reserve:${clientIp(req)}`, 5, 10 * 60 * 1000)) {
      return json({ error: 'too_many_requests' }, 429)
    }

    let body: unknown
    try {
      body = await req.json?.()
    } catch {
      return json({ error: 'invalid_json' }, 400)
    }
    const parsed = ReserveSchema.safeParse(body)
    if (!parsed.success) {
      return json({ error: 'validation', issues: parsed.error.issues.map((i) => i.path.join('.')) }, 400)
    }
    const input = parsed.data
    const { payload } = req

    const rules = await getBookingRules(payload)
    const problem = dateProblem(input.date, rules)
    if (problem) return json({ error: problem }, 409)

    // The booked item must exist, be public and be bookable.
    if (input.item) {
      try {
        const doc = (await payload.findByID({
          collection: input.item.relationTo,
          id: input.item.value,
          depth: 0,
          overrideAccess: false,
        })) as { published?: boolean; bookable?: boolean }
        if (!doc?.published || doc.bookable === false) return json({ error: 'item_unavailable' }, 409)
      } catch {
        return json({ error: 'item_unavailable' }, 409)
      }
    }

    const before = await getSlots(payload, input.date, rules)
    const slot = before.slots.find((s) => s.time === input.time)
    if (!slot || !slot.available || slot.remaining < input.guests) {
      return json({ error: 'slot_full' }, 409)
    }

    const booking = await payload.create({
      collection: 'bookings',
      overrideAccess: true,
      data: {
        date: input.date,
        time: input.time,
        guests: input.guests,
        item: input.item ? { relationTo: input.item.relationTo, value: input.item.value as number } : undefined,
        durationMinutes: input.durationMinutes ?? undefined,
        name: input.name,
        phone: input.phone,
        email: input.email || undefined,
        hotel: input.hotel || undefined,
        notes: input.notes || undefined,
        acceptedPolicies: true,
        locale: input.locale ?? 'en',
        status: 'pending',
      },
    })

    // Guard against two people grabbing the last places at the same moment.
    const after = await getSlots(payload, input.date, rules)
    const total = after.slots.find((s) => s.time === input.time)
    if (total && total.booked > rules.capacityPerSlot) {
      await payload.delete({ collection: 'bookings', id: booking.id, overrideAccess: true })
      return json({ error: 'slot_full' }, 409)
    }

    await notifyStaff(req, booking).catch((err) =>
      payload.logger.error({ err }, 'Booking notification email failed'),
    )

    return json({ ok: true, reference: booking.reference, date: booking.date, time: booking.time }, 201)
  },
}

async function notifyStaff(
  req: PayloadRequest,
  b: { reference?: string | null; name: string; phone: string; date: string; time: string; guests: number },
) {
  const to = process.env.BOOKING_NOTIFY_EMAIL
  if (!to) return
  await req.payload.sendEmail({
    to,
    subject: `New reservation ${b.reference} — ${b.date} ${b.time}`,
    text: `${b.name} (${b.phone}) booked for ${b.guests} guest(s) on ${b.date} at ${b.time}.\nReference: ${b.reference}\nOpen the admin → Reservations to confirm.`,
  })
}
