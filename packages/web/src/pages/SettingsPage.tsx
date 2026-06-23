import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUserStore } from '@/stores/user-store'
import { Save, ArrowLeft, Flower2, Clock } from 'lucide-react'
import { FlowerIconSmall } from '@/components/FlowerIcon'

export function SettingsPage() {
  const navigate = useNavigate()
  const { name, examTime, setName, setExamTime, fetch } = useUserStore()
  const [localName, setLocalName] = useState(name)
  const [localExamDate, setLocalExamDate] = useState('')
  const [localExamTime, setLocalExamTime] = useState('09:00')
  const [saved, setSaved] = useState(false)

  // 当前北京时间
  const beijingTimeStr = useMemo(() => {
    return new Date().toLocaleString('zh-CN', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }, [])

  useEffect(() => {
    setLocalName(name)
    if (examTime) {
      // examTime 是 ISO 格式 "2026-07-09T09:00:00"
      const d = new Date(examTime)
      setLocalExamDate(d.toISOString().slice(0, 10))
      setLocalExamTime(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      )
    }
  }, [name, examTime])

  const handleSave = async () => {
    if (localName.trim()) {
      await setName(localName.trim())
    }
    if (localExamDate) {
      const iso = `${localExamDate}T${localExamTime}:00`
      await setExamTime(iso)
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    await fetch()
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4" /> 返回
        </button>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <Flower2 className="w-8 h-8 text-warm-500" />
        <h1 className="text-xl font-display">个人设置</h1>
      </div>

      {/* 姓名 */}
      <div className="form-control">
        <label className="label">
          <span className="label-text font-display">你的名字或昵称</span>
        </label>
        <input
          type="text"
          className="input input-bordered"
          value={localName}
          onChange={e => setLocalName(e.target.value)}
          placeholder="输入你的名字~"
        />
        <label className="label">
          <span className="label-text-alt text-base-content/40">
            你的信息完全保存在本地，绝对安全
          </span>
        </label>
      </div>

      {/* 考试时间 */}
      <div className="form-control">
        <label className="label">
          <span className="label-text font-display">考试时间</span>
        </label>
        <div className="flex gap-2">
          <input
            type="date"
            className="input input-bordered flex-1"
            value={localExamDate}
            onChange={e => setLocalExamDate(e.target.value)}
          />
          <input
            type="time"
            className="input input-bordered w-28"
            value={localExamTime}
            onChange={e => setLocalExamTime(e.target.value)}
          />
        </div>
        <label className="label">
          <span className="label-text-alt text-base-content/40 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            当前北京时间：{beijingTimeStr} · 请按北京时间设置
          </span>
        </label>
        <label className="label pt-0">
          <span className="label-text-alt text-base-content/40">
            设置考试时间后，我会在合适的时候给你特别的鼓励~
          </span>
        </label>
      </div>

      {/* 保存 */}
      <button
        className={`btn btn-primary w-full ${saved ? 'btn-success' : ''}`}
        onClick={handleSave}
      >
        {saved ? '✅ 已保存！' : <><Save className="w-4 h-4" /> 保存设置</>}
      </button>

      {/* 说明 */}
      <div className="card bg-base-200">
        <div className="card-body p-4 text-sm text-base-content/60">
          <p className="font-display mb-1">关于「送你一朵小红花」<FlowerIconSmall /></p>
          <p>一款温暖陪伴的刷题工具，让每一次学习都有人鼓励。</p>
          <ul className="list-disc list-inside mt-2 space-y-1">
            <li>所有数据保存在本地，不上传到任何服务器</li>
            <li>支持 txt / docx / pdf 格式的题库文件上传</li>
            <li>考试前会给你特别的鼓励和陪伴</li>
            <li>每一朵小红花，都是你努力的见证 <FlowerIconSmall /></li>
          </ul>
        </div>
      </div>
    </div>
  )
}
