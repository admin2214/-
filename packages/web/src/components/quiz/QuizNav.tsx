import { useState, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, GripHorizontal, X } from 'lucide-react'

interface QuizNavProps {
  current: number
  total: number
  onPrev: () => void
  onNext: () => void
  onJump: (index: number) => void
  hasPrev: boolean
  hasNext: boolean
  submitted: boolean
  /** 已提交答案的题目索引集合（0-based） */
  answeredIndices?: Set<number>
}

export function QuizNav({ current, total, onPrev, onNext, onJump, hasPrev, hasNext, submitted, answeredIndices }: QuizNavProps) {
  const [showGrid, setShowGrid] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)

  // 点击外部关闭弹窗
  useEffect(() => {
    if (!showGrid) return
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setShowGrid(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showGrid])

  const handleJump = (index: number) => {
    onJump(index)
    setShowGrid(false)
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

      <div className="relative" ref={panelRef}>
        <button
          className="btn btn-ghost btn-sm gap-1"
          onClick={() => setShowGrid(!showGrid)}
          title="题目导航"
        >
          <GripHorizontal className="w-4 h-4" />
          <span className="text-xs tabular-nums">{current}/{total}</span>
        </button>

        {showGrid && (
          <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50">
            <div className="bg-base-100 border border-base-300 rounded-xl shadow-2xl p-4 w-72">
              {/* 标题栏 */}
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-display text-base-content/70">
                  选择题目（共 {total} 题）
                </span>
                <button
                  className="btn btn-ghost btn-xs btn-circle"
                  onClick={() => setShowGrid(false)}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>

              {/* 题目编号网格 */}
              <div className="grid grid-cols-8 gap-1.5 max-h-64 overflow-y-auto">
                {Array.from({ length: total }, (_, i) => {
                  const num = i + 1
                  const isCurrent = num === current
                  const isAnswered = answeredIndices?.has(i)
                  return (
                    <button
                      key={num}
                      className={`w-8 h-8 rounded-lg text-xs font-mono font-bold transition-all hover:scale-110 active:scale-95 ${
                        isCurrent
                          ? 'bg-warm-500 text-white shadow-md shadow-warm-200'
                          : isAnswered
                          ? 'bg-success/30 text-success ring-1 ring-success/40'
                          : 'bg-base-200 text-base-content/40 hover:bg-base-300 hover:text-base-content'
                      }`}
                      onClick={() => handleJump(i)}
                      title={`第 ${num} 题${isAnswered ? '（已答）' : ''}`}
                    >
                      {num}
                    </button>
                  )
                })}
              </div>

              {/* 底部图例 */}
              <div className="flex items-center gap-3 mt-3 pt-2 border-t border-base-200 text-xs text-base-content/50">
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-warm-500" />
                  当前
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-success/30 ring-1 ring-success/40" />
                  已答
                </div>
                <div className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-base-200" />
                  未答
                </div>
              </div>
            </div>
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
