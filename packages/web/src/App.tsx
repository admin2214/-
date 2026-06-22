import { useEffect } from 'react'
import { useRoutes, useLocation, useNavigate } from 'react-router-dom'
import { useUserStore } from '@/stores/user-store'
import { useEmotionStore } from '@/stores/emotion-store'
import { AnimatePresence } from 'framer-motion'
import { routes } from './router'
import { FlowerRain } from '@/components/emotion/FlowerRain'
import { EncouragementModal } from '@/components/emotion/EncouragementModal'
import { NameInputModal } from '@/components/emotion/NameInputModal'
import { ExamTimeModal } from '@/components/emotion/ExamTimeModal'

export default function App() {
  const element = useRoutes(routes)
  const location = useLocation()
  const navigate = useNavigate()
  const { loaded, name, examTime, fetch: fetchUser } = useUserStore()
  const { pendingTrigger, quizFeedback, showFlowerRain, check, acknowledge, clearQuizFeedback, setShowFlowerRain } = useEmotionStore()

  // 初始化
  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  // 用户数据加载完毕后检查情绪
  useEffect(() => {
    if (loaded) {
      check()
      // 每 60 秒轮询一次
      const interval = setInterval(check, 60_000)
      return () => clearInterval(interval)
    }
  }, [loaded, check])

  // 首次使用引导
  useEffect(() => {
    if (!loaded) return
    if (!name) return // name 为空时情绪引擎会处理
  }, [loaded, name, examTime, navigate])

  const handleCloseFlowerRain = () => {
    setShowFlowerRain(false)
    if (pendingTrigger) {
      acknowledge(pendingTrigger.type)
    }
  }

  return (
    <div className="min-h-screen bg-base-100" data-theme="flower">
      {/* 路由内容 */}
      <AnimatePresence mode="wait">
        <div key={location.pathname}>
          {element}
        </div>
      </AnimatePresence>

      {/* 全局情绪组件 */}
      {showFlowerRain && <FlowerRain onClose={handleCloseFlowerRain} />}

      {pendingTrigger && pendingTrigger.type === 'first_visit' && !name && (
        <NameInputModal
          trigger={pendingTrigger}
          onClose={() => acknowledge(pendingTrigger.type)}
        />
      )}

      {pendingTrigger && (pendingTrigger.type === 'pre_exam_night' || pendingTrigger.type === 'exam_morning_encourage') && (
        <EncouragementModal
          trigger={pendingTrigger}
          onClose={() => acknowledge(pendingTrigger.type)}
        />
      )}

      {/* 考试时间未设置时提示 */}
      {loaded && name && !examTime && (
        <ExamTimeModal
          onClose={() => {}}
          showClose={true}
        />
      )}
    </div>
  )
}
