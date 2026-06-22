import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExamStore } from '@/stores/exam-store'
import { QuestionCard } from '@/components/quiz/QuestionCard'
import { ChevronLeft, Clock, AlertTriangle, Loader2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function ExamPage() {
  const { bankId } = useParams<{ bankId: string }>()
  const navigate = useNavigate()
  const store = useExamStore()
  const [elapsed, setElapsed] = useState(0)
  const [showSubmit, setShowSubmit] = useState(false)

  useEffect(() => {
    if (bankId) store.start(Number(bankId))
    return () => { store.reset() }
  }, [bankId])

  // 计时器
  useEffect(() => {
    if (!store.active) return
    const interval = setInterval(() => {
      if (store.startedAt) {
        setElapsed(Math.floor((Date.now() - new Date(store.startedAt).getTime()) / 1000))
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [store.active, store.startedAt])

  const currentQuestion = store.questions[store.currentIndex]
  const currentAnswer = currentQuestion ? store.answers.get(currentQuestion.id) || null : null

  const handleSelectOption = (option: string) => {
    if (!currentQuestion) return
    const letter = option.match(/^([A-D])/)?.[1] || option
    store.selectAnswer(currentQuestion.id, letter)
  }

  const handleSubmitAnswer = async () => {
    if (!currentQuestion || !currentAnswer) return
    await store.submitCurrentAnswer(currentQuestion.id, store.currentIndex)
    if (store.currentIndex < store.total - 1) {
      store.goNext()
    }
  }

  const handleSubmitExam = async () => {
    await store.submit()
    if (store.result) {
      navigate(`/exam/${bankId}/result`, {
        state: { result: store.result, bankId },
      })
    }
  }

  if (store.questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-flower-500 animate-spin" />
        <p className="mt-4 text-base-content/60">生成考卷中...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* 考试头部 */}
      <div className="flex items-center justify-between">
        <button className="btn btn-ghost btn-sm" onClick={() => setShowSubmit(true)}>
          <ChevronLeft className="w-4 h-4" /> 退出
        </button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 text-base-content/60">
            <Clock className="w-4 h-4" />
            <span className="font-mono">{formatTime(elapsed)}</span>
          </div>
          <span className="badge badge-outline">
            {store.currentIndex + 1} / {store.total}
          </span>
        </div>
        <button
          className="btn btn-sm btn-error btn-outline"
          onClick={() => setShowSubmit(true)}
        >
          交卷
        </button>
      </div>

      {/* 答题进度迷你条 */}
      <div className="flex flex-wrap gap-1">
        {store.questions.map((q, i) => {
          const answered = store.answers.has(q.id)
          return (
            <button
              key={q.id}
              className={`w-6 h-6 rounded text-xs font-mono transition-colors ${
                i === store.currentIndex
                  ? 'bg-flower-500 text-white'
                  : answered
                  ? 'bg-success/30 text-success'
                  : 'bg-base-200 text-base-content/40'
              }`}
              onClick={() => store.jumpTo(i)}
            >
              {i + 1}
            </button>
          )
        })}
      </div>

      {/* 题目 */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion?.id || 'empty'}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.15 }}
        >
          {currentQuestion && (
            <QuestionCard
              question={currentQuestion}
              index={store.currentIndex}
              total={store.total}
              selectedAnswer={currentAnswer}
              submitted={false}
              isCorrect={null}
              correctAnswer=""
              explanation=""
              onSelect={handleSelectOption}
              onSubmit={handleSubmitAnswer}
              isExam
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* 导航 */}
      <div className="flex justify-between">
        <button
          className="btn btn-outline"
          disabled={store.currentIndex === 0}
          onClick={store.goPrev}
        >
          上一题
        </button>
        <button
          className="btn btn-primary"
          disabled={!currentAnswer}
          onClick={handleSubmitAnswer}
        >
          {store.currentIndex < store.total - 1 ? '下一题' : '完成答题'}
        </button>
      </div>

      {/* 交卷确认弹窗 */}
      {showSubmit && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <h3 className="font-cute text-lg">确认交卷？</h3>
            </div>
            <p className="text-sm text-base-content/70 mb-1">
              已答 {store.answers.size} / {store.total} 题
            </p>
            <p className="text-sm text-base-content/50 mb-4">
              交卷后将无法修改答案
            </p>
            <div className="modal-action">
              <button className="btn btn-outline" onClick={() => setShowSubmit(false)}>
                继续答题
              </button>
              <button className="btn btn-error" onClick={handleSubmitExam}>
                确认交卷
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
