import { useEffect, useState } from 'react'
import { formatCountdown } from '../lib/utils'
import type { NewsBotState } from '../types'

interface Props {
  bot: NewsBotState
  onCancel: () => void
  targetTime: Date | null
}

export function NewsAutoBot({ bot, onCancel, targetTime }: Props) {
  const [remaining, setRemaining] = useState('')

  useEffect(() => {
    if (!targetTime) {
      setRemaining('--:--:--')
      return
    }
    const tick = () => {
      const ms = targetTime.getTime() - Date.now()
      setRemaining(formatCountdown(ms))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [targetTime])

  if (!bot.active) return null

  return (
    <div className="relative overflow-hidden rounded-2xl glow-border-yellow bg-gradient-to-b from-[#1a1500] to-[#0f0c00] p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(250,204,21,0.08),transparent_60%)]" />
      <div className="relative space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold tracking-wider text-yellow-400">
            NEWS AUTO BOT — ON
          </h3>
          <span className="h-2 w-2 animate-pulse-glow rounded-full bg-green-400" />
        </div>

        <div className="space-y-1.5 text-[13px] leading-relaxed text-yellow-100/90">
          <p>
            <span className="text-yellow-500/80">Currency:</span> {bot.currency}
          </p>
          <p>
            <span className="text-yellow-500/80">News:</span> {bot.news}
          </p>
          <p>
            <span className="text-yellow-500/80">Impact:</span>{' '}
            <span className="font-semibold text-red-400">{bot.impact}</span>
          </p>
          <p className="pt-1 font-medium text-yellow-300">
            Bot is ACTIVE. Waiting for news time.
          </p>
          <p className="text-yellow-200/90">
            Signal will drop <span className="font-bold text-yellow-400">BEFORE</span> the news — NOT after.
          </p>
          <p>
            <span className="text-yellow-500/80">News Time:</span> {bot.newsTime}
          </p>
          <p>
            <span className="text-yellow-500/80">Signal Time:</span> {bot.signalWindow}{' '}
            <span className="text-yellow-400">(BEFORE the spike)</span>
          </p>
          <p>
            <span className="text-yellow-500/80">Time left to news:</span>{' '}
            <span className="font-mono font-semibold text-yellow-300">{remaining}</span>
          </p>
          <p className="pt-1 text-[12px] text-yellow-200/70">
            Keep app OPEN. Do NOT close the bot. Signal will come automatically before{' '}
            {bot.newsTime} so you can enter <span className="text-yellow-400">BEFORE</span> the spike.
          </p>
        </div>

        <button
          onClick={onCancel}
          className="mt-3 w-full rounded-xl border border-yellow-600/50 bg-yellow-900/20 py-2.5 text-xs font-semibold tracking-wide text-yellow-300 transition hover:bg-yellow-900/40"
        >
          CANCEL NEWS BOT
        </button>
      </div>
    </div>
  )
}
