import type { FastifyInstance } from 'fastify'
import { getDrizzle, saveDb, schema } from '../db/index.js'
import { getQuestionsByBank, getQuestion, getQuestionBySort, getQuestionIdsByBank, getQuestionsByIds } from '../services/question-bank.js'
import { eq, inArray, sql } from 'drizzle-orm'

const { answerRecords, errorBook } = schema

export async function questionRoutes(app: FastifyInstance) {
  app.get('/api/banks/:bankId/questions', async (req) => {
    const { bankId } = req.params as { bankId: string }
    const questions = getQuestionsByBank(Number(bankId))
    return { questions, total: questions.length }
  })

  /** 启动刷题会话 — 支持做题/背题、顺序/随机、范围筛选 */
  app.post('/api/practice/:bankId/start', async (req, reply) => {
    const db = getDrizzle()
    const { bankId } = req.params as { bankId: string }
    const { mode = 'sequential', style = 'exam', scope = 'all', count = 0 } = req.body as {
      mode?: string; style?: string; scope?: string; count?: number
    }

    try {
      // 根据 scope 获取候选题目 ID 列表
      let candidateIds: number[]
      if (scope === 'errors') {
        const errRows = db.select({ questionId: schema.errorBook.questionId })
          .from(schema.errorBook)
          .where(eq(schema.errorBook.mastered, 0))
          .all()
        // 过滤属于当前题库的错题
        const allQ = getQuestionsByBank(Number(bankId))
        const bankQIds = new Set(allQ.map(q => q.id))
        candidateIds = errRows.map(r => r.questionId).filter(id => bankQIds.has(id))
      } else if (scope === 'favorites') {
        const favRows = db.select({ questionId: schema.favorites.questionId })
          .from(schema.favorites)
          .all()
        const allQ = getQuestionsByBank(Number(bankId))
        const bankQIds = new Set(allQ.map(q => q.id))
        candidateIds = favRows.map(r => r.questionId).filter(id => bankQIds.has(id))
      } else {
        candidateIds = getQuestionIdsByBank(Number(bankId))
      }

      if (candidateIds.length === 0) {
        const msg = scope === 'errors' ? '没有错题可练~' : scope === 'favorites' ? '没有收藏题目~' : '题库为空'
        return reply.status(400).send({ error: msg })
      }

      // 顺序 or 随机
      let selectedIds = candidateIds
      if (mode === 'random') {
        // Fisher-Yates 洗牌
        const arr = [...candidateIds]
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]]
        }
        selectedIds = arr
      }

      // 限制题数
      const limitedIds = count > 0 ? selectedIds.slice(0, count) : selectedIds

      // 加载完整题目并保持顺序
      const questions = getQuestionsByIds(limitedIds)
      const idOrder = new Map(limitedIds.map((id, i) => [id, i]))
      questions.sort((a, b) => (idOrder.get(a.id) || 0) - (idOrder.get(b.id) || 0))

      // 创建刷题会话
      const session = db.insert(schema.practiceSessions).values({
        bankId: Number(bankId),
        mode,
        style,
        scope,
        totalCount: questions.length,
      }).returning().get()
      saveDb()

      return { sessionId: session.id, questions, total: questions.length, style, mode }
    } catch (err: any) {
      return reply.status(400).send({ error: err.message })
    }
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
