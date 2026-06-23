import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUserStore } from '@/stores/user-store'
import { getBanks, deleteBank } from '@/api/banks'
import type { QuestionBank } from '@little-flower/shared'
import { Flower2, BookOpen, PenLine, BookX, Upload, Trash2, ChevronRight, Layers } from 'lucide-react'
import { differenceInDays, parseISO } from 'date-fns'

export function HomePage() {
  const { name, examTime } = useUserStore()
  const navigate = useNavigate()
  const [banks, setBanks] = useState<QuestionBank[]>([])
  const [activeBankId, setActiveBankId] = useState<number | null>(null)

  useEffect(() => {
    getBanks().then(data => {
      setBanks(data.banks)
      if (data.banks.length > 0) setActiveBankId(data.banks[0].id)
    }).catch(() => {})
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个题库吗？')) return
    await deleteBank(id)
    setBanks(prev => {
      const next = prev.filter(b => b.id !== id)
      if (activeBankId === id) setActiveBankId(next[0]?.id || null)
      return next
    })
  }

  const daysLeft = examTime
    ? Math.max(0, differenceInDays(parseISO(examTime), new Date()))
    : null

  const greeting = name
    ? `Hi，${name}~ 今天也要加油哦！`
    : '欢迎来到小花刷题~'

  const activeBank = banks.find(b => b.id === activeBankId)

  return (
    <div className="space-y-6">
      {/* 欢迎区域 */}
      <div className="card bg-gradient-to-br from-flower-50 to-amber-50 border border-flower-100 shadow-sm">
        <div className="card-body">
          <div className="flex items-center gap-3">
            <Flower2 className="w-10 h-10 text-flower-500 animate-float" />
            <div>
              <h1 className="text-xl font-cute text-base-content">{greeting}</h1>
              <p className="text-sm text-base-content/60 mt-1">
                {daysLeft !== null && daysLeft > 0
                  ? `距离考试还有 ${daysLeft} 天，每一步都算数~`
                  : daysLeft === 0
                  ? '今天考试！深呼吸，相信自己！'
                  : '设置考试时间，让我陪你一起备考~'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 题库选择 + 快捷入口 */}
      {banks.length > 0 && (
        <>
          {/* 题库切换 */}
          {banks.length > 1 && (
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-base-content/40" />
              <select
                className="select select-sm select-bordered"
                value={activeBankId || ''}
                onChange={e => setActiveBankId(Number(e.target.value))}
              >
                {banks.map(b => (
                  <option key={b.id} value={b.id}>{b.name} ({b.questionCount}题)</option>
                ))}
              </select>
            </div>
          )}

          {/* 快捷入口 */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Link
              to={activeBankId ? `/practice/${activeBankId}` : '#'}
              className="card bg-base-200 hover:bg-base-300 transition-colors cursor-pointer"
            >
              <div className="card-body p-4 flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-flower-100 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-flower-500" />
                </div>
                <span className="text-sm font-cute">刷题练习</span>
              </div>
            </Link>
            <Link
              to={activeBankId ? `/exam/${activeBankId}` : '#'}
              className="card bg-base-200 hover:bg-base-300 transition-colors cursor-pointer"
            >
              <div className="card-body p-4 flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <PenLine className="w-6 h-6 text-amber-500" />
                </div>
                <span className="text-sm font-cute">模拟考试</span>
              </div>
            </Link>
            <Link
              to="/error-book"
              className="card bg-base-200 hover:bg-base-300 transition-colors cursor-pointer"
            >
              <div className="card-body p-4 flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <BookX className="w-6 h-6 text-blue-500" />
                </div>
                <span className="text-sm font-cute">错题本</span>
              </div>
            </Link>
          </div>

          {/* 当前题库统计 */}
          {activeBank && (
            <div className="card bg-base-100 border border-base-200 shadow-sm">
              <div className="card-body p-3">
                <div className="flex gap-4 text-sm">
                  <span className="text-base-content/60">
                    📚 <span className="font-medium text-base-content">{activeBank.questionCount}</span> 题
                  </span>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* 题库列表 */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-cute text-base-content">我的题库</h2>
          <Link to="/upload" className="btn btn-primary btn-sm">
            <Upload className="w-4 h-4" /> 上传题库
          </Link>
        </div>

        {banks.length === 0 ? (
          <div className="card bg-base-200">
            <div className="card-body items-center py-10 text-center">
              <Flower2 className="w-16 h-16 text-base-content/20 mb-4" />
              <p className="text-base-content/50">还没有题库哦~</p>
              <p className="text-sm text-base-content/30 mb-4">上传一份题库文件，开始刷题之旅吧！</p>
              <Link to="/upload" className="btn btn-primary">
                上传题库
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {banks.map(bank => (
              <div key={bank.id} className="card bg-white border border-base-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="card-body p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1" onClick={() => navigate(`/practice/${bank.id}`)} style={{ cursor: 'pointer' }}>
                      <h3 className="font-cute text-base-content">{bank.name}</h3>
                      <p className="text-xs text-base-content/40 mt-1">
                        {bank.questionCount} 道题 · {bank.createdAt}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        className="btn btn-ghost btn-xs text-error"
                        onClick={() => handleDelete(bank.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight className="w-4 h-4 text-base-content/20" />
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <button
                      className="btn btn-outline btn-primary btn-xs"
                      onClick={() => navigate(`/practice/${bank.id}`)}
                    >
                      <BookOpen className="w-3 h-3" /> 刷题
                    </button>
                    <button
                      className="btn btn-outline btn-warning btn-xs"
                      onClick={() => navigate(`/exam/${bank.id}`)}
                    >
                      <PenLine className="w-3 h-3" /> 考试
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
