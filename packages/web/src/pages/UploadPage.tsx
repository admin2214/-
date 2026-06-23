import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Upload, FileText, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'
import { uploadPreview, uploadWithAnswer, confirmUpload } from '@/api/banks'
import { extractFileText, textToFile } from '@/utils/file-parser'
import type { UploadPreview, ParsedQuestion } from '@little-flower/shared'

export function UploadPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'upload' | 'preview' | 'loading'>('upload')
  const [preview, setPreview] = useState<UploadPreview | null>(null)
  const [bankName, setBankName] = useState('')
  const [answerFile, setAnswerFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [parseProgress, setParseProgress] = useState('')

  const handleFileDrop = useCallback(async (file: File) => {
    setError('')
    setStep('loading')

    try {
      // 1. 前端提取文本（PDF/DOCX 需要特殊处理）
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (ext === 'pdf' || ext === 'docx') {
        setParseProgress(`正在解析 ${ext.toUpperCase()} 文件...`)
      }
      const text = await extractFileText(file)
      const txtFile = textToFile(text, file.name)

      // 2. 如果有答案文件，也做同样的文本提取
      let parsedAnswerFile: File | undefined
      if (answerFile) {
        const ansExt = answerFile.name.split('.').pop()?.toLowerCase()
        if (ansExt === 'pdf' || ansExt === 'docx') {
          setParseProgress('正在解析答案文件...')
          const ansText = await extractFileText(answerFile)
          parsedAnswerFile = textToFile(ansText, answerFile.name)
        } else {
          parsedAnswerFile = answerFile
        }
      }

      setParseProgress('正在分析题目...')

      // 3. 发送文本到后端解析
      let result: UploadPreview
      if (parsedAnswerFile) {
        result = await uploadWithAnswer(txtFile, parsedAnswerFile)
      } else {
        result = await uploadPreview(txtFile)
      }

      setPreview(result)
      setBankName(file.name.replace(/\.[^.]+$/, ''))
      setStep('preview')
    } catch (err: any) {
      setError(err.message || '文件解析失败，请检查文件格式')
      setStep('upload')
    }
  }, [answerFile])

  const handleConfirm = async () => {
    if (!preview || !bankName.trim()) {
      setError('请输入题库名称')
      return
    }

    setStep('loading')
    try {
      const questions: ParsedQuestion[] = preview.questions.map(q => ({
        ...q,
        questionType: q.options.length === 2 &&
          q.options[0].includes('对') && q.options[1].includes('错')
          ? 'judge'
          : 'single',
      } as ParsedQuestion))

      await confirmUpload(bankName.trim(), questions)
      navigate('/')
    } catch (err: any) {
      setError(err.message || '保存失败')
      setStep('preview')
    }
  }

  if (step === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <span className="loading loading-spinner loading-lg text-warm-500"></span>
        <p className="mt-4 text-base-content/60">{parseProgress || '正在解析文件...'}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-display text-center">上传题库</h1>

      {error && (
        <div className="alert alert-error">
          <AlertTriangle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      {step === 'upload' && (
        <div className="space-y-4">
          {/* 上传区域 */}
          <label className="flex flex-col items-center gap-4 p-12 border-2 border-dashed border-base-300 rounded-2xl cursor-pointer hover:border-warm-400 hover:bg-warm-50 transition-colors">
            <Upload className="w-12 h-12 text-base-content/30" />
            <div className="text-center">
              <p className="text-base-content/70 font-display">点击或拖拽题库文件到这里</p>
              <p className="text-xs text-base-content/40 mt-1">支持 .txt / .docx / .pdf 格式</p>
              <p className="text-xs text-base-content/30 mt-2">
                题目格式示例：1. 问题内容 [换行] A. 选项A [换行] B. 选项B [换行] 答案: A
              </p>
            </div>
            <input
              type="file"
              accept=".txt,.docx,.pdf"
              className="hidden"
              onChange={e => {
                const f = e.target.files?.[0]
                if (f) handleFileDrop(f)
              }}
            />
          </label>

          {/* 答案文件 */}
          <div className="card bg-base-200">
            <div className="card-body p-4">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-4 h-4 text-base-content/50" />
                <span className="text-sm font-display">参考答案文件（可选）</span>
              </div>
              <input
                type="file"
                accept=".txt,.docx,.pdf"
                className="file-input file-input-bordered file-input-sm w-full"
                onChange={e => setAnswerFile(e.target.files?.[0] || null)}
              />
              {answerFile && (
                <p className="text-xs text-success mt-1">已选择: {answerFile.name}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {step === 'preview' && preview && (
        <div className="space-y-4">
          {/* 题库名称 */}
          <div className="form-control">
            <label className="label">
              <span className="label-text font-display">题库名称</span>
            </label>
            <input
              type="text"
              className="input input-bordered"
              value={bankName}
              onChange={e => setBankName(e.target.value)}
              placeholder="输入题库名称"
            />
          </div>

          {/* 答案匹配结果 */}
          {preview.answerMatch && (
            <div className={`alert ${preview.answerMatch.unmatched > 0 ? 'alert-warning' : 'alert-success'}`}>
              {preview.answerMatch.unmatched > 0 ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <CheckCircle className="w-5 h-5" />
              )}
              <div>
                <p className="font-display text-sm">
                  {preview.answerMatch.unmatched > 0
                    ? `答案匹配有 ${preview.answerMatch.unmatched} 处不一致`
                    : `全部 ${preview.answerMatch.matched} 题答案匹配成功！`}
                </p>
                {preview.answerMatch.details.length > 0 && (
                  <details className="mt-2">
                    <summary className="text-xs cursor-pointer">查看详情</summary>
                    <ul className="text-xs mt-1 space-y-1 max-h-40 overflow-auto">
                      {preview.answerMatch.details.map((d, i) => (
                        <li key={i} className="text-base-content/70">{d}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            </div>
          )}

          {/* 题目预览 */}
          <div>
            <h3 className="font-display text-sm mb-2 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              解析结果（共 {preview.questions.length} 题）
            </h3>
            <div className="space-y-2 max-h-96 overflow-auto">
              {preview.questions.slice(0, 20).map((q, i) => (
                <div key={i} className="card bg-base-200 p-3">
                  <p className="text-sm font-medium">
                    {i + 1}. {q.questionText}
                  </p>
                  <div className="ml-4 mt-1">
                    {q.options.map((opt, j) => (
                      <p key={j} className="text-xs text-base-content/60">{opt}</p>
                    ))}
                  </div>
                  {q.correctAnswer && (
                    <p className="text-xs text-success mt-1">
                      答案: {q.correctAnswer}
                    </p>
                  )}
                </div>
              ))}
              {preview.questions.length > 20 && (
                <p className="text-center text-xs text-base-content/40">
                  ...还有 {preview.questions.length - 20} 题
                </p>
              )}
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex gap-3">
            <button
              className="btn btn-outline flex-1"
              onClick={() => { setStep('upload'); setPreview(null); setError('') }}
            >
              <XCircle className="w-4 h-4" /> 重新上传
            </button>
            <button
              className="btn btn-primary flex-1"
              onClick={handleConfirm}
            >
              <CheckCircle className="w-4 h-4" /> 确认入库
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
