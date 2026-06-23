import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useExamStore } from '@/stores/exam-store'
import { QuestionCard } from '@/components/quiz/QuestionCard'
import { ChevronLeft, Clock, AlertTriangle, Loader2, LayoutGrid, RefreshCw } from 'lucide-react'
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
  const [showAnswerSheet, setShowAnswerSheet] = useState(false)
  const autoSubmittedRef = useRef(false)

  useEffect(() => {
    if (bankId) store.start(Number(bankId))
    return () => { store.reset() }
  }, [bankId])

  // 倒计时
  const remaining = Math.max(0, store.timeLimitSec - elapsed)
  const isTimeUp = remaining <= 0
  const isWarning = remaining <= 300 // 5 分钟警告

  // 计时器
  useEffect(() => {
    if (!store.active || isTimeUp) return
    const interval = setInterval(() => {
      if (store.startedAt) {
        setElapsed(Math.floor((Date.now() - new Date(store.startedAt).getTime()) / 1000))
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [store.active, store.startedAt, isTimeUp])

  // 时间到自动交卷
  useEffect(() => {
    if (!isTimeUp || !store.active || autoSubmittedRef.current) return
    autoSubmittedRef.current = true
    handleSubmitExam()
  }, [isTimeUp, store.active])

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
        state: { result: store.result, bankId, passScore: store.passScore },
      })
    }
  }

  if (store.error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <AlertTriangle className="w-12 h-12 text-error mb-4" />
        <p className="text-error font-medium mb-2">生成考卷失败</p>
        <p className="text-sm text-base-content/50 mb-4">{store.error}</p>
        <button
          className="btn btn-primary"
          onClick={() => { if (bankId) store.start(Number(bankId)) }}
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
          {/* 倒计时 */}
          <div className={`flex items-center gap-1 font-mono text-lg ${
            isWarning ? 'text-error animate-pulse' : 'text-base-content'
          }`}>
            <Clock className={`w-5 h-5 ${isWarning ? 'text-error' : 'text-base-content/60'}`} />
            <span className="tabular-nums">{formatTime(remaining)}</span>
          </div>
          <span className="badge badge-outline">
            {store.currentIndex + 1} / {store.total}
          </span>
        </div>
        <div className="flex gap-1">
          <button
            className="btn btn-sm btn-ghost"
            onClick={() => setShowAnswerSheet(!showAnswerSheet)}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            className="btn btn-sm btn-error btn-outline"
            onClick={() => setShowSubmit(true)}
          >
            交卷
          </button>
        </div>
      </div>

      {/* 答题卡面板 */}
      <AnimatePresence>
        {showAnswerSheet && (
          <motion.div
            className="card bg-base-100 border border-base-200 shadow-lg"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="card-body p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-sm">答题卡</h3>
                <div className="flex gap-3 text-xs">
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-base-200" /> 未答
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-success/50" /> 已答
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-3 h-3 rounded bg-warm-500" /> 当前
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-10 gap-1">
                {store.questions.map((q, i) => {
                  const answered = store.answers.has(q.id)
                  return (
                    <button
                      key={q.id}
                      className={`w-8 h-8 rounded text-xs font-mono transition-colors ${
                        i === store.currentIndex
                          ? 'bg-warm-500 text-white ring-2 ring-warm-300'
                          : answered
                          ? 'bg-success/50 text-success-content'
                          : 'bg-base-200 text-base-content/40 hover:bg-base-300'
                      }`}
                      onClick={() => { store.jumpTo(i); setShowAnswerSheet(false) }}
                    >
                      {i + 1}
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
        {store.currentIndex < store.total - 1 ? (
          <button
            className="btn btn-primary"
            disabled={!currentAnswer}
            onClick={handleSubmitAnswer}
          >
            下一题
          </button>
        ) : (
          <button
            className="btn btn-success"
            onClick={() => setShowSubmit(true)}
          >
            完成答题，准备交卷
          </button>
        )}
      </div>

      {/* 交卷确认弹窗 */}
      {showSubmit && (
        <div className="modal modal-open">
          <div className="modal-box">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-warning" />
              <h3 className="font-display text-lg">确认交卷？</h3>
            </div>
            <p className="text-sm text-base-content/70 mb-1">
              已答 {store.answeredCount} / {store.total} 题
            </p>
            {store.answeredCount < store.total && (
              <p className="text-sm text-error mb-2">
                ⚠️ 还有 {store.total - store.answeredCount} 题未作答，再检查一下吧~
              </p>
            )}
            <p className="text-sm text-base-content/50 mb-4">
              交卷后将无法修改答案 · 剩余时间 {formatTime(remaining)}
            </p>
            <div className="modal-action">
              <button className="btn btn-outline" onClick={() => setShowSubmit(false)}>
                继续答题
              </button>
              <button className="btn btn-error" onClick={handleSubmitExam}>
                确认交卷，查看成绩
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
