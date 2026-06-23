import { useEffect, useCallback, useRef, useState } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useQuestionStore } from '@/stores/question-store'
import { useEmotionStore } from '@/stores/emotion-store'
import { submitAnswer } from '@/api/quiz'
import { addFavorite, removeFavorite } from '@/api/favorites'
import { QuestionCard } from '@/components/quiz/QuestionCard'
import { QuizNav } from '@/components/quiz/QuizNav'
import { ProgressBar } from '@/components/quiz/ProgressBar'
import { EmotionToast } from '@/components/emotion/EmotionToast'
import { ChevronLeft, Loader2, AlertTriangle, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Question } from '@little-flower/shared'

export function QuizPage() {
  const { bankId } = useParams<{ bankId: string }>()
  const navigate = useNavigate()
  const location = useLocation()
  const store = useQuestionStore()
  const { quizFeedback, fetchQuizFeedback, clearQuizFeedback, startStudyTimer, stopStudyTimer, incrementDailyCorrect } = useEmotionStore()
  const feedbackTimer = useRef<ReturnType<typeof setTimeout>>()

  const navState = location.state as {
    questions?: Question[]
    total?: number
    style?: string
    mode?: string
    sessionId?: number
  } | null

  useEffect(() => {
    // 优先使用 navigation state 传来的题目（从 PracticeSetupPage 进入）
    if (navState?.questions && navState.questions.length > 0) {
      store.initFromQuestions(navState.questions, { style: navState.style, mode: navState.mode })
    } else if (bankId) {
      // 兼容直接 URL 访问
      store.loadQuestions(Number(bankId))
    }
    // 开始学习时长追踪
    startStudyTimer()
    return () => {
      store.reset()
      stopStudyTimer()
    }
  }, [bankId])

  const currentQuestion = store.questions[store.currentIndex]

  // 计算已提交答案的题目索引集合
  const answeredIndices = new Set(
    store.questions
      .map((q, i) => (store.records[q.id]?.submitted ? i : -1))
      .filter(i => i >= 0)
  )

  const isReviewMode = store.style === 'review'

  // 收藏状态
  const [favoritesSet, setFavoritesSet] = useState<Set<number>>(new Set())
  const currentFavorited = currentQuestion ? favoritesSet.has(currentQuestion.id) : false

  const handleToggleFavorite = async () => {
    if (!currentQuestion) return
    if (currentFavorited) {
      await removeFavorite(currentQuestion.id)
      setFavoritesSet(prev => { const next = new Set(prev); next.delete(currentQuestion.id); return next })
    } else {
      await addFavorite(currentQuestion.id)
      setFavoritesSet(prev => { const next = new Set(prev); next.add(currentQuestion.id); return next })
    }
  }

  const handleSelectOption = async (option: string) => {
    if (store.submitted) return
    // 从选项文本开头提取字母（如 "A. xxx" → "A"）
    const letter = option.match(/^([A-D])/)?.[1] || option
    store.selectAnswer(letter)

    // 背题模式：选择后立即提交
    if (isReviewMode) {
      const result = await submitAnswer(currentQuestion!.id, letter, 'normal')
      store.submitAnswer(result)
      // submitAnswer 已更新 correctStreak，直接使用当前值
      await fetchQuizFeedback(result.isCorrect, result.isCorrect ? store.correctStreak : 0)
      if (result.isCorrect) incrementDailyCorrect()
      if (feedbackTimer.current) clearTimeout(feedbackTimer.current)
      feedbackTimer.current = setTimeout(() => clearQuizFeedback(), 3000)
    }
  }

  const handleSubmit = async () => {
    if (!store.selectedAnswer || store.submitted || !currentQuestion) return

    const result = await submitAnswer(currentQuestion.id, store.selectedAnswer, 'normal')
    store.submitAnswer(result)

    // 情绪反馈（submitAnswer 已更新 correctStreak，直接使用当前值）
    await fetchQuizFeedback(result.isCorrect, result.isCorrect ? store.correctStreak : 0)
    if (result.isCorrect) incrementDailyCorrect()

    // 自动清除反馈
    if (feedbackTimer.current) clearTimeout(feedbackTimer.current)
    feedbackTimer.current = setTimeout(() => clearQuizFeedback(), 3000)
  }

  // 键盘快捷键
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') store.goPrev()
      if (e.key === 'ArrowRight') store.goNext()
      if (['1', '2', '3', '4'].includes(e.key) && !store.submitted && currentQuestion) {
        const idx = Number(e.key) - 1
        if (idx < currentQuestion.options.length) {
          handleSelectOption(currentQuestion.options[idx])
        }
      }
      if (e.key === 'Enter' && store.selectedAnswer && !store.submitted) {
        handleSubmit()
      }
      if (e.key === 'Enter' && store.submitted) {
        store.goNext()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [store.currentIndex, store.selectedAnswer, store.submitted, currentQuestion])

  if (store.error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertTriangle className="w-12 h-12 text-error mb-4" />
        <p className="text-error font-medium mb-2">加载题目失败</p>
        <p className="text-sm text-base-content/50 mb-4">{store.error}</p>
        <button
          className="btn btn-primary"
          onClick={() => { if (bankId) store.loadQuestions(Number(bankId)) }}
        >
          <RefreshCw className="w-4 h-4" /> 重试
        </button>
      </div>
    )
  }

  if (store.questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-warm-500 animate-spin" />
        <p className="mt-4 text-base-content/60">加载题目中...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* 顶部导航 */}
      <div className="flex items-center gap-2 mb-2">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
          <ChevronLeft className="w-4 h-4" /> 返回
        </button>
      </div>

      {/* 进度条 */}
      <ProgressBar current={store.currentIndex + 1} total={store.total} />

      {/* 题目卡片 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion?.id || 'empty'}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.2 }}
        >
          {currentQuestion && (
            <QuestionCard
              question={currentQuestion}
              index={store.currentIndex}
              total={store.total}
              selectedAnswer={store.selectedAnswer}
              submitted={store.submitted}
              isCorrect={store.isCorrect}
              correctAnswer={store.correctAnswer}
              explanation={store.explanation}
              onSelect={handleSelectOption}
              onSubmit={handleSubmit}
              reviewMode={isReviewMode}
              isFavorited={currentFavorited}
              onToggleFavorite={handleToggleFavorite}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* 导航 */}
      <QuizNav
        current={store.currentIndex + 1}
        total={store.total}
        onPrev={store.goPrev}
        onNext={store.goNext}
        onJump={store.jumpTo}
        hasPrev={store.currentIndex > 0}
        hasNext={store.currentIndex < store.total - 1}
        submitted={store.submitted}
        answeredIndices={answeredIndices}
      />

      {/* 情绪反馈 Toast */}
      <AnimatePresence>
        {quizFeedback && <EmotionToast feedback={quizFeedback} />}
      </AnimatePresence>
    </div>
  )
}
