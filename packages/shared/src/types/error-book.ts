import type { Question } from './question'

/** 错题本条目 */
export interface ErrorBookItem {
  id: number
  question: Question
  errorCount: number
  lastWrongAt: string
  mastered: boolean
}

/** 错题统计数据 */
export interface ErrorStats {
  totalErrors: number
  /** 薄弱知识点分布 */
  weakTags: { tag: string; count: number }[]
  /** 掌握率 0-1 */
  masteredRate: number
}
