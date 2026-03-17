"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useHabitStore } from "@/lib/store"
import { Trophy, Flame, CheckCircle2, TrendingUp } from "lucide-react"
import { eachDayOfInterval, format, subDays } from "date-fns"
import { createClient } from "@/lib/supabase/client"

export function StatsCards() {
  const { habits, logs } = useHabitStore()
  const [profileLevel, setProfileLevel] = useState(1)
  const [profileXp, setProfileXp] = useState(0)

  const totalHabits = habits.length
  const longestStreak = Math.max(0, ...habits.map(h => h.streak))
  const habitsAddedLast30Days = useMemo(() => {
    const cutoff = subDays(new Date(), 29)
    return habits.filter((h) => new Date(h.created_at) >= cutoff).length
  }, [habits])

  useEffect(() => {
    const supabase = createClient()

    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from("profiles")
        .select("level, xp")
        .eq("id", user.id)
        .single()

      if (profile) {
        setProfileLevel(profile.level ?? 1)
        setProfileXp(profile.xp ?? 0)
      }
    }

    loadProfile()
  }, [])

  const computeCompletionRate = useCallback((start: Date, end: Date) => {
    const days = eachDayOfInterval({ start, end })
    let totalPossible = 0

    const startStr = format(start, "yyyy-MM-dd")
    const endStr = format(end, "yyyy-MM-dd")

    days.forEach((day) => {
      const dayOfWeek = day.getDay()

      const dayHabits = habits.filter((habit) => {
        if (habit.frequency === "daily") return true
        return habit.target_days.includes(dayOfWeek)
      })

      dayHabits.forEach(() => {
        totalPossible++
      })
    })

    const habitsById = new Map(habits.map((h) => [h.id, h]))
    const allLogs = Object.values(logs).flat()
    const seen = new Set<string>()
    let totalCompleted = 0

    allLogs.forEach((log) => {
      if (!log.completed) return

      const logDate = String(log.date).slice(0, 10)
      if (logDate < startStr || logDate > endStr) return

      const habit = habitsById.get(log.habit_id)
      if (!habit) return

      const completionKey = `${habit.id}:${logDate}`
      if (seen.has(completionKey)) return
      seen.add(completionKey)
      totalCompleted++
    })

    if (totalPossible === 0) return 0
    const rawRate = (totalCompleted / totalPossible) * 100
    return rawRate === 0 && totalCompleted > 0 ? 0.1 : Number(rawRate.toFixed(1))
  }, [habits, logs])

  const completionRate = useMemo(() => {
    const today = new Date()
    return computeCompletionRate(subDays(today, 29), today)
  }, [computeCompletionRate])

  const weeklyDelta = useMemo(() => {
    const today = new Date()
    const currentWeekRate = computeCompletionRate(subDays(today, 6), today)
    const previousWeekEnd = subDays(today, 7)
    const previousWeekRate = computeCompletionRate(subDays(previousWeekEnd, 6), previousWeekEnd)
    return Number((currentWeekRate - previousWeekRate).toFixed(1))
  }, [computeCompletionRate])

  const currentLevelBaseXp = Math.max(0, (profileLevel - 1) * 500)
  const nextLevelXp = Math.max(500, profileLevel * 500)
  const xpProgress = Math.max(0, Math.min(100, ((profileXp - currentLevelBaseXp) / (nextLevelXp - currentLevelBaseXp)) * 100))
  
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Habits</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalHabits}</div>
          <p className="text-xs text-muted-foreground">{habitsAddedLast30Days} added in last 30 days</p> 
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Longest Streak</CardTitle>
          <Flame className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{longestStreak} Days</div>
          <p className="text-xs text-muted-foreground">Keep the fire burning!</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{completionRate}%</div>
          <p className="text-xs text-muted-foreground">{weeklyDelta >= 0 ? `+${weeklyDelta}%` : `${weeklyDelta}%`} vs last week</p>
        </CardContent>
      </Card>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Current Level</CardTitle>
          <Trophy className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{profileLevel}</div>
          <p className="text-xs text-muted-foreground">{profileXp} XP total</p>
          <div className="w-full bg-secondary h-1.5 rounded-full mt-2 overflow-hidden">
             <div className="bg-primary h-full" style={{ width: `${xpProgress}%` }} />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

