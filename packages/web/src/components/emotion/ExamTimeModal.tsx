import { useState, useMemo } from 'react'
import { useUserStore } from '@/stores/user-store'
import { motion } from 'framer-motion'
import { Calendar, Clock } from 'lucide-react'

interface ExamTimeModalProps {
  onClose: () => void
  showClose: boolean
}

export function ExamTimeModal({ onClose, showClose }: ExamTimeModalProps) {
  const [examDate, setExamDate] = useState('')
  const [examTime, setExamTime] = useState('09:00')
  const [error, setError] = useState('')
  const { setExamTime: saveExamTime } = useUserStore()

  // 今天的日期（北京时间），用于 input min 限制
  const todayStr = useMemo(() => {
    const now = new Date()
    const beijing = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Shanghai' }))
    return `${beijing.getFullYear()}-${String(beijing.getMonth() + 1).padStart(2, '0')}-${String(beijing.getDate()).padStart(2, '0')}`
  }, [])

  // 当前北京时间显示
  const beijingTimeStr = useMemo(() => {
    return new Date().toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }, [])

  const handleSave = async () => {
    setError('')
    if (!examDate) return

    // 检查是否为过去的日期
    const selectedDate = new Date(`${examDate}T${examTime}:00`)
    const nowBeijing = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Shanghai' }))

    if (selectedDate <= nowBeijing) {
      setError('考试时间必须在当前北京时间之后哦~ 请重新选择')
      return
    }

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
        <Calendar className="w-16 h-16 text-warm-500 mx-auto mb-4" />
        <h3 className="font-display text-xl mb-3">告诉我你的考试时间 📅</h3>
        <p className="text-base-content/70 text-sm mb-4">
          设置你的考试时间，我会在合适的时候，给你特别的鼓励和陪伴~
        </p>

        {/* 北京时间参考 */}
        <div className="flex items-center justify-center gap-1 mb-4 text-xs text-base-content/50">
          <Clock className="w-3 h-3" />
          <span>当前北京时间：{beijingTimeStr}</span>
        </div>

        <div className="flex gap-2 justify-center mb-2">
          <input
            type="date"
            className="input input-bordered"
            value={examDate}
            onChange={e => { setExamDate(e.target.value); setError('') }}
            min={todayStr}
          />
          <input
            type="time"
            className="input input-bordered w-28"
            value={examTime}
            onChange={e => setExamTime(e.target.value)}
          />
        </div>

        {error && (
          <p className="text-error text-xs mb-3">{error}</p>
        )}

        <p className="text-xs text-base-content/40 mb-4">
          请按北京时间（UTC+8）设置，我会帮你核算时间哦~
        </p>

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
