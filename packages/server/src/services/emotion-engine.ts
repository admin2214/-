import { getDrizzle, saveDb, schema } from '../db/index.js'
import { eq, and } from 'drizzle-orm'
import {
  getExamScene,
  getDateKey,
  getTimeOfDayScene,
  getExamCountdownPhase,
  getDaysSinceExam,
} from '@little-flower/shared'
import {
  FIRST_VISIT_NAME_PROMPT,
  PRE_EXAM_NIGHT,
  EXAM_MORNING_ENCOURAGE,
  EXAM_DAY_FLOWER,
  LATE_NIGHT_STUDY,
  EARLY_MORNING,
  DAILY_FIRST_VISIT,
  EXAM_COUNTDOWN_7D,
  EXAM_COUNTDOWN_3D,
  EXAM_COUNTDOWN_1D,
  POST_EXAM_CARE,
  CORRECT_MESSAGES,
  WRONG_MESSAGES,
  RANDOM_ENCOURAGEMENTS,
} from '@little-flower/shared'
import type { EmotionTrigger, QuizFeedback, AnimationType } from '@little-flower/shared'

const { userSettings, emotionLogs } = schema

function getUserSettings() {
  const db = getDrizzle()
  return db.select().from(userSettings).limit(1).get()
}

function hasTriggeredToday(triggerType: string): boolean {
  const db = getDrizzle()
  const dateKey = getDateKey()
  const existing = db.select()
    .from(emotionLogs)
    .where(and(eq(emotionLogs.triggerType, triggerType), eq(emotionLogs.dateKey, dateKey)))
    .get()
  return !!existing
}

export function logEmotionTrigger(triggerType: string) {
  const db = getDrizzle()
  const dateKey = getDateKey()
  try {
    db.insert(emotionLogs).values({
      triggerType,
      dateKey,
      acknowledged: 1,
    }).run()
    saveDb()
  } catch {
    // 唯一索引冲突 = 今天已触发，忽略
  }
}

/**
 * 检查情绪触发 — 按优先级顺序，每次只返回最高优先级的触发
 */
export function checkEmotion(): EmotionTrigger[] {
  const settings = getUserSettings()
  const triggers: EmotionTrigger[] = []

  // 【优先级 1】无姓名 → 首次访问引导
  if (!settings || !settings.name) {
    triggers.push({
      type: 'first_visit',
      message: '',
      animation: 'stars',
      modalTitle: FIRST_VISIT_NAME_PROMPT.modalTitle,
      modalBody: FIRST_VISIT_NAME_PROMPT.modalBody,
      buttonText: FIRST_VISIT_NAME_PROMPT.buttonText,
    })
    return triggers
  }

  const name = settings.name

  // 【优先级 2】深夜 (23:00-05:00) → 提醒休息
  if (getTimeOfDayScene() === 'late_night' && !hasTriggeredToday('late_night_study')) {
    triggers.push({
      type: 'late_night_study',
      message: LATE_NIGHT_STUDY.modalBody(name),
      animation: 'stars',
      modalTitle: LATE_NIGHT_STUDY.modalTitle,
      modalBody: LATE_NIGHT_STUDY.modalBody(name),
      buttonText: LATE_NIGHT_STUDY.buttonText,
    })
    return triggers
  }

  // 【优先级 3】清晨 (05:00-07:00) → 早安鼓励
  if (getTimeOfDayScene() === 'early_morning' && !hasTriggeredToday('early_morning')) {
    triggers.push({
      type: 'early_morning',
      message: EARLY_MORNING.modalBody(name),
      animation: 'stars',
      modalTitle: EARLY_MORNING.modalTitle,
      modalBody: EARLY_MORNING.modalBody(name),
      buttonText: EARLY_MORNING.buttonText,
    })
    return triggers
  }

  // 无考试时间 → 后续所有场景都无法判断，直接返回
  if (!settings.examTime) return triggers

  // 【优先级 4】每日首次问候 (07:00-23:00)
  if (!hasTriggeredToday('daily_first_visit')) {
    const todScene = getTimeOfDayScene()
    const dayVariant =
      todScene === 'morning' ? DAILY_FIRST_VISIT.morning :
      todScene === 'afternoon' ? DAILY_FIRST_VISIT.afternoon :
      DAILY_FIRST_VISIT.evening

    triggers.push({
      type: 'daily_first_visit',
      message: dayVariant.modalBody(name),
      animation: 'bounce',
      modalTitle: dayVariant.modalTitle,
      modalBody: dayVariant.modalBody(name),
      buttonText: dayVariant.buttonText,
    })
    return triggers
  }

  // 【优先级 5】考试倒计时 (7d > 3d > 1d)
  const countdown = getExamCountdownPhase(settings.examTime)
  if (countdown === '7d' && !hasTriggeredToday('exam_countdown_7d')) {
    triggers.push({
      type: 'exam_countdown_7d',
      message: EXAM_COUNTDOWN_7D.modalBody(name),
      animation: 'confetti',
      modalTitle: EXAM_COUNTDOWN_7D.modalTitle,
      modalBody: EXAM_COUNTDOWN_7D.modalBody(name),
      buttonText: EXAM_COUNTDOWN_7D.buttonText,
    })
    return triggers
  }
  if (countdown === '3d' && !hasTriggeredToday('exam_countdown_3d')) {
    triggers.push({
      type: 'exam_countdown_3d',
      message: EXAM_COUNTDOWN_3D.modalBody(name),
      animation: 'confetti',
      modalTitle: EXAM_COUNTDOWN_3D.modalTitle,
      modalBody: EXAM_COUNTDOWN_3D.modalBody(name),
      buttonText: EXAM_COUNTDOWN_3D.buttonText,
    })
    return triggers
  }
  if (countdown === '1d' && !hasTriggeredToday('exam_countdown_1d')) {
    triggers.push({
      type: 'exam_countdown_1d',
      message: EXAM_COUNTDOWN_1D.modalBody(name),
      animation: 'confetti',
      modalTitle: EXAM_COUNTDOWN_1D.modalTitle,
      modalBody: EXAM_COUNTDOWN_1D.modalBody(name),
      buttonText: EXAM_COUNTDOWN_1D.buttonText,
    })
    return triggers
  }

  // 【优先级 6-8】考试场景 (pre_exam_night / exam_morning / exam_now)
  const scene = getExamScene(settings.examTime)

  if (scene === 'pre_exam_night' && !hasTriggeredToday('pre_exam_night')) {
    triggers.push({
      type: 'pre_exam_night',
      message: PRE_EXAM_NIGHT.modalBody(name),
      animation: 'stars',
      modalTitle: PRE_EXAM_NIGHT.modalTitle,
      modalBody: PRE_EXAM_NIGHT.modalBody(name),
      buttonText: PRE_EXAM_NIGHT.buttonText,
    })
    return triggers
  }

  if (scene === 'exam_morning' && !hasTriggeredToday('exam_morning_encourage')) {
    triggers.push({
      type: 'exam_morning_encourage',
      message: EXAM_MORNING_ENCOURAGE.modalBody(name),
      animation: 'confetti',
      modalTitle: EXAM_MORNING_ENCOURAGE.modalTitle,
      modalBody: EXAM_MORNING_ENCOURAGE.modalBody(name),
      buttonText: EXAM_MORNING_ENCOURAGE.buttonText,
    })
    return triggers
  }

  if (scene === 'exam_now' && !hasTriggeredToday('exam_day_flower')) {
    triggers.push({
      type: 'exam_day_flower',
      message: EXAM_DAY_FLOWER.overlayText,
      animation: 'flower_rain',
      modalTitle: '',
      modalBody: EXAM_DAY_FLOWER.overlayText,
      buttonText: '谢谢你 🌸',
    })
    return triggers
  }

  // 【优先级 9】考后关怀 (考试后 1-3 天)
  const daysSince = getDaysSinceExam(settings.examTime)
  if (daysSince >= 1 && daysSince <= 3 && !hasTriggeredToday('post_exam_care')) {
    triggers.push({
      type: 'post_exam_care',
      message: POST_EXAM_CARE.modalBody(name),
      animation: 'stars',
      modalTitle: POST_EXAM_CARE.modalTitle,
      modalBody: POST_EXAM_CARE.modalBody(name),
      buttonText: POST_EXAM_CARE.buttonText,
    })
    return triggers
  }

  return triggers
}

/**
 * 获取答题情绪反馈
 */
export function getQuizFeedback(isCorrect: boolean, streak: number): QuizFeedback {
  if (isCorrect) {
    const milestones = Object.keys(CORRECT_MESSAGES).map(Number).sort((a, b) => b - a)
    for (const m of milestones) {
      if (streak >= m) {
        const animation: AnimationType =
          streak >= 10 ? 'confetti' :
          streak >= 5 ? 'sparkle' :
          streak >= 3 ? 'bounce' : 'bounce'
        return { message: CORRECT_MESSAGES[m], animation }
      }
    }
    const idx = Math.floor(Math.random() * RANDOM_ENCOURAGEMENTS.length)
    return { message: RANDOM_ENCOURAGEMENTS[idx], animation: 'bounce' }
  }

  const milestones = Object.keys(WRONG_MESSAGES).map(Number).sort((a, b) => b - a)
  for (const m of milestones) {
    if (streak >= m) {
      return { message: WRONG_MESSAGES[m], animation: 'shake' }
    }
  }
  return { message: WRONG_MESSAGES[1], animation: 'shake' }
}
