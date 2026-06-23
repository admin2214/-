import Fastify from 'fastify'
import cors from '@fastify/cors'
import multipart from '@fastify/multipart'
import { initDb } from './db/index.js'
import { uploadRoutes } from './routes/upload.js'
import { questionRoutes } from './routes/questions.js'
import { examRoutes } from './routes/exam.js'
import { errorBookRoutes } from './routes/error-book.js'
import { userSettingsRoutes } from './routes/user-settings.js'
import { emotionRoutes } from './routes/emotion.js'
import { favoritesRoutes } from './routes/favorites.js'

// 先初始化数据库
await initDb()

const app = Fastify({ logger: true })

// 注册插件
await app.register(cors, { origin: true })
await app.register(multipart, { limits: { fileSize: 50 * 1024 * 1024 } })

// 健康检查
app.get('/api/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

// 注册路由
await app.register(uploadRoutes)
await app.register(questionRoutes)
await app.register(examRoutes)
await app.register(errorBookRoutes)
await app.register(userSettingsRoutes)
await app.register(emotionRoutes)
await app.register(favoritesRoutes)

// 启动
try {
  await app.listen({ port: 3001, host: '0.0.0.0' })
  console.log('🌸 小花刷题服务已启动: http://localhost:3001')
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
