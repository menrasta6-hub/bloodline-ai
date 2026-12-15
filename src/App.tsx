import { useCallback, useEffect, useMemo, useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { NewsAutoBot } from './components/NewsAutoBot'
import { EconomicCalendar } from './components/EconomicCalendar'
import { ChartAnalyzer } from './components/ChartAnalyzer'
import {
  fetchGoldSpot,
  fetchEconomicCalendar,
  generatePreNewsPrediction,
  type CalendarEvent,
  type GoldSpot,
} from './lib/api'
import { formatPrice, cn } from './lib/utils'
import type { Tab, Signal, NewsBotState } from './types'
import {
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  Zap,
  Shield,
  RefreshCw,
} from 'lucide-react'

function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [gold, setGold] = useState<GoldSpot | null>(null)
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loadingCal, setLoadingCal] = useState(true)
  const [signals, setSignals] = useState<Signal[]>([])
  const [bot, setBot] = useState<NewsBotState>({
    active: true,
    currency: 'USD',
    news: 'Core PPI MoM',
    impact: 'HIGH',
    newsTime: '15:30',
    signalWindow: '15:00 - 15:25',
    status: 'ACTIVE',
  })
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())

  // Derive next high-impact USD event for the bot countdown
  const nextHighImpact = useMemo(() => {
    const now = Date.now()
    return (
      events
        .filter((e) => e.impact === 'High' && e.currency === 'USD')
        .map((e) => ({ ev: e, t: new Date(e.date).getTime() }))
        .filter((x) => x.t > now - 3600_000)
        .sort((a, b) => a.t - b.t)[0]?.ev ?? null
    )
  }, [events])

  const targetTime = useMemo(() => {
    if (!nextHighImpact) return null
    const t = new Date(nextHighImpact.date)
    return isNaN(t.getTime()) ? null : t
  }, [nextHighImpact])

  const loadData = useCallback(async () => {
    setLoadingCal(true)
    const [g, cal] = await Promise.all([fetchGoldSpot(), fetchEconomicCalendar()])
    if (g) setGold(g)
    setEvents(cal)
    setLastRefresh(new Date())
    setLoadingCal(false)

    // Auto-generate pre-news signals for high-impact USD events that are still upcoming
    const now = Date.now()
    const newSignals: Signal[] = []
    for (const ev of cal) {
      if (ev.impact !== 'High' || ev.currency !== 'USD') continue
      const t = new Date(ev.date).getTime()
      if (t < now - 2 * 3600_000) continue // skip very old
      const pred = generatePreNewsPrediction(ev, g?.price ?? null)
      newSignals.push({
        id: `sig-${ev.id}`,
        pair: 'XAUUSD',
        direction: pred.direction,
        confidence: pred.confidence,
        reason: pred.reason,
        status: pred.type,
        timestamp: pred.timestamp,
        event: ev.name,
      })
    }
    if (newSignals.length) setSignals(newSignals)
  }, [])

  useEffect(() => {
    loadData()
    const id = setInterval(loadData, 60_000) // refresh every minute
    return () => clearInterval(id)
  }, [loadData])

  // Sync bot panel with next event
  useEffect(() => {
    if (nextHighImpact) {
      setBot((b) => ({
        ...b,
        news: nextHighImpact.name,
        impact: nextHighImpact.impact.toUpperCase(),
        newsTime: nextHighImpact.time || '15:30',
      }))
    }
  }, [nextHighImpact])

  const marketStatus = useMemo(() => {
    if (nextHighImpact && targetTime) {
      const ms = targetTime.getTime() - Date.now()
      if (ms > 0 && ms < 6 * 3600_000) return 'NEWS EVENT APPROACHING'
    }
    const hour = new Date().getUTCHours()
    // Rough gold session: Asia/London/NY overlap considered open most of the day
    if (hour >= 0 && hour < 22) return 'MARKET OPEN'
    return 'MARKET CLOSED'
  }, [nextHighImpact, targetTime])

  return (
    <div className="min-h-full bg-blood-black text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-purple-900/30 bg-[#0a0a12]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <div>
            <h1 className="text-sm font-bold tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-400 to-purple-400">
              BLOODLINE AI
            </h1>
            <p className="text-[10px] tracking-wider text-slate-500">
              INTELLIGENCE BEFORE THE MARKET MOVES
            </p>
          </div>
          <button
            onClick={loadData}
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-purple-300"
            title="Refresh data"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-3 pb-safe pt-3">
        {/* ========== HOME ========== */}
        {tab === 'home' && (
          <div className="space-y-4 animate-slide-up">
            {/* Live price card */}
            <div className="overflow-hidden rounded-2xl border border-purple-800/40 bg-gradient-to-br from-[#16122a] to-[#0f0c18] p-4 glow-border-purple">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-slate-500">
                    XAUUSD · Spot
                  </div>
                  <div className="mt-1 font-mono text-3xl font-bold tracking-tight text-white">
                    {gold ? formatPrice(gold.price, 2) : '—.—'}
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold',
                        marketStatus.includes('NEWS')
                          ? 'bg-amber-500/20 text-amber-300'
                          : marketStatus.includes('OPEN')
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-slate-500/20 text-slate-400'
                      )}
                    >
                      {marketStatus}
                    </span>
                    {gold?.status && (
                      <span className="text-slate-600">· {gold.status}</span>
                    )}
                  </div>
                </div>
                <div className="text-right text-[11px] text-slate-500">
                  <div>Updated</div>
                  <div className="text-slate-400">
                    {lastRefresh.toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-lg bg-black/30 p-2">
                  <div className="text-slate-500">Session</div>
                  <div className="font-medium text-cyan-300">NY / London</div>
                </div>
                <div className="rounded-lg bg-black/30 p-2">
                  <div className="text-slate-500">Volatility</div>
                  <div className="font-medium text-amber-300">Elevated</div>
                </div>
                <div className="rounded-lg bg-black/30 p-2">
                  <div className="text-slate-500">Sentiment</div>
                  <div className="font-medium text-purple-300">Mixed</div>
                </div>
              </div>
            </div>

            {/* News Auto Bot */}
            <NewsAutoBot
              bot={bot}
              onCancel={() => setBot((b) => ({ ...b, active: false }))}
              targetTime={targetTime}
            />

            {/* Active signals summary */}
            <div className="rounded-2xl border border-slate-800 bg-[#12121c] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white">Active AI Signals</h2>
                <Zap className="h-4 w-4 text-yellow-400" />
              </div>
              {signals.length === 0 ? (
                <p className="text-xs text-slate-500">No active signals yet.</p>
              ) : (
                <div className="space-y-2">
                  {signals.slice(0, 3).map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl bg-slate-900/60 px-3 py-2.5"
                    >
                      <div>
                        <div className="text-xs font-medium text-white">
                          {s.pair} · {s.event}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {s.status} · {s.confidence}%
                        </div>
                      </div>
                      <span
                        className={cn(
                          'rounded-lg px-2.5 py-1 text-xs font-bold',
                          s.direction === 'BUY'
                            ? 'bg-green-500/20 text-green-400'
                            : s.direction === 'SELL'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-slate-500/20 text-slate-300'
                        )}
                      >
                        {s.direction}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick next event */}
            {nextHighImpact && (
              <div className="rounded-2xl border border-red-900/40 bg-gradient-to-r from-red-950/30 to-transparent p-4">
                <div className="flex items-center gap-2 text-xs text-red-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Next high-impact
                </div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {nextHighImpact.name}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-400">
                  {nextHighImpact.forecast
                    ? `Forecast ${nextHighImpact.forecast} · Prev ${nextHighImpact.previous}`
                    : 'Details loading…'}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========== AI CHART ========== */}
        {tab === 'chart' && (
          <div className="animate-slide-up">
            <h2 className="mb-3 text-base font-semibold text-white">AI Chart Analyzer</h2>
            <ChartAnalyzer />
          </div>
        )}

        {/* ========== NEWS ========== */}
        {tab === 'news' && (
          <div className="animate-slide-up space-y-4">
            <EconomicCalendar
              events={events}
              signals={signals}
              loading={loadingCal}
              onSelectEvent={setSelectedEvent}
            />

            {/* Detail / Pre-news panel when event selected */}
            {selectedEvent && (
              <div className="rounded-2xl border border-purple-800/50 bg-[#12121f] p-4 glow-border-purple">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-purple-300">
                    {selectedEvent.name}
                  </h3>
                  <button
                    onClick={() => setSelectedEvent(null)}
                    className="text-xs text-slate-500 hover:text-white"
                  >
                    Close
                  </button>
                </div>
                <div className="mb-3 flex gap-2 text-[11px]">
                  <span className="rounded bg-slate-800 px-2 py-0.5">
                    {selectedEvent.currency}
                  </span>
                  <span className="rounded bg-red-500/20 px-2 py-0.5 text-red-300">
                    {selectedEvent.impact} IMPACT
                  </span>
                </div>

                <div className="mb-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-slate-900/70 p-2">
                    <div className="text-slate-500">Actual</div>
                    <div className="font-medium">
                      {selectedEvent.actual ?? 'Not released'}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 p-2">
                    <div className="text-slate-500">Forecast</div>
                    <div className="font-medium">{selectedEvent.forecast ?? '—'}</div>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 p-2">
                    <div className="text-slate-500">Previous</div>
                    <div className="font-medium">{selectedEvent.previous ?? '—'}</div>
                  </div>
                </div>

                <div className="rounded-xl bg-purple-950/40 p-3 text-[12px] leading-relaxed text-slate-300">
                  <div className="mb-1 font-semibold text-purple-300">
                    FUNDAMENTAL ANALYSIS
                  </div>
                  {selectedEvent.actual == null ? (
                    <p>
                      Not released yet. Forecast {selectedEvent.forecast} vs previous{' '}
                      {selectedEvent.previous}. Each symbol below receives a PRE-NEWS
                      PREDICTION from the expectation plus live market structure. It is a
                      prediction, not a result — it is replaced by a verified analysis once
                      the official figure is published.
                    </p>
                  ) : (
                    <p>
                      Official figure released: {selectedEvent.actual}. Compared with
                      forecast {selectedEvent.forecast} and previous {selectedEvent.previous}.
                      Post-news verification in progress.
                    </p>
                  )}
                  <p className="mt-2 text-[11px] text-slate-500">
                    Type: Inflation (higher = more hawkish)
                  </p>
                </div>

                {/* AI-analyzed symbols */}
                <div className="mt-4">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-purple-400">
                    AI-ANALYZED SYMBOLS
                  </div>
                  {['XAUUSD', 'NAS100', 'US30'].map((sym) => {
                    const pred = generatePreNewsPrediction(selectedEvent, gold?.price ?? null)
                    return (
                      <div
                        key={sym}
                        className="mb-2 flex items-center justify-between rounded-xl bg-slate-900/50 px-3 py-2.5"
                      >
                        <div>
                          <div className="text-sm font-medium text-white">{sym}</div>
                          <div className="text-[10px] text-slate-500">
                            pre-news · {pred.confidence}%
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'text-sm font-bold',
                              pred.direction === 'BUY'
                                ? 'text-green-400'
                                : pred.direction === 'SELL'
                                  ? 'text-red-400'
                                  : 'text-slate-400'
                            )}
                          >
                            {pred.direction}
                          </span>
                          <span className="rounded-full border border-purple-500/40 bg-purple-500/10 px-2 py-0.5 text-[10px] text-purple-300">
                            PRE-NEWS
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========== SIGNALS ========== */}
        {tab === 'signals' && (
          <div className="animate-slide-up space-y-3">
            <h2 className="text-base font-semibold text-white">Signal Engine</h2>
            <p className="text-xs text-slate-500">
              Transparent pre-news + structural signals. Historical accuracy is not guaranteed.
            </p>

            {signals.length === 0 && (
              <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 text-center text-sm text-slate-500">
                No signals generated yet. High-impact USD events will appear here automatically.
              </div>
            )}

            {signals.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-slate-800 bg-[#12121c] p-4"
              >
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{s.pair}</span>
                    <span
                      className={cn(
                        'rounded px-2 py-0.5 text-[10px] font-bold',
                        s.direction === 'BUY'
                          ? 'bg-green-500/20 text-green-400'
                          : s.direction === 'SELL'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-slate-500/20 text-slate-300'
                      )}
                    >
                      {s.direction}
                    </span>
                  </div>
                  <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[10px] text-purple-300">
                    {s.status}
                  </span>
                </div>
                <div className="mb-2 text-[11px] text-slate-500">
                  Event: {s.event} · Confidence {s.confidence}%
                </div>
                <p className="text-[12px] leading-relaxed text-slate-300">{s.reason}</p>
                <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-600">
                  <Clock className="h-3 w-3" />
                  {new Date(s.timestamp).toLocaleString()}
                </div>
              </div>
            ))}

            {/* Disclaimer */}
            <div className="rounded-xl border border-amber-900/30 bg-amber-950/20 p-3 text-[11px] text-amber-200/70">
              <Shield className="mb-1 inline h-3.5 w-3.5" /> Signals are probabilistic
              estimates based on forecast vs previous and market structure. They are not
              guarantees of profit. Always manage risk and wait for confirmation when
              required.
            </div>
          </div>
        )}

        {/* ========== SETTINGS ========== */}
        {tab === 'settings' && (
          <div className="animate-slide-up space-y-4">
            <h2 className="text-base font-semibold text-white">Settings</h2>

            <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#12121c] p-4">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Preferred instruments</label>
                <div className="flex flex-wrap gap-1.5">
                  {['XAUUSD', 'NAS100', 'US30', 'EURUSD', 'BTCUSD'].map((p) => (
                    <span
                      key={p}
                      className="rounded-lg bg-purple-600/30 px-2.5 py-1 text-xs text-purple-200"
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">Timezone</label>
                <select className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
                  <option>Africa/Johannesburg (SAST)</option>
                  <option>America/New_York (EST)</option>
                  <option>Europe/London (GMT)</option>
                  <option>UTC</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  News impact filter
                </label>
                <select className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm">
                  <option>High only</option>
                  <option>High + Medium</option>
                  <option>All</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-400">
                  Min confidence threshold
                </label>
                <input
                  type="range"
                  min={50}
                  max={90}
                  defaultValue={65}
                  className="w-full accent-purple-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Browser push notifications</span>
                <button className="rounded-full bg-slate-700 px-3 py-1 text-[11px] text-slate-300">
                  Enable
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#12121c] p-4 text-[11px] text-slate-500">
              <p className="mb-2 font-medium text-slate-400">Data sources</p>
              <ul className="list-inside list-disc space-y-1">
                <li>Gold spot: xaus.com (free, no key)</li>
                <li>Economic calendar: pipatlas.com / fallback</li>
                <li>Charts: TradingView widget</li>
              </ul>
              <p className="mt-3">
                BLOODLINE AI does not execute trades. All analysis is informational.
              </p>
            </div>
          </div>
        )}
      </main>

      <BottomNav active={tab} onChange={setTab} />
    </div>
  )
}

export default App
