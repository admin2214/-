import { useState } from 'react'
import { useUserStore } from '@/stores/user-store'
import { motion } from 'framer-motion'
import { Flower2 } from 'lucide-react'
import confetti from 'canvas-confetti'
import type { EmotionTrigger } from '@little-flower/shared'

interface NameInputModalProps {
  trigger: EmotionTrigger
  onClose: () => void
}

export function NameInputModal({ trigger, onClose }: NameInputModalProps) {
  const [inputName, setInputName] = useState('')
  const { setName } = useUserStore()

  const handleConfirm = async () => {
    const name = inputName.trim() || '同学'
    await setName(name)

    // 小星星庆祝
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#f43f5e', '#fbbf24', '#ec4899'],
    })

    onClose()
  }

  return (
    <div className="modal modal-open">
      <motion.div
        className="modal-box text-center"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <Flower2 className="w-16 h-16 text-flower-500 mx-auto mb-4 animate-float" />
        <h3 className="font-cute text-xl mb-3">{trigger.modalTitle}</h3>
        <p className="text-base-content/70 whitespace-pre-line leading-relaxed mb-6 text-sm">
          {trigger.modalBody}
        </p>
        <input
          type="text"
          className="input input-bordered w-full mb-4"
          value={inputName}
          onChange={e => setInputName(e.target.value)}
          placeholder="在这里写下你的名字或昵称吧~"
          onKeyDown={e => e.key === 'Enter' && handleConfirm()}
          autoFocus
        />
        <button className="btn btn-primary btn-wide" onClick={handleConfirm}>
          {trigger.buttonText}
        </button>
      </motion.div>
    </div>
  )
}
