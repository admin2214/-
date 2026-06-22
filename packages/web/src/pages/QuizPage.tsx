import { useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuestionStore } from '@/stores/question-store'
import { useEmotionStore } from '@/stores/emotion-store'
import { submitAnswer } from '@/api/quiz'
import { QuestionCard } from '@/components/quiz/QuestionCard'
import { QuizNav } from '@/components/quiz/QuizNav'
import { ProgressBar } from '@/components/quiz/ProgressBar'
import { EmotionToast } from '@/components/emotion/EmotionToast'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export function QuizPage() {
  const { bankId } = useParams<{ bankId: string }>()
  const navigate = useNavigate()
  const store = useQuestionStore()
  const { quizFeedback, fetchQuizFeedback, clearQuizFeedback } = useEmotionStore()
  const feedbackTimer = useRef<ReturnType<typeof setTimeout>>()

  useEffect(() => {
    if (bankId) store.loadQuestions(Number(bankId))
    return () => { store.reset() }
  }, [bankId])

  const currentQuestion = store.questions[store.currentIndex]

  const handleSelectOption = (option: string) => {
    if (!store.submitted) {
      // 从选项文本开头提取字母（如 "A. xxx" → "A"）
      const letter = option.match(/^([A-D])/)?.[1] || option
      store.selectAnswer(letter)
    }
  }

  const handleSubmit = async () => {
    if (!store.selectedAnswer || store.submitted || !currentQuestion) return

    const result = await submitAnswer(currentQuestion.id, store.selectedAnswer, 'normal')
    store.submitAnswer(result)

    // 情绪反馈
    await fetchQuizFeedback(result.isCorrect, result.isCorrect ? store.correctStreak + 1 : 0)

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

  if (store.questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-flower-500 animate-spin" />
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
      />

      {/* 情绪反馈 Toast */}
      <AnimatePresence>
        {quizFeedback && <EmotionToast feedback={quizFeedback} />}
      </AnimatePresence>
    </div>
  )
}
