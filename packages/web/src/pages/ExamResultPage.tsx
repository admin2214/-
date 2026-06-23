import { useEffect, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import type { SubmitExamResponse } from '@little-flower/shared'
import { CheckCircle, XCircle, Award, RotateCcw, Home } from 'lucide-react'
import confetti from 'canvas-confetti'
import { motion } from 'framer-motion'

export function ExamResultPage() {
  const { bankId } = useParams<{ bankId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const [result, setResult] = useState<SubmitExamResponse | null>(
    location.state?.result || null
  )

  // 撒花
  useEffect(() => {
    if (result && result.score >= 60) {
      const duration = 3000
      const end = Date.now() + duration
      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
          colors: ['#f43f5e', '#fbbf24', '#ec4899'],
        })
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
          colors: ['#f43f5e', '#fbbf24', '#ec4899'],
        })
        if (Date.now() < end) requestAnimationFrame(frame)
      }
      frame()
    }
  }, [result])

  if (!result) {
    return (
      <div className="text-center py-20">
        <p className="text-base-content/50">没有考试结果</p>
        <button className="btn btn-primary mt-4" onClick={() => navigate('/')}>
          返回首页
        </button>
      </div>
    )
  }

  const passScore = location.state?.passScore || 60
  const passed = result.score >= passScore
  const formatTime = (s: number) => `${Math.floor(s / 60)}分${s % 60}秒`

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* 成绩环 */}
      <motion.div
        className="flex flex-col items-center"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
      >
        <div className={`radial-progress text-5xl font-bold ${passed ? 'text-success' : 'text-error'}`}
          style={{ '--value': result.score, '--size': '10rem', '--thickness': '0.6rem' } as React.CSSProperties}
          role="progressbar"
        >
          {result.score}分
        </div>
        <div className="flex items-center gap-2 mt-4">
          <Award className={`w-6 h-6 ${passed ? 'text-amber-400' : 'text-base-content/30'}`} />
          <span className="text-xl font-cute">{passed ? `恭喜通过！(${passScore}分及格)` : `继续加油！(${passScore}分及格)`}</span>
        </div>
      </motion.div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="card bg-base-200 text-center p-4">
          <p className="text-2xl font-bold text-success">{result.correctCount}</p>
          <p className="text-xs text-base-content/50">正确</p>
        </div>
        <div className="card bg-base-200 text-center p-4">
          <p className="text-2xl font-bold text-error">{result.wrongCount}</p>
          <p className="text-xs text-base-content/50">错误</p>
        </div>
        <div className="card bg-base-200 text-center p-4">
          <p className="text-2xl font-bold text-base-content">{formatTime(result.durationSec)}</p>
          <p className="text-xs text-base-content/50">用时</p>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-3">
        <button className="btn btn-outline flex-1" onClick={() => navigate(`/exam/${bankId}`)}>
          <RotateCcw className="w-4 h-4" /> 重新考试
        </button>
        <button className="btn btn-primary flex-1" onClick={() => navigate('/')}>
          <Home className="w-4 h-4" /> 返回首页
        </button>
      </div>
    </div>
  )
}
