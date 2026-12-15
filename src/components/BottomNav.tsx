import { Home, CandlestickChart, Newspaper, Zap, Settings } from 'lucide-react'
import { cn } from '../lib/utils'
import type { Tab } from '../types'

interface Props {
  active: Tab
  onChange: (tab: Tab) => void
}

const items: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'chart', label: 'AI Chart', icon: CandlestickChart },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'signals', label: 'Signals', icon: Zap },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export function BottomNav({ active, onChange }: Props) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-purple-900/40 bg-[#0a0a12]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] pt-2">
        {items.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className={cn(
                'flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 transition-all',
                isActive ? 'text-purple-400' : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <Icon
                className={cn('h-5 w-5', isActive && 'drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]')}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="text-[10px] font-medium tracking-wide">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
