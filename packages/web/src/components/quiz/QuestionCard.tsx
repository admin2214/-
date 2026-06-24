import { useRef, useEffect, useState } from 'react'
import type { Question } from '@little-flower/shared'
import { HelpCircle, CheckCircle2, XCircle, Heart } from 'lucide-react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import confetti from 'canvas-confetti'

interface QuestionCardProps {
  question: Question
  index: number
  total: number
  selectedAnswer: string | null
  submitted: boolean
  isCorrect: boolean | null
  correctAnswer: string
  explanation: string
  onSelect: (option: string) => void
  onSubmit: () => void
  isExam?: boolean
  reviewMode?: boolean
  isFavorited?: boolean
  onToggleFavorite?: () => void
}

/** 根据题目序号生成多元化的鼓励文案 */
function getFeedbackText(isCorrect: boolean, index: number): string {
  if (isCorrect) {
    const messages = [
      '答对了！思路很清晰 ✨',
      '完全正确！继续保持这个状态 🌟',
      '太厉害了，这道题难不倒你 💪',
      '漂亮！就是这么选的 🎯',
      '没错！稳扎稳打，步步为营 👏',
    ]
    return messages[index % messages.length]
  } else {
    const messages = [
      '没关系，看看解析就记住了 📝',
      '别灰心，每一次错误都是成长 🌱',
      '这道题有点挑战，下次一定能答对 💡',
      '放轻松~ 学习就是这样一点一滴积累 🌸',
      '记下这道题，以后遇到就不会错了 📖',
    ]
    return messages[index % messages.length]
  }
}

export function QuestionCard({
  question, index, total, selectedAnswer, submitted, isCorrect,
  correctAnswer, explanation, onSelect, onSubmit, isExam = false,
  reviewMode = false, isFavorited = false, onToggleFavorite,
}: QuestionCardProps) {
  const effectiveSubmitted = submitted || (reviewMode && selectedAnswer !== null)

  // 3D 响应式视角与缩放引擎（保留）
  const cardRef = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const [zoomLevel, setZoomLevel] = useState(1)
  const mouseScale = useSpring(1, { stiffness: 300, damping: 20 })
  const rotateX = useTransform(y, [-300, 300], [4, -4])
  const rotateY = useTransform(x, [-300, 300], [-4, 4])

  useEffect(() => {
    mouseScale.set(zoomLevel)
  }, [zoomLevel, mouseScale])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    x.set(e.clientX - rect.left - rect.width / 2)
    y.set(e.clientY - rect.top - rect.height / 2)
    mouseScale.set(Math.min(zoomLevel * 1.01, 1.3))
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.deltaY !== 0) e.preventDefault()
    const zoomFactor = -e.deltaY * 0.001
    setZoomLevel(prev => Math.min(Math.max(prev + zoomFactor, 0.8), 1.25))
  }

  const handleMouseLeave = () => {
    x.set(0); y.set(0); mouseScale.set(zoomLevel)
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!cardRef.current || e.touches.length === 0) return
    const touch = e.touches[0]
    const rect = cardRef.current.getBoundingClientRect()
    x.set(touch.clientX - rect.left - rect.width / 2)
    y.set(touch.clientY - rect.top - rect.height / 2)
  }

  const handleTouchEnd = () => {
    x.set(0); y.set(0); mouseScale.set(zoomLevel)
  }

  useEffect(() => {
    if (effectiveSubmitted && isCorrect && !isExam && !reviewMode) {
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f43f5e', '#fbbf24', '#ec4899', '#ff6b6b'],
        disableForReducedMotion: true,
      })
    }
  }, [effectiveSubmitted, isCorrect, isExam, reviewMode])

  const getOptionClass = (opt: string) => {
    const letter = opt.match(/^([A-D])/)?.[1] || opt
    const isSelected = selectedAnswer === letter
    const isCorrectOpt = correctAnswer === letter

    let cls = 'option-btn flex items-center gap-3 '

    if (effectiveSubmitted) {
      cls += 'disabled '
      if (isCorrectOpt) cls += 'correct '
      if (isSelected && !isCorrectOpt) cls += 'wrong '
    } else if (isSelected) {
      cls += 'selected '
    }

    return cls
  }

  const feedbackText = effectiveSubmitted ? getFeedbackText(!!isCorrect, index) : null

  return (
    <motion.div
      ref={cardRef}
      className="question-card"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onWheel={handleWheel}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      style={{ rotateX, rotateY, scale: mouseScale, transformStyle: 'preserve-3d' }}
    >
      {/* 题号与类型 */}
      <div className="flex items-center justify-between mb-5" style={{ transform: 'translateZ(20px)' }}>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warm-100 text-warm-700 text-sm font-medium">
          <span className="font-display text-xs">第</span>
          <span className="tabular-nums font-bold">{index + 1}</span>
          <span className="text-warm-400">/</span>
          <span className="tabular-nums">{total}</span>
          <span className="font-display text-xs">题</span>
        </span>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-base-200 text-base-content/50 text-xs">
          {question.questionType === 'single' ? '单选题' : question.questionType === 'judge' ? '判断题' : '多选题'}
        </span>
      </div>

      {/* 题干 */}
      <h3 className="text-lg md:text-xl font-normal text-base-content mb-6 leading-relaxed tracking-wide" style={{ transform: 'translateZ(30px)' }}>
        {question.questionText}
      </h3>

      {/* 选项 */}
      <div className="space-y-3" style={{ transform: 'translateZ(10px)' }}>
        {question.options.map((opt, i) => {
          const letter = opt.match(/^([A-D])/)?.[1] || opt
          const isSelected = selectedAnswer === letter
          const isCorrectOpt = correctAnswer === letter

          return (
            <motion.button
              key={i}
              className={getOptionClass(opt)}
              onClick={() => onSelect(opt)}
              whileTap={{ scale: 0.97 }}
              animate={
                effectiveSubmitted && isCorrectOpt
                  ? { scale: [1, 1.03, 1] }
                  : effectiveSubmitted && isSelected && !isCorrectOpt
                  ? { x: [-3, 3, -3, 3, 0] }
                  : {}
              }
              transition={{ duration: 0.4, ease: 'easeOut' }}
            >
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
                effectiveSubmitted && isCorrectOpt
                  ? 'bg-success text-white shadow-sm shadow-success/30'
                  : effectiveSubmitted && isSelected && !isCorrectOpt
                  ? 'bg-error text-white shadow-sm shadow-error/30'
                  : isSelected
                  ? 'bg-warm-500 text-white shadow-sm shadow-warm-300'
                  : 'bg-base-200 text-base-content/50'
              }`}>
                {letter}
              </span>
              <span className="text-left leading-relaxed">{opt.replace(/^[A-D]\.\s*/, '')}</span>
              {effectiveSubmitted && isCorrectOpt && (
                <CheckCircle2 className="w-5 h-5 text-success ml-auto shrink-0" />
              )}
              {effectiveSubmitted && isSelected && !isCorrectOpt && (
                <XCircle className="w-5 h-5 text-error ml-auto shrink-0" />
              )}
            </motion.button>
          )
        })}
      </div>

      {/* 提交按钮（做题模式才显示） */}
      {!isExam && !reviewMode && !submitted && (
        <motion.button
          className="btn btn-primary w-full mt-6 font-display tracking-wide"
          disabled={!selectedAnswer}
          onClick={onSubmit}
          whileTap={{ scale: 0.95 }}
          style={{ transform: 'translateZ(20px)' }}
        >
          确认答案
        </motion.button>
      )}

      {/* 解析 — 温暖底色 */}
      {effectiveSubmitted && explanation && (
        <motion.div
          className="mt-5 p-4 bg-warm-50 rounded-xl border border-warm-100"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle className="w-4 h-4 text-warm-500" />
            <span className="text-sm font-display text-warm-700">题目解析</span>
          </div>
          <p className="text-sm text-base-content/70 leading-relaxed">{explanation}</p>
        </motion.div>
      )}

      {/* 答题结果提示 — 温暖鼓励风格 */}
      {effectiveSubmitted && feedbackText && (
        <motion.div
          className={`mt-4 p-4 rounded-xl text-center ${
            isCorrect
              ? 'bg-success/10 border border-success/20'
              : 'bg-warm-50 border border-warm-200'
          }`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
        >
          <p className={`font-display text-base ${isCorrect ? 'text-success' : 'text-warm-700'}`}>
            {feedbackText}
          </p>
          {!isCorrect && (
            <p className="text-sm text-base-content/50 mt-1">
              正确答案：<span className="font-bold text-warm-600">{correctAnswer}</span>
            </p>
          )}
        </motion.div>
      )}

      {/* 收藏按钮 — 温暖的动画反馈 */}
      {effectiveSubmitted && onToggleFavorite && (
        <motion.button
          className={`btn btn-sm mt-3 w-full transition-all duration-300 ${
            isFavorited
              ? 'bg-warm-100 text-warm-600 border-warm-200 hover:bg-warm-200'
              : 'btn-ghost text-base-content/40 hover:text-warm-500'
          }`}
          onClick={onToggleFavorite}
          whileTap={{ scale: 0.95 }}
        >
          <motion.span
            animate={isFavorited ? { scale: [1, 1.3, 1] } : {}}
            transition={{ duration: 0.3 }}
          >
            <Heart className={`w-4 h-4 ${isFavorited ? 'fill-warm-500 text-warm-500' : ''}`} />
          </motion.span>
          <span className="ml-1">{isFavorited ? '已收藏，再点取消' : '收藏此题，方便回顾'}</span>
        </motion.button>
      )}
    </motion.div>
  )
}
