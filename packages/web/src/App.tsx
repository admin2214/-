import { useEffect, useState } from 'react'
import { useRoutes, useLocation } from 'react-router-dom'
import { useUserStore } from '@/stores/user-store'
import { useEmotionStore } from '@/stores/emotion-store'
import { AnimatePresence, motion } from 'framer-motion'
import { routes } from './router'
import { FlowerRain } from '@/components/emotion/FlowerRain'
import { EncouragementModal } from '@/components/emotion/EncouragementModal'
import { NameInputModal } from '@/components/emotion/NameInputModal'
import { ExamTimeModal } from '@/components/emotion/ExamTimeModal'
import { DailyGreetingToast } from '@/components/emotion/DailyGreetingToast'
import { OpeningIntro } from '@/components/emotion/OpeningIntro'

/** 需要模态弹窗的触发类型 */
const MODAL_TRIGGER_TYPES = [
  'first_visit',
  'late_night_study',
  'early_morning',
  'pre_exam_night',
  'exam_morning_encourage',
  'exam_countdown_7d',
  'exam_countdown_3d',
  'exam_countdown_1d',
  'post_exam_care',
] as const

export default function App() {
  const element = useRoutes(routes)
  const location = useLocation()

  // 首次进入黑屏特效判断逻辑
  const [showIntro, setShowIntro] = useState(() => !localStorage.getItem('hasSeenOpeningIntro'))

  const { loaded, name, examTime, fetch: fetchUser } = useUserStore()
  const {
    pendingTrigger,
    showFlowerRain,
    connectionError,
    breakReminder,
    check,
    acknowledge,
    clearBreakReminder,
    setShowFlowerRain,
  } = useEmotionStore()

  // 本会话中已关闭考试时间弹窗
  const [examTimeModalDismissed, setExamTimeModalDismissed] = useState(false)

  // 初始化
  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  // 用户数据加载完毕后检查情绪
  useEffect(() => {
    if (loaded && !showIntro) {
      check()
      // 每 60 秒轮询一次
      const interval = setInterval(check, 60_000)
      return () => clearInterval(interval)
    }
  }, [loaded, check, showIntro])

  const handleCloseFlowerRain = () => {
    setShowFlowerRain(false)
    if (pendingTrigger) {
      acknowledge(pendingTrigger.type)
    }
  }

  const isModalTrigger = pendingTrigger && MODAL_TRIGGER_TYPES.includes(pendingTrigger.type as (typeof MODAL_TRIGGER_TYPES)[number])

  return (
    <>
      {/* 沉浸式开屏动画 */}
      <AnimatePresence>
        {showIntro && (
          <OpeningIntro
            onComplete={() => {
              localStorage.setItem('hasSeenOpeningIntro', 'true')
              setShowIntro(false)
            }}
          />
        )}
      </AnimatePresence>

      <div className="min-h-screen bg-base-100" data-theme="flower">
        {/* 路由内容 */}
        <AnimatePresence mode="wait">
          <div key={location.pathname}>
            {element}
          </div>
        </AnimatePresence>

        {/* 全屏小红花 */}
        {showFlowerRain && <FlowerRain onClose={handleCloseFlowerRain} />}

        {/* 首次姓名输入（first_visit → 无姓名时） */}
        {pendingTrigger && pendingTrigger.type === 'first_visit' && !name && !showIntro && (
          <NameInputModal
            trigger={pendingTrigger}
            onClose={() => acknowledge(pendingTrigger.type)}
          />
        )}

        {/* 通用模态弹窗（深夜/清晨/考前/考后/倒计时） */}
        {isModalTrigger && pendingTrigger.type !== 'first_visit' && !showIntro && (
          <EncouragementModal
            trigger={pendingTrigger}
            onClose={() => acknowledge(pendingTrigger.type)}
          />
        )}

        {/* 每日问候 Toast（轻量，非模态） */}
        {pendingTrigger && pendingTrigger.type === 'daily_first_visit' && !showIntro && (
          <DailyGreetingToast
            trigger={pendingTrigger}
            onClose={() => acknowledge(pendingTrigger.type)}
          />
        )}

        {/* 学习休息提醒 Toast */}
        {breakReminder && (
          <div className="toast toast-top toast-end z-[9997] pointer-events-auto">
            <motion.div
              className="alert bg-gradient-to-r from-warm-50 to-amber-50 border border-warm-200 shadow-lg"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
            >
              <span className="text-sm text-base-content">{breakReminder.message}</span>
              <button className="btn btn-ghost btn-xs" onClick={clearBreakReminder}>
                知道啦~
              </button>
            </motion.div>
          </div>
        )}

        {/* 考试时间未设置（首次引导后，仅弹一次） */}
        {loaded && name && !examTime && !examTimeModalDismissed && !showIntro && (
          <ExamTimeModal
            onClose={() => setExamTimeModalDismissed(true)}
            showClose={true}
          />
        )}

        {/* API 连接失败温和提示 */}
        {connectionError && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[9990] pointer-events-none">
            <div className="bg-base-content/80 text-base-100 text-xs px-4 py-2 rounded-full backdrop-blur-sm">
              陪伴系统暂时走丢了，但你的努力我都记得 🌸
            </div>
          </div>
        )}
      </div>
    </>
  )
}
