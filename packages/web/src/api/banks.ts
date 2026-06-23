import { apiGet, apiPost, apiDelete, apiUpload } from './client'
import type { QuestionBank, Question, UploadPreview, PracticeOptions } from '@little-flower/shared'

export async function uploadPreview(file: File): Promise<UploadPreview> {
  const fd = new FormData()
  fd.append('file', file)
  return apiUpload('/banks/upload', fd)
}

export async function uploadWithAnswer(file: File, answerFile: File): Promise<UploadPreview> {
  const fd = new FormData()
  fd.append('file', file)
  fd.append('answerFile', answerFile)
  return apiUpload('/banks/upload-with-answer', fd)
}

export async function confirmUpload(name: string, questions: any[]): Promise<{ bankId: number }> {
  return apiPost('/banks/confirm', { name, questions })
}

export async function getBanks(): Promise<{ banks: QuestionBank[] }> {
  return apiGet('/banks')
}

export async function deleteBank(id: number): Promise<void> {
  return apiDelete(`/banks/${id}`)
}

export async function getQuestions(bankId: number): Promise<{ questions: Question[]; total: number }> {
  return apiGet(`/banks/${bankId}/questions`)
}

export async function getQuestionBySort(bankId: number, sortOrder: number): Promise<{ question: Question }> {
  return apiGet(`/quiz/${bankId}/question/${sortOrder}`)
}

export async function startPractice(bankId: number, options: PracticeOptions): Promise<{
  sessionId: number
  questions: Question[]
  total: number
  style: string
  mode: string
}> {
  return apiPost(`/practice/${bankId}/start`, options)
}
