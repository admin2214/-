import { getQuestionsByBank } from './question-bank.js'

/** Fisher-Yates 洗牌算法 */
function shuffle<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/**
 * 生成模拟考试题目列表
 * 随机抽取 min(100, 题库总数) 道题，打乱顺序
 */
export function generateExamQuestions(bankId: number) {
  const allQuestions = getQuestionsByBank(bankId)

  if (allQuestions.length === 0) {
    throw new Error('题库为空，无法生成考试')
  }

  const count = Math.min(100, allQuestions.length)
  const selected = shuffle(allQuestions).slice(0, count)

  return {
    questions: selected,
    total: count,
  }
}
