import type { Question } from '@little-flower/shared'
import { HelpCircle, CheckCircle2, XCircle } from 'lucide-react'
import { motion } from 'framer-motion'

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
}

export function QuestionCard({
  question,
  index,
  total,
  selectedAnswer,
  submitted,
  isCorrect,
  correctAnswer,
  explanation,
  onSelect,
  onSubmit,
  isExam = false,
}: QuestionCardProps) {
  const getOptionClass = (opt: string) => {
    const letter = opt.match(/^([A-D])/)?.[1] || opt
    const isSelected = selectedAnswer === letter
    const isCorrectOpt = correctAnswer === letter

    let cls = 'option-btn flex items-center gap-3 '

    if (submitted) {
      cls += 'disabled '
      if (isCorrectOpt) cls += 'correct '
      if (isSelected && !isCorrectOpt) cls += 'wrong '
    } else if (isSelected) {
      cls += 'selected '
    }

    return cls
  }

  return (
    <div className="question-card">
      {/* 题号 */}
      <div className="flex items-center justify-between mb-4">
        <span className="badge badge-primary badge-lg font-cute">
          第 {index + 1} / {total} 题
        </span>
        <span className="badge badge-outline text-xs">
          {question.questionType === 'single' ? '单选题' : question.questionType === 'judge' ? '判断题' : '多选题'}
        </span>
      </div>

      {/* 题干 */}
      <h3 className="text-lg font-medium text-base-content mb-6 leading-relaxed">
        {question.questionText}
      </h3>

      {/* 选项 */}
      <div className="space-y-3">
        {question.options.map((opt, i) => {
          const letter = opt.match(/^([A-D])/)?.[1] || opt
          const isSelected = selectedAnswer === letter
          const isCorrectOpt = correctAnswer === letter

          return (
            <motion.button
              key={i}
              className={getOptionClass(opt)}
              onClick={() => onSelect(opt)}
              whileTap={{ scale: 0.98 }}
              animate={
                submitted && isCorrectOpt
                  ? { scale: [1, 1.05, 1] }
                  : submitted && isSelected && !isCorrectOpt
                  ? { x: [-5, 5, -5, 5, 0] }
                  : {}
              }
              transition={{ duration: 0.3 }}
            >
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                submitted && isCorrectOpt
                  ? 'bg-green-500 text-white'
                  : submitted && isSelected && !isCorrectOpt
                  ? 'bg-red-500 text-white'
                  : isSelected
                  ? 'bg-flower-500 text-white'
                  : 'bg-base-200 text-base-content/60'
              }`}>
                {letter}
              </span>
              <span className="text-left">{opt.replace(/^[A-D]\.\s*/, '')}</span>
              {submitted && isCorrectOpt && <CheckCircle2 className="w-5 h-5 text-green-500 ml-auto" />}
              {submitted && isSelected && !isCorrectOpt && <XCircle className="w-5 h-5 text-red-500 ml-auto" />}
            </motion.button>
          )
        })}
      </div>

      {/* 提交按钮 */}
      {!isExam && !submitted && (
        <button
          className="btn btn-primary w-full mt-6"
          disabled={!selectedAnswer}
          onClick={onSubmit}
        >
          确认答案
        </button>
      )}

      {/* 解析 */}
      {submitted && explanation && (
        <motion.div
          className="mt-4 p-4 bg-base-200 rounded-xl"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <div className="flex items-center gap-2 mb-1">
            <HelpCircle className="w-4 h-4 text-info" />
            <span className="text-sm font-cute">解析</span>
          </div>
          <p className="text-sm text-base-content/70">{explanation}</p>
        </motion.div>
      )}

      {/* 答题结果提示 */}
      {submitted && (
        <motion.div
          className={`mt-4 p-3 rounded-xl text-center font-cute ${
            isCorrect ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {isCorrect ? '🎉 太棒了，回答正确！' : `😅 正确答案是 ${correctAnswer}，记住这道题哦~`}
        </motion.div>
      )}
    </div>
  )
}
