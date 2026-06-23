import { create } from 'zustand'
import type { Question } from '@little-flower/shared'
import { startExam, submitExamAnswer, submitExam } from '@/api/exam'
import type { SubmitExamResponse } from '@little-flower/shared'

interface ExamState {
  examId: number | null
  questions: Question[]
  total: number
  currentIndex: number
  /** 每题的用户答案 */
  answers: Map<number, string>
  /** 已答数量 */
  answeredCount: number
  startedAt: string | null
  /** 考试时间限制(秒) */
  timeLimitSec: number
  /** 及格分数 */
  passScore: number
  /** 考试结果 */
  result: SubmitExamResponse | null
  /** 是否正在考试 */
  active: boolean
  /** 加载错误 */
  error: string | null

  start: (bankId: number) => Promise<void>
  selectAnswer: (questionId: number, answer: string) => void
  submitCurrentAnswer: (questionId: number, sortOrder: number) => Promise<{ isCorrect: boolean; correctAnswer: string }>
  goNext: () => void
  goPrev: () => void
  jumpTo: (index: number) => void
  submit: () => Promise<void>
  reset: () => void
}

export const useExamStore = create<ExamState>((set, get) => ({
  examId: null,
  questions: [],
  total: 0,
  currentIndex: 0,
  answers: new Map(),
  answeredCount: 0,
  startedAt: null,
  timeLimitSec: 2700,
  passScore: 60,
  result: null,
  active: false,
  error: null,

  start: async (bankId: number) => {
    try {
      set({ error: null })
      const data = await startExam(bankId)
      set({
        examId: data.examId,
        questions: data.questions,
        total: data.total,
        currentIndex: 0,
        answers: new Map(),
        answeredCount: 0,
        startedAt: data.startedAt,
        timeLimitSec: data.timeLimitSec || 2700,
        passScore: data.passScore || 60,
        result: null,
        active: true,
      })
    } catch (e) {
      set({ error: (e as Error).message || '生成考卷失败，请重试' })
    }
  },

  selectAnswer: (questionId: number, answer: string) => {
    set(state => {
      const answers = new Map(state.answers)
      answers.set(questionId, answer)
      return { answers }
    })
  },

  submitCurrentAnswer: async (questionId: number, sortOrder: number) => {
    const state = get()
    const userAnswer = state.answers.get(questionId) || ''
    const result = await submitExamAnswer(state.examId!, questionId, userAnswer, sortOrder + 1)
    set(s => ({ answeredCount: s.answeredCount + 1 }))
    return result
  },

  goNext: () => {
    const { currentIndex, total } = get()
    if (currentIndex < total - 1) {
      set({ currentIndex: currentIndex + 1 })
    }
  },

  goPrev: () => {
    const { currentIndex } = get()
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1 })
    }
  },

  jumpTo: (index: number) => {
    const { total } = get()
    if (index >= 0 && index < total) {
      set({ currentIndex: index })
    }
  },

  submit: async () => {
    const { examId } = get()
    if (!examId) return
    const result = await submitExam(examId)
    set({ result, active: false })
  },

  reset: () => {
    set({
      examId: null,
      questions: [],
      total: 0,
      currentIndex: 0,
      answers: new Map(),
      answeredCount: 0,
      startedAt: null,
      timeLimitSec: 2700,
      passScore: 60,
      result: null,
      active: false,
      error: null,
    })
  },
}))
