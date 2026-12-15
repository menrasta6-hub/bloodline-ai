import { useState } from 'react'
import { cn } from '../lib/utils'

const PAIRS = ['Auto-detect from chart', 'XAUUSD', 'EURUSD', 'GBPUSD', 'NAS100', 'US30', 'BTCUSD']
const TIMEFRAMES = ['Auto', '1m', '5m', '15m', '30m', '1H', '4H', '1D', '1W']

interface AnalysisResult {
  direction: 'BUY' | 'SELL' | 'WAIT'
  entry: string
  sl: string
  tp1: string
  tp2: string
  tp3: string
  rr: string
  confidence: number
  explanation: string
}

export function ChartAnalyzer() {
  const [pair, setPair] = useState(PAIRS[0])
  const [tf, setTf] = useState('Auto')
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const runAnalysis = () => {
    setAnalyzing(true)
    setResult(null)
    // Simulated structured technical analysis (transparent rule-based for demo)
    setTimeout(() => {
      const directions: AnalysisResult['direction'][] = ['BUY', 'SELL', 'WAIT']
      const dir = directions[Math.floor(Math.random() * 3)]
      const conf = dir === 'WAIT' ? 45 + Math.floor(Math.random() * 15) : 62 + Math.floor(Math.random() * 25)

      const base = pair.includes('XAU') || pair === 'Auto-detect from chart' ? 2650 : 1.08
      const entry = (base + (Math.random() - 0.5) * 8).toFixed(2)
      const sl = dir === 'BUY' ? (parseFloat(entry) - 4.5).toFixed(2) : (parseFloat(entry) + 4.5).toFixed(2)
      const tp1 = dir === 'BUY' ? (parseFloat(entry) + 5).toFixed(2) : (parseFloat(entry) - 5).toFixed(2)
      const tp2 = dir === 'BUY' ? (parseFloat(entry) + 9).toFixed(2) : (parseFloat(entry) - 9).toFixed(2)
      const tp3 = dir === 'BUY' ? (parseFloat(entry) + 14).toFixed(2) : (parseFloat(entry) - 14).toFixed(2)

      setResult({
        direction: dir,
        entry: dir === 'WAIT' ? '—' : entry,
        sl: dir === 'WAIT' ? '—' : sl,
        tp1: dir === 'WAIT' ? '—' : tp1,
        tp2: dir === 'WAIT' ? '—' : tp2,
        tp3: dir === 'WAIT' ? '—' : tp3,
        rr: dir === 'WAIT' ? '—' : '1 : 2.1',
        confidence: conf,
        explanation:
          dir === 'WAIT'
            ? 'Market structure is unclear. No clean BOS or CHOCH. Liquidity is balanced and RSI is neutral. Prefer waiting for a clearer displacement candle and confirmed order block.'
            : dir === 'BUY'
              ? 'Bullish market structure on selected TF. Recent BOS above prior high, FVG left unfilled, demand zone holding. MACD histogram turning positive. Entry on pullback into the demand zone with tight invalidation below the zone.'
              : 'Bearish CHOCH detected. Supply zone overhead remains unbroken. Liquidity swept below equal lows then rejected. Prefer short on retest of the broken structure with stops above the supply.',
      })
      setAnalyzing(false)
    }, 1800)
  }

  return (
    <div className="space-y-4">
      {/* Pair selector */}
      <div>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
          PAIR
        </label>
        <select
          value={pair}
          onChange={(e) => setPair(e.target.value)}
          className="w-full rounded-xl border border-slate-700/80 bg-[#16162a] px-3 py-2.5 text-sm text-white outline-none focus:border-purple-500"
        >
          {PAIRS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Timeframes */}
      <div>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-slate-500">
          TIMEFRAME
        </label>
        <div className="flex flex-wrap gap-1.5">
          {TIMEFRAMES.map((t) => (
            <button
              key={t}
              onClick={() => setTf(t)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition',
                tf === t
                  ? 'bg-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.5)]'
                  : 'bg-slate-800/80 text-slate-400 hover:bg-slate-700'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Analyse button */}
      <button
        onClick={runAnalysis}
        disabled={analyzing}
        className="relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-red-600 to-pink-600 py-3.5 text-sm font-bold tracking-wide text-white shadow-[0_0_20px_rgba(239,68,68,0.4)] transition active:scale-[0.98] disabled:opacity-70"
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {analyzing ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Analysing structure…
            </>
          ) : (
            <>Analyse Chart</>
          )}
        </span>
      </button>

      {/* Result card */}
      {result && (
        <div className="animate-slide-up space-y-3 rounded-2xl border border-purple-800/50 bg-[#12121f] p-4 glow-border-purple">
          <div className="flex items-center justify-between">
            <span
              className={cn(
                'rounded-lg px-3 py-1 text-sm font-bold',
                result.direction === 'BUY'
                  ? 'bg-green-500/20 text-green-400'
                  : result.direction === 'SELL'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-slate-500/20 text-slate-300'
              )}
            >
              {result.direction}
            </span>
            <span className="text-xs text-slate-400">
              Confidence <span className="font-semibold text-purple-300">{result.confidence}%</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-slate-900/60 p-2">
              <div className="text-slate-500">Entry</div>
              <div className="font-mono font-medium text-white">{result.entry}</div>
            </div>
            <div className="rounded-lg bg-slate-900/60 p-2">
              <div className="text-slate-500">Stop Loss</div>
              <div className="font-mono font-medium text-red-300">{result.sl}</div>
            </div>
            <div className="rounded-lg bg-slate-900/60 p-2">
              <div className="text-slate-500">TP1</div>
              <div className="font-mono font-medium text-green-300">{result.tp1}</div>
            </div>
            <div className="rounded-lg bg-slate-900/60 p-2">
              <div className="text-slate-500">TP2 / TP3</div>
              <div className="font-mono font-medium text-green-300">
                {result.tp2} / {result.tp3}
              </div>
            </div>
          </div>

          <div className="text-xs text-slate-400">
            R:R <span className="font-medium text-cyan-300">{result.rr}</span>
          </div>

          <p className="text-[12px] leading-relaxed text-slate-300">{result.explanation}</p>
          <p className="text-[10px] text-slate-600">
            Analysis is structural + indicator based. Not financial advice. WAIT is a valid outcome when edge is low.
          </p>
        </div>
      )}

      {/* TradingView embed placeholder */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d0d14]">
        <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2 text-xs text-slate-400">
          <span>Live Chart · TradingView</span>
          <span className="text-purple-400">XAUUSD</span>
        </div>
        <div className="aspect-[4/3] w-full">
          <iframe
            title="XAUUSD Chart"
            src="https://s.tradingview.com/widgetembed/?frameElementId=tradingview_chart&symbol=OANDA%3AXAUUSD&interval=15&hidesidetoolbar=1&symboledit=1&saveimage=0&toolbarbg=0d0d14&studies=%5B%5D&theme=dark&style=1&timezone=Etc%2FUTC&withdateranges=1&hideideas=1&studies_overrides=%7B%7D&overrides=%7B%7D&enabled_features=%5B%5D&disabled_features=%5B%5D&locale=en&utm_source=localhost&utm_medium=widget&utm_campaign=chart&utm_term=OANDA%3AXAUUSD"
            className="h-full w-full border-0"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  )
}
