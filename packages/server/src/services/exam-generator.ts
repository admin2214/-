import { getQuestionIdsByBank, getQuestionsByIds } from './question-bank.js'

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
 * 先查 ID 再随机抽取，最后批量加载完整题目——避免对全库题目做 JSON 解析
 */
export function generateExamQuestions(bankId: number, questionCount = 100) {
  // 第一步：只查 ID（轻量，无 JSON 解析）
  const allIds = getQuestionIdsByBank(bankId)

  if (allIds.length === 0) {
    throw new Error('题库为空，无法生成考试')
  }

  // 第二步：洗牌 + 截取
  const count = Math.min(questionCount, allIds.length)
  const selectedIds = shuffle(allIds).slice(0, count)

  // 第三步：按选中 ID 批量加载完整题目，并按洗牌顺序排列
  const questions = getQuestionsByIds(selectedIds)
  const idOrder = new Map(selectedIds.map((id, i) => [id, i]))
  questions.sort((a, b) => (idOrder.get(a.id) || 0) - (idOrder.get(b.id) || 0))

  return {
    questions,
    total: count,
  }
}
