import { create } from 'zustand'
import type { EmotionTrigger, QuizFeedback, AnimationType } from '@little-flower/shared'
import { checkEmotion, acknowledgeEmotion, getQuizFeedback } from '@/api/emotion'
import { STUDY_REMINDER, DAILY_MILESTONE } from '@little-flower/shared'
import { getDateKey } from '@little-flower/shared'

interface BreakReminder {
  message: string
  animation: AnimationType
}

interface EmotionState {
  /** 待弹出的情绪触发 */
  pendingTrigger: EmotionTrigger | null
  /** 答题反馈 */
  quizFeedback: QuizFeedback | null
  /** 是否显示小红花全屏 */
  showFlowerRain: boolean
  /** API 连接是否失败 */
  connectionError: boolean

  // 学习时长追踪
  studyStartTime: number | null
  totalStudyTimeMs: number
  breakReminder: BreakReminder | null

  // 每日统计
  dailyCorrectCount: number
  dailyMilestoneFired: Set<number>
  todayDateKey: string

  // 内部计时器引用
  _studyTimerInterval: ReturnType<typeof setInterval> | null

  check: () => Promise<void>
  acknowledge: (type: string) => Promise<void>
  fetchQuizFeedback: (isCorrect: boolean, streak: number) => Promise<void>
  clearQuizFeedback: () => void
  setShowFlowerRain: (show: boolean) => void

  // 学习时长
  startStudyTimer: () => void
  stopStudyTimer: () => void
  resetStudyTimer: () => void

  // 每日统计
  incrementDailyCorrect: () => void
  clearBreakReminder: () => void

  // 清理
  _ensureDateReset: () => void
}

export const useEmotionStore = create<EmotionState>((set, get) => ({
  pendingTrigger: null,
  quizFeedback: null,
  showFlowerRain: false,
  connectionError: false,

  studyStartTime: null,
  totalStudyTimeMs: 0,
  breakReminder: null,

  dailyCorrectCount: 0,
  dailyMilestoneFired: new Set(),
  todayDateKey: getDateKey(),

  _studyTimerInterval: null,

  // ──────────── 日期重置检查 ────────────
  _ensureDateReset: () => {
    const currentKey = getDateKey()
    const { todayDateKey } = get()
    if (currentKey !== todayDateKey) {
      set({
        todayDateKey: currentKey,
        dailyCorrectCount: 0,
        dailyMilestoneFired: new Set(),
        totalStudyTimeMs: 0,
      })
    }
  },

  // ──────────── 情绪检测 ────────────
  check: async () => {
    try {
      const { triggers } = await checkEmotion()
      set({ connectionError: false })

      // 日期切换时重置每日状态
      get()._ensureDateReset()

      if (triggers.length > 0) {
        const first = triggers[0]
        if (first.type === 'exam_day_flower') {
          set({ showFlowerRain: true, pendingTrigger: first })
        } else {
          set({ pendingTrigger: first })
        }
      }
    } catch {
      // 连接失败，标记但不中断使用
      set({ connectionError: true })
    }
  },

  acknowledge: async (type: string) => {
    try {
      await acknowledgeEmotion(type)
    } catch {
      // 静默失败
    }
    set({ pendingTrigger: null })
  },

  // ──────────── 答题反馈 ────────────
  fetchQuizFeedback: async (isCorrect: boolean, streak: number) => {
    try {
      const feedback = await getQuizFeedback(isCorrect, streak)
      set({ quizFeedback: feedback })
    } catch {
      // 静默失败
    }
  },

  clearQuizFeedback: () => set({ quizFeedback: null }),

  setShowFlowerRain: (show: boolean) => set({ showFlowerRain: show }),

  // ──────────── 学习时长追踪 ────────────
  startStudyTimer: () => {
    const state = get()
    state._ensureDateReset()

    // 清除旧计时器
    if (state._studyTimerInterval) {
      clearInterval(state._studyTimerInterval)
    }

    const startTime = Date.now()
    set({ studyStartTime: startTime })

    // 每 30 秒检查一次学习时长
    const interval = setInterval(() => {
      const current = get()
      if (!current.studyStartTime) return

      const elapsed = current.totalStudyTimeMs + (Date.now() - current.studyStartTime)
      const elapsedMin = Math.floor(elapsed / 60000)

      // 学习时长提醒
      if (elapsedMin >= 60 && !current.breakReminder) {
        set({
          breakReminder: {
            message: STUDY_REMINDER[60].message,
            animation: STUDY_REMINDER[60].animation,
          },
        })
      } else if (elapsedMin >= 30 && !current.breakReminder) {
        set({
          breakReminder: {
            message: STUDY_REMINDER[30].message,
            animation: STUDY_REMINDER[30].animation,
          },
        })
      }
    }, 30_000)

    set({ _studyTimerInterval: interval })
  },

  stopStudyTimer: () => {
    const state = get()
    if (state._studyTimerInterval) {
      clearInterval(state._studyTimerInterval)
    }
    if (state.studyStartTime) {
      const elapsed = Date.now() - state.studyStartTime
      set({
        totalStudyTimeMs: state.totalStudyTimeMs + elapsed,
        studyStartTime: null,
        _studyTimerInterval: null,
      })
    } else {
      set({ _studyTimerInterval: null })
    }
  },

  resetStudyTimer: () => {
    const state = get()
    if (state._studyTimerInterval) {
      clearInterval(state._studyTimerInterval)
    }
    set({
      studyStartTime: null,
      totalStudyTimeMs: 0,
      breakReminder: null,
      _studyTimerInterval: null,
    })
  },

  clearBreakReminder: () => set({ breakReminder: null }),

  // ──────────── 每日统计 ────────────
  incrementDailyCorrect: () => {
    const state = get()
    state._ensureDateReset()

    const newCount = state.dailyCorrectCount + 1
    const newFired = new Set(state.dailyMilestoneFired)

    // 检查每日里程碑
    const milestones = Object.keys(DAILY_MILESTONE).map(Number).sort((a, b) => a - b)
    let feedback: QuizFeedback | null = null

    for (const m of milestones) {
      if (newCount >= m && !newFired.has(m)) {
        newFired.add(m)
        feedback = {
          message: DAILY_MILESTONE[m].message,
          animation: DAILY_MILESTONE[m].animation,
        }
        break // 一次只触发一个里程碑
      }
    }

    set({
      dailyCorrectCount: newCount,
      dailyMilestoneFired: newFired,
      ...(feedback ? { quizFeedback: feedback } : {}),
    })
  },
}))
