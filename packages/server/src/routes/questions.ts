import type { FastifyInstance } from 'fastify'
import { getDrizzle, saveDb, schema } from '../db/index.js'
import { getQuestionsByBank, getQuestion, getQuestionBySort } from '../services/question-bank.js'
import { eq, sql } from 'drizzle-orm'

const { answerRecords, errorBook } = schema

export async function questionRoutes(app: FastifyInstance) {
  app.get('/api/banks/:bankId/questions', async (req) => {
    const { bankId } = req.params as { bankId: string }
    const questions = getQuestionsByBank(Number(bankId))
    return { questions, total: questions.length }
  })

  app.get('/api/quiz/:bankId/question/:sortOrder', async (req, reply) => {
    const { bankId, sortOrder } = req.params as { bankId: string; sortOrder: string }
    const question = getQuestionBySort(Number(bankId), Number(sortOrder))
    if (!question) {
      return reply.status(404).send({ error: '题目不存在' })
    }
    return { question }
  })

  app.post('/api/quiz/answer', async (req, reply) => {
    const db = getDrizzle()
    const { questionId, userAnswer, mode = 'normal' } = req.body as {
      questionId: number
      userAnswer: string
      mode?: 'normal' | 'exam'
    }

    const question = getQuestion(questionId)
    if (!question) {
      return reply.status(404).send({ error: '题目不存在' })
    }

    const isCorrect = userAnswer.trim().toUpperCase() === question.correctAnswer.trim().toUpperCase()

    db.insert(answerRecords).values({
      questionId,
      userAnswer,
      isCorrect: isCorrect ? 1 : 0,
      mode,
    }).run()

    let currentErrorCount = 0

    if (!isCorrect) {
      const existing = db.select().from(errorBook).where(eq(errorBook.questionId, questionId)).get()
      if (existing) {
        const newCount = existing.errorCount + 1
        db.update(errorBook).set({
          errorCount: newCount,
          lastWrongAt: sql`(datetime('now'))`,
          updatedAt: sql`(datetime('now'))`,
          mastered: 0,
        }).where(eq(errorBook.id, existing.id)).run()
        currentErrorCount = newCount
      } else {
        db.insert(errorBook).values({
          questionId,
          errorCount: 1,
          mastered: 0,
        }).run()
        currentErrorCount = 1
      }
    }

    saveDb()

    return {
      isCorrect,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      errorCount: currentErrorCount,
    }
  })
}
