import { apiPost } from './client'

export async function submitAnswer(questionId: number, userAnswer: string, mode: 'normal' | 'exam' = 'normal') {
  return apiPost<{
    isCorrect: boolean
    correctAnswer: string
    explanation: string
    errorCount: number
  }>('/quiz/answer', { questionId, userAnswer, mode })
}
