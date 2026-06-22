import type { FastifyInstance } from 'fastify'
import { getDrizzle, saveDb, schema } from '../db/index.js'
import { eq } from 'drizzle-orm'

const { errorBook, questions } = schema

export async function errorBookRoutes(app: FastifyInstance) {
  app.get('/api/error-book', async (req) => {
    const db = getDrizzle()
    const { mastered } = req.query as { mastered?: string }

    let query = db.select().from(errorBook)
    if (mastered === '0') query = query.where(eq(errorBook.mastered, 0))
    else if (mastered === '1') query = query.where(eq(errorBook.mastered, 1))

    const errors = query.all()

    const items = errors.map(err => {
      const question = db.select().from(questions).where(eq(questions.id, err.questionId)).get()
      return {
        ...err,
        question: question ? {
          ...question,
          options: JSON.parse(question.options as string),
          tags: JSON.parse(question.tags as string),
        } : null,
      }
    }).filter(item => item.question !== null)

    const totalErrors = items.reduce((sum, item) => sum + item.errorCount, 0)
    const masteredCount = errors.filter(e => e.mastered === 1).length
    const masteredRate = errors.length > 0 ? masteredCount / errors.length : 0

    const tagCount = new Map<string, number>()
    items.forEach(item => {
      (item.question?.tags || []).forEach((tag: string) => {
        tagCount.set(tag, (tagCount.get(tag) || 0) + item.errorCount)
      })
    })
    const weakTags = Array.from(tagCount.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)

    return { items, stats: { totalErrors, weakTags, masteredRate } }
  })

  app.put('/api/error-book/:id/master', async (req) => {
    const db = getDrizzle()
    const { id } = req.params as { id: string }
    const { mastered } = req.body as { mastered: boolean }

    db.update(errorBook).set({ mastered: mastered ? 1 : 0 })
      .where(eq(errorBook.id, Number(id))).run()
    saveDb()
    return { success: true }
  })
}
