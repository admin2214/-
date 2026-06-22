import { differenceInDays, differenceInHours, parseISO, isAfter, isBefore, startOfDay, setHours } from 'date-fns'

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

  // 考试前一天的 00:00 之后，且不是考当天 → 考前晚鼓励
  const preExamDay = new Date(examDay)
  preExamDay.setDate(preExamDay.getDate() - 1)
  if (isAfter(now, preExamDay) && isBefore(now, examMorning)) {
    return 'pre_exam_night'
  }

  return 'normal'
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
 * 格式化日期为 YYYY-MM-DD（用于 emotion_logs 去重 key）
 */
export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
