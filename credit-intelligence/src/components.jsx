import React from 'react'
import { CLASS_COLORS, CLASS_BG } from './theme.js'

// Hook to use the current theme
export function useTheme(t) {
  return t
}

// =================== Card ===================
// `dark` = inverse-themed card (white-on-dark in light mode, also dark in dark mode)
// We always use ink-black as the dark-card background regardless of theme so the
// "risk picture" / "consult" panels read as inverse-emphasis surfaces.
export function Card({ children, t, style, dark, padding = 24 }) {
  if (dark) {
    return (
      <div
        style={{
          background: '#0F1115',
          color: '#FAFAF7',
          borderRadius: 16,
          padding,
          border: 'none',
          ...style,
        }}
      >
        {children}
      </div>
    )
  }
  return (
    <div
      style={{
        background: t.bgRaised,
        color: t.ink,
        borderRadius: 16,
        padding,
        border: `0.5px solid ${t.border}`,
        ...style,
      }}
    >
      {children}
    </div>
  )
}

// =================== Section header ===================
export function SectionLabel({ children, t, accent = true }) {
  return (
    <div
      style={{
        color: accent ? t.accent : t.inkSoft,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: '1.5px',
        textTransform: 'uppercase',
        marginBottom: 8,
      }}
    >
      {children}
    </div>
  )
}

export function PageTitle({ children, t }) {
  return (
    <div
      style={{
        fontFamily: 'var(--font-serif)',
        fontSize: 44,
        lineHeight: 1.05,
        color: t.ink,
        fontWeight: 400,
        letterSpacing: '-1.2px',
        marginBottom: 12,
      }}
    >
      {children}
    </div>
  )
}

export function PageLede({ children, t }) {
  return <div style={{ color: t.inkSoft, fontSize: 15, lineHeight: 1.6, maxWidth: 720 }}>{children}</div>
}

// =================== KPI ===================
export function KPI({ label, value, sub, t, big, accent, tone, mono }) {
  let valColor = t.ink
  if (tone === 'success') valColor = t.success
  if (tone === 'warning') valColor = t.warning
  if (tone === 'danger') valColor = t.danger
  if (accent) valColor = t.accent
  return (
    <div
      style={{
        background: t.bgRaised,
        border: `0.5px solid ${t.border}`,
        borderRadius: 14,
        padding: '20px 22px',
      }}
    >
      <div style={{ color: t.inkMuted, fontSize: 11, fontWeight: 600, letterSpacing: '1.2px', textTransform: 'uppercase', marginBottom: 12 }}>
        {label}
      </div>
      <div
        style={{
          fontFamily: mono ? 'var(--font-mono)' : 'var(--font-serif)',
          fontSize: big ? 34 : 26,
          fontWeight: 400,
          color: valColor,
          letterSpacing: '-0.8px',
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      {sub && <div style={{ color: t.inkMuted, fontSize: 12, marginTop: 8 }}>{sub}</div>}
    </div>
  )
}

// =================== Pill (classification) ===================
export function ClassPill({ classification, t, isDark, size = 'md' }) {
  const palette = isDark ? CLASS_COLORS.dark : CLASS_COLORS.light
  const bgPalette = isDark ? CLASS_BG.dark : CLASS_BG.light
  const isSm = size === 'sm'
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: bgPalette[classification],
        color: palette[classification],
        padding: isSm ? '3px 9px' : '4px 11px',
        borderRadius: 999,
        fontSize: isSm ? 11 : 12,
        fontWeight: 600,
        letterSpacing: '0.2px',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: palette[classification] }} />
      {classification}
    </span>
  )
}

// =================== Button ===================
export function Button({ children, onClick, t, variant = 'primary', disabled, size = 'md', style }) {
  const sizeStyles = size === 'sm' ? { padding: '8px 14px', fontSize: 12 } : { padding: '12px 20px', fontSize: 14 }
  const variants = {
    primary: { background: t.accent, color: '#FFFFFF', border: 'none' },
    ghost: { background: 'transparent', color: t.ink, border: `0.5px solid ${t.border}` },
    inverse: { background: t.bgInverse, color: t.inkInverse, border: 'none' },
    danger: { background: t.danger, color: '#FFFFFF', border: 'none' },
  }
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...sizeStyles,
        ...variants[variant],
        borderRadius: 10,
        fontWeight: 500,
        opacity: disabled ? 0.4 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'transform 0.1s, opacity 0.15s',
        ...style,
      }}
      onMouseDown={(e) => !disabled && (e.currentTarget.style.transform = 'scale(0.98)')}
      onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
    >
      {children}
    </button>
  )
}

// =================== Sparkline ===================
export function Sparkline({ data, t, w = 64, h = 22 }) {
  const max = Math.max(...data, 1)
  const bw = w / data.length
  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      {data.map((v, i) => {
        const bh = (v / max) * h
        const color = i < 3 ? t.success : i < 5 ? t.warning : t.danger
        return <rect key={i} x={i * bw} y={h - bh} width={bw - 0.5} height={bh} fill={color} rx={0.5} />
      })}
    </svg>
  )
}

// =================== Tabs ===================
export function Tabs({ tabs, active, onChange, t }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        gap: 4,
        background: t.bgInset,
        padding: 4,
        borderRadius: 12,
      }}
    >
      {tabs.map((tab) => {
        const isActive = active === tab.id
        return (
          <div
            key={tab.id}
            onClick={() => onChange(tab.id)}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              cursor: 'pointer',
              fontSize: 13,
              fontWeight: 500,
              background: isActive ? t.bgRaised : 'transparent',
              color: isActive ? t.ink : t.inkSoft,
              boxShadow: isActive ? `0 1px 2px ${t.shadow}` : 'none',
              transition: 'all 0.15s',
            }}
          >
            {tab.label}
          </div>
        )
      })}
    </div>
  )
}

// =================== Aging Bars ===================
export function AgingBars({ aging, total, t }) {
  const keys = ['0-30', '31-60', '61-90', '91-180', '181-365', '1-2 Years', '2-3 Years', '3-4 Years', '4-5 Years', 'Above 5 Years']
  const labels = ['0-30', '31-60', '61-90', '91-180', '181-365', '1-2y', '2-3y', '3-4y', '4-5y', '>5y']
  const max = Math.max(...keys.map((k) => aging[k] || 0), 1)
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', height: 140, gap: 6, paddingBottom: 8, borderBottom: `0.5px solid ${t.border}` }}>
        {keys.map((k, i) => {
          const v = aging[k] || 0
          const h = (v / max) * 124
          const pct = total > 0 ? (v / total) * 100 : 0
          const color = i < 3 ? t.success : i < 5 ? t.warning : t.danger
          return (
            <div key={k} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
              {pct > 0 && <div style={{ fontSize: 10, fontWeight: 600, color: t.ink, marginBottom: 4 }}>{pct.toFixed(0)}%</div>}
              <div
                style={{
                  width: '100%',
                  height: Math.max(h, v > 0 ? 2 : 0) + 'px',
                  background: color,
                  borderRadius: '4px 4px 0 0',
                  transition: 'height 0.5s',
                }}
              />
            </div>
          )
        })}
      </div>
      <div style={{ display: 'flex', marginTop: 8, gap: 6 }}>
        {labels.map((l) => (
          <div key={l} style={{ flex: 1, fontSize: 10, color: t.inkMuted, textAlign: 'center' }}>
            {l}
          </div>
        ))}
      </div>
    </div>
  )
}
