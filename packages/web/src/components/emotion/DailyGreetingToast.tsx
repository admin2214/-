import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlowerIconSmall } from '@/components/FlowerIcon'
import { getTimeOfDayScene } from '@little-flower/shared'
import type { EmotionTrigger } from '@little-flower/shared'

interface DailyGreetingToastProps {
  trigger: EmotionTrigger
  onClose: () => void
}

/** 不同时段的背景配色 */
const TIME_STYLES: Record<string, string> = {
  morning: 'from-amber-50 to-yellow-50 border-amber-200',
  afternoon: 'from-green-50 to-emerald-50 border-green-200',
  evening: 'from-purple-50 to-indigo-50 border-purple-200',
}

const TIME_ICON_COLORS: Record<string, string> = {
  morning: 'text-amber-500',
  afternoon: 'text-green-500',
  evening: 'text-purple-500',
}

export function DailyGreetingToast({ trigger, onClose }: DailyGreetingToastProps) {
  const [visible, setVisible] = useState(true)
  const todScene = getTimeOfDayScene()
  const bgStyle = TIME_STYLES[todScene] || TIME_STYLES.morning
  const iconColor = TIME_ICON_COLORS[todScene] || TIME_ICON_COLORS.morning

  useEffect(() => {
    // 5 秒后自动消失
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onClose, 400) // 等退出动画播完
    }, 5000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed top-4 left-1/2 z-[9998] -translate-x-1/2 pointer-events-auto"
          initial={{ opacity: 0, y: -40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <div
            className={`bg-gradient-to-r ${bgStyle} border rounded-2xl shadow-lg px-5 py-3 max-w-sm cursor-pointer`}
            onClick={() => { setVisible(false); setTimeout(onClose, 400) }}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={iconColor}>
                <FlowerIconSmall />
              </span>
              <span className="font-display text-sm font-bold text-base-content">
                {trigger.modalTitle}
              </span>
            </div>
            <p className="text-xs text-base-content/70 leading-relaxed whitespace-pre-line">
              {trigger.modalBody}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
