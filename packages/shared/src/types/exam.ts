/** 考试记录 */
export interface ExamRecord {
  id: number
  totalCount: number
  correctCount: number
  wrongCount: number
  score: number
  durationSec: number
  startedAt: string
  finishedAt: string
}

/** 考试题目明细 */
export interface ExamDetail {
  id: number
  examId: number
  questionId: number
  sortOrder: number
  userAnswer: string | null
  isCorrect: boolean | null
  answeredAt: string | null
}

/** 启动考试响应 */
export interface StartExamResponse {
  examId: number
  questions: import('./question').Question[]
  total: number
  startedAt: string
}

/** 交卷响应 */
export interface SubmitExamResponse {
  examId: number
  totalCount: number
  correctCount: number
  wrongCount: number
  score: number
  durationSec: number
  details: ExamDetail[]
}

/** 考试配置 */
export interface ExamConfig {
  id?: number
  bankId: number
  timeLimitSec: number
  /** 考试题目数量，由系统根据题库大小自动计算（上限 100 题） */
  questionCount: number
  passScore: number
}
