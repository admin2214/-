import type { FastifyInstance } from 'fastify'
import { createQuestionBank, deleteQuestionBank, getQuestionBanks } from '../services/question-bank.js'
import { matchAnswers, applyAnswers } from '../services/answer-matcher.js'
import type { ParsedQuestion, QuestionType, UploadPreview } from '@little-flower/shared'

function parseQuestionsFromText(text: string): ParsedQuestion[] {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0)
  const questions: ParsedQuestion[] = []

  let i = 0
  while (i < lines.length) {
    const qMatch = lines[i].match(/^(?:第\s*)?(\d+)\s*[\.\、\)）题]\s*(.+)/)
    if (!qMatch) { i++; continue }

    let questionText = qMatch[2]
    const options: string[] = []
    let currentAnswer = ''
    let explanation = ''
    i++

    while (i < lines.length) {
      const optLineMatch = lines[i].match(/^([A-Da-d])\s*[\.\、\)）]\s*(.+)/)
      if (optLineMatch) {
        // 一行内可能包含多个选项（如 A.1 B.2 C.3 D.4），用全局匹配全部拆出
        const allOpts = [...lines[i].matchAll(
          /([A-Da-d])\s*[\.\、\)）]\s*(.+?)(?=\s+[A-Da-d]\s*[\.\、\)）]|$)/g
        )]
        for (const m of allOpts) {
          options.push(`${m[1].toUpperCase()}. ${m[2].trim()}`)
        }
        i++
        continue
      }

      const ansMatch = lines[i].match(/^(?:答案|正确答案)[：:]\s*(.+)/)
      if (ansMatch) {
        const raw = ansMatch[1].trim()
        const letterMatch = raw.match(/^([A-Da-d]+)/)
        if (letterMatch) currentAnswer = letterMatch[1].toUpperCase()
        else if (/^[对√✓]/u.test(raw)) currentAnswer = '对'
        else if (/^[错×✗]/u.test(raw)) currentAnswer = '错'
        else currentAnswer = raw
        i++
        continue
      }

      const expMatch = lines[i].match(/^(?:解析|解释)[：:]\s*(.*)/)
      if (expMatch) {
        explanation = expMatch[1] || ''
        i++
        // 持续收集后续多行解析内容
        while (i < lines.length) {
          // 遇到下一题标题 → 解析结束
          if (/^(?:第\s*)?\d+\s*[\.\、\)）题]/.test(lines[i])) break
          // 遇到选项行或答案行 → 不是解析内容，回退
          if (/^([A-Da-d])\s*[\.\、\)）]/.test(lines[i])) break
          if (/^(?:答案|正确答案)[：:]/.test(lines[i])) break
          if (/^(?:解析|解释)[：:]/.test(lines[i])) { i++; continue }
          // 追加到解析
          explanation += '\n' + lines[i]
          i++
        }
        continue
      }

      if (/^(?:第\s*)?\d+\s*[\.\、\)）题]/.test(lines[i])) break
      // 非特殊行 → 追加到题干（处理多行题目）
      questionText += '\n' + lines[i]
      i++
    }

    let questionType: QuestionType = 'single'
    if (options.length === 2 && options[0].includes('对') && options[1].includes('错')) {
      questionType = 'judge'
    }

    // 去除题干中自带的答案标记，如 "企业物流的最大难点是（C）" → "企业物流的最大难点是（）"
    questionText = questionText.replace(/[（(]\s*[A-Da-d]\s*[）)]/g, '（）')

    questions.push({ questionText, questionType, options, correctAnswer: currentAnswer, explanation })
  }

  return questions
}

export async function uploadRoutes(app: FastifyInstance) {
  app.post('/api/banks/upload', async (req, reply) => {
    const data = await req.file()
    if (!data) return reply.status(400).send({ error: '请上传文件' })

    const buffer = await data.toBuffer()
    const text = buffer.toString('utf-8')
    const questions = parseQuestionsFromText(text)

    if (questions.length === 0) {
      const preview = text.trim().slice(0, 200) || '（文件为空）'
      return reply.status(400).send({
        error: `未能从文件中识别出题目，请检查文件格式。文件内容预览：${preview}`
      })
    }

    return { questions, fileName: data.filename } satisfies UploadPreview
  })

  app.post('/api/banks/upload-with-answer', async (req, reply) => {
    const parts = req.parts()
    let questionText = ''
    let answerText = ''
    let fileName = ''

    for await (const part of parts) {
      if (part.type === 'file') {
        const buffer = await part.toBuffer()
        if (part.fieldname === 'file') { fileName = part.filename; questionText = buffer.toString('utf-8') }
        else if (part.fieldname === 'answerFile') { answerText = buffer.toString('utf-8') }
      }
    }

    if (!questionText) return reply.status(400).send({ error: '请上传题库文件' })

    const questions = parseQuestionsFromText(questionText)
    if (questions.length === 0) {
      const preview = questionText.trim().slice(0, 200) || '（文件为空）'
      return reply.status(400).send({
        error: `未能从文件中识别出题目，请检查文件格式。文件内容预览：${preview}`
      })
    }

    let matchResult
    if (answerText) {
      // 从文件名提取题库名（去掉扩展名），用于匹配答案章节
      const bankName = fileName.replace(/\.[^.]+$/, '')

      // DEBUG: 将收到的文本写入文件，方便排查 pdf.js 提取质量
      const fs = await import('fs')
      const debugDir = 'D:/cc2/output'
      fs.writeFileSync(`${debugDir}/_debug_question_text.txt`, questionText, 'utf-8')
      fs.writeFileSync(`${debugDir}/_debug_answer_text.txt`, answerText, 'utf-8')

      // 先应用答案，再比对（否则用空的原始答案对比无意义）
      const updated = applyAnswers(questions, answerText, bankName)
      questions.splice(0, questions.length, ...updated)
      matchResult = matchAnswers(questions, answerText, bankName)
    }

    return { questions, answerMatch: matchResult, fileName } satisfies UploadPreview
  })

  app.post('/api/banks/confirm', async (req, reply) => {
    const { name, questions } = req.body as { name: string; questions: ParsedQuestion[] }
    if (!name || !questions?.length) return reply.status(400).send({ error: '题库名称和题目不能为空' })

    const bank = createQuestionBank(name, questions)
    return { bankId: bank.id, name: bank.name, questionCount: bank.questionCount }
  })

  app.get('/api/banks', async () => {
    const banks = getQuestionBanks()
    return { banks }
  })

  app.delete('/api/banks/:id', async (req) => {
    const { id } = req.params as { id: string }
    deleteQuestionBank(Number(id))
    return { success: true }
  })
}
