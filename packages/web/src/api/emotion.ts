import { apiGet, apiPost } from './client'
import type { EmotionTrigger, QuizFeedback } from '@little-flower/shared'

export async function checkEmotion(): Promise<{ triggers: EmotionTrigger[] }> {
  return apiGet('/emotion/check')
}

export async function acknowledgeEmotion(triggerType: string): Promise<void> {
  return apiPost('/emotion/acknowledge', { triggerType })
}

export async function getQuizFeedback(isCorrect: boolean, streak: number): Promise<QuizFeedback> {
  return apiPost('/emotion/quiz-feedback', { isCorrect, streak })
}
