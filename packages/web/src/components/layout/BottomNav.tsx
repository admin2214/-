import { Link, useLocation } from 'react-router-dom'
import { Home, FileText, BookX, Upload } from 'lucide-react'

const navItems = [
  { to: '/', icon: Home, label: '首页' },
  { to: '/upload', icon: Upload, label: '题库' },
  { to: '/exam-history', icon: FileText, label: '考试' },
  { to: '/error-book', icon: BookX, label: '错题本' },
]

export function BottomNav() {
  const location = useLocation()

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur border-t border-base-200">
      <div className="flex justify-around items-center h-16 px-2 safe-area-bottom">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to ||
            (to !== '/' && location.pathname.startsWith(to))
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-all duration-200 ${
                active
                  ? 'text-warm-500 scale-105'
                  : 'text-base-content/40 hover:text-base-content/70'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
