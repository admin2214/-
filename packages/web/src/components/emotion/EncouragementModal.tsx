import { useEffect } from 'react'
import confetti from 'canvas-confetti'
import { motion } from 'framer-motion'
import { Flower2 } from 'lucide-react'
import type { EmotionTrigger } from '@little-flower/shared'

interface EncouragementModalProps {
  trigger: EmotionTrigger
  onClose: () => void
}

export function EncouragementModal({ trigger, onClose }: EncouragementModalProps) {
  useEffect(() => {
    // 星星粒子效果 — 温暖色调
    if (trigger.animation === 'stars' || trigger.animation === 'confetti') {
      const duration = 2000
      const end = Date.now() + duration
      const frame = () => {
        confetti({
          particleCount: 1,
          angle: 60 + Math.random() * 60,
          spread: 60,
          origin: { x: Math.random(), y: Math.random() * 0.5 },
          colors: ['#f43f5e', '#fbbf24', '#ec4899', '#ff6b6b'],
          scalar: 0.8,
        })
        if (Date.now() < end) requestAnimationFrame(frame)
      }
      frame()
    }
  }, [trigger.animation])

  return (
    <div className="modal modal-open">
      <motion.div
        className="modal-box text-center"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <Flower2 className="w-16 h-16 text-warm-500 mx-auto mb-4 animate-float" />
        <h3 className="font-display text-xl mb-3 text-base-content">{trigger.modalTitle}</h3>
        <p className="text-base-content/70 whitespace-pre-line leading-relaxed mb-6 text-sm">
          {trigger.modalBody}
        </p>
        <button className="btn btn-primary btn-wide font-display" onClick={onClose}>
          {trigger.buttonText}
        </button>
      </motion.div>
    </div>
  )
}
