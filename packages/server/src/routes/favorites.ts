import type { FastifyInstance } from 'fastify'
import { getDrizzle, saveDb, schema } from '../db/index.js'
import { eq, and } from 'drizzle-orm'

const { favorites, questions } = schema

export async function favoritesRoutes(app: FastifyInstance) {
  /** 收藏题目 */
  app.post('/api/favorites/:questionId', async (req, reply) => {
    const db = getDrizzle()
    const { questionId } = req.params as { questionId: string }

    const existing = db.select().from(favorites)
      .where(eq(favorites.questionId, Number(questionId))).get()

    if (existing) {
      return { favorited: true, id: existing.id }
    }

    const fav = db.insert(favorites).values({
      questionId: Number(questionId),
    }).returning().get()
    saveDb()
    return { favorited: true, id: fav.id }
  })

  /** 取消收藏 */
  app.delete('/api/favorites/:questionId', async (req) => {
    const db = getDrizzle()
    const { questionId } = req.params as { questionId: string }

    db.delete(favorites).where(eq(favorites.questionId, Number(questionId))).run()
    saveDb()
    return { favorited: false }
  })

  /** 检查是否已收藏 */
  app.get('/api/favorites/check/:questionId', async (req) => {
    const db = getDrizzle()
    const { questionId } = req.params as { questionId: string }

    const existing = db.select().from(favorites)
      .where(eq(favorites.questionId, Number(questionId))).get()

    return { favorited: !!existing }
  })

  /** 获取收藏列表（可选按题库筛选） */
  app.get('/api/favorites', async (req) => {
    const db = getDrizzle()
    const { bankId } = req.query as { bankId?: string }

    let favRows = db.select().from(favorites).all()

    const items = favRows.map(fav => {
      const question = db.select().from(questions)
        .where(eq(questions.id, fav.questionId)).get()
      return {
        id: fav.id,
        questionId: fav.questionId,
        question: question ? {
          ...question,
          options: JSON.parse(question.options as string),
          tags: JSON.parse(question.tags as string),
        } : null,
        createdAt: fav.createdAt,
      }
    }).filter(item => {
      if (!item.question) return false
      if (bankId && item.question.bankId !== Number(bankId)) return false
      return true
    })

    return { items, total: items.length }
  })
}
