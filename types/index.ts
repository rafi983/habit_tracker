export type Habit = {
  id: string
  user_id: string
  title: string
  description?: string
  frequency: 'daily' | 'weekly' | 'custom'
  target_days: number[] // 0-6 for weekly days
  streak: number
  created_at: string
}

export type HabitLog = {
  id: string
  habit_id: string
  date: string // ISO date string YYYY-MM-DD
  completed: boolean
  value?: number // for numeric habits
}

