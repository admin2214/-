import { useState } from 'react'
import { ChevronLeft, ChevronRight, GripHorizontal } from 'lucide-react'

interface QuizNavProps {
  current: number
  total: number
  onPrev: () => void
  onNext: () => void
  onJump: (index: number) => void
  hasPrev: boolean
  hasNext: boolean
  submitted: boolean
}

export function QuizNav({ current, total, onPrev, onNext, onJump, hasPrev, hasNext, submitted }: QuizNavProps) {
  const [showJump, setShowJump] = useState(false)
  const [jumpNum, setJumpNum] = useState('')

  const handleJump = () => {
    const num = parseInt(jumpNum)
    if (num >= 1 && num <= total) {
      onJump(num - 1)
      setShowJump(false)
      setJumpNum('')
    }
  }

  return (
    <div className="flex items-center justify-between pt-2">
      <button
        className="btn btn-outline btn-sm gap-1"
        disabled={!hasPrev}
        onClick={onPrev}
      >
        <ChevronLeft className="w-4 h-4" /> 上一题
      </button>

      <div className="flex items-center gap-2">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setShowJump(!showJump)}
        >
          <GripHorizontal className="w-4 h-4" />
        </button>

        {showJump && (
          <div className="flex items-center gap-1">
            <input
              type="number"
              className="input input-bordered input-sm w-16 text-center"
              min={1}
              max={total}
              value={jumpNum}
              onChange={e => setJumpNum(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleJump()}
              placeholder={String(current)}
              autoFocus
            />
            <button className="btn btn-sm btn-primary" onClick={handleJump}>跳转</button>
          </div>
        )}
      </div>

      <button
        className="btn btn-outline btn-sm gap-1"
        disabled={!hasNext}
        onClick={onNext}
      >
        下一题 <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  )
}
