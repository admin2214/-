/** 题目类型 */
export type QuestionType = 'single' | 'multiple' | 'judge'

/** 单道题目 */
export interface Question {
  id: number
  bankId: number
  sortOrder: number
  questionText: string
  questionType: QuestionType
  /** JSON 字符串数组，如 ["A. 选项一", "B. 选项二"] */
  options: string[]
  /** 正确答案，单选题如 "A"，多选题如 "AB" */
  correctAnswer: string
  explanation: string
  /** 知识点标签 */
  tags: string[]
  createdAt: string
}

/** 题库 */
export interface QuestionBank {
  id: number
  name: string
  sourceType: 'upload' | 'manual'
  questionCount: number
  createdAt: string
}

/** 文件解析结果（上传预览用） */
export interface ParsedQuestion {
  questionText: string
  questionType: QuestionType
  options: string[]
  correctAnswer: string
  explanation: string
}

/** 答案匹配结果 */
export interface AnswerMatchResult {
  matched: number
  unmatched: number
  /** 差异详情，如 "第3题: 题库答案为A，答案文件为C" */
  details: string[]
}

/** 上传预览响应 */
export interface UploadPreview {
  questions: ParsedQuestion[]
  answerMatch?: AnswerMatchResult
  fileName: string
}
