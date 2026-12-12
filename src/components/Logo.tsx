import React from 'react'

// Vector paths extracted from the Fahrenheit brand identity PDF (master logo).
const MARK_VIEWBOX = '408.33 380.86 169.25 177.79'
const MARK: [string, string][] = [
  ['nonzero', 'M442.66 396.76 C432.50 396.76 424.24 405.03 424.24 415.19 C424.24 425.35 432.50 433.61 442.66 433.61 C452.82 433.61 461.08 425.35 461.08 415.19 C461.08 405.03 452.82 396.76 442.66 396.76 M442.66 447.52 C424.83 447.52 410.33 433.01 410.33 415.19 C410.33 397.36 424.83 382.86 442.66 382.86 C460.49 382.86 474.99 397.36 474.99 415.19 C474.99 433.01 460.49 447.52 442.66 447.52'],
  ['nonzero', 'M575.58 423.12 L575.58 392.66 L482.73 392.66 C486.15 398.91 488.09 406.06 488.09 413.67 C488.09 430.34 478.75 444.87 465.02 452.31 L465.02 556.65 L512.39 556.65 L512.39 486.05 L566.74 486.05 L566.74 455.59 L512.39 455.59 L512.39 423.12 L575.58 423.12'],
]
const WORD_VIEWBOX = '324.54 592.79 338.14 36.06'
const WORD: [string, string][] = [
  ['nonzero', 'M333.96 600.74 L333.96 609.22 L348.80 609.22 L348.80 615.17 L333.96 615.17 L333.96 626.85 L326.54 626.85 L326.54 594.79 L350.77 594.79 L350.77 600.74 L333.96 600.74'],
  ['nonzero', 'M376.30 614.35 L371.22 602.07 L366.13 614.35 L376.30 614.35 M378.64 619.98 L363.75 619.98 L360.91 626.85 L353.31 626.85 L367.60 594.79 L374.93 594.79 L389.26 626.85 L381.47 626.85 L378.64 619.98'],
  ['nonzero', 'M425.24 594.79 L425.24 626.85 L417.82 626.85 L417.82 613.71 L403.25 613.71 L403.25 626.85 L395.83 626.85 L395.83 594.79 L403.25 594.79 L403.25 607.43 L417.82 607.43 L417.82 594.79 L425.24 594.79'],
  ['nonzero', 'M453.40 602.28 C452.24 601.32 450.55 600.84 448.32 600.84 L442.27 600.84 L442.27 612.01 L448.32 612.01 C450.55 612.01 452.24 611.52 453.40 610.54 C454.56 609.57 455.14 608.20 455.14 606.42 C455.14 604.62 454.56 603.24 453.40 602.28 M455.28 626.85 L449.10 617.92 L448.73 617.92 L442.27 617.92 L442.27 626.85 L434.86 626.85 L434.86 594.79 L448.73 594.79 C451.57 594.79 454.04 595.27 456.13 596.21 C458.22 597.16 459.83 598.50 460.96 600.24 C462.09 601.98 462.65 604.04 462.65 606.42 C462.65 608.80 462.08 610.86 460.94 612.58 C459.79 614.31 458.17 615.63 456.06 616.54 L463.25 626.85 L455.28 626.85'],
  ['nonzero', 'M497.46 620.90 L497.46 626.85 L472.64 626.85 L472.64 594.79 L496.87 594.79 L496.87 600.74 L480.01 600.74 L480.01 607.71 L494.90 607.71 L494.90 613.48 L480.01 613.48 L480.01 620.90 L497.46 620.90'],
  ['nonzero', 'M535.93 594.79 L535.93 626.85 L529.84 626.85 L513.86 607.39 L513.86 626.85 L506.53 626.85 L506.53 594.79 L512.67 594.79 L528.60 614.26 L528.60 594.79 L535.93 594.79'],
  ['nonzero', 'M575.62 594.79 L575.62 626.85 L568.20 626.85 L568.20 613.71 L553.64 613.71 L553.64 626.85 L546.22 626.85 L546.22 594.79 L553.64 594.79 L553.64 607.43 L568.20 607.43 L568.20 594.79 L575.62 594.79'],
  ['nonzero', 'M610.95 620.90 L610.95 626.85 L586.13 626.85 L586.13 594.79 L610.35 594.79 L610.35 600.74 L593.50 600.74 L593.50 607.71 L608.38 607.71 L608.38 613.48 L593.50 613.48 L593.50 620.90 L610.95 620.90'],
  ['nonzero', 'M619.34 594.79H626.76V626.85H619.34Z'],
  ['nonzero', 'M643.00 600.84 L632.74 600.84 L632.74 594.79 L660.68 594.79 L660.68 600.84 L650.42 600.84 L650.42 626.85 L643.00 626.85 L643.00 600.84'],
]

type Props = { className?: string; title?: string }

const paths = (list: [string, string][]) =>
  list.map(([rule, d], i) => <path key={i} fillRule={rule as 'evenodd' | 'nonzero'} d={d} />)

/** The °F mark. Inherits colour from `currentColor`. */
export function Mark({ className, title }: Props) {
  return (
    <svg viewBox={MARK_VIEWBOX} fill="currentColor" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {paths(MARK)}
    </svg>
  )
}

/** FAHRENHEIT wordmark. */
export function Wordmark({ className, title }: Props) {
  return (
    <svg viewBox={WORD_VIEWBOX} fill="currentColor" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      {paths(WORD)}
    </svg>
  )
}

/** Master logo: mark, wordmark and the “Phuket Retreat Center” line. */
export function Logo({ className, tagline = 'Phuket Retreat Center' }: { className?: string; tagline?: string | null }) {
  return (
    <span className={`inline-flex flex-col items-center ${className ?? ''}`} role="img" aria-label={`Fahrenheit${tagline ? ' — ' + tagline : ''}`}>
      <Mark className="h-[1em] w-auto" />
      <Wordmark className="mt-[0.28em] h-[0.2em] w-auto" />
      {tagline && <span className="mt-[0.12em] text-[0.105em] tracking-wide">{tagline}</span>}
    </span>
  )
}
