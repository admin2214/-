import { create } from 'zustand'
import type { Question } from '@little-flower/shared'
import { getQuestions, getQuestionBySort } from '@/api/banks'

interface QuestionState {
  questions: Question[]
  currentIndex: number
  total: number
  bankId: number | null
  /** 选中的选项 */
  selectedAnswer: string | null
  /** 是否已提交当前题 */
  submitted: boolean
  /** 当前题是否正确 */
  isCorrect: boolean | null
  /** 正确答案 */
  correctAnswer: string
  /** 解析 */
  explanation: string
  /** 连续答对次数 */
  correctStreak: number

  loadQuestions: (bankId: number) => Promise<void>
  selectAnswer: (answer: string) => void
  submitAnswer: (result: { isCorrect: boolean; correctAnswer: string; explanation: string }) => void
  goNext: () => void
  goPrev: () => void
  jumpTo: (index: number) => void
  goToQuestion: (bankId: number, sortOrder: number) => Promise<void>
  reset: () => void
}

export const useQuestionStore = create<QuestionState>((set, get) => ({
  questions: [],
  currentIndex: 0,
  total: 0,
  bankId: null,
  selectedAnswer: null,
  submitted: false,
  isCorrect: null,
  correctAnswer: '',
  explanation: '',
  correctStreak: 0,

  loadQuestions: async (bankId: number) => {
    const { questions, total } = await getQuestions(bankId)
    set({
      questions,
      total,
      bankId,
      currentIndex: 0,
      selectedAnswer: null,
      submitted: false,
      isCorrect: null,
      correctAnswer: '',
      explanation: '',
    })
  },

  selectAnswer: (answer: string) => {
    const { submitted } = get()
    if (submitted) return // 已提交后不能改
    set({ selectedAnswer: answer })
  },

  submitAnswer: (result) => {
    set({
      submitted: true,
      isCorrect: result.isCorrect,
      correctAnswer: result.correctAnswer,
      explanation: result.explanation,
      correctStreak: result.isCorrect ? get().correctStreak + 1 : 0,
    })
  },

  goNext: () => {
    const { currentIndex, total } = get()
    if (currentIndex < total - 1) {
      set({
        currentIndex: currentIndex + 1,
        selectedAnswer: null,
        submitted: false,
        isCorrect: null,
        correctAnswer: '',
        explanation: '',
      })
    }
  },

  goPrev: () => {
    const { currentIndex } = get()
    if (currentIndex > 0) {
      set({
        currentIndex: currentIndex - 1,
        selectedAnswer: null,
        submitted: false,
        isCorrect: null,
        correctAnswer: '',
        explanation: '',
      })
    }
  },

  jumpTo: (index: number) => {
    const { total } = get()
    if (index >= 0 && index < total) {
      set({
        currentIndex: index,
        selectedAnswer: null,
        submitted: false,
        isCorrect: null,
        correctAnswer: '',
        explanation: '',
      })
    }
  },

  goToQuestion: async (bankId: number, sortOrder: number) => {
    const { question } = await getQuestionBySort(bankId, sortOrder)
    set({
      questions: [question],
      currentIndex: 0,
      total: 1,
      bankId,
      selectedAnswer: null,
      submitted: false,
      isCorrect: null,
      correctAnswer: '',
      explanation: '',
    })
  },

  reset: () => {
    set({
      questions: [],
      currentIndex: 0,
      total: 0,
      bankId: null,
      selectedAnswer: null,
      submitted: false,
      isCorrect: null,
      correctAnswer: '',
      explanation: '',
      correctStreak: 0,
    })
  },
}))
