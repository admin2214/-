import { Link } from 'react-router-dom'
import { useUserStore } from '@/stores/user-store'
import { Settings } from 'lucide-react'
import { differenceInDays, parseISO } from 'date-fns'
import { FlowerIconSmall } from '@/components/FlowerIcon'

export function Navbar() {
  const { name, examTime } = useUserStore()
  const daysLeft = examTime ? Math.max(0, differenceInDays(parseISO(examTime), new Date())) : null

  return (
    <header className="sticky top-0 z-40 bg-white/60 backdrop-blur-xl border-b border-warm-peach/50 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <FlowerIconSmall />
          <span className="font-display text-lg text-base-content font-bold tracking-widest">送你一朵小红花</span>
        </Link>
        <div className="flex items-center gap-3">
          {name && (
            <span className="text-sm text-base-content/80 font-medium hidden sm:flex items-center">
              Hi, {name}
              {daysLeft !== null && daysLeft > 0 && (
                <span className="ml-3 px-3 py-1 rounded-full bg-warm-sunlight/20 text-warm-orange text-xs border border-warm-sunlight/40">
                  距考试 {daysLeft} 天
                </span>
              )}
              {daysLeft === 0 && (
                <span className="ml-3 px-3 py-1 rounded-full bg-warm-orange text-white text-xs shadow-md shadow-warm-orange/30 animate-pulse-soft">
                  今天考试！
                </span>
              )}
            </span>
          )}
          <Link to="/settings" className="btn btn-ghost btn-sm btn-circle text-base-content/60 hover:text-warm-orange hover:bg-warm-peach/30 transition-colors">
            <Settings className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </header>
  )
}
