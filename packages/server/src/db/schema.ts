import { sqliteTable, text, integer, real, uniqueIndex } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

/** 用户设置 */
export const userSettings = sqliteTable('user_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().default(''),
  examTime: text('exam_time'),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
})

/** 题库 */
export const questionBanks = sqliteTable('question_banks', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  sourceType: text('source_type').notNull().default('upload'),
  questionCount: integer('question_count').notNull().default(0),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
})

/** 题目 */
export const questions = sqliteTable('questions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  bankId: integer('bank_id').notNull().references(() => questionBanks.id, { onDelete: 'cascade' }),
  sortOrder: integer('sort_order').notNull(),
  questionText: text('question_text').notNull(),
  questionType: text('question_type').notNull().default('single'),
  options: text('options').notNull().default('[]'),
  correctAnswer: text('correct_answer').notNull(),
  explanation: text('explanation').default(''),
  tags: text('tags').default('[]'),
  difficulty: integer('difficulty').notNull().default(3),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
})

/** 答题记录 */
export const answerRecords = sqliteTable('answer_records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  questionId: integer('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  userAnswer: text('user_answer').notNull(),
  isCorrect: integer('is_correct').notNull().default(0),
  mode: text('mode').notNull().default('normal'),
  answeredAt: text('answered_at').notNull().default(sql`(datetime('now'))`),
})

/** 错题本（按题聚合） */
export const errorBook = sqliteTable('error_book', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  questionId: integer('question_id').notNull().unique().references(() => questions.id, { onDelete: 'cascade' }),
  errorCount: integer('error_count').notNull().default(1),
  lastWrongAt: text('last_wrong_at').notNull().default(sql`(datetime('now'))`),
  mastered: integer('mastered').notNull().default(0),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
})

/** 考试记录 */
export const examRecords = sqliteTable('exam_records', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  bankId: integer('bank_id').notNull().references(() => questionBanks.id),
  totalCount: integer('total_count').notNull(),
  correctCount: integer('correct_count').notNull(),
  wrongCount: integer('wrong_count').notNull(),
  score: real('score').notNull(),
  durationSec: integer('duration_sec').notNull(),
  startedAt: text('started_at').notNull(),
  finishedAt: text('finished_at').notNull().default(sql`(datetime('now'))`),
})

/** 考试题目明细 */
export const examDetails = sqliteTable('exam_details', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  examId: integer('exam_id').notNull().references(() => examRecords.id, { onDelete: 'cascade' }),
  questionId: integer('question_id').notNull().references(() => questions.id),
  sortOrder: integer('sort_order').notNull(),
  userAnswer: text('user_answer'),
  isCorrect: integer('is_correct'),
  answeredAt: text('answered_at'),
})

/** 题目收藏 */
export const favorites = sqliteTable('favorites', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  questionId: integer('question_id').notNull().unique().references(() => questions.id, { onDelete: 'cascade' }),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
})

/** 刷题会话 */
export const practiceSessions = sqliteTable('practice_sessions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  bankId: integer('bank_id').notNull().references(() => questionBanks.id),
  mode: text('mode').notNull().default('sequential'),
  style: text('style').notNull().default('exam'),
  scope: text('scope').notNull().default('all'),
  totalCount: integer('total_count').notNull(),
  completedCount: integer('completed_count').notNull().default(0),
  correctCount: integer('correct_count').notNull().default(0),
  startedAt: text('started_at').notNull().default(sql`(datetime('now'))`),
  finishedAt: text('finished_at'),
})

/** 考试配置 */
export const examConfigs = sqliteTable('exam_configs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  bankId: integer('bank_id').notNull().unique().references(() => questionBanks.id),
  timeLimitSec: integer('time_limit_sec').notNull().default(2700),
  questionCount: integer('question_count').notNull().default(100),
  passScore: integer('pass_score').notNull().default(60),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
})

/** 情绪触发日志 */
export const emotionLogs = sqliteTable('emotion_logs', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  triggerType: text('trigger_type').notNull(),
  triggeredAt: text('triggered_at').notNull().default(sql`(datetime('now'))`),
  dateKey: text('date_key').notNull(),
  acknowledged: integer('acknowledged').notNull().default(0),
}, (table) => ({
  uniqueTrigger: uniqueIndex('idx_emotion_logs_unique').on(table.triggerType, table.dateKey),
}))
