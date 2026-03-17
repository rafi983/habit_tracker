"use client"

import { useMemo } from "react"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { useHabitStore } from "@/lib/store"
import { format, subDays, eachDayOfInterval } from "date-fns"

export function WeeklyPerformanceChart() {
  const { logs, habits } = useHabitStore()
  
  const data = useMemo(() => {
    const today = new Date()
    const last7Days = eachDayOfInterval({
        start: subDays(today, 6),
        end: today
    })

    return last7Days.map(day => {
        const dateStr = format(day, "yyyy-MM-dd")
        
        // Count completions for this day
        let completed = 0
        const dayHabits = habits.filter(h => {
             // For now, simplify and assume all habits are tracked every day for chart
             // Or better: filter based on habit creation date
             return new Date(h.created_at) <= day
        })

        // Check logs
        // logs is Record<habitId, HabitLog[]>
        Object.values(logs).forEach(habitLogs => {
            if (habitLogs?.some(l => l.date === dateStr && l.completed)) {
                completed++
            }
        })

        return {
            name: format(day, "EEE"),
            completed: completed,
            // total: dayHabits.length // Just showing absolute completions for now
        }
    })
  }, [logs, habits])

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data}>
        <XAxis 
            dataKey="name" 
            stroke="#888888" 
            fontSize={12} 
            tickLine={false} 
            axisLine={false}
        />
        <YAxis
            stroke="#888888"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}`}
        />
        <Tooltip 
            cursor={{fill: 'transparent'}}
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
        />
        <Bar dataKey="completed" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" />
      </BarChart>
    </ResponsiveContainer>
  )
}


