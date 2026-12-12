import React from 'react'

import { Mark, Wordmark } from '../components/Logo'

/** Login screen logo. */
export function AdminLogo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, color: '#393916' }}>
      <Mark className="fh-admin-mark" />
      <Wordmark className="fh-admin-word" />
      <span style={{ fontSize: 13, letterSpacing: '0.08em', opacity: 0.75 }}>Phuket Retreat Center · Admin</span>
      <style>{`.fh-admin-mark{height:88px;width:auto;color:#c09136}.fh-admin-word{height:20px;width:auto}
html[data-theme=dark] .fh-admin-word{color:#f7f1e1}`}</style>
    </div>
  )
}

/** Small icon in the admin's navigation. */
export function AdminIcon() {
  return <Mark className="fh-admin-icon" title="Fahrenheit" />
}
