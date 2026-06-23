import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getBanks, getQuestions, startPractice } from '@/api/banks'
import type { QuestionBank, PracticeMode, PracticeStyle, PracticeScope } from '@little-flower/shared'
import { BookOpen, Eye, Shuffle, ListOrdered, Filter, Hash, Play, Loader2, ChevronLeft } from 'lucide-react'
import { motion } from 'framer-motion'

export function PracticeSetupPage() {
  const { bankId } = useParams<{ bankId: string }>()
  const navigate = useNavigate()
  const [bank, setBank] = useState<QuestionBank | null>(null)
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)

  // 配置状态
  const [style, setStyle] = useState<PracticeStyle>('exam')
  const [mode, setMode] = useState<PracticeMode>('sequential')
  const [scope, setScope] = useState<PracticeScope>('all')
  const [count, setCount] = useState(0) // 0 表示全部

  useEffect(() => {
    if (!bankId) return
    Promise.all([
      getBanks(),
      getQuestions(Number(bankId)),
    ]).then(([banksData, questionsData]) => {
      const b = banksData.banks.find(b => b.id === Number(bankId))
      setBank(b || null)
      setTotalCount(questionsData.total)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [bankId])

  const handleStart = async () => {
    if (!bankId) return
    try {
      const result = await startPractice(Number(bankId), {
        mode,
        style,
        scope,
        count,
      })
      navigate(`/quiz/${bankId}`, {
        state: {
          questions: result.questions,
          total: result.total,
          style: result.style,
          mode: result.mode,
          sessionId: result.sessionId,
        },
      })
    } catch (err: any) {
      alert(err?.message || '启动练习失败')
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-warm-500" />
      </div>
    )
  }

  const countOptions = [
    { value: 0, label: '全部' },
    { value: 10, label: '10 题' },
    { value: 20, label: '20 题' },
    { value: 50, label: '50 题' },
    { value: 100, label: '100 题' },
  ]

  return (
    <div className="max-w-lg mx-auto space-y-6">
      {/* 返回 */}
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
        <ChevronLeft className="w-4 h-4" /> 返回
      </button>

      {/* 题库信息 */}
      <div className="text-center">
        <BookOpen className="w-10 h-10 text-warm-500 mx-auto mb-2" />
        <h1 className="text-xl font-display">{bank?.name || '题库练习'}</h1>
        <p className="text-sm text-base-content/50">共 {totalCount} 道题</p>
      </div>

      {/* 练习模式（做题 vs 背题） */}
      <motion.div
        className="card bg-base-100 border border-base-200 shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="card-body p-5">
          <h2 className="font-display text-base mb-3 flex items-center gap-2">
            <Eye className="w-4 h-4 text-warm-500" /> 练习模式
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              className={`btn ${style === 'exam' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setStyle('exam')}
            >
              📝 做题模式
            </button>
            <button
              className={`btn ${style === 'review' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setStyle('review')}
            >
              👁️ 背题模式
            </button>
          </div>
          <p className="text-xs text-base-content/40 mt-2">
            {style === 'exam'
              ? '选择答案后提交，查看对错与解析'
              : '点击选项立即显示正确答案与解析'}
          </p>
        </div>
      </motion.div>

      {/* 出题方式（顺序 vs 随机） */}
      <motion.div
        className="card bg-base-100 border border-base-200 shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="card-body p-5">
          <h2 className="font-display text-base mb-3 flex items-center gap-2">
            <Shuffle className="w-4 h-4 text-warm-500" /> 出题方式
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              className={`btn ${mode === 'sequential' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setMode('sequential')}
            >
              <ListOrdered className="w-4 h-4" /> 顺序练习
            </button>
            <button
              className={`btn ${mode === 'random' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setMode('random')}
            >
              <Shuffle className="w-4 h-4" /> 随机练习
            </button>
          </div>
        </div>
      </motion.div>

      {/* 题目范围 */}
      <motion.div
        className="card bg-base-100 border border-base-200 shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="card-body p-5">
          <h2 className="font-display text-base mb-3 flex items-center gap-2">
            <Filter className="w-4 h-4 text-warm-500" /> 题目范围
          </h2>
          <div className="grid grid-cols-3 gap-2">
            <button
              className={`btn btn-sm ${scope === 'all' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setScope('all')}
            >
              全部题目
            </button>
            <button
              className={`btn btn-sm ${scope === 'errors' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setScope('errors')}
            >
              ❌ 仅错题
            </button>
            <button
              className={`btn btn-sm ${scope === 'favorites' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setScope('favorites')}
            >
              ❤️ 仅收藏
            </button>
          </div>
        </div>
      </motion.div>

      {/* 每组题数 */}
      <motion.div
        className="card bg-base-100 border border-base-200 shadow-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <div className="card-body p-5">
          <h2 className="font-display text-base mb-3 flex items-center gap-2">
            <Hash className="w-4 h-4 text-warm-500" /> 每组题数
          </h2>
          <div className="flex flex-wrap gap-2">
            {countOptions.map(opt => (
              <button
                key={opt.value}
                className={`btn btn-sm ${count === opt.value ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setCount(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* 开始按钮 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <button className="btn btn-primary btn-lg w-full" onClick={handleStart}>
          <Play className="w-5 h-5" /> 开始练习
        </button>
      </motion.div>
    </div>
  )
}
