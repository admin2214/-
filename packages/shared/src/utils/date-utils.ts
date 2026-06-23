import { differenceInDays, differenceInHours, parseISO, isAfter, isBefore, startOfDay, setHours } from 'date-fns'

/** 时段类型 */
export type TimeOfDayScene = 'late_night' | 'early_morning' | 'morning' | 'afternoon' | 'evening'

/** 考试倒计时阶段 */
export type CountdownPhase = '7d' | '3d' | '1d' | 'none'

/**
 * 获取当前时段场景
 */
export function getTimeOfDayScene(): TimeOfDayScene {
  const hour = new Date().getHours()
  if (hour >= 23 || hour < 5) return 'late_night'       // 23:00-04:59
  if (hour >= 5 && hour < 7) return 'early_morning'     // 05:00-06:59
  if (hour >= 7 && hour < 12) return 'morning'          // 07:00-11:59
  if (hour >= 12 && hour < 18) return 'afternoon'       // 12:00-17:59
  return 'evening'                                       // 18:00-22:59
}

/**
 * 判断当前时间相对于考试时间的场景
 * @returns 'pre_exam_night' | 'exam_morning' | 'exam_now' | 'normal'
 */
export function getExamScene(examTime: string): 'pre_exam_night' | 'exam_morning' | 'exam_now' | 'normal' {
  const now = new Date()
  const exam = parseISO(examTime)
  const examDay = startOfDay(exam)
  const examMorning = setHours(examDay, 7) // 考试当天早上 7 点

  // 考试当天考试时间之后 → 撒花
  if (isAfter(now, exam)) {
    return 'exam_now'
  }

  // 考试当天 7:00 到考试时间 → 早上鼓励
  if (isAfter(now, examMorning) && isBefore(now, exam)) {
    return 'exam_morning'
  }

  // 考前晚 18:00 之后，且不是考当天 → 考前晚鼓励（窗口扩大，原来从 00:00 开始太窄）
  const preExamNightStart = setHours(
    new Date(examDay.getTime() - 24 * 60 * 60 * 1000),
    18, // 前一天晚上 6 点
  )
  if (isAfter(now, preExamNightStart) && isBefore(now, examMorning)) {
    return 'pre_exam_night'
  }

  return 'normal'
}

/**
 * 获取考试倒计时阶段
 */
export function getExamCountdownPhase(examTime: string): CountdownPhase {
  const days = getDaysUntilExam(examTime)
  if (days < 0) return 'none'  // 考试已过去
  if (days <= 1) return '1d'
  if (days <= 3) return '3d'
  if (days <= 7) return '7d'
  return 'none'
}

/**
 * 距考试还有多少天
 */
export function getDaysUntilExam(examTime: string): number {
  const now = new Date()
  const exam = parseISO(examTime)
  return differenceInDays(exam, now)
}

/**
 * 距考试还有多少小时
 */
export function getHoursUntilExam(examTime: string): number {
  const now = new Date()
  const exam = parseISO(examTime)
  return differenceInHours(exam, now)
}

/**
 * 考试已经过去多少天
 */
export function getDaysSinceExam(examTime: string): number {
  const now = new Date()
  const exam = parseISO(examTime)
  return differenceInDays(now, exam)
}

/**
 * 格式化日期为 YYYY-MM-DD（用于 emotion_logs 去重 key）
 */
export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
