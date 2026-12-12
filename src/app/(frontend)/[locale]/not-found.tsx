import Link from 'next/link'
import React from 'react'

export default function NotFound() {
  return (
    <main className="section flex min-h-[100svh] flex-col items-start justify-center gap-6">
      <span className="eyebrow">404</span>
      <h1 className="h-display text-7xl">
        Too cold<span className="text-cool">.</span>
      </h1>
      <p className="text-lg text-fg/75">This page doesn’t exist.</p>
      <Link href="/" className="btn-hot">
        Fahrenheit →
      </Link>
    </main>
  )
}
