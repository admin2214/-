import type { FastifyInstance } from 'fastify'
import { getDrizzle, saveDb, schema } from '../db/index.js'
import { generateExamQuestions } from '../services/exam-generator.js'
import { getQuestion, getQuestionIdsByBank } from '../services/question-bank.js'
import { eq, and, sql } from 'drizzle-orm'

const { examRecords, examDetails, errorBook, examConfigs } = schema

export async function examRoutes(app: FastifyInstance) {
  app.post('/api/exam/:bankId/start', async (req, reply) => {
    const db = getDrizzle()
    const { bankId } = req.params as { bankId: string }

    try {
      // 读取考试配置（时间限制和及格分从配置读取）
      let config = db.select().from(examConfigs).where(eq(examConfigs.bankId, Number(bankId))).get()
      const timeLimitSec = config?.timeLimitSec || 2700
      const passScore = config?.passScore || 60

      // 考试题目数：题库 >100 道时随机抽 100 道，≤100 道时全部打乱
      const bankTotal = getQuestionIdsByBank(Number(bankId)).length
      const questionCount = Math.min(100, bankTotal)

      const { questions, total } = generateExamQuestions(Number(bankId), questionCount)
      const startedAt = new Date().toISOString()

      const exam = db.insert(examRecords).values({
        bankId: Number(bankId),
        totalCount: total,
        correctCount: 0,
        wrongCount: 0,
        score: 0,
        durationSec: 0,
        startedAt,
      }).returning().get()

      // 批量插入考试明细
      db.insert(examDetails).values(
        questions.map((q, i) => ({
          examId: exam.id,
          questionId: q.id,
          sortOrder: i + 1,
        }))
      ).run()

      saveDb()

      return { examId: exam.id, questions, total, startedAt, timeLimitSec, passScore }
    } catch (err: any) {
      return reply.status(400).send({ error: err.message })
    }
  })

  app.post('/api/exam/:examId/answer', async (req, reply) => {
    const db = getDrizzle()
    const { examId } = req.params as { examId: string }
    const { questionId, userAnswer, sortOrder } = req.body as {
      questionId: number; userAnswer: string; sortOrder: number
    }

    const question = getQuestion(questionId)
    if (!question) return reply.status(404).send({ error: '题目不存在' })

    const isCorrect = userAnswer.trim().toUpperCase() === question.correctAnswer.trim().toUpperCase()

    // 更新考试明细（用 and 组合条件，不能链式 .where()）
    const detail = db.select().from(examDetails)
      .where(and(
        eq(examDetails.examId, Number(examId)),
        eq(examDetails.sortOrder, sortOrder)
      ))
      .limit(1).get()

    if (detail) {
      db.update(examDetails).set({
        userAnswer,
        isCorrect: isCorrect ? 1 : 0,
        answeredAt: new Date().toISOString(),
      }).where(eq(examDetails.id, detail.id)).run()
    }

    if (!isCorrect) {
      const existing = db.select().from(errorBook).where(eq(errorBook.questionId, questionId)).get()
      if (existing) {
        db.update(errorBook).set({
          errorCount: existing.errorCount + 1,
          lastWrongAt: sql`(datetime('now'))`,
          updatedAt: sql`(datetime('now'))`,
          mastered: 0,
        }).where(eq(errorBook.id, existing.id)).run()
      } else {
        db.insert(errorBook).values({ questionId, errorCount: 1, mastered: 0 }).run()
      }
    }

    saveDb()
    return { isCorrect, correctAnswer: question.correctAnswer }
  })

  app.post('/api/exam/:examId/submit', async (req, reply) => {
    const db = getDrizzle()
    const { examId } = req.params as { examId: string }
    const exam = db.select().from(examRecords).where(eq(examRecords.id, Number(examId))).get()
    if (!exam) return reply.status(404).send({ error: '考试记录不存在' })

    const details = db.select().from(examDetails)
      .where(eq(examDetails.examId, Number(examId))).all()

    const correctCount = details.filter(d => d.isCorrect === 1).length
    const wrongCount = details.filter(d => d.isCorrect === 0).length
    const totalCount = details.length
    const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0
    const finishedAt = new Date()
    const durationSec = Math.round((finishedAt.getTime() - new Date(exam.startedAt).getTime()) / 1000)

    db.update(examRecords).set({
      correctCount, wrongCount, score, durationSec,
      finishedAt: finishedAt.toISOString(),
    }).where(eq(examRecords.id, Number(examId))).run()

    saveDb()

    return { examId: exam.id, totalCount, correctCount, wrongCount, score, durationSec, details }
  })

  /** 获取考试配置（题目数由题库实际数量动态计算） */
  app.get('/api/exam-config/:bankId', async (req) => {
    const db = getDrizzle()
    const { bankId } = req.params as { bankId: string }
    let config = db.select().from(examConfigs).where(eq(examConfigs.bankId, Number(bankId))).get()

    // 题目数 = min(100, 题库总数)，不依赖配置
    const bankTotal = getQuestionIdsByBank(Number(bankId)).length
    const questionCount = Math.min(100, bankTotal)

    if (!config) {
      return {
        bankId: Number(bankId),
        timeLimitSec: 2700,
        questionCount,
        passScore: 60,
      }
    }
    return { ...config, questionCount }
  })

  /** 更新考试配置（questionCount 已废弃，由系统根据题库大小自动计算） */
  app.put('/api/exam-config/:bankId', async (req) => {
    const db = getDrizzle()
    const { bankId } = req.params as { bankId: string }
    const { timeLimitSec, passScore } = req.body as {
      timeLimitSec?: number; passScore?: number
    }

    const existing = db.select().from(examConfigs).where(eq(examConfigs.bankId, Number(bankId))).get()
    if (existing) {
      db.update(examConfigs).set({
        timeLimitSec: timeLimitSec ?? existing.timeLimitSec,
        passScore: passScore ?? existing.passScore,
        updatedAt: new Date().toISOString(),
      }).where(eq(examConfigs.id, existing.id)).run()
    } else {
      db.insert(examConfigs).values({
        bankId: Number(bankId),
        timeLimitSec: timeLimitSec ?? 2700,
        passScore: passScore ?? 60,
      }).run()
    }
    saveDb()
    return { success: true }
  })

  app.get('/api/exams', async () => {
    const db = getDrizzle()
    const exams = db.select().from(examRecords).orderBy(examRecords.finishedAt).all()
    return { exams }
  })
}
