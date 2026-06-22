import { useState } from 'react'
import { useUserStore } from '@/stores/user-store'
import { motion } from 'framer-motion'
import { Calendar } from 'lucide-react'

interface ExamTimeModalProps {
  onClose: () => void
  showClose: boolean
}

export function ExamTimeModal({ onClose, showClose }: ExamTimeModalProps) {
  const [examDate, setExamDate] = useState('')
  const [examTime, setExamTime] = useState('09:00')
  const { setExamTime: saveExamTime } = useUserStore()

  const handleSave = async () => {
    if (!examDate) return
    const iso = `${examDate}T${examTime}:00`
    await saveExamTime(iso)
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
        <Calendar className="w-16 h-16 text-flower-500 mx-auto mb-4" />
        <h3 className="font-cute text-xl mb-3">告诉我你的考试时间 📅</h3>
        <p className="text-base-content/70 text-sm mb-6">
          设置你的考试时间，我会在合适的时候，给你特别的鼓励和陪伴~
        </p>

        <div className="flex gap-2 justify-center mb-4">
          <input
            type="date"
            className="input input-bordered"
            value={examDate}
            onChange={e => setExamDate(e.target.value)}
          />
          <input
            type="time"
            className="input input-bordered w-28"
            value={examTime}
            onChange={e => setExamTime(e.target.value)}
          />
        </div>

        <div className="flex gap-3 justify-center">
          {showClose && (
            <button className="btn btn-outline" onClick={onClose}>
              稍后设置
            </button>
          )}
          <button className="btn btn-primary" onClick={handleSave} disabled={!examDate}>
            设置好了！
          </button>
        </div>
      </motion.div>
    </div>
  )
}
