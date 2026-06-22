import { getDrizzle, saveDb, schema } from '../db/index.js'
import { eq, and } from 'drizzle-orm'
import { getExamScene, getDateKey } from '@little-flower/shared'
import {
  PRE_EXAM_NIGHT,
  EXAM_MORNING_ENCOURAGE,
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

export function checkEmotion(): EmotionTrigger[] {
  const settings = getUserSettings()
  const triggers: EmotionTrigger[] = []

  if (!settings || !settings.name) {
    triggers.push({
      type: 'first_visit',
      message: '',
      animation: 'stars',
      modalTitle: '欢迎来到小花刷题 🌸',
      modalBody: '输入您的姓名或昵称，只是为了告诉您——\n当您从现在开始，在努力的这条路上，\n您将不再是一个人，我会一直陪着您！\n\n您的信息完全保存在本地，绝对安全。',
      buttonText: '嗯！一起加油吧 💪',
    })
    return triggers
  }

  if (!settings.examTime) return triggers

  const scene = getExamScene(settings.examTime)

  if (scene === 'pre_exam_night' && !hasTriggeredToday('pre_exam_night')) {
    triggers.push({
      type: 'pre_exam_night',
      message: PRE_EXAM_NIGHT.modalBody(settings.name),
      animation: 'stars',
      modalTitle: PRE_EXAM_NIGHT.modalTitle,
      modalBody: PRE_EXAM_NIGHT.modalBody(settings.name),
      buttonText: PRE_EXAM_NIGHT.buttonText,
    })
  } else if (scene === 'exam_morning' && !hasTriggeredToday('exam_morning_encourage')) {
    triggers.push({
      type: 'exam_morning_encourage',
      message: EXAM_MORNING_ENCOURAGE.modalBody(settings.name),
      animation: 'confetti',
      modalTitle: EXAM_MORNING_ENCOURAGE.modalTitle,
      modalBody: EXAM_MORNING_ENCOURAGE.modalBody(settings.name),
      buttonText: EXAM_MORNING_ENCOURAGE.buttonText,
    })
  } else if (scene === 'exam_now' && !hasTriggeredToday('exam_day_flower')) {
    triggers.push({
      type: 'exam_day_flower',
      message: '送你一朵小红花 🌸',
      animation: 'flower_rain',
      modalTitle: '',
      modalBody: '送你一朵小红花 🌸',
      buttonText: '谢谢你 🌸',
    })
  }

  return triggers
}

export function getQuizFeedback(isCorrect: boolean, streak: number): QuizFeedback {
  if (isCorrect) {
    const milestones = Object.keys(CORRECT_MESSAGES).map(Number).sort((a, b) => b - a)
    for (const m of milestones) {
      if (streak >= m) {
        const animation: AnimationType = streak >= 5 ? 'confetti' : streak >= 3 ? 'sparkle' : 'bounce'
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
