import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getExamHistory } from '@/api/exam'
import type { ExamRecord } from '@little-flower/shared'
import { FileText, CheckCircle, XCircle, Clock, Loader2, TrendingUp } from 'lucide-react'
import { format, parseISO } from 'date-fns'

export function ExamHistoryPage() {
  const navigate = useNavigate()
  const [exams, setExams] = useState<ExamRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getExamHistory()
      .then(data => setExams(data.exams.reverse())) // 最新在前
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}分${sec}秒`
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-warm-500" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-xl font-display text-center">📊 考试记录</h1>

      {/* 统计概览 */}
      {exams.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="card bg-base-200 text-center p-3">
            <p className="text-xl font-bold text-base-content">{exams.length}</p>
            <p className="text-xs text-base-content/50">总次数</p>
          </div>
          <div className="card bg-base-200 text-center p-3">
            <p className="text-xl font-bold text-success">
              {Math.round(exams.reduce((s, e) => s + e.score, 0) / exams.length)}%
            </p>
            <p className="text-xs text-base-content/50">平均分</p>
          </div>
          <div className="card bg-base-200 text-center p-3">
            <p className="text-xl font-bold text-info">
              {exams.filter(e => e.score >= 60).length}/{exams.length}
            </p>
            <p className="text-xs text-base-content/50">通过率</p>
          </div>
        </div>
      )}

      {exams.length === 0 ? (
        <div className="card bg-base-200">
          <div className="card-body items-center py-10 text-center">
            <FileText className="w-16 h-16 text-base-content/20 mb-4" />
            <p className="text-base-content/50">还没有考试记录~</p>
            <p className="text-sm text-base-content/30">完成一次模拟考试，这里会记录你的每一次成长 📊</p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {exams.map(exam => {
            const date = exam.finishedAt ? format(parseISO(exam.finishedAt), 'M月d日 HH:mm') : ''
            const passed = exam.score >= 60

            return (
              <div key={exam.id} className="card bg-white border shadow-sm hover:shadow-md transition-shadow">
                <div className="card-body p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display">{date}</span>
                        {passed ? (
                          <span className="badge badge-success badge-sm">通过</span>
                        ) : (
                          <span className="badge badge-error badge-sm">未通过</span>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-base-content/60">
                        <span className="flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5 text-success" />
                          {exam.correctCount} 正确
                        </span>
                        <span className="flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5 text-error" />
                          {exam.wrongCount} 错误
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {formatTime(exam.durationSec)}
                        </span>
                      </div>
                    </div>
                    <div className={`text-3xl font-bold ${passed ? 'text-success' : 'text-error'}`}>
                      {exam.score}
                      <span className="text-sm font-normal text-base-content/50">分</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
