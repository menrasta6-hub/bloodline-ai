import { useMemo } from 'react'
import { format, parseISO, isValid } from 'date-fns'
import { getImpactColor, cn } from '../lib/utils'
import type { CalendarEvent } from '../lib/api'
import type { Signal } from '../types'

interface Props {
  events: CalendarEvent[]
  signals: Signal[]
  loading: boolean
  onSelectEvent?: (ev: CalendarEvent) => void
}

export function EconomicCalendar({ events, signals, loading, onSelectEvent }: Props) {
  const sorted = useMemo(() => {
    return [...events].sort((a, b) => {
      const da = new Date(a.date).getTime() || 0
      const db = new Date(b.date).getTime() || 0
      return da - db
    })
  }, [events])

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center text-slate-500">
        Loading calendar…
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-base font-semibold text-white">Economic calendar</h2>
        <div className="flex gap-1 rounded-lg bg-slate-800/80 p-0.5 text-[11px]">
          <span className="rounded-md bg-purple-600/80 px-2.5 py-1 text-white">DAYS</span>
          <span className="px-2.5 py-1 text-slate-400">DATES</span>
        </div>
      </div>
      <p className="px-1 text-[11px] text-slate-500">
        Signals from ApexEA · XAUUSD directions for this month
      </p>

      {sorted.length === 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-center text-sm text-slate-500">
          No events loaded. Check connection or try again later.
        </div>
      )}

      {sorted.map((ev) => {
        const related = signals.find(
          (s) => s.event?.toLowerCase().includes(ev.name.toLowerCase().slice(0, 8))
        )
        let dateLabel = ''
        try {
          const d = parseISO(ev.date)
          if (isValid(d)) dateLabel = format(d, 'EEE d MMM')
        } catch {
          dateLabel = ev.date.slice(0, 10)
        }

        return (
          <button
            key={ev.id}
            onClick={() => onSelectEvent?.(ev)}
            className="w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-[#12121c] text-left transition hover:border-purple-700/50"
          >
            <div className="flex items-start justify-between gap-2 border-b border-slate-800/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="text-lg">🇺🇸</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400">
                      {ev.currency} {ev.time || ''}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{ev.name}</h3>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                    getImpactColor(ev.impact)
                  )}
                >
                  {ev.impact}
                </span>
                <span className="text-[10px] text-slate-500">{dateLabel}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 px-3.5 py-2 text-center text-[11px]">
              <div>
                <div className="text-slate-500">Actual</div>
                <div className="font-medium text-slate-200">
                  {ev.actual ?? '—'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Forecast</div>
                <div className="font-medium text-slate-200">
                  {ev.forecast ?? '—'}
                </div>
              </div>
              <div>
                <div className="text-slate-500">Previous</div>
                <div className="font-medium text-slate-200">
                  {ev.previous ?? '—'}
                </div>
              </div>
            </div>

            {related && (
              <div className="border-t border-slate-800/60 bg-gradient-to-r from-purple-950/40 to-transparent px-3.5 py-2.5">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-wide text-pink-400">
                    APEXEA SIGNAL
                  </span>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-[10px] font-bold',
                      related.direction === 'BUY'
                        ? 'bg-green-500/20 text-green-400'
                        : related.direction === 'SELL'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-slate-500/20 text-slate-400'
                    )}
                  >
                    XAUUSD {related.direction}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">{related.reason}</p>
                <p className="mt-1 text-[10px] text-amber-500/80">
                  High-impact news. Manage risk and wait for confirmation before entering.
                </p>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
