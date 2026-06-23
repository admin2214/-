import type { FastifyInstance } from 'fastify'
import { checkEmotion, getQuizFeedback, logEmotionTrigger } from '../services/emotion-engine.js'

export async function emotionRoutes(app: FastifyInstance) {
  // 检查情绪触发
  app.get('/api/emotion/check', async () => {
    try {
      const triggers = checkEmotion()
      return { triggers }
    } catch (err) {
      console.error('情绪检测失败:', err)
      return { triggers: [], error: '服务暂时不可用' }
    }
  })

  // 确认情绪弹窗已关闭
  app.post('/api/emotion/acknowledge', async (req) => {
    const { triggerType } = req.body as { triggerType: string }
    logEmotionTrigger(triggerType)
    return { success: true }
  })

  // 答题情绪反馈
  app.post('/api/emotion/quiz-feedback', async (req) => {
    const { isCorrect, streak } = req.body as { isCorrect: boolean; streak: number }
    const feedback = getQuizFeedback(isCorrect, streak)
    return feedback
  })
}
