export type Tab = 'home' | 'chart' | 'news' | 'signals' | 'settings'

export interface Signal {
  id: string
  pair: string
  direction: 'BUY' | 'SELL' | 'WAIT'
  entry?: string
  stopLoss?: string
  tp1?: string
  tp2?: string
  tp3?: string
  rr?: string
  confidence: number
  reason: string
  status: 'PRE-NEWS' | 'CONFIRMED' | 'INVALIDATED' | 'WAITING' | 'COMPLETED'
  timestamp: string
  event?: string
}

export interface NewsBotState {
  active: boolean
  currency: string
  news: string
  impact: string
  newsTime: string
  signalWindow: string
  status: string
}
