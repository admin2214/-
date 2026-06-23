import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getErrorBook, toggleMastered } from '@/api/error-book'
import type { ErrorBookItem, ErrorStats } from '@little-flower/shared'
import { BookX, CheckCircle2, RefreshCw, Loader2, Play } from 'lucide-react'

export function ErrorBookPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<ErrorBookItem[]>([])
  const [stats, setStats] = useState<ErrorStats | null>(null)
  const [filter, setFilter] = useState<'all' | 'unmastered' | 'mastered'>('unmastered')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [filter])

  const loadData = async () => {
    setLoading(true)
    try {
      const mastered = filter === 'all' ? undefined : filter === 'mastered'
      const data = await getErrorBook(mastered)
      setItems(data.items)
      setStats(data.stats)
    } catch { /* ignore */ }
    setLoading(false)
  }

  const handleToggleMastered = async (id: number, mastered: boolean) => {
    await toggleMastered(id, !mastered)
    loadData()
  }

  // 直接跳转到指定题目
  const handleViewQuestion = (item: ErrorBookItem) => {
    const q = item.question
    // 加载单道题到刷题页面
    navigate(`/quiz/${q.bankId}`, {
      state: {
        questions: [q],
        total: 1,
        style: 'review',
        mode: 'sequential',
      },
    })
  }

  // 错题重练：加载所有错题到刷题页面
  const handleRedoErrors = () => {
    const qs = items.map(i => i.question)
    if (qs.length === 0) return
    navigate(`/quiz/${qs[0].bankId}`, {
      state: {
        questions: qs,
        total: qs.length,
        style: 'review',
        mode: 'sequential',
      },
    })
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-display text-center">错题本</h1>

      {/* 统计 */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="card bg-base-200 text-center p-3">
            <p className="text-xl font-bold text-error">{stats.totalErrors}</p>
            <p className="text-xs text-base-content/50">累计错误</p>
          </div>
          <div className="card bg-base-200 text-center p-3">
            <p className="text-xl font-bold text-success">{Math.round(stats.masteredRate * 100)}%</p>
            <p className="text-xs text-base-content/50">掌握率</p>
          </div>
          <div className="card bg-base-200 text-center p-3">
            <p className="text-xl font-bold text-info">{items.length}</p>
            <p className="text-xs text-base-content/50">错题数量</p>
          </div>
          <div className="card bg-base-200 text-center p-3">
            <p className="text-xl font-bold text-warning">{stats.weakTags.length}</p>
            <p className="text-xs text-base-content/50">薄弱知识点</p>
          </div>
        </div>
      )}

      {/* 薄弱知识点 */}
      {stats && stats.weakTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {stats.weakTags.map(({ tag, count }) => (
            <span key={tag} className="badge badge-warning gap-1">
              {tag} <span className="text-xs opacity-70">×{count}</span>
            </span>
          ))}
        </div>
      )}

      {/* 错题重练 + 筛选 */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {(['unmastered', 'mastered', 'all'] as const).map(f => (
            <button
              key={f}
              className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFilter(f)}
            >
              {f === 'unmastered' ? '未掌握' : f === 'mastered' ? '已掌握' : '全部'}
            </button>
          ))}
        </div>
        {items.length > 0 && (
          <button className="btn btn-sm btn-warning" onClick={handleRedoErrors}>
            <Play className="w-3.5 h-3.5" /> 错题重练
          </button>
        )}
      </div>

      {/* 错题列表 */}
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-warm-500" />
        </div>
      ) : items.length === 0 ? (
        <div className="card bg-base-200">
          <div className="card-body items-center py-10 text-center">
            <BookX className="w-16 h-16 text-base-content/20 mb-4" />
            <p className="text-base-content/50">太厉害了，你还没有错题记录！🎉</p>
            <p className="text-sm text-base-content/30">每一道题都答对了，继续保持这个状态~</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(item => (
            <div key={item.id} className={`card bg-white border shadow-sm ${item.mastered ? 'border-success/30' : 'border-base-200'}`}>
              <div className="card-body p-4">
                <p className="text-sm font-medium">{item.question.questionText}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="badge badge-error badge-sm">错 {item.errorCount} 次</span>
                  {item.mastered && <span className="badge badge-success badge-sm">已掌握</span>}
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    className="btn btn-outline btn-xs"
                    onClick={() => item.question && navigate(`/quiz/${item.question.bankId}`)}
                  >
                    <RefreshCw className="w-3 h-3" /> 去刷题
                  </button>
                  <button
                    className={`btn btn-xs ${item.mastered ? 'btn-outline btn-warning' : 'btn-outline btn-success'}`}
                    onClick={() => handleToggleMastered(item.id, item.mastered)}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {item.mastered ? '取消掌握' : '标记掌握'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
