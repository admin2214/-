import { create } from 'zustand'
import type { EmotionTrigger, QuizFeedback } from '@little-flower/shared'
import { checkEmotion, acknowledgeEmotion, getQuizFeedback } from '@/api/emotion'

interface EmotionState {
  /** 待弹出的情绪触发 */
  pendingTrigger: EmotionTrigger | null
  /** 答题反馈 */
  quizFeedback: QuizFeedback | null
  /** 是否显示小红花全屏 */
  showFlowerRain: boolean

  check: () => Promise<void>
  acknowledge: (type: string) => Promise<void>
  fetchQuizFeedback: (isCorrect: boolean, streak: number) => Promise<void>
  clearQuizFeedback: () => void
  setShowFlowerRain: (show: boolean) => void
}

export const useEmotionStore = create<EmotionState>((set) => ({
  pendingTrigger: null,
  quizFeedback: null,
  showFlowerRain: false,

  check: async () => {
    try {
      const { triggers } = await checkEmotion()
      if (triggers.length > 0) {
        const first = triggers[0]
        if (first.type === 'exam_day_flower') {
          set({ showFlowerRain: true, pendingTrigger: first })
        } else {
          set({ pendingTrigger: first })
        }
      }
    } catch {
      // 静默失败，不影响使用
    }
  },

  acknowledge: async (type: string) => {
    await acknowledgeEmotion(type)
    set({ pendingTrigger: null })
  },

  fetchQuizFeedback: async (isCorrect: boolean, streak: number) => {
    try {
      const feedback = await getQuizFeedback(isCorrect, streak)
      set({ quizFeedback: feedback })
    } catch {
      // ignore
    }
  },

  clearQuizFeedback: () => set({ quizFeedback: null }),

  setShowFlowerRain: (show: boolean) => set({ showFlowerRain: show }),
}))
