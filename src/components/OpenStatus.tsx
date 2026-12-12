'use client'

import React, { useEffect, useState } from 'react'

import { nowInPhuket, toMinutes } from '@/lib/time'

type Props = { open?: string | null; close?: string | null; labels: { openNow: string; closedNow: string; until: string; opensAt: string } }

/** "Open now · until 21:00", computed in Phuket time on the visitor's device. */
export function OpenStatus({ open, close, labels }: Props) {
  const [state, setState] = useState<null | boolean>(null)

  useEffect(() => {
    if (!open || !close) return
    const tick = () => {
      const { minutes } = nowInPhuket()
      setState(minutes >= toMinutes(open) && minutes < toMinutes(close))
    }
    tick()
    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [open, close])

  if (!open || !close || state === null) return null
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-fg/25 bg-base/40 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] backdrop-blur">
      <span className={`size-2 rounded-full ${state ? 'bg-[#8fbf6a]' : 'bg-muted'}`} />
      {state ? `${labels.openNow} · ${labels.until} ${close}` : `${labels.closedNow} · ${labels.opensAt} ${open}`}
    </span>
  )
}
