'use client'

import React, { useEffect, useMemo, useState } from 'react'

import type { Dict, Locale } from '@/i18n'
import { onBookingSelect } from '@/lib/bookingBus'
import { addDays, nowInPhuket } from '@/lib/time'
import { Icon } from './Icon'

export type BookableOption = { value: string; label: string; group: string }
type Slot = { time: string; remaining: number; available: boolean }
type Status = 'idle' | 'sending' | 'done' | 'error'

type Props = {
  t: Dict
  locale: Locale
  options: BookableOption[]
  whatsapp?: string | null
  maxDaysAhead: number
}

export function BookingForm({ t, locale, options, whatsapp, maxDaysAhead }: Props) {
  const today = useMemo(() => nowInPhuket().date, [])
  const [item, setItem] = useState('')
  const [date, setDate] = useState('')
  const [slots, setSlots] = useState<Slot[] | null>(null)
  const [slotState, setSlotState] = useState<'idle' | 'loading' | 'closed'>('idle')
  const [time, setTime] = useState('')
  const [guests, setGuests] = useState(1)
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const [badFields, setBadFields] = useState<string[]>([])
  const [reference, setReference] = useState<string | null>(null)
  const [refresh, setRefresh] = useState(0)

  // Pricing cards / spa menu "Choose" buttons pre-fill the form.
  useEffect(
    () =>
      onBookingSelect((sel) => {
        const prefix = `${sel.relationTo}:${sel.id}`
        const match =
          options.find((o) => o.value === (sel.minutes ? `${prefix}:${sel.minutes}` : prefix)) ??
          options.find((o) => o.value.startsWith(prefix))
        if (match) setItem(match.value)
      }),
    [options],
  )

  useEffect(() => {
    if (!date) return
    const ctrl = new AbortController()
    fetch(`/api/bookings/availability?date=${date}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d: { closed: boolean; slots: Slot[] }) => {
        setSlots(d.slots ?? [])
        setSlotState(d.closed ? 'closed' : 'idle')
      })
      .catch(() => {
        if (!ctrl.signal.aborted) setSlotState('closed')
      })
    return () => ctrl.abort()
  }, [date, refresh])

  const open = (slots ?? []).filter((s) => s.available)
  const chosenSlot = open.find((s) => s.time === time)
  const maxGuests = Math.min(10, chosenSlot?.remaining ?? 10)

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const [relationTo, id, minutes] = item ? item.split(':') : []
    setStatus('sending')
    setError(null)
    setBadFields([])
    try {
      const res = await fetch('/api/bookings/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          time,
          guests,
          item: relationTo ? { relationTo, value: Number(id) || id } : null,
          durationMinutes: minutes ? Number(minutes) : null,
          name: f.get('name'),
          phone: f.get('phone'),
          email: f.get('email') || '',
          hotel: f.get('hotel') || '',
          notes: f.get('notes') || '',
          acceptedPolicies: f.get('accept') === 'on',
          company: f.get('company') || '',
          locale,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.reference) {
        setReference(data.reference)
        setStatus('done')
        return
      }
      setStatus('error')
      if (data.error === 'validation') setBadFields(data.issues ?? [])
      if (data.error === 'slot_full') {
        setTime('')
        setRefresh((r) => r + 1) // reload live availability
      }
      setError(t.form.errors[data.error as keyof Dict['form']['errors']] ?? t.form.errors.generic)
    } catch {
      setStatus('error')
      setError(t.form.errors.generic)
    }
  }

  const bad = (name: string) => (badFields.includes(name) ? 'border-warm' : '')
  const groups = Array.from(new Set(options.map((o) => o.group)))

  if (status === 'done' && reference) {
    const wa = whatsapp
      ? `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`${t.waHello} ${reference} (${date} ${time})`)}`
      : null
    return (
      <div className="flex flex-col items-start gap-6 rounded-3xl border border-gold/40 bg-raised p-8 sm:p-12" role="status">
        <span className="flex size-14 items-center justify-center rounded-full bg-gold/20 text-gold">
          <Icon name="check" size={28} />
        </span>
        <h3 className="h-display text-5xl">{t.form.successTitle}</h3>
        <p className="text-lg text-fg/80">
          {t.form.successText} <strong className="text-2xl text-warm">{reference}</strong>
          <br />
          <span className="text-sm text-muted">
            {date} · {time} · {guests}×
          </span>
        </p>
        <p className="max-w-md text-fg/75">{t.form.successNext}</p>
        <div className="flex flex-wrap gap-3">
          {wa && (
            <a href={wa} target="_blank" rel="noopener" className="btn bg-[#25D366] text-[#0b2a14] hover:bg-[#3ee07c]">
              <Icon name="whatsapp" size={18} /> {t.form.sendWhatsapp}
            </a>
          )}
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setStatus('idle')
              setReference(null)
              setTime('')
            }}
          >
            {t.form.another}
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6 rounded-3xl border border-fg/10 bg-raised p-6 sm:p-10" noValidate={false}>
      <label className="flex flex-col gap-2">
        <span className="eyebrow">{t.form.what}</span>
        <select className="field" value={item} onChange={(e) => setItem(e.target.value)}>
          <option value="">{t.form.justEntry}</option>
          {groups.map((g) => (
            <optgroup key={g} label={g}>
              {options
                .filter((o) => o.group === g)
                .map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>

      <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
        <label className="flex flex-col gap-2">
          <span className="eyebrow">{t.form.date}</span>
          <input
            type="date"
            required
            className={`field ${bad('date')}`}
            min={today}
            max={addDays(today, maxDaysAhead)}
            value={date}
            onChange={(e) => {
              setDate(e.target.value)
              setTime('')
              setSlotState(e.target.value ? 'loading' : 'idle')
            }}
          />
        </label>
        <div className="flex flex-col gap-2">
          <span className="eyebrow" id="guests-label">
            {t.form.guests}
          </span>
          <div className="flex items-center gap-2" role="group" aria-labelledby="guests-label">
            <button type="button" className="flex size-12 items-center justify-center rounded-full border border-fg/20" onClick={() => setGuests((g) => Math.max(1, g - 1))} aria-label="−">
              <Icon name="minus" />
            </button>
            <output className="w-10 text-center text-xl" aria-live="polite">
              {guests}
            </output>
            <button type="button" className="flex size-12 items-center justify-center rounded-full border border-fg/20" onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))} aria-label="+">
              <Icon name="plus" />
            </button>
          </div>
        </div>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="eyebrow mb-3">{t.form.time}</legend>
        {!date ? (
          <p className="text-sm text-muted">{t.form.pickDate}</p>
        ) : slotState === 'loading' ? (
          <p className="text-sm text-muted">{t.form.loading}</p>
        ) : slotState === 'closed' ? (
          <p className="text-sm text-warm">{t.form.closed}</p>
        ) : open.length === 0 ? (
          <p className="text-sm text-warm">{t.form.noSlots}</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {(slots ?? []).map((s) => (
              <button
                key={s.time}
                type="button"
                disabled={!s.available || s.remaining < guests}
                aria-pressed={time === s.time}
                onClick={() => setTime(s.time)}
                className={`flex min-h-12 flex-col items-center justify-center rounded-xl border text-sm transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:text-muted/40 disabled:line-through ${
                  time === s.time ? 'border-warm bg-warm text-base' : 'border-fg/15 hover:border-fg/50'
                }`}
              >
                {s.time}
                {s.available && s.remaining <= 3 && <span className="text-[10px] opacity-80">{s.remaining} {t.form.left}</span>}
              </button>
            ))}
          </div>
        )}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="eyebrow">{t.form.name}</span>
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={`field ${bad('name')}`} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="eyebrow">{t.form.phone}</span>
          <input name="phone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="+66 …" className={`field ${bad('phone')}`} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="eyebrow">{t.form.email}</span>
          <input name="email" type="email" autoComplete="email" className={`field ${bad('email')}`} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="eyebrow">{t.form.hotel}</span>
          <input name="hotel" maxLength={120} className="field" />
        </label>
      </div>
      <label className="flex flex-col gap-2">
        <span className="eyebrow">{t.form.notes}</span>
        <textarea name="notes" rows={3} maxLength={1000} className="field resize-y" />
      </label>

      {/* Honeypot — hidden from people, irresistible to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Company
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="flex items-start gap-3 text-[15px] text-fg/85">
        <input name="accept" type="checkbox" required className="mt-0.5 size-6 shrink-0 accent-warm" />
        <span>
          {t.form.accept} —{' '}
          <a href="#policies" className="underline underline-offset-4">
            {t.policiesTitle}
          </a>
        </span>
      </label>

      {error && (
        <p className="rounded-2xl border border-warm/40 bg-warm/10 px-4 py-3 text-sm text-fg" role="alert">
          {error}
        </p>
      )}

      <button type="submit" disabled={!date || !time || status === 'sending'} className="btn-hot min-h-14 text-base disabled:cursor-not-allowed disabled:opacity-40">
        {status === 'sending' ? t.form.sending : t.form.submit}
      </button>
    </form>
  )
}
