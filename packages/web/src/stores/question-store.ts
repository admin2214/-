import { create } from 'zustand'
import type { Question } from '@little-flower/shared'
import { getQuestions, getQuestionBySort } from '@/api/banks'

/** 单道题的答题记录 */
interface QuestionRecord {
  selectedAnswer: string | null
  submitted: boolean
  isCorrect: boolean | null
  correctAnswer: string
  explanation: string
}

/** 初始的空记录 */
const EMPTY_RECORD: QuestionRecord = {
  selectedAnswer: null,
  submitted: false,
  isCorrect: null,
  correctAnswer: '',
  explanation: '',
}

interface QuestionState {
  questions: Question[]
  currentIndex: number
  total: number
  bankId: number | null
  /** 每道题的答题记录，key 为 question.id */
  records: Record<number, QuestionRecord>
  /** 连续答对次数 */
  correctStreak: number
  /** 练习风格：exam=做题模式, review=背题模式 */
  style: 'exam' | 'review'
  /** 出题方式 */
  mode: 'sequential' | 'random'
  /** 加载错误 */
  error: string | null

  // 便捷访问当前题目状态（从 records 派生）
  selectedAnswer: string | null
  submitted: boolean
  isCorrect: boolean | null
  correctAnswer: string
  explanation: string

  loadQuestions: (bankId: number) => Promise<void>
  /** 从外部数据初始化（从 PracticeSetupPage 传来的题目） */
  initFromQuestions: (questions: Question[], opts?: { style?: string; mode?: string }) => void
  selectAnswer: (answer: string) => void
  submitAnswer: (result: { isCorrect: boolean; correctAnswer: string; explanation: string }) => void
  goNext: () => void
  goPrev: () => void
  jumpTo: (index: number) => void
  goToQuestion: (bankId: number, sortOrder: number) => Promise<void>
  reset: () => void
}

/** 从 records 中读取当前题目的状态 */
function getCurrentRecord(state: QuestionState): QuestionRecord {
  const q = state.questions[state.currentIndex]
  if (!q) return EMPTY_RECORD
  return state.records[q.id] || EMPTY_RECORD
}

export const useQuestionStore = create<QuestionState>((set, get) => ({
  questions: [],
  currentIndex: 0,
  total: 0,
  bankId: null,
  records: {},
  correctStreak: 0,
  style: 'exam',
  mode: 'sequential',
  selectedAnswer: null,
  submitted: false,
  isCorrect: null,
  correctAnswer: '',
  explanation: '',
  error: null,

  loadQuestions: async (bankId: number) => {
    try {
      set({ error: null })
      const { questions, total } = await getQuestions(bankId)
      set({
        questions,
        total,
        bankId,
        currentIndex: 0,
        records: {},
        style: 'exam',
        mode: 'sequential',
        selectedAnswer: null,
        submitted: false,
        isCorrect: null,
        correctAnswer: '',
        explanation: '',
      })
    } catch (e) {
      set({ error: (e as Error).message || '加载题目失败' })
    }
  },

  initFromQuestions: (questions, opts) => {
    set({
      questions,
      total: questions.length,
      bankId: questions[0]?.bankId || null,
      currentIndex: 0,
      records: {},
      style: (opts?.style as 'exam' | 'review') || 'exam',
      mode: (opts?.mode as 'sequential' | 'random') || 'sequential',
      selectedAnswer: null,
      submitted: false,
      isCorrect: null,
      correctAnswer: '',
      explanation: '',
      correctStreak: 0,
    })
  },

  selectAnswer: (answer: string) => {
    const state = get()
    const q = state.questions[state.currentIndex]
    if (!q) return
    const record = state.records[q.id]
    if (record?.submitted) return // 已提交后不能改

    set({
      records: { ...state.records, [q.id]: { ...(record || EMPTY_RECORD), selectedAnswer: answer } },
      selectedAnswer: answer,
    })
  },

  submitAnswer: (result) => {
    const state = get()
    const q = state.questions[state.currentIndex]
    if (!q) return

    const newRecord: QuestionRecord = {
      selectedAnswer: state.selectedAnswer,
      submitted: true,
      isCorrect: result.isCorrect,
      correctAnswer: result.correctAnswer,
      explanation: result.explanation,
    }

    set({
      records: { ...state.records, [q.id]: newRecord },
      submitted: true,
      isCorrect: result.isCorrect,
      correctAnswer: result.correctAnswer,
      explanation: result.explanation,
      correctStreak: result.isCorrect ? state.correctStreak + 1 : 0,
    })
  },

  goNext: () => {
    const state = get()
    if (state.currentIndex >= state.total - 1) return

    const nextIndex = state.currentIndex + 1
    const nextQ = state.questions[nextIndex]
    const nextRecord = nextQ ? state.records[nextQ.id] || EMPTY_RECORD : EMPTY_RECORD

    set({
      currentIndex: nextIndex,
      selectedAnswer: nextRecord.selectedAnswer,
      submitted: nextRecord.submitted,
      isCorrect: nextRecord.isCorrect,
      correctAnswer: nextRecord.correctAnswer,
      explanation: nextRecord.explanation,
    })
  },

  goPrev: () => {
    const state = get()
    if (state.currentIndex <= 0) return

    const prevIndex = state.currentIndex - 1
    const prevQ = state.questions[prevIndex]
    const prevRecord = prevQ ? state.records[prevQ.id] || EMPTY_RECORD : EMPTY_RECORD

    set({
      currentIndex: prevIndex,
      selectedAnswer: prevRecord.selectedAnswer,
      submitted: prevRecord.submitted,
      isCorrect: prevRecord.isCorrect,
      correctAnswer: prevRecord.correctAnswer,
      explanation: prevRecord.explanation,
    })
  },

  jumpTo: (index: number) => {
    const state = get()
    if (index < 0 || index >= state.total) return

    const targetQ = state.questions[index]
    const targetRecord = targetQ ? state.records[targetQ.id] || EMPTY_RECORD : EMPTY_RECORD

    set({
      currentIndex: index,
      selectedAnswer: targetRecord.selectedAnswer,
      submitted: targetRecord.submitted,
      isCorrect: targetRecord.isCorrect,
      correctAnswer: targetRecord.correctAnswer,
      explanation: targetRecord.explanation,
    })
  },

  goToQuestion: async (bankId: number, sortOrder: number) => {
    const { question } = await getQuestionBySort(bankId, sortOrder)
    const record = question ? get().records[question.id] || EMPTY_RECORD : EMPTY_RECORD
    set({
      questions: [question],
      currentIndex: 0,
      total: 1,
      bankId,
      selectedAnswer: record.selectedAnswer,
      submitted: record.submitted,
      isCorrect: record.isCorrect,
      correctAnswer: record.correctAnswer,
      explanation: record.explanation,
    })
  },

  reset: () => {
    set({
      questions: [],
      currentIndex: 0,
      total: 0,
      bankId: null,
      records: {},
      selectedAnswer: null,
      submitted: false,
      isCorrect: null,
      correctAnswer: '',
      explanation: '',
      correctStreak: 0,
      error: null,
    })
  },
}))
