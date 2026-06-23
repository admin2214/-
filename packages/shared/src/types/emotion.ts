/** 情绪触发类型 */
export type EmotionTriggerType =
  | 'first_visit'
  | 'pre_exam_night'
  | 'exam_morning_encourage'
  | 'exam_day_flower'
  // 每日时间场景
  | 'late_night_study'
  | 'early_morning'
  | 'daily_first_visit'
  // 考试倒计时
  | 'exam_countdown_7d'
  | 'exam_countdown_3d'
  | 'exam_countdown_1d'
  // 考后关怀
  | 'post_exam_care'
  // 客户端触发的
  | 'study_duration_30min'
  | 'study_duration_60min'
  | 'daily_milestone_50'
  | 'daily_milestone_100'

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
