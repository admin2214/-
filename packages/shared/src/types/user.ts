/** 用户设置 */
export interface UserSettings {
  name: string
  examTime: string | null
}

/** 用户答题统计（首页展示用） */
export interface UserStats {
  totalAnswered: number
  correctRate: number
  todayAnswered: number
  streakDays: number
}
