import { getDrizzle, saveDb, schema } from '../db/index.js'
import { eq, asc, and, inArray } from 'drizzle-orm'
import type { ParsedQuestion } from '@little-flower/shared'

const { questionBanks, questions } = schema

/** 去除题干中自带的答案标记，如 "企业物流的最大难点是（C）" → "企业物流的最大难点是（）" */
function cleanQuestionText(text: string): string {
  return text.replace(/[（(]\s*[A-Da-d]\s*[）)]/g, '（）')
}

/** 创建题库并批量插入题目 */
export function createQuestionBank(name: string, parsedQuestions: ParsedQuestion[]) {
  const db = getDrizzle()

  // 创建题库
  const bank = db.insert(questionBanks).values({
    name,
    questionCount: parsedQuestions.length,
  }).returning().get()

  // 批量插入题目
  for (let i = 0; i < parsedQuestions.length; i++) {
    const q = parsedQuestions[i]
    db.insert(questions).values({
      bankId: bank.id,
      sortOrder: i + 1,
      questionText: q.questionText,
      questionType: q.questionType,
      options: JSON.stringify(q.options),
      correctAnswer: q.correctAnswer,
      explanation: q.explanation || '',
      tags: JSON.stringify([]),
    }).run()
  }

  saveDb()
  return bank
}

/** 获取题库列表 */
export function getQuestionBanks() {
  const db = getDrizzle()
  return db.select().from(questionBanks).orderBy(asc(questionBanks.createdAt)).all()
}

/** 获取单个题库 */
export function getQuestionBank(id: number) {
  const db = getDrizzle()
  return db.select().from(questionBanks).where(eq(questionBanks.id, id)).get()
}

/** 删除题库 */
export function deleteQuestionBank(id: number) {
  const db = getDrizzle()
  db.delete(questionBanks).where(eq(questionBanks.id, id)).run()
  saveDb()
}

/** 获取题库下的所有题目 */
export function getQuestionsByBank(bankId: number) {
  const db = getDrizzle()
  const rows = db.select()
    .from(questions)
    .where(eq(questions.bankId, bankId))
    .orderBy(asc(questions.sortOrder))
    .all()

  return rows.map(row => ({
    ...row,
    questionText: cleanQuestionText(row.questionText as string),
    options: JSON.parse(row.options as string) as string[],
    tags: JSON.parse(row.tags as string) as string[],
  }))
}

/** 获取题库下所有题目的 ID（轻量查询，用于随机抽题） */
export function getQuestionIdsByBank(bankId: number): number[] {
  const db = getDrizzle()
  const rows = db.select({ id: questions.id })
    .from(questions)
    .where(eq(questions.bankId, bankId))
    .all()
  return rows.map(r => r.id)
}

/** 根据 ID 列表批量获取题目 */
export function getQuestionsByIds(ids: number[]) {
  if (ids.length === 0) return []
  const db = getDrizzle()
  const rows = db.select()
    .from(questions)
    .where(inArray(questions.id, ids))
    .all()

  return rows.map(row => ({
    ...row,
    questionText: cleanQuestionText(row.questionText as string),
    options: JSON.parse(row.options as string) as string[],
    tags: JSON.parse(row.tags as string) as string[],
  }))
}

/** 获取单道题 */
export function getQuestion(id: number) {
  const db = getDrizzle()
  const row = db.select().from(questions).where(eq(questions.id, id)).get()
  if (!row) return null
  return {
    ...row,
    questionText: cleanQuestionText(row.questionText as string),
    options: JSON.parse(row.options as string) as string[],
    tags: JSON.parse(row.tags as string) as string[],
  }
}

/** 按题库和排序号获取题目 */
export function getQuestionBySort(bankId: number, sortOrder: number) {
  const db = getDrizzle()
  const row = db.select()
    .from(questions)
    .where(and(eq(questions.bankId, bankId), eq(questions.sortOrder, sortOrder)))
    .get()
  if (!row) return null
  return {
    ...row,
    questionText: cleanQuestionText(row.questionText as string),
    options: JSON.parse(row.options as string) as string[],
    tags: JSON.parse(row.tags as string) as string[],
  }
}
