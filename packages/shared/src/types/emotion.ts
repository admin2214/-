/** 情绪触发类型 */
export type EmotionTriggerType =
  | 'first_visit'
  | 'pre_exam_night'
  | 'exam_morning_encourage'
  | 'exam_day_flower'

/** 动画类型 */
export type AnimationType =
  | 'none'
  | 'flower_rain'
  | 'confetti'
  | 'stars'
  | 'sparkle'
  | 'shake'
  | 'bounce'

/** 情绪触发结果 */
export interface EmotionTrigger {
  type: EmotionTriggerType
  message: string
  animation: AnimationType
  modalTitle: string
  modalBody: string
  buttonText: string
}

/** 答题情绪反馈 */
export interface QuizFeedback {
  message: string
  animation: AnimationType
}
