import { useRef, useEffect, useState } from 'react'
import type { Question } from '@little-flower/shared'
import { HelpCircle, CheckCircle2, Heart } from 'lucide-react'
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

function getFeedbackText(isCorrect: boolean, index: number): string {
  if (isCorrect) {
    const messages = [
      '太棒了！你的坚持正在发光 ✨', '完全正确！继续保持这个节奏 🌟',
      '真厉害，这道题难不倒你 💪', '漂亮！这朵小红花送给你 🌸',
    ]
    return messages[index % messages.length]
  } else {
    const messages = [
      '就差一点点！看看解析，下次一定行 📝', '没关系，每一次试错都是为了更坚强 🌱',
      '放轻松~ 允许自己犯错，慢慢来 🌸', '记下这道题的温柔陷阱，我们继续前行 📖',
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

  // 3D 响应式视角与缩放引擎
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
      const isMobile = window.innerWidth < 768
      confetti({
        particleCount: isMobile ? 25 : 40,
        spread: isMobile ? 50 : 70,
        origin: { y: 0.6 },
        colors: ['#FDA16B', '#FFDA94', '#FCA2A4', '#FFD8C9'],
        disableForReducedMotion: true,
      })
    }
  }, [effectiveSubmitted, isCorrect, isExam, reviewMode])

  const getOptionClass = (opt: string) => {
    const letter = opt.match(/^([A-D])/)?.[1] || opt
    const isSelected = selectedAnswer === letter
    const isCorrectOpt = correctAnswer === letter

    let cls = 'option-btn flex items-center gap-4 '
    if (effectiveSubmitted) {
      cls += 'disabled '
      if (isCorrectOpt) cls += 'correct '
      else if (isSelected) cls += 'wrong '
    } else {
      cls += 'cursor-pointer '
      if (isSelected) cls += 'selected '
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
      <div className="flex items-center justify-between mb-6" style={{ transform: 'translateZ(20px)' }}>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-warm-peach/50 text-warm-orange text-sm font-medium">
          <span className="font-display text-xs text-base-content/60">第</span>
          <span className="tabular-nums font-bold text-base md:text-lg">{index + 1}</span>
          <span className="text-warm-pink/50">/</span>
          <span className="tabular-nums text-base-content/60">{total}</span>
        </span>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/60 text-base-content/60 text-xs shadow-sm">
          {question.questionType === 'single' ? '单选题' : question.questionType === 'judge' ? '判断题' : '多选题'}
        </span>
      </div>

      <h3 className="text-base md:text-xl font-normal text-base-content mb-8 leading-loose tracking-wide" style={{ transform: 'translateZ(30px)' }}>
        {question.questionText}
      </h3>

      <div className="space-y-3 md:space-y-4" style={{ transform: 'translateZ(10px)' }}>
        {question.options.map((opt, i) => {
          const letter = opt.match(/^([A-D])/)?.[1] || opt
          const isSelected = selectedAnswer === letter
          const isCorrectOpt = correctAnswer === letter

          return (
            <motion.button
              key={i}
              className={getOptionClass(opt)}
              onClick={() => onSelect(opt)}
              disabled={effectiveSubmitted}
              whileTap={!effectiveSubmitted ? { scale: 0.97 } : {}}
              animate={
                effectiveSubmitted && isCorrectOpt ? { scale: [1, 1.03, 1] }
                : effectiveSubmitted && isSelected && !isCorrectOpt ? { x: [-3, 3, -2, 2, 0] }
                : {}
              }
              transition={{ duration: 0.4 }}
            >
              <span className={`w-9 h-9 md:w-10 md:h-10 rounded-2xl flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
                effectiveSubmitted && isCorrectOpt ? 'bg-warm-orange text-white shadow-md shadow-warm-orange/40'
                : effectiveSubmitted && isSelected && !isCorrectOpt ? 'bg-warm-pink text-white shadow-md shadow-warm-pink/40'
                : isSelected ? 'bg-warm-sunlight text-base-content shadow-md shadow-warm-sunlight/40'
                : 'bg-warm-peach/30 text-base-content/50'
              }`}>{letter}</span>
              <span className="text-left leading-relaxed text-base-content/90 font-medium text-sm md:text-base">
                {opt.replace(/^[A-D]\.\s*/, '')}
              </span>

              {effectiveSubmitted && isCorrectOpt && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto">
                  <CheckCircle2 className="w-6 h-6 text-warm-orange shrink-0 drop-shadow-md" />
                </motion.div>
              )}
            </motion.button>
          )
        })}
      </div>

      {!isExam && !reviewMode && !submitted && (
        <motion.button
          className="w-full mt-8 h-12 md:h-14 bg-warm-orange text-white rounded-2xl font-display tracking-widest text-base md:text-lg shadow-lg shadow-warm-orange/30 disabled:opacity-50 disabled:shadow-none border-none"
          disabled={!selectedAnswer}
          onClick={onSubmit}
          whileTap={{ scale: 0.95 }}
          style={{ transform: 'translateZ(20px)' }}
        >
          确定选择
        </motion.button>
      )}

      {effectiveSubmitted && explanation && (
        <motion.div className="mt-6 md:mt-8 p-4 md:p-5 bg-warm-sunlight/10 rounded-2xl border border-warm-sunlight/30"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-2 md:mb-3">
            <div className="p-1.5 bg-warm-sunlight/30 rounded-lg">
              <HelpCircle className="w-4 h-4 text-warm-orange" />
            </div>
            <span className="text-sm font-display text-base-content font-bold">题目解析</span>
          </div>
          <p className="text-xs md:text-sm text-base-content/80 leading-loose">{explanation}</p>
        </motion.div>
      )}

      {effectiveSubmitted && feedbackText && (
        <motion.div
          className={`mt-4 md:mt-5 p-4 md:p-5 rounded-2xl text-center backdrop-blur-sm ${
            isCorrect ? 'bg-warm-orange/10 border border-warm-orange/20' : 'bg-warm-pink/10 border border-warm-pink/20'
          }`}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <p className={`font-display text-base md:text-lg mb-1 ${isCorrect ? 'text-warm-orange font-bold' : 'text-warm-pink font-bold'}`}>
            {feedbackText}
          </p>
          {!isCorrect && (
            <p className="text-xs md:text-sm text-base-content/60">
              正确答案是：<span className="font-bold text-warm-orange text-sm md:text-base ml-1">{correctAnswer}</span>
            </p>
          )}
        </motion.div>
      )}

      {effectiveSubmitted && onToggleFavorite && (
        <motion.button
          className={`h-10 md:h-12 rounded-xl mt-4 w-full flex items-center justify-center transition-colors border-none ${
            isFavorited ? 'bg-warm-pink/10 text-warm-pink' : 'bg-warm-peach/20 text-base-content/50'
          }`}
          onClick={onToggleFavorite}
          whileTap={{ scale: 0.95 }}
        >
          <motion.span animate={isFavorited ? { scale: [1, 1.4, 1] } : {}} transition={{ duration: 0.4 }}>
            <Heart className={`w-4 h-4 md:w-5 md:h-5 ${isFavorited ? 'fill-warm-pink text-warm-pink' : ''}`} />
          </motion.span>
          <span className="ml-2 font-medium text-sm">{isFavorited ? '已珍藏，再点取消' : '收藏此题，方便回顾'}</span>
        </motion.button>
      )}
    </motion.div>
  )
}
