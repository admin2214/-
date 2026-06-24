import { Link } from 'react-router-dom'
import { useUserStore } from '@/stores/user-store'
import { Flower2, Settings } from 'lucide-react'
import { differenceInDays, parseISO } from 'date-fns'

export function Navbar() {
  const { name, examTime } = useUserStore()

  const daysLeft = examTime
    ? Math.max(0, differenceInDays(parseISO(examTime), new Date()))
    : null

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-base-200">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <Flower2 className="w-6 h-6 text-warm-500" />
          <span className="font-display text-lg text-base-content tracking-wide">
            送你一朵小红花
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {name && (
            <span className="text-sm text-base-content/70 hidden sm:block">
              Hi, {name}
              {daysLeft !== null && daysLeft > 0 && (
                <span className="ml-2 badge badge-sm badge-ghost">
                  距考试 {daysLeft} 天
                </span>
              )}
              {daysLeft === 0 && (
                <span className="ml-2 badge badge-sm badge-primary">今天考试！</span>
              )}
            </span>
          )}
          <Link to="/settings" className="btn btn-ghost btn-sm btn-circle">
            <Settings className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  )
}
