import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Habit, HabitLog } from '@/types'
import { subDays, isSameDay, parseISO } from 'date-fns' // Updated imports
import { createClient } from '@/lib/supabase/client' // New import

const normalizeDate = (input: string | Date): string => {
  if (input instanceof Date) {
    return input.toISOString().slice(0, 10)
  }

  const raw = String(input)
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
    return raw.slice(0, 10)
  }

  const parsed = new Date(raw)
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10)
  }

  return raw.slice(0, 10)
}

// Helper to calculate streak
const calculateStreak = (logs: HabitLog[]): number => {
    if (!logs || logs.length === 0) return 0;
    
    // Sort logs by date descending
    const sortedLogs = [...logs]
        .filter(l => l.completed)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (sortedLogs.length === 0) return 0;

    const today = new Date();
    const latestLogDate = parseISO(sortedLogs[0].date);
    
    // If last log was not today or yesterday, streak is broken, unless we want to be lenient.
    // Let's say if it's strictly consecutive days.
    
    // Check if the latest log is today or yesterday
    const isTodayOrYesterday = isSameDay(latestLogDate, today) || isSameDay(latestLogDate, subDays(today, 1));
    if (!isTodayOrYesterday) return 0;

    let streak = 1;
    let currentDate = latestLogDate;

    for (let i = 1; i < sortedLogs.length; i++) {
        const prevDate = parseISO(sortedLogs[i].date);
        const expectedPrevDate = subDays(currentDate, 1);
        
        if (isSameDay(prevDate, expectedPrevDate)) {
            streak++;
            currentDate = prevDate;
        } else {
            break;
        }
    }

    return streak;
}

interface HabitState {
  habits: Habit[]
  logs: Record<string, HabitLog[]> // keyed by habit_id for easier access
  addHabit: (habit: Omit<Habit, 'id' | 'created_at' | 'streak' | 'user_id'>) => void
  toggleHabit: (habitId: string, date: string) => void
  deleteHabit: (id: string) => void
  setHabits: (habits: Habit[]) => void // New
  setLogs: (logs: HabitLog[]) => void // New
  reset: () => void // New
  getHabitsForDate: (date: string) => Habit[]
  getCompletion: (habitId: string, date: string) => boolean
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      habits: [],
      logs: {},
      addHabit: async (habitData) => { // Made async
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        const activeUserId = session?.user?.id ?? 'local-user'

        const newHabit = {
          id: crypto.randomUUID(),
          user_id: activeUserId,
          created_at: new Date().toISOString(),
          streak: 0,
          ...habitData,
        }

        // 1. Update Local (Optimistic)
        set((state) => ({
          habits: [...state.habits, newHabit],
        }))

        // 2. Update Cloud (Background)
        if (session?.user) {
             // Only send columns that exist in `habits` table.
             const { error } = await supabase.from('habits').insert({
                 id: newHabit.id,
                 user_id: session.user.id,
                 title: newHabit.title,
                 description: newHabit.description,
                 frequency: newHabit.frequency,
                 target_days: newHabit.target_days,
                 created_at: newHabit.created_at,
             })

             if (error) {
                 // Roll back optimistic add if cloud write fails for signed-in user.
                 set((state) => ({
                     habits: state.habits.filter((h) => h.id !== newHabit.id),
                 }))
             }
        }
      },
      setHabits: (habits) => set({ habits }),
      setLogs: (logs) => {
          // Convert array of logs to record map
          const logsMap: Record<string, HabitLog[]> = {}
          logs.forEach(rawLog => {
              const log: HabitLog = {
                  ...rawLog,
                  date: normalizeDate(rawLog.date),
              }

              if (!logsMap[log.habit_id]) logsMap[log.habit_id] = []
              logsMap[log.habit_id].push(log)
          })
          
          set((state) => {
              // Recalculate streaks for all habits
              const updatedHabits = state.habits.map(habit => ({
                  ...habit,
                  streak: calculateStreak(logsMap[habit.id] || [])
              }))

              return { logs: logsMap, habits: updatedHabits }
          })
      },
      reset: () => set({ habits: [], logs: {} }), // New
      toggleHabit: async (habitId, date) => { // Made async
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        const normalizedDate = normalizeDate(date)
        
        // We need to determine action (add vs remove) derived from state
        // But we need to do it inside set() to be atomic, or read state first.
        // Let's read state first for decision, then set.
        const state = get() 
        const currentLogs = state.logs[habitId] || []
        const existingLog = currentLogs.find((log) => normalizeDate(log.date) === normalizedDate)
        
        if (existingLog) {
            // REMOVE Logic
            set((state) => {
                 const currentLogs = state.logs[habitId] || []
                 const updatedLogs = currentLogs.filter(l => normalizeDate(l.date) !== normalizedDate)
                 
                 // Update Streak
                 const newStreak = calculateStreak(updatedLogs)
                 const updatedHabits = state.habits.map(h => 
                     h.id === habitId ? { ...h, streak: newStreak } : h
                 )

                 return {
                     habits: updatedHabits,
                     logs: {
                         ...state.logs,
                         [habitId]: updatedLogs
                     }
                 }
            })
            
            // Cloud Sync
            if (session?.user) {
                await supabase
                    .from('habit_logs')
                    .delete()
                    .match({ habit_id: habitId, date: normalizedDate })
            }
            
        } else {
            // ADD Logic
            const newLog = {
              id: crypto.randomUUID(),
              habit_id: habitId,
              date: normalizedDate,
              completed: true,
            }
            
            set((state) => {
                 const currentLogs = state.logs[habitId] || []
                 const updatedLogs = [...currentLogs, newLog]
                 
                 // Update Streak
                 const newStreak = calculateStreak(updatedLogs)
                 const updatedHabits = state.habits.map(h => 
                     h.id === habitId ? { ...h, streak: newStreak } : h
                 )

                 return {
                     habits: updatedHabits,
                     logs: {
                         ...state.logs,
                         [habitId]: updatedLogs
                     }
                 }
            })

            // Cloud Sync
            if (session?.user) {
                await supabase
                    .from('habit_logs')
                    .insert({
                        ...newLog,
                        user_id: session.user.id
                    })
            }
        }
      },
      deleteHabit: async (id) => { // Made async
        set((state) => {
          const restLogs = { ...state.logs }
          delete restLogs[id]
          return {
            habits: state.habits.filter((h) => h.id !== id),
            logs: restLogs,
          }
        })
        
        const supabase = createClient()
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
             await supabase.from('habits').delete().eq('id', id)
             // Logs cascade delete usually, but good to be safe if not set in DB
        }
      },
      getHabitsForDate: (date) => {
        const { habits } = get()
        const dayOfWeek = new Date(date).getDay() // 0 = Sunday
        // Filter mainly by recurrence rules
        return habits.filter((h) => {
             if (h.frequency === 'daily') return true;
             // Basic implementation for now
             return h.target_days.includes(dayOfWeek);
        })
      },
      getCompletion: (habitId, date) => {
        const { logs } = get()
        const normalizedDate = normalizeDate(date)
        return logs[habitId]?.some((l) => normalizeDate(l.date) === normalizedDate && l.completed) || false
      },
    }),
    {
      name: 'habit-storage',
    }
  )
)
