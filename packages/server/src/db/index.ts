import initSqlJs from 'sql.js'
import { drizzle } from 'drizzle-orm/sql-js'
import * as schema from './schema'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.resolve(__dirname, '..', '..', 'data', 'little-flower.db')

// 确保 data 目录存在
const dataDir = path.dirname(DB_PATH)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

let _drizzleDb: ReturnType<typeof drizzle<typeof schema>> | null = null
let _sqlDb: import('sql.js').Database | null = null

/** 初始化数据库（启动时调用一次） */
export async function initDb() {
  const SQL = await initSqlJs()

  let buffer: ArrayBuffer | undefined
  if (fs.existsSync(DB_PATH)) {
    buffer = fs.readFileSync(DB_PATH) as ArrayBuffer
  }

  _sqlDb = new SQL.Database(buffer ? new Uint8Array(buffer) : undefined)

  // 建表（如果不存在）
  _sqlDb.run(`
    CREATE TABLE IF NOT EXISTS user_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL DEFAULT '',
      exam_time TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS question_banks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      source_type TEXT NOT NULL DEFAULT 'upload',
      question_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bank_id INTEGER NOT NULL REFERENCES question_banks(id) ON DELETE CASCADE,
      sort_order INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      question_type TEXT NOT NULL DEFAULT 'single',
      options TEXT NOT NULL DEFAULT '[]',
      correct_answer TEXT NOT NULL,
      explanation TEXT DEFAULT '',
      tags TEXT DEFAULT '[]',
      difficulty INTEGER NOT NULL DEFAULT 3,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_questions_bank ON questions(bank_id, sort_order);
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL UNIQUE REFERENCES questions(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS practice_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bank_id INTEGER NOT NULL REFERENCES question_banks(id),
      mode TEXT NOT NULL DEFAULT 'sequential',
      style TEXT NOT NULL DEFAULT 'exam',
      scope TEXT NOT NULL DEFAULT 'all',
      total_count INTEGER NOT NULL,
      completed_count INTEGER NOT NULL DEFAULT 0,
      correct_count INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL DEFAULT (datetime('now')),
      finished_at TEXT
    );
    CREATE TABLE IF NOT EXISTS exam_configs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bank_id INTEGER NOT NULL UNIQUE REFERENCES question_banks(id),
      time_limit_sec INTEGER NOT NULL DEFAULT 2700,
      question_count INTEGER NOT NULL DEFAULT 100,
      pass_score INTEGER NOT NULL DEFAULT 60,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS answer_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
      user_answer TEXT NOT NULL,
      is_correct INTEGER NOT NULL DEFAULT 0,
      mode TEXT NOT NULL DEFAULT 'normal',
      answered_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_answer_records_q ON answer_records(question_id);
    CREATE TABLE IF NOT EXISTS error_book (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL UNIQUE REFERENCES questions(id) ON DELETE CASCADE,
      error_count INTEGER NOT NULL DEFAULT 1,
      last_wrong_at TEXT NOT NULL DEFAULT (datetime('now')),
      mastered INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS exam_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bank_id INTEGER NOT NULL REFERENCES question_banks(id),
      total_count INTEGER NOT NULL,
      correct_count INTEGER NOT NULL,
      wrong_count INTEGER NOT NULL,
      score REAL NOT NULL,
      duration_sec INTEGER NOT NULL,
      started_at TEXT NOT NULL,
      finished_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS exam_details (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL REFERENCES exam_records(id) ON DELETE CASCADE,
      question_id INTEGER NOT NULL REFERENCES questions(id),
      sort_order INTEGER NOT NULL,
      user_answer TEXT,
      is_correct INTEGER,
      answered_at TEXT
    );
    CREATE TABLE IF NOT EXISTS emotion_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      trigger_type TEXT NOT NULL,
      triggered_at TEXT NOT NULL DEFAULT (datetime('now')),
      date_key TEXT NOT NULL,
      acknowledged INTEGER NOT NULL DEFAULT 0
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_emotion_logs_unique ON emotion_logs(trigger_type, date_key);
  `)

  // 迁移：检测并补全缺失的列
  const migrateColumns = () => {
    const cols = _sqlDb!.exec('PRAGMA table_info(questions)')
    if (cols.length > 0) {
      const colNames = cols[0].values.map((r: unknown[]) => r[1])
      if (!colNames.includes('difficulty')) {
        _sqlDb!.run('ALTER TABLE questions ADD COLUMN difficulty INTEGER NOT NULL DEFAULT 3')
        console.log('📌 迁移: 已添加 questions.difficulty 列')
      }
    }
  }
  migrateColumns()

  // 初始化默认用户设置
  const result = _sqlDb.exec('SELECT id FROM user_settings LIMIT 1')
  if (result.length === 0 || result[0].values.length === 0) {
    _sqlDb.run("INSERT INTO user_settings (name) VALUES ('')")
  }

  _drizzleDb = drizzle(_sqlDb, { schema })
  saveDb()
  console.log('✅ 数据库已初始化:', DB_PATH)
}

/** 获取 Drizzle 数据库实例（initDb 后可用） */
export function getDrizzle() {
  if (!_drizzleDb) throw new Error('数据库未初始化，请先调用 initDb()')
  return _drizzleDb
}

/** 保存到磁盘 */
export function saveDb() {
  if (!_sqlDb) return
  const data = _sqlDb.export()
  fs.writeFileSync(DB_PATH, Buffer.from(data))
}

export { schema }
