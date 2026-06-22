import type { FastifyInstance } from 'fastify'
import { getDrizzle, saveDb, schema } from '../db/index.js'
import { eq, sql } from 'drizzle-orm'

const { userSettings } = schema

export async function userSettingsRoutes(app: FastifyInstance) {
  app.get('/api/user/settings', async () => {
    const db = getDrizzle()
    const settings = db.select().from(userSettings).limit(1).get()
    if (!settings) {
      const created = db.insert(userSettings).values({ name: '' }).returning().get()
      saveDb()
      return { name: created.name, examTime: created.examTime }
    }
    return { name: settings.name, examTime: settings.examTime }
  })

  app.put('/api/user/settings', async (req) => {
    const db = getDrizzle()
    const { name, examTime } = req.body as { name?: string; examTime?: string | null }

    const existing = db.select().from(userSettings).limit(1).get()
    if (!existing) {
      db.insert(userSettings).values({ name: name || '', examTime: examTime || null }).run()
      saveDb()
      return { success: true }
    }

    const updateData: Record<string, any> = { updatedAt: sql`(datetime('now'))` }
    if (name !== undefined) updateData.name = name
    if (examTime !== undefined) updateData.examTime = examTime

    db.update(userSettings).set(updateData).where(eq(userSettings.id, existing.id)).run()
    saveDb()
    return { success: true }
  })
}
