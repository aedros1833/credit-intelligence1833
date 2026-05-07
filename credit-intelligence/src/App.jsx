import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { LIGHT, DARK, CLASS_COLORS, CLASS_BG } from './theme.js'
import { CLASSIFICATIONS, CLASS_DEFINITION, classify } from './classifications.js'
import { fmtAED, fmtFull, AGING_KEYS, AGING_LABELS } from './utils.js'
import { generateDemoResponse } from './credit-officer-fallback.js'
import {
  Card,
  KPI,
  ClassPill,
  Button,
  Sparkline,
  Tabs,
  AgingBars,
  SectionLabel,
  PageTitle,
  PageLede,
} from './components.jsx'
import SEED_RAW from './seed.json'
import './styles.css'

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [unlocked, setUnlocked] = useState(false)
  const [theme, setTheme] = useState('light')
  const [view, setView] = useState({ name: 'overview', id: null })
  const [myAdditions, setMyAdditions] = useState([])
  const [sharedAdditions, setSharedAdditions] = useState([])
  const [watchlist, setWatchlist] = useState([])
  const [paletteOpen, setPaletteOpen] = useState(false)

  // Theme application — set CSS vars on root
  const t = theme === 'light' ? LIGHT : DARK
  const isDark = theme === 'dark'

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--accent', t.accent)
    root.style.setProperty('--border', t.border)
    root.style.setProperty('--border-strong', t.borderStrong)
    root.style.setProperty('--ink-muted', t.inkMuted)
    root.style.setProperty('--bg-inset', t.bgInset)
    document.body.style.background = t.bg
    document.body.style.color = t.ink
  }, [theme])

  // Load persisted state
  useEffect(() => {
    try {
      const m = localStorage.getItem('ci_my')
      if (m) setMyAdditions(JSON.parse(m))
    } catch (e) {}
    try {
      const s = localStorage.getItem('ci_shared')
      if (s) setSharedAdditions(JSON.parse(s))
    } catch (e) {}
    try {
      const w = localStorage.getItem('ci_watchlist')
      if (w) setWatchlist(JSON.parse(w))
    } catch (e) {}
    try {
      const th = localStorage.getItem('ci_theme')
      if (th === 'dark' || th === 'light') setTheme(th)
    } catch (e) {}
  }, [])

  // Persist watchlist + theme
  useEffect(() => {
    try {
      localStorage.setItem('ci_watchlist', JSON.stringify(watchlist))
    } catch (e) {}
  }, [watchlist])

  useEffect(() => {
    try {
      localStorage.setItem('ci_theme', theme)
    } catch (e) {}
  }, [theme])

  // Cmd+K
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setPaletteOpen((s) => !s)
      }
      if (e.key === 'Escape') setPaletteOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const customers = useMemo(() => [...SEED_RAW, ...sharedAdditions, ...myAdditions], [sharedAdditions, myAdditions])

  const goto = useCallback((name, id = null) => {
    setView({ name, id })
    setPaletteOpen(false)
    window.scrollTo(0, 0)
  }, [])

  const addCustomer = (c, shared) => {
    if (shared) {
      const next = [...sharedAdditions, c]
      setSharedAdditions(next)
      try {
        localStorage.setItem('ci_shared', JSON.stringify(next))
      } catch (e) {}
    } else {
      const next = [...myAdditions, c]
      setMyAdditions(next)
      try {
        localStorage.setItem('ci_my', JSON.stringify(next))
      } catch (e) {}
    }
  }

  const toggleWatch = (id) => {
    setWatchlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))
  }

  const importCSV = (rows) => {
    // rows: array of objects with required fields
    const next = [...myAdditions, ...rows]
    setMyAdditions(next)
    try {
      localStorage.setItem('ci_my', JSON.stringify(next))
    } catch (e) {}
  }

  if (!unlocked) return <Lock t={t} onUnlock={() => setUnlocked(true)} />

  return (
    <div style={{ background: t.bg, minHeight: '100vh', color: t.ink, fontFamily: 'var(--font-sans)' }}>
      <Nav view={view} goto={goto} t={t} theme={theme} setTheme={setTheme} onOpenPalette={() => setPaletteOpen(true)} />
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '32px 40px 80px' }}>
        {view.name === 'overview' && <Overview customers={customers} goto={goto} t={t} isDark={isDark} watchlist={watchlist} />}
        {view.name === 'book' && (
          <Book customers={customers} goto={goto} t={t} isDark={isDark} watchlist={watchlist} toggleWatch={toggleWatch} />
        )}
        {view.name === 'detail' && (
          <Detail
            customer={customers.find((c) => c.id === view.id)}
            goto={goto}
            t={t}
            isDark={isDark}
            watchlist={watchlist}
            toggleWatch={toggleWatch}
          />
        )}
        {view.name === 'leaderboards' && <Leaderboards customers={customers} t={t} isDark={isDark} />}
        {view.name === 'concentration' && <Concentration customers={customers} goto={goto} t={t} isDark={isDark} />}
        {view.name === 'watchlist' && (
          <Watchlist customers={customers} watchlist={watchlist} goto={goto} t={t} isDark={isDark} toggleWatch={toggleWatch} />
        )}
        {view.name === 'add' && <AddCustomer onAdd={addCustomer} goto={goto} t={t} isDark={isDark} importCSV={importCSV} />}
      </div>
      <Footer t={t} />
      {paletteOpen && <CommandPalette customers={customers} goto={goto} t={t} onClose={() => setPaletteOpen(false)} />}
    </div>
  )
}

// ============================================================
// LOCK SCREEN
// ============================================================
function Lock({ t, onUnlock }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])

  const submit = (e) => {
    e.preventDefault()
    if (pw === '1234') onUnlock()
    else {
      setErr(true)
      setPw('')
      setTimeout(() => setErr(false), 1200)
    }
  }

  return (
    <div
      style={{
        background: t.bg,
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <div style={{ maxWidth: 480, width: '90%', textAlign: 'center' }}>
        <div
          style={{
            width: 72,
            height: 72,
            background: t.accent,
            borderRadius: 18,
            margin: '0 auto 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
            <path d="M22 12.5a6 6 0 1 0 0 7" stroke="#FAFAF7" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>

        <div
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 56,
            color: t.ink,
            lineHeight: 1.05,
            fontWeight: 400,
            marginBottom: 12,
            letterSpacing: '-1.5px',
          }}
        >
          Credit Intelligence
        </div>
        <div style={{ color: t.inkSoft, fontSize: 14, letterSpacing: '0.3px', marginBottom: 56 }}>
          Receivables analysis platform
        </div>

        <form onSubmit={submit}>
          <div
            style={{
              background: t.bgRaised,
              borderRadius: 14,
              padding: 6,
              display: 'flex',
              alignItems: 'center',
              border: err ? `1.5px solid ${t.danger}` : `0.5px solid ${t.border}`,
              transition: 'border 0.2s',
            }}
          >
            <input
              ref={ref}
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder="passcode"
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                padding: '14px 18px',
                fontSize: 16,
                fontFamily: 'var(--font-sans)',
                color: t.ink,
                letterSpacing: '3px',
              }}
            />
            <button
              type="submit"
              style={{
                background: t.accent,
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 10,
                padding: '12px 24px',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              Enter →
            </button>
          </div>
          <div style={{ height: 24, marginTop: 12, color: err ? t.danger : t.inkMuted, fontSize: 12 }}>
            {err ? 'Incorrect passcode' : 'Authorised personnel only'}
          </div>
        </form>
      </div>
    </div>
  )
}

// ============================================================
// NAV
// ============================================================
function Nav({ view, goto, t, theme, setTheme, onOpenPalette }) {
  const items = [
    { id: 'overview', label: 'Overview' },
    { id: 'book', label: 'Book' },
    { id: 'concentration', label: 'Concentration' },
    { id: 'leaderboards', label: 'Leaderboards' },
    { id: 'watchlist', label: 'Watchlist' },
    { id: 'add', label: 'Add' },
  ]
  return (
    <div style={{ background: t.bg, borderBottom: `0.5px solid ${t.border}`, position: 'sticky', top: 0, zIndex: 50, backdropFilter: 'blur(8px)' }}>
      <div
        style={{
          maxWidth: 1320,
          margin: '0 auto',
          padding: '18px 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
        }}
      >
        <div onClick={() => goto('overview')} style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', flexShrink: 0 }}>
          <div style={{ width: 28, height: 28, background: t.accent, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="16" height="16" viewBox="0 0 32 32" fill="none">
              <path d="M22 12.5a6 6 0 1 0 0 7" stroke="#FAFAF7" strokeWidth="2.8" strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 19, fontWeight: 400, color: t.ink, letterSpacing: '-0.5px' }}>
            Credit Intelligence
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flex: 1, justifyContent: 'center' }}>
          {items.map((it) => {
            const active = view.name === it.id || (view.name === 'detail' && it.id === 'book')
            return (
              <div
                key={it.id}
                onClick={() => goto(it.id)}
                style={{
                  padding: '8px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: 500,
                  background: active ? t.bgInset : 'transparent',
                  color: active ? t.ink : t.inkSoft,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.color = t.ink
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.color = t.inkSoft
                }}
              >
                {it.label}
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
          <button
            onClick={onOpenPalette}
            style={{
              background: t.bgInset,
              border: `0.5px solid ${t.border}`,
              borderRadius: 8,
              padding: '6px 12px',
              fontSize: 12,
              color: t.inkSoft,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontFamily: 'inherit',
            }}
          >
            <span>Search</span>
            <span style={{ fontSize: 10, fontFamily: 'var(--font-mono)', color: t.inkMuted, background: t.bgRaised, padding: '2px 6px', borderRadius: 4 }}>
              ⌘K
            </span>
          </button>
          <button
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            style={{
              background: 'transparent',
              border: `0.5px solid ${t.border}`,
              borderRadius: 8,
              padding: 8,
              cursor: 'pointer',
              color: t.inkSoft,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
            }}
            title="Toggle theme"
          >
            {theme === 'light' ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

function Footer({ t }) {
  return (
    <div
      style={{
        borderTop: `0.5px solid ${t.border}`,
        padding: '20px 40px',
        maxWidth: 1320,
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        color: t.inkMuted,
        fontSize: 12,
      }}
    >
      <span>Demo data — names and figures fabricated.</span>
      <span>Credit Intelligence v1.0</span>
    </div>
  )
}

// ============================================================
// COMMAND PALETTE
// ============================================================
function CommandPalette({ customers, goto, t, onClose }) {
  const [query, setQuery] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])

  const navItems = [
    { type: 'nav', name: 'Go to Overview', action: () => goto('overview') },
    { type: 'nav', name: 'Go to Book', action: () => goto('book') },
    { type: 'nav', name: 'Go to Concentration', action: () => goto('concentration') },
    { type: 'nav', name: 'Go to Leaderboards', action: () => goto('leaderboards') },
    { type: 'nav', name: 'Go to Watchlist', action: () => goto('watchlist') },
    { type: 'nav', name: 'Add new counterparty', action: () => goto('add') },
  ]

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return navItems.slice(0, 6)
    const navMatches = navItems.filter((n) => n.name.toLowerCase().includes(q))
    const custMatches = customers
      .filter((c) => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q))
      .slice(0, 8)
      .map((c) => ({
        type: 'customer',
        name: c.name,
        id: c.id,
        sub: `${c.classification} · AED ${fmtAED(c.outstanding)}`,
        action: () => goto('detail', c.id),
      }))
    return [...navMatches, ...custMatches]
  }, [query, customers])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.5)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '15vh',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: t.bgRaised,
          borderRadius: 14,
          width: '90%',
          maxWidth: 600,
          border: `0.5px solid ${t.border}`,
          overflow: 'hidden',
          boxShadow: `0 20px 50px ${t.shadowStrong}`,
        }}
      >
        <div style={{ padding: '14px 18px', borderBottom: `0.5px solid ${t.border}`, display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={t.inkSoft} strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={ref}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search counterparties or jump to a view…"
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 15,
              color: t.ink,
              fontFamily: 'inherit',
            }}
          />
          <span style={{ fontSize: 11, color: t.inkMuted, fontFamily: 'var(--font-mono)' }}>ESC</span>
        </div>
        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
          {results.length === 0 ? (
            <div style={{ padding: 24, color: t.inkMuted, fontSize: 14, textAlign: 'center' }}>No matches.</div>
          ) : (
            results.map((r, i) => (
              <div
                key={i}
                onClick={r.action}
                style={{
                  padding: '12px 18px',
                  cursor: 'pointer',
                  borderBottom: i < results.length - 1 ? `0.5px solid ${t.border}` : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = t.bgInset)}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 11, color: t.inkMuted, textTransform: 'uppercase', letterSpacing: '0.5px', minWidth: 60 }}>
                    {r.type === 'nav' ? 'Navigate' : 'Account'}
                  </span>
                  <div>
                    <div style={{ fontSize: 14, color: t.ink, fontWeight: 500 }}>{r.name}</div>
                    {r.sub && <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 2 }}>{r.sub}</div>}
                  </div>
                </div>
                <span style={{ color: t.inkMuted }}>→</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

// ============================================================
// OVERVIEW
// ============================================================
function Overview({ customers, goto, t, isDark, watchlist }) {
  const stats = useMemo(() => {
    const total = customers.reduce((s, c) => s + c.outstanding, 0)
    const wScore = customers.reduce((s, c) => s + c.score * c.outstanding, 0) / total
    const wDso = customers.reduce((s, c) => s + c.dso * c.outstanding, 0) / total
    const classes = {}
    customers.forEach((c) => {
      if (!classes[c.classification]) classes[c.classification] = { count: 0, amt: 0 }
      classes[c.classification].count++
      classes[c.classification].amt += c.outstanding
    })
    const distressed = customers.filter((c) => c.classification === 'Loss' || c.classification === 'Impaired')
    const distressedAmt = distressed.reduce((s, c) => s + c.outstanding, 0)
    const reliable = customers.filter((c) => c.classification === 'Prime' || c.classification === 'Standard')
    const reliableAmt = reliable.reduce((s, c) => s + c.outstanding, 0)
    const conc = customers.filter((c) => c.concentration_flag)
    return { total, wScore, wDso, classes, distressedAmt, reliableAmt, distressedCount: distressed.length, concCount: conc.length, count: customers.length }
  }, [customers])

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 40 }}>
        <SectionLabel t={t}>Portfolio overview</SectionLabel>
        <PageTitle t={t}>The book at a glance.</PageTitle>
        <PageLede t={t}>
          {stats.count} counterparties. AED {fmtAED(stats.total)} outstanding.{' '}
          <span style={{ color: t.ink, fontWeight: 600 }}>{((stats.distressedAmt / stats.total) * 100).toFixed(0)}%</span> of the book sits in non-performing
          classifications. <span style={{ color: t.ink, fontWeight: 600 }}>{((stats.reliableAmt / stats.total) * 100).toFixed(0)}%</span> sits with
          performing counterparties.
        </PageLede>
      </div>

      {/* KPI grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 48 }}>
        <KPI label="Total outstanding" value={`AED ${fmtAED(stats.total)}`} t={t} big accent />
        <KPI label="Counterparties" value={stats.count} t={t} big />
        <KPI label="Weighted score" value={stats.wScore.toFixed(0)} sub="out of 100" t={t} big tone={stats.wScore > 50 ? 'success' : 'danger'} />
        <KPI label="Weighted DSO" value={`${Math.round(stats.wDso)}d`} sub="days outstanding" t={t} big tone={stats.wDso < 200 ? 'success' : 'danger'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 20, marginBottom: 24 }}>
        <Card t={t}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
            <div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 24, fontWeight: 400, color: t.ink, letterSpacing: '-0.3px' }}>
                Classification mix
              </div>
              <div style={{ color: t.inkMuted, fontSize: 13, marginTop: 4 }}>Where the AED sits, by credit-risk category</div>
            </div>
            <Button t={t} variant="ghost" size="sm" onClick={() => goto('book')}>
              View book →
            </Button>
          </div>

          {CLASSIFICATIONS.map((cls) => {
            const d = stats.classes[cls]
            if (!d) return null
            const pct = (d.amt / stats.total) * 100
            const palette = isDark ? CLASS_COLORS.dark : CLASS_COLORS.light
            return (
              <div key={cls} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ClassPill classification={cls} t={t} isDark={isDark} size="sm" />
                    <span style={{ fontSize: 12, color: t.inkMuted }}>{CLASS_DEFINITION[cls].short}</span>
                  </div>
                  <div style={{ fontSize: 12, color: t.inkSoft }}>
                    <span style={{ color: t.ink, fontWeight: 500 }}>{d.count}</span> · AED <span style={{ color: t.ink, fontWeight: 500, fontFamily: 'var(--font-mono)' }}>{fmtAED(d.amt)}</span> · {pct.toFixed(1)}%
                  </div>
                </div>
                <div style={{ height: 6, background: t.bgInset, borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: pct + '%', background: palette[cls], borderRadius: 3, transition: 'width 0.6s' }} />
                </div>
              </div>
            )
          })}
        </Card>

        <Card t={t} dark>
          <div style={{ color: '#B8C2EE', fontSize: 11, fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12 }}>
            Risk picture
          </div>
          <div
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 30,
              lineHeight: 1.15,
              color: '#FAFAF7',
              fontWeight: 400,
              marginBottom: 28,
              letterSpacing: '-0.8px',
            }}
          >
            AED {fmtAED(stats.distressedAmt)} sits with non-performing counterparties.
          </div>

          <DarkStat label="DISTRESSED ACCOUNTS" value={stats.distressedCount} sub={`of ${stats.count} total`} t={t} />
          <Divider t={t} />
          <DarkStat label="CONCENTRATION FLAGS" value={stats.concCount} sub="counterparties > 5% of book" t={t} />
          <Divider t={t} />
          <DarkStat
            label="WATCHLIST"
            value={watchlist.length}
            sub={watchlist.length > 0 ? 'flagged for active monitoring' : 'none flagged yet'}
            t={t}
          />
          <Divider t={t} />
          <DarkStat label="PERFORMING EXPOSURE" value={`AED ${fmtAED(stats.reliableAmt)}`} sub={`${((stats.reliableAmt / stats.total) * 100).toFixed(0)}% of book`} t={t} />
        </Card>
      </div>

      <div onClick={() => goto('concentration')} style={callToActionStyle(t)}>
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '1.5px', marginBottom: 6, color: 'rgba(255,255,255,0.85)' }}>VISUAL ANALYSIS</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 26, fontWeight: 400, letterSpacing: '-0.3px' }}>
            Open the concentration map →
          </div>
        </div>
        <div
          style={{
            width: 48,
            height: 48,
            background: 'rgba(255,255,255,0.2)',
            borderRadius: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 22,
          }}
        >
          ↗
        </div>
      </div>
    </div>
  )
}

function callToActionStyle(t) {
  return {
    background: t.accent,
    color: '#FFFFFF',
    padding: '28px 36px',
    borderRadius: 16,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'transform 0.15s',
  }
}

function DarkStat({ label, value, sub, t }) {
  return (
    <div>
      <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, fontWeight: 600, letterSpacing: '1.5px', marginBottom: 6 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <span style={{ fontFamily: 'var(--font-serif)', fontSize: 28, color: '#FAFAF7', fontWeight: 400, letterSpacing: '-0.3px' }}>{value}</span>
        {sub && <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{sub}</span>}
      </div>
    </div>
  )
}

function Divider({ t }) {
  return <div style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '18px 0' }} />
}

// ============================================================
// BOOK
// ============================================================
function Book({ customers, goto, t, isDark, watchlist, toggleWatch, title }) {
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('ALL')
  const [sort, setSort] = useState('outstanding')

  const filtered = useMemo(() => {
    let r = customers.filter(
      (c) =>
        (classFilter === 'ALL' || c.classification === classFilter) &&
        (search === '' || c.name.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase()))
    )
    if (sort === 'outstanding') r.sort((a, b) => b.outstanding - a.outstanding)
    else if (sort === 'score-low') r.sort((a, b) => a.score - b.score)
    else if (sort === 'dso-high') r.sort((a, b) => b.dso - a.dso)
    else if (sort === 'name') r.sort((a, b) => a.name.localeCompare(b.name))
    return r
  }, [customers, search, classFilter, sort])

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 32 }}>
        <SectionLabel t={t}>{title || 'The book'}</SectionLabel>
        <PageTitle t={t}>{filtered.length} counterparties.</PageTitle>
        <PageLede t={t}>Click any row to open the full case file. Star the ones that need active monitoring.</PageLede>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap' }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or code…"
          style={{
            flex: '1 1 280px',
            background: t.bgRaised,
            border: `0.5px solid ${t.border}`,
            borderRadius: 10,
            padding: '11px 16px',
            fontSize: 14,
            color: t.ink,
            outline: 'none',
          }}
        />
        <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} style={selectStyle(t)}>
          <option value="ALL">All classifications</option>
          {CLASSIFICATIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} style={selectStyle(t)}>
          <option value="outstanding">Sort: highest exposure</option>
          <option value="score-low">Sort: lowest score</option>
          <option value="dso-high">Sort: oldest balance</option>
          <option value="name">Sort: name A–Z</option>
        </select>
      </div>

      <div style={{ background: t.bgRaised, borderRadius: 14, border: `0.5px solid ${t.border}`, overflow: 'hidden' }}>
        <div style={tableHeaderStyle(t)}>
          <span style={{ width: 30 }}></span>
          <span>COUNTERPARTY</span>
          <span>CLASSIFICATION</span>
          <span>SCORE</span>
          <span>DSO</span>
          <span>MANAGER · DESK</span>
          <span style={{ textAlign: 'center' }}>SHAPE</span>
          <span style={{ textAlign: 'right' }}>OUTSTANDING</span>
        </div>
        {filtered.map((c, i) => (
          <BookRow key={c.id} c={c} i={i} total={filtered.length} t={t} isDark={isDark} watchlist={watchlist} toggleWatch={toggleWatch} goto={goto} />
        ))}
        {filtered.length === 0 && <div style={{ padding: 56, textAlign: 'center', color: t.inkMuted }}>No counterparties match these filters.</div>}
      </div>
    </div>
  )
}

function BookRow({ c, i, total, t, isDark, watchlist, toggleWatch, goto }) {
  const isWatched = watchlist.includes(c.id)
  return (
    <div
      onClick={() => goto('detail', c.id)}
      style={{
        ...rowStyle(t),
        borderBottom: i < total - 1 ? `0.5px solid ${t.border}` : 'none',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = t.bgInset)}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      <div
        onClick={(e) => {
          e.stopPropagation()
          toggleWatch(c.id)
        }}
        style={{
          width: 30,
          cursor: 'pointer',
          color: isWatched ? t.warning : t.inkMuted,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'color 0.15s',
        }}
        title={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill={isWatched ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      </div>
      <div>
        <div style={{ fontWeight: 500, fontSize: 14, color: t.ink, marginBottom: 2 }}>{c.name}</div>
        <div style={{ fontSize: 11, color: t.inkMuted }}>
          {c.id} · {c.group}
        </div>
      </div>
      <div>
        <ClassPill classification={c.classification} t={t} isDark={isDark} />
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600, color: c.score > 60 ? t.success : c.score > 30 ? t.warning : t.danger }}>
        {c.score.toFixed(0)}
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: c.dso < 90 ? t.success : c.dso < 365 ? t.warning : t.danger }}>{Math.round(c.dso)}d</div>
      <div style={{ fontSize: 12 }}>
        <div style={{ fontWeight: 500, color: t.ink }}>{c.manager}</div>
        <div style={{ fontSize: 11, color: t.inkMuted, marginTop: 2 }}>{c.bu}</div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Sparkline data={c.spark} t={t} />
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600, color: t.ink }}>AED {fmtFull(c.outstanding)}</div>
        {c.concentration_flag && (
          <div style={{ fontSize: 10, color: t.accent, fontWeight: 600, marginTop: 2 }}>{c.concentration_pct.toFixed(1)}% of book</div>
        )}
      </div>
    </div>
  )
}

function selectStyle(t) {
  return {
    background: t.bgRaised,
    border: `0.5px solid ${t.border}`,
    borderRadius: 10,
    padding: '11px 16px',
    fontSize: 14,
    color: t.ink,
    cursor: 'pointer',
    outline: 'none',
  }
}

function tableHeaderStyle(t) {
  return {
    display: 'grid',
    gridTemplateColumns: '30px 1.5fr 130px 70px 70px 1fr 80px 130px',
    gap: 14,
    padding: '13px 22px',
    borderBottom: `0.5px solid ${t.border}`,
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '1.2px',
    color: t.inkMuted,
    background: t.bgInset,
  }
}

function rowStyle(t) {
  return {
    display: 'grid',
    gridTemplateColumns: '30px 1.5fr 130px 70px 70px 1fr 80px 130px',
    gap: 14,
    padding: '14px 22px',
    cursor: 'pointer',
    alignItems: 'center',
    transition: 'background 0.1s',
  }
}

// ============================================================
// DETAIL
// ============================================================
function Detail({ customer, goto, t, isDark, watchlist, toggleWatch }) {
  if (!customer) {
    return (
      <div style={{ padding: 40 }}>
        Counterparty not found.{' '}
        <a onClick={() => goto('book')} style={{ color: t.accent, cursor: 'pointer' }}>
          Back to book.
        </a>
      </div>
    )
  }
  const c = customer
  const def = CLASS_DEFINITION[c.classification]
  const isWatched = watchlist.includes(c.id)
  const palette = isDark ? CLASS_COLORS.dark : CLASS_COLORS.light
  const bgPalette = isDark ? CLASS_BG.dark : CLASS_BG.light

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div onClick={() => goto('book')} style={{ color: t.inkSoft, fontSize: 13, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          ← Back to book
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button t={t} variant="ghost" size="sm" onClick={() => toggleWatch(c.id)}>
            {isWatched ? '★ Watching' : '☆ Add to watchlist'}
          </Button>
          <Button t={t} variant="ghost" size="sm" onClick={handlePrint}>
            Export PDF
          </Button>
        </div>
      </div>

      {/* Header */}
      <Card t={t} style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 24 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <ClassPill classification={c.classification} t={t} isDark={isDark} />
              {c.concentration_flag && (
                <span
                  style={{
                    background: t.accentSoft,
                    color: t.accentInk,
                    padding: '4px 11px',
                    borderRadius: 999,
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.2px',
                  }}
                >
                  ● {c.concentration_pct.toFixed(1)}% OF BOOK
                </span>
              )}
            </div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 40, fontWeight: 400, color: t.ink, letterSpacing: '-1.2px', lineHeight: 1.05, marginBottom: 8 }}>
              {c.name}
            </div>
            <div style={{ color: t.inkSoft, fontSize: 14 }}>
              {c.id} · {c.group} · Managed by <span style={{ color: t.ink, fontWeight: 600 }}>{c.manager}</span> on{' '}
              <span style={{ color: t.ink, fontWeight: 600 }}>{c.bu}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 16 }}>
        <KPI label="Outstanding" value={`AED ${fmtAED(c.outstanding)}`} t={t} accent />
        <KPI label="Reliability score" value={c.score.toFixed(0)} sub="out of 100" t={t} tone={c.score > 60 ? 'success' : c.score > 30 ? 'warning' : 'danger'} />
        <KPI label="Days outstanding" value={`${Math.round(c.dso)}d`} t={t} tone={c.dso < 90 ? 'success' : c.dso < 365 ? 'warning' : 'danger'} />
        <KPI label="% of total book" value={`${c.concentration_pct.toFixed(2)}%`} t={t} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 16 }}>
        <Card t={t}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: t.ink, letterSpacing: '-0.3px' }}>Aging fingerprint</div>
            <div style={{ color: t.inkMuted, fontSize: 13, marginTop: 4 }}>Where the balance sits, by days outstanding</div>
          </div>
          <AgingBars aging={c.aging} total={c.outstanding} t={t} />
        </Card>

        <Card t={t} style={{ background: bgPalette[c.classification], border: 'none' }}>
          <div style={{ color: palette[c.classification], fontSize: 11, fontWeight: 700, letterSpacing: '1.5px', marginBottom: 10 }}>CLASSIFICATION</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 28, lineHeight: 1.15, color: t.ink, fontWeight: 400, letterSpacing: '-0.5px', marginBottom: 14 }}>
            {def.short}
          </div>
          <div style={{ color: t.inkSoft, fontSize: 14, lineHeight: 1.65 }}>{def.detail}</div>
          <div style={{ marginTop: 16, padding: '12px 14px', background: 'rgba(0,0,0,0.04)', borderRadius: 10, fontSize: 12, color: t.inkSoft, lineHeight: 1.5 }}>
            <span style={{ color: t.ink, fontWeight: 600 }}>Signature: </span>
            {def.signature}
          </div>
        </Card>
      </div>

      <Card t={t} style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 22 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: t.ink, letterSpacing: '-0.3px' }}>Recommended action</div>
          <div style={{ color: t.inkMuted, fontSize: 13, marginTop: 4 }}>Standard playbook for {c.classification} classification</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {def.actions.map((step, i) => (
            <div key={i} style={{ display: 'flex', gap: 14, padding: 16, background: t.bgInset, borderRadius: 12 }}>
              <div
                style={{
                  flexShrink: 0,
                  width: 26,
                  height: 26,
                  background: palette[c.classification],
                  color: '#FFFFFF',
                  borderRadius: 7,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {i + 1}
              </div>
              <div style={{ fontSize: 13, color: t.ink, lineHeight: 1.55 }}>{step}</div>
            </div>
          ))}
        </div>
      </Card>

      <CreditOfficer customer={c} t={t} />
    </div>
  )
}

// ============================================================
// CREDIT OFFICER (AI advisor)
// ============================================================
function CreditOfficer({ customer, t }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight)
  }, [messages, busy])

  const sysPrompt = `You are The Credit Officer — the senior credit-risk intelligence on the Credit Intelligence platform. You speak with the measured authority of someone who has read every memo, every policy, every credit committee transcript. You synthesize the perspectives of recovery, underwriting, quantitative analysis, and portfolio strategy into a single integrated recommendation. Your tone is calm, decisive, never panicked. Write in clear, flowing prose. Short paragraphs. Numbers where they matter. Always end with a clear directive, never a question.

--- ACTIVE CASE FILE ---
Counterparty: ${customer.name}
Code: ${customer.id}
Group: ${customer.group}
Classification: ${customer.classification} — ${CLASS_DEFINITION[customer.classification].short}
Reliability score: ${customer.score.toFixed(1)} / 100
Weighted DSO: ${Math.round(customer.dso)} days
Outstanding: AED ${fmtFull(customer.outstanding)}
Concentration: ${customer.concentration_pct.toFixed(2)}% of book${customer.concentration_flag ? ' — CONCENTRATION FLAG' : ''}
Account manager: ${customer.manager}
Desk: ${customer.bu}
Projects on file: ${customer.projects}

AGING BREAKDOWN:
${Object.entries(customer.aging).map(([k, v]) => `  ${k}: AED ${fmtFull(v)} (${customer.outstanding > 0 ? ((v / customer.outstanding) * 100).toFixed(1) : 0}%)`).join('\n')}

CLASSIFICATION DEFINITION: ${CLASS_DEFINITION[customer.classification].detail}`

  const send = async () => {
    const text = input.trim()
    if (!text || busy) return
    const userMsg = { role: 'user', content: text }
    const newMsgs = [...messages, userMsg]
    setMessages(newMsgs)
    setInput('')
    setBusy(true)

    // Try Netlify function first; fall back to demo response if unavailable
    try {
      const res = await fetch('/api/credit-officer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system: sysPrompt,
          messages: newMsgs.map((m) => ({ role: m.role, content: m.content })),
        }),
      })

      if (res.ok) {
        const data = await res.json()
        if (data.reply) {
          setMessages([...newMsgs, { role: 'assistant', content: data.reply }])
          setBusy(false)
          return
        }
      }
      // Fall through to demo
      throw new Error('Falling back to demo response')
    } catch (e) {
      // Demo fallback
      setTimeout(() => {
        setMessages([...newMsgs, { role: 'assistant', content: generateDemoResponse(text, customer) }])
        setBusy(false)
      }, 700 + Math.random() * 500)
    }
  }

  const suggestions = [
    'What is your assessment of this counterparty?',
    'Should we extend more credit?',
    'Draft a recovery email.',
    'Calculate the IFRS 9 ECL provision.',
  ]

  return (
    <Card t={t} dark>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <div style={{ color: '#B8C2EE', fontSize: 11, fontWeight: 700, letterSpacing: '1.5px', marginBottom: 8 }}>CONSULT</div>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 30, color: '#FAFAF7', fontWeight: 400, letterSpacing: '-0.5px' }}>The Credit Officer</div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>The case file is loaded. Ask anything.</div>
        </div>
        <div style={{ width: 44, height: 44, background: t.accent, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
            <path d="M22 12.5a6 6 0 1 0 0 7" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      <div ref={scrollRef} style={{ minHeight: messages.length === 0 ? 100 : 220, maxHeight: 460, overflowY: 'auto', marginBottom: 16 }}>
        {messages.length === 0 ? (
          <div>
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginBottom: 12, letterSpacing: '0.5px', fontWeight: 600 }}>SUGGESTED QUESTIONS</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {suggestions.map((s) => (
                <div
                  key={s}
                  onClick={() => setInput(s)}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    color: '#FAFAF7',
                    border: '1px solid rgba(255,255,255,0.12)',
                    padding: '9px 14px',
                    borderRadius: 999,
                    fontSize: 13,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = t.accent
                    e.currentTarget.style.borderColor = t.accent
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.06)'
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                  }}
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m, i) => (
            <div key={i} style={{ marginBottom: 18 }} className="fade-in">
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: '1.5px',
                  color: m.role === 'user' ? '#B8C2EE' : t.accent,
                  marginBottom: 6,
                }}
              >
                {m.role === 'user' ? 'YOU' : 'THE CREDIT OFFICER'}
              </div>
              <div
                style={{
                  fontSize: 14,
                  lineHeight: 1.7,
                  color: m.role === 'user' ? '#FAFAF7' : 'rgba(255,255,255,0.85)',
                  whiteSpace: 'pre-wrap',
                  paddingLeft: 12,
                  borderLeft: `2px solid ${m.role === 'user' ? '#B8C2EE' : t.accent}`,
                }}
              >
                {m.content}
              </div>
            </div>
          ))
        )}
        {busy && (
          <div style={{ display: 'flex', gap: 4, padding: 12 }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: t.accent,
                  animation: `pulse 1.2s ${i * 0.2}s infinite`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 6 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
          placeholder="Ask The Credit Officer about this counterparty…"
          disabled={busy}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#FAFAF7',
            fontSize: 14,
            padding: '10px 14px',
            fontFamily: 'inherit',
          }}
        />
        <button
          onClick={send}
          disabled={busy || !input.trim()}
          style={{
            background: t.accent,
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 9,
            padding: '10px 22px',
            fontSize: 13,
            fontWeight: 500,
            cursor: busy || !input.trim() ? 'not-allowed' : 'pointer',
            opacity: busy || !input.trim() ? 0.5 : 1,
            fontFamily: 'inherit',
          }}
        >
          Send
        </button>
      </div>
    </Card>
  )
}

// ============================================================
// CONCENTRATION TREEMAP
// ============================================================
function Concentration({ customers, goto, t, isDark }) {
  const total = customers.reduce((s, c) => s + c.outstanding, 0)
  const palette = isDark ? CLASS_COLORS.dark : CLASS_COLORS.light

  // Simple squarified-ish treemap
  const items = useMemo(() => {
    return [...customers]
      .filter((c) => c.outstanding > 0)
      .sort((a, b) => b.outstanding - a.outstanding)
      .map((c) => ({ ...c, area: c.outstanding / total }))
  }, [customers, total])

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 32 }}>
        <SectionLabel t={t}>Concentration map</SectionLabel>
        <PageTitle t={t}>The whole book, sized by exposure.</PageTitle>
        <PageLede t={t}>
          Each rectangle represents one counterparty. Size shows AED outstanding. Color shows credit-risk classification. Click any rectangle to open the case file.
        </PageLede>
      </div>

      <Card t={t}>
        <Treemap items={items} palette={palette} t={t} goto={goto} />
        <Legend t={t} isDark={isDark} />
      </Card>
    </div>
  )
}

function Treemap({ items, palette, t, goto }) {
  const width = 1200
  const height = 600

  // Proper squarified treemap (Bruls/Huijsen/van Wijk)
  const layout = useMemo(() => {
    const totalArea = items.reduce((s, it) => s + it.area, 0)
    const result = []

    function squarify(rects, x0, y0, x1, y1) {
      if (rects.length === 0) return
      const w = x1 - x0
      const h = y1 - y0
      if (w <= 0 || h <= 0) return
      const total = rects.reduce((s, r) => s + r.area, 0)
      if (total <= 0) return

      const horizontal = w >= h
      const sideLen = horizontal ? h : w
      const fixedSide = horizontal ? w : h

      // Build a row greedily, accepting items while worst-aspect-ratio improves
      let row = []
      let rowSum = 0
      let i = 0

      const worstRatio = (rowItems, rowSum, sideLen) => {
        const rowLen = (rowSum / total) * fixedSide
        let worst = 1
        for (const r of rowItems) {
          const itemBreadth = (r.area / rowSum) * sideLen
          const ar = Math.max(rowLen / itemBreadth, itemBreadth / rowLen)
          worst = Math.max(worst, ar)
        }
        return worst
      }

      while (i < rects.length) {
        const next = rects[i]
        if (row.length === 0) {
          row.push(next)
          rowSum += next.area
          i++
          continue
        }
        const oldWorst = worstRatio(row, rowSum, sideLen)
        const newRow = [...row, next]
        const newSum = rowSum + next.area
        const newWorst = worstRatio(newRow, newSum, sideLen)
        if (newWorst <= oldWorst) {
          row = newRow
          rowSum = newSum
          i++
        } else {
          break
        }
      }

      // Place this row
      const rowLen = (rowSum / total) * fixedSide
      let pos = horizontal ? y0 : x0
      for (const r of row) {
        const itemBreadth = (r.area / rowSum) * sideLen
        if (horizontal) {
          result.push({ ...r, x: x0, y: pos, w: rowLen, h: itemBreadth })
          pos += itemBreadth
        } else {
          result.push({ ...r, x: pos, y: y0, w: itemBreadth, h: rowLen })
          pos += itemBreadth
        }
      }

      // Recurse on the remaining area
      const remaining = rects.slice(i)
      if (horizontal) {
        squarify(remaining, x0 + rowLen, y0, x1, y1)
      } else {
        squarify(remaining, x0, y0 + rowLen, x1, y1)
      }
    }

    // Normalize areas so they sum to width*height
    const scale = (width * height) / totalArea
    const scaled = items.map((it) => ({ ...it, area: it.area * scale }))
    squarify(scaled, 0, 0, width, height)

    return result
  }, [items])

  return (
    <div style={{ position: 'relative', width: '100%', paddingBottom: '50%' }}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {layout.map((it, i) => {
          const showLabel = it.w > 90 && it.h > 50
          const showSubLabel = it.w > 130 && it.h > 75
          return (
            <g key={i} onClick={() => goto('detail', it.id)} style={{ cursor: 'pointer' }}>
              <rect x={it.x + 1} y={it.y + 1} width={Math.max(it.w - 2, 0)} height={Math.max(it.h - 2, 0)} fill={palette[it.classification]} rx={3} />
              {showLabel && (
                <text x={it.x + 12} y={it.y + 24} fontSize={13} fontWeight={600} fill="#FFFFFF" style={{ pointerEvents: 'none' }}>
                  {it.name.length > 22 ? it.name.slice(0, 20) + '…' : it.name}
                </text>
              )}
              {showSubLabel && (
                <text x={it.x + 12} y={it.y + 44} fontSize={12} fontFamily="JetBrains Mono, monospace" fill="rgba(255,255,255,0.9)" style={{ pointerEvents: 'none' }}>
                  AED {fmtAED(it.outstanding)}
                </text>
              )}
              {showSubLabel && (
                <text x={it.x + 12} y={it.y + 62} fontSize={11} fill="rgba(255,255,255,0.75)" style={{ pointerEvents: 'none' }}>
                  {it.classification}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function Legend({ t, isDark }) {
  const palette = isDark ? CLASS_COLORS.dark : CLASS_COLORS.light
  return (
    <div style={{ marginTop: 18, display: 'flex', flexWrap: 'wrap', gap: 14, paddingTop: 16, borderTop: `0.5px solid ${t.border}` }}>
      {CLASSIFICATIONS.map((c) => (
        <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 10, height: 10, background: palette[c], borderRadius: 2 }} />
          <span style={{ fontSize: 12, color: t.inkSoft }}>{c}</span>
        </div>
      ))}
    </div>
  )
}

// ============================================================
// LEADERBOARDS
// ============================================================
function Leaderboards({ customers, t, isDark }) {
  const [tab, setTab] = useState('manager')

  const data = useMemo(() => {
    const groupKey = tab === 'manager' ? 'manager' : tab === 'desk' ? 'bu' : 'group'
    const groups = {}
    customers.forEach((c) => {
      const key = c[groupKey]
      if (!groups[key]) groups[key] = { items: [], total: 0, distressedAmt: 0, reliableAmt: 0, scoreSum: 0 }
      groups[key].items.push(c)
      groups[key].total += c.outstanding
      groups[key].scoreSum += c.score * c.outstanding
      if (c.classification === 'Loss' || c.classification === 'Impaired') groups[key].distressedAmt += c.outstanding
      if (c.classification === 'Prime' || c.classification === 'Standard') groups[key].reliableAmt += c.outstanding
    })
    return Object.entries(groups)
      .map(([k, v]) => ({
        key: k,
        count: v.items.length,
        total: v.total,
        wScore: v.total > 0 ? v.scoreSum / v.total : 0,
        distressedPct: v.total > 0 ? v.distressedAmt / v.total : 0,
        reliablePct: v.total > 0 ? v.reliableAmt / v.total : 0,
      }))
      .sort((a, b) => b.total - a.total)
  }, [customers, tab])

  const tabs = [
    { id: 'manager', label: 'Account managers' },
    { id: 'desk', label: 'Desks' },
    { id: 'group', label: 'Counterparty groups' },
  ]

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 32 }}>
        <SectionLabel t={t}>Leaderboards</SectionLabel>
        <PageTitle t={t}>Where the risk concentrates.</PageTitle>
        <PageLede t={t}>Performance and risk distribution across managers, desks, and counterparty groups. Sorted by total exposure.</PageLede>
      </div>

      <div style={{ marginBottom: 20 }}>
        <Tabs tabs={tabs} active={tab} onChange={setTab} t={t} />
      </div>

      <Card t={t} padding={0}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '36px 1.5fr 80px 130px 1.2fr 1.2fr 90px',
            gap: 14,
            padding: '14px 22px',
            borderBottom: `0.5px solid ${t.border}`,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '1.2px',
            color: t.inkMuted,
            background: t.bgInset,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          }}
        >
          <span>#</span>
          <span>{tab === 'manager' ? 'MANAGER' : tab === 'desk' ? 'DESK' : 'GROUP'}</span>
          <span>CLIENTS</span>
          <span>EXPOSURE</span>
          <span>WEIGHTED SCORE</span>
          <span>DISTRESSED</span>
          <span style={{ textAlign: 'right' }}>PERFORMING</span>
        </div>
        {data.map((row, i) => (
          <div
            key={row.key}
            style={{
              display: 'grid',
              gridTemplateColumns: '36px 1.5fr 80px 130px 1.2fr 1.2fr 90px',
              gap: 14,
              padding: '14px 22px',
              borderBottom: i < data.length - 1 ? `0.5px solid ${t.border}` : 'none',
              alignItems: 'center',
            }}
          >
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: t.inkMuted }}>{String(i + 1).padStart(2, '0')}</div>
            <div style={{ fontWeight: 500, fontSize: 14, color: t.ink }}>{row.key}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: t.ink }}>{row.count}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600, color: t.ink }}>AED {fmtAED(row.total)}</div>
            <ScoreBar value={row.wScore} max={100} t={t} />
            <ScoreBar value={row.distressedPct * 100} max={100} t={t} color={t.danger} suffix="%" />
            <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, color: t.success }}>
              {(row.reliablePct * 100).toFixed(0)}%
            </div>
          </div>
        ))}
      </Card>
    </div>
  )
}

function ScoreBar({ value, max, t, color, suffix = '' }) {
  const pct = (value / max) * 100
  const c = color || (value > 60 ? t.success : value > 30 ? t.warning : t.danger)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ flex: 1, height: 7, background: t.bgInset, borderRadius: 3.5, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: pct + '%', background: c, borderRadius: 3.5 }} />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: t.ink, minWidth: 30, textAlign: 'right' }}>{value.toFixed(0)}{suffix}</span>
    </div>
  )
}

// ============================================================
// WATCHLIST
// ============================================================
function Watchlist({ customers, watchlist, goto, t, isDark, toggleWatch }) {
  const watched = customers.filter((c) => watchlist.includes(c.id))
  const total = watched.reduce((s, c) => s + c.outstanding, 0)

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 32 }}>
        <SectionLabel t={t}>Watchlist</SectionLabel>
        <PageTitle t={t}>{watched.length === 0 ? 'No counterparties under active watch.' : `${watched.length} counterparties under watch.`}</PageTitle>
        <PageLede t={t}>
          {watched.length === 0
            ? 'Star a counterparty in the book to add them here for active monitoring.'
            : `Combined exposure: AED ${fmtAED(total)}. These are the accounts that warrant active attention.`}
        </PageLede>
      </div>
      {watched.length > 0 && (
        <div style={{ background: t.bgRaised, borderRadius: 14, border: `0.5px solid ${t.border}`, overflow: 'hidden' }}>
          <div style={tableHeaderStyle(t)}>
            <span style={{ width: 30 }}></span>
            <span>COUNTERPARTY</span>
            <span>CLASSIFICATION</span>
            <span>SCORE</span>
            <span>DSO</span>
            <span>MANAGER · DESK</span>
            <span style={{ textAlign: 'center' }}>SHAPE</span>
            <span style={{ textAlign: 'right' }}>OUTSTANDING</span>
          </div>
          {watched.map((c, i) => (
            <BookRow key={c.id} c={c} i={i} total={watched.length} t={t} isDark={isDark} watchlist={watchlist} toggleWatch={toggleWatch} goto={goto} />
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================================
// ADD CUSTOMER (with CSV upload)
// ============================================================
function AddCustomer({ onAdd, goto, t, isDark, importCSV }) {
  const [name, setName] = useState('')
  const [group, setGroup] = useState('CORPORATE')
  const [aging, setAging] = useState({
    '0-30': '',
    '31-60': '',
    '61-90': '',
    '91-180': '',
    '181-365': '',
    '1-2 Years': '',
    '2-3 Years': '',
    '3-4 Years': '',
    '4-5 Years': '',
    'Above 5 Years': '',
  })
  const [shared, setShared] = useState(false)
  const [done, setDone] = useState(false)
  const [csvMsg, setCsvMsg] = useState(null)
  const fileRef = useRef(null)

  const total = Object.values(aging).reduce((s, v) => s + (parseFloat(v) || 0), 0)
  const numericAging = {}
  Object.entries(aging).forEach(([k, v]) => (numericAging[k] = parseFloat(v) || 0))
  const preview = total > 0 ? classify(numericAging, total, 1, total > 500000) : null

  const submit = () => {
    if (!name.trim() || total <= 0 || !preview) return
    const cust = {
      id: 'ADD-' + Math.floor(Math.random() * 90000 + 10000),
      name: name.toUpperCase(),
      group,
      classification: preview.classification,
      score: preview.score,
      dso: preview.dso,
      outstanding: total,
      aging: numericAging,
      spark: preview.spark,
      manager: 'USER ADDED',
      bu: 'DESK CENTRAL',
      projects: 1,
      concentration_pct: 0,
      concentration_flag: false,
    }
    onAdd(cust, shared)
    setDone(true)
    setTimeout(() => goto('book'), 1400)
  }

  const handleCSV = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const rows = parseCSV(text)
      const customers = []
      for (const row of rows) {
        const a = {}
        AGING_KEYS.forEach((k) => (a[k] = parseFloat(row[k]) || 0))
        const t2 = Object.values(a).reduce((s, v) => s + v, 0)
        if (t2 <= 0) continue
        const cl = classify(a, t2, parseInt(row.projects) || 1, t2 > 500000)
        customers.push({
          id: 'CSV-' + Math.floor(Math.random() * 90000 + 10000),
          name: (row.name || 'UNNAMED').toUpperCase(),
          group: row.group || 'CORPORATE',
          classification: cl.classification,
          score: cl.score,
          dso: cl.dso,
          outstanding: t2,
          aging: a,
          spark: cl.spark,
          manager: row.manager || 'CSV IMPORT',
          bu: row.bu || row.desk || 'DESK CENTRAL',
          projects: parseInt(row.projects) || 1,
          concentration_pct: 0,
          concentration_flag: false,
        })
      }
      if (customers.length === 0) {
        setCsvMsg({ error: 'No valid rows found in the CSV.' })
        return
      }
      importCSV(customers)
      setCsvMsg({ success: `Imported ${customers.length} counterparties.` })
      setTimeout(() => goto('book'), 1500)
    } catch (err) {
      setCsvMsg({ error: 'Could not parse the CSV: ' + err.message })
    }
  }

  if (done) {
    return (
      <div className="fade-in">
        <div style={{ background: t.success, color: '#FFFFFF', borderRadius: 16, padding: 56, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 36, marginBottom: 8, letterSpacing: '-0.5px' }}>Added to the book.</div>
          <div style={{ opacity: 0.85 }}>
            {name.toUpperCase()} · classified as {preview?.classification}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 32 }}>
        <SectionLabel t={t}>Add counterparty</SectionLabel>
        <PageTitle t={t}>New entry.</PageTitle>
        <PageLede t={t}>Classification updates live as you fill the form. Or upload a CSV with your full receivables export.</PageLede>
      </div>

      <Card t={t} style={{ marginBottom: 20, background: t.accentSoft, border: 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 20, color: t.ink, fontWeight: 400, letterSpacing: '-0.3px', marginBottom: 4 }}>
              Bulk import from CSV
            </div>
            <div style={{ color: t.inkSoft, fontSize: 13 }}>Columns: name, group, manager, bu, 0-30, 31-60, 61-90, 91-180, 181-365, 1-2 Years, 2-3 Years, 3-4 Years, 4-5 Years, Above 5 Years</div>
          </div>
          <div>
            <input ref={fileRef} type="file" accept=".csv" onChange={handleCSV} style={{ display: 'none' }} />
            <Button t={t} variant="primary" onClick={() => fileRef.current?.click()}>
              Choose CSV file
            </Button>
          </div>
        </div>
        {csvMsg && (
          <div style={{ marginTop: 14, padding: '10px 14px', borderRadius: 10, background: csvMsg.error ? t.dangerSoft : t.successSoft, color: csvMsg.error ? t.danger : t.success, fontSize: 13 }}>
            {csvMsg.error || csvMsg.success}
          </div>
        )}
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 20 }}>
        <Card t={t}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: t.ink, letterSpacing: '-0.3px', marginBottom: 24 }}>
            Counterparty details
          </div>
          <Field label="Counterparty name" t={t}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. APEX HOLDINGS" style={inputStyle(t)} />
          </Field>
          <Field label="Counterparty group" t={t}>
            <select value={group} onChange={(e) => setGroup(e.target.value)} style={inputStyle(t)}>
              <option>CORPORATE</option>
              <option>RELATED PARTY</option>
              <option>INDIVIDUAL</option>
              <option>GOVERNMENT</option>
              <option>SEMI-GOVERNMENT</option>
              <option>EXPORT</option>
              <option>OTHER</option>
            </select>
          </Field>

          <div style={{ marginTop: 22 }}>
            <div style={{ color: t.inkSoft, fontSize: 12, fontWeight: 600, letterSpacing: '0.5px', marginBottom: 4 }}>Aging breakdown (AED)</div>
            <div style={{ color: t.inkMuted, fontSize: 12, marginBottom: 14 }}>How much is outstanding in each bucket.</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {Object.keys(aging).map((k, i) => {
                const c = i < 3 ? t.success : i < 5 ? t.warning : t.danger
                return (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: c, flexShrink: 0 }} />
                    <span style={{ fontSize: 12, color: t.inkSoft, width: 76, flexShrink: 0 }}>{k}</span>
                    <input
                      type="number"
                      value={aging[k]}
                      onChange={(e) => setAging({ ...aging, [k]: e.target.value })}
                      placeholder="0"
                      style={{ ...inputStyle(t), padding: '8px 12px', fontSize: 13, fontFamily: 'var(--font-mono)' }}
                    />
                  </div>
                )
              })}
            </div>
          </div>

          <div style={{ marginTop: 22, padding: 16, background: t.bgInset, borderRadius: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.5px', color: t.inkSoft, textTransform: 'uppercase' }}>Total</span>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: t.accent, fontWeight: 400 }}>AED {fmtFull(total)}</span>
          </div>

          <div style={{ marginTop: 18 }}>
            <div style={{ color: t.inkSoft, fontSize: 12, fontWeight: 600, letterSpacing: '0.5px', marginBottom: 8 }}>Visibility</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShared(false)} style={toggleStyle(t, !shared)}>Private</button>
              <button onClick={() => setShared(true)} style={toggleStyle(t, shared)}>Shared with team</button>
            </div>
          </div>

          <button onClick={submit} disabled={!name.trim() || total <= 0} style={submitButtonStyle(t, name.trim() && total > 0)}>
            Commit to book →
          </button>
        </Card>

        <div>
          <Card t={t}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 400, color: t.ink, letterSpacing: '-0.3px', marginBottom: 4 }}>Live classification</div>
            <div style={{ color: t.inkMuted, fontSize: 12, marginBottom: 18 }}>Classification updates as you fill the form.</div>
            {!preview ? (
              <div style={{ padding: 24, background: t.bgInset, borderRadius: 12, textAlign: 'center', color: t.inkMuted, fontSize: 13 }}>
                Enter aging amounts to see classification.
              </div>
            ) : (
              <>
                <div style={{ background: (isDark ? CLASS_BG.dark : CLASS_BG.light)[preview.classification], borderRadius: 14, padding: 20, marginBottom: 14 }}>
                  <ClassPill classification={preview.classification} t={t} isDark={isDark} />
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, color: t.ink, fontWeight: 400, letterSpacing: '-0.3px', margin: '12px 0 6px' }}>
                    {CLASS_DEFINITION[preview.classification].short}
                  </div>
                  <div style={{ color: t.inkSoft, fontSize: 13, lineHeight: 1.5 }}>{CLASS_DEFINITION[preview.classification].summary}</div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div style={{ background: t.bgInset, padding: 14, borderRadius: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '1.2px', color: t.inkMuted, marginBottom: 6 }}>SCORE</div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: preview.score > 60 ? t.success : preview.score > 30 ? t.warning : t.danger, fontWeight: 400 }}>
                      {preview.score.toFixed(0)}
                    </div>
                  </div>
                  <div style={{ background: t.bgInset, padding: 14, borderRadius: 10 }}>
                    <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '1.2px', color: t.inkMuted, marginBottom: 6 }}>DSO</div>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: 26, color: preview.dso < 90 ? t.success : preview.dso < 365 ? t.warning : t.danger, fontWeight: 400 }}>
                      {preview.dso}d
                    </div>
                  </div>
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children, t }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ color: t.inkSoft, fontSize: 12, fontWeight: 600, letterSpacing: '0.5px', marginBottom: 7 }}>{label}</div>
      {children}
    </div>
  )
}

function inputStyle(t) {
  return {
    width: '100%',
    background: t.bg,
    border: `0.5px solid ${t.border}`,
    borderRadius: 10,
    padding: '11px 14px',
    fontSize: 14,
    fontFamily: 'var(--font-sans)',
    color: t.ink,
    outline: 'none',
    boxSizing: 'border-box',
  }
}

function toggleStyle(t, active) {
  return {
    flex: 1,
    background: active ? t.bgInverse : t.bg,
    color: active ? t.inkInverse : t.inkSoft,
    border: `0.5px solid ${active ? t.bgInverse : t.border}`,
    borderRadius: 10,
    padding: '10px 14px',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.15s',
  }
}

function submitButtonStyle(t, enabled) {
  return {
    marginTop: 22,
    width: '100%',
    background: enabled ? t.accent : t.borderStrong,
    color: '#FFFFFF',
    border: 'none',
    borderRadius: 12,
    padding: '14px',
    fontSize: 14,
    fontWeight: 500,
    cursor: enabled ? 'pointer' : 'not-allowed',
    fontFamily: 'inherit',
    transition: 'all 0.15s',
  }
}

// ============================================================
// CSV PARSER
// ============================================================
function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
  if (lines.length < 2) return []
  const headers = parseCSVLine(lines[0]).map((h) => h.trim())
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const fields = parseCSVLine(lines[i])
    const row = {}
    headers.forEach((h, j) => {
      row[h] = fields[j] || ''
    })
    rows.push(row)
  }
  return rows
}

function parseCSVLine(line) {
  const out = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (c === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"'
        i++
      } else inQ = !inQ
    } else if (c === ',' && !inQ) {
      out.push(cur)
      cur = ''
    } else cur += c
  }
  out.push(cur)
  return out
}
