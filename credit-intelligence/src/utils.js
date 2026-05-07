// Shared utility functions

export const fmtAED = (v) => {
  if (Math.abs(v) >= 1_000_000) return (v / 1_000_000).toFixed(2) + 'M'
  if (Math.abs(v) >= 1_000) return (v / 1_000).toFixed(0) + 'K'
  return Math.round(v).toLocaleString()
}

export const fmtFull = (v) => Math.round(v).toLocaleString()

export const fmtPct = (v, d = 1) => v.toFixed(d) + '%'

export const AGING_KEYS = [
  '0-30',
  '31-60',
  '61-90',
  '91-180',
  '181-365',
  '1-2 Years',
  '2-3 Years',
  '3-4 Years',
  '4-5 Years',
  'Above 5 Years',
]

export const AGING_LABELS = ['0-30', '31-60', '61-90', '91-180', '181-365', '1-2y', '2-3y', '3-4y', '4-5y', '>5y']
