import { apiGet, apiPost } from './client'
import type { StartExamResponse, SubmitExamResponse, ExamRecord } from '@little-flower/shared'

export async function startExam(bankId: number): Promise<StartExamResponse> {
  return apiPost(`/exam/${bankId}/start`)
}

export async function submitExamAnswer(examId: number, questionId: number, userAnswer: string, sortOrder: number) {
  return apiPost<{ isCorrect: boolean; correctAnswer: string }>(`/exam/${examId}/answer`, {
    questionId,
    userAnswer,
    sortOrder,
  })
}

export async function submitExam(examId: number): Promise<SubmitExamResponse> {
  return apiPost(`/exam/${examId}/submit`)
}

export async function getExamHistory(): Promise<{ exams: ExamRecord[] }> {
  return apiGet('/exams')
}
