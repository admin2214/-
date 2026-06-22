import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { motion } from 'framer-motion'
import type { QuizFeedback } from '@little-flower/shared'

interface EmotionToastProps {
  feedback: QuizFeedback
}

export function EmotionToast({ feedback }: EmotionToastProps) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    // 连对里程碑触发 confetti
    if (feedback.animation === 'confetti') {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f43f5e', '#fbbf24', '#ec4899', '#22c55e'],
      })
    }

    const timer = setTimeout(() => setVisible(false), 2500)
    return () => clearTimeout(timer)
  }, [feedback])

  if (!visible) return null

  const isPositive = feedback.animation !== 'shake'

  return (
    <motion.div
      className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50"
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <div
        className={`px-5 py-3 rounded-full shadow-lg font-cute text-sm ${
          isPositive
            ? 'bg-gradient-to-r from-flower-500 to-pink-400 text-white'
            : 'bg-gradient-to-r from-amber-400 to-orange-400 text-white'
        }`}
      >
        {feedback.message}
      </div>
    </motion.div>
  )
}
