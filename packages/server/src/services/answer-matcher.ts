import type { AnswerMatchResult, ParsedQuestion } from '@little-flower/shared'

/** 答案章节 */
interface AnswerSection {
  name: string
  answers: string[]
}

/** 章节标题正则：匹配 "XX专项刷题"、"XX答案汇总" 等 */
const SECTION_RE = /专项刷题|答案汇总|参考答案|模拟试卷|冲刺卷|预测卷/

/** 是否为章节标题行（含章节关键词且不含数字.答案格式） */
function isSectionHeader(line: string): boolean {
  return SECTION_RE.test(line) && !/^\d+\s*\./.test(line)
}

/**
 * 解析答案文件，按章节分组
 * 每个章节标题后的答案归入该章节
 */
function parseAnswerSections(text: string): AnswerSection[] {
  const sections: AnswerSection[] = []
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0)

  let currentSection: AnswerSection = { name: '', answers: [] }
  let hasTitle = false

  for (const line of lines) {
    // 检测章节标题
    if (isSectionHeader(line)) {
      // 保存上一章节
      if (currentSection.answers.length > 0 || currentSection.name) {
        sections.push({ ...currentSection })
      }
      currentSection = { name: line, answers: [] }
      hasTitle = true
      continue
    }

    // 解析 "数字.答案" 格式（可同行多个，如 1.C 2.D 3.ABC）
    const multiMatch = line.match(/\d+\s*\.\s*([A-Da-d]+)/g)
    if (multiMatch) {
      for (const m of multiMatch) {
        const letterMatch = m.match(/\d+\s*\.\s*([A-Da-d]+)/)
        if (letterMatch) currentSection.answers.push(letterMatch[1].toUpperCase())
      }
      continue
    }

    // 跳过纯标题/说明行
    if (/^\d{1,3}\s*$/.test(line)) continue                     // 页码
    if (/微信扫码|购买正版课程/.test(line)) continue            // 水印
  }

  // 保存最后一节
  if (currentSection.answers.length > 0) {
    sections.push(currentSection)
  }

  // 如果没有检测到章节，所有答案归入默认章节
  if (!hasTitle && sections.length === 0) {
    // 用旧逻辑回退：提取所有有效行
    return [{ name: '', answers: parseAllAnswers(text) }]
  }

  return sections
}

/** 回退逻辑：无章节标题时直接提取全部答案 */
function parseAllAnswers(text: string): string[] {
  const answers: string[] = []
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0)
  for (const line of lines) {
    const multiMatch = line.match(/\d+\s*\.\s*([A-Da-d]+)/g)
    if (multiMatch) {
      for (const m of multiMatch) {
        const letterMatch = m.match(/\d+\s*\.\s*([A-Da-d]+)/)
        if (letterMatch) answers.push(letterMatch[1].toUpperCase())
      }
      continue
    }
    if (/^\d{1,3}\s*$/.test(line)) continue
    if (/微信扫码|购买正版课程/.test(line)) continue
    const letterMatch = line.match(/^([A-Da-d]+)/)
    if (letterMatch) { answers.push(letterMatch[1].toUpperCase()); continue }
    if (/^[对√✓]/u.test(line)) { answers.push('对'); continue }
    if (/^[错×✗]/u.test(line)) { answers.push('错'); continue }
  }
  return answers
}

/**
 * 从多个章节中找到与题库最匹配的章节
 * 策略：1. 按名称相似度  2. 按答案数量匹配  3. 第一个章节
 */
function findBestSection(
  sections: AnswerSection[],
  questionCount: number,
  bankName?: string
): AnswerSection | null {
  if (sections.length === 0) return null
  if (sections.length === 1) return sections[0]

  // 只考虑有答案的章节
  const nonEmpty = sections.filter(s => s.answers.length > 0)

  // 策略 1：按名称相似度匹配
  if (bankName) {
    const nameChars = new Set(bankName.replace(/[^一-龥]/g, ''))
    let bestScore = 0
    let bestSection: AnswerSection | null = null

    for (const sec of nonEmpty) {
      if (!sec.name) continue
      const secChars = new Set(sec.name.replace(/[^一-龥]/g, ''))
      const common = [...nameChars].filter(c => secChars.has(c)).length
      // 相似度 = 交集 / 并集
      const union = new Set([...nameChars, ...secChars]).size
      const score = union > 0 ? common / union : 0

      if (score > bestScore && score >= 0.3) {
        bestScore = score
        bestSection = sec
      }
    }
    if (bestSection) return bestSection
  }

  // 策略 2：答案数量最接近题目数量
  if (nonEmpty.length > 0) {
    const sorted = [...nonEmpty].sort(
      (a, b) => Math.abs(a.answers.length - questionCount) - Math.abs(b.answers.length - questionCount)
    )
    return sorted[0]
  }

  // 回退
  return sections[0]
}

/**
 * 解析答案文件文本为答案数组（单章节，向后兼容）
 * 如果是多章节文件，用旧逻辑提取全部答案
 */
export function parseAnswerText(text: string): string[] {
  return parseAllAnswers(text)
}

/**
 * 比对题库解析结果和答案文件（自动匹配最佳章节）
 */
export function matchAnswers(
  parsedQuestions: ParsedQuestion[],
  answerText: string,
  bankName?: string
): AnswerMatchResult {
  const sections = parseAnswerSections(answerText)
  const best = findBestSection(sections, parsedQuestions.length, bankName)
  const answers = best ? best.answers : parseAllAnswers(answerText)

  const details: string[] = []
  let matched = 0
  let unmatched = 0

  if (best && best.name) {
    details.push(`📂 匹配章节: "${best.name}"（共 ${best.answers.length} 个答案）`)
  }
  if (sections.length > 1 && best) {
    const otherNames = sections.filter(s => s !== best).map(s => s.name || '(未命名)')
    details.push(`📋 其他章节: ${otherNames.join('、')}`)
  }

  const maxLen = Math.max(parsedQuestions.length, answers.length)

  for (let i = 0; i < maxLen; i++) {
    const q = parsedQuestions[i]
    const a = answers[i]

    if (!q && a) {
      unmatched++
      details.push(`答案文件多出第 ${i + 1} 题: ${a}`)
    } else if (q && !a) {
      unmatched++
      details.push(`题库第 ${i + 1} 题无对应答案: ${q.questionText.slice(0, 30)}...`)
    } else if (q && a) {
      if (q.correctAnswer === a) {
        matched++
      } else {
        unmatched++
        details.push(`第 ${i + 1} 题: 题库答案为 ${q.correctAnswer || '(空)'}，答案文件为 ${a}`)
      }
    }
  }

  return { matched, unmatched, details }
}

/**
 * 将答案合并到解析的题目中（自动匹配最佳章节）
 */
export function applyAnswers(
  parsedQuestions: ParsedQuestion[],
  answerText: string,
  bankName?: string
): ParsedQuestion[] {
  const sections = parseAnswerSections(answerText)
  const best = findBestSection(sections, parsedQuestions.length, bankName)
  const answers = best ? best.answers : parseAllAnswers(answerText)

  return parsedQuestions.map((q, i) => ({
    ...q,
    correctAnswer: answers[i] || q.correctAnswer,
  }))
}
