"use client"

import { useMemo } from "react"
import { subMonths, format, eachDayOfInterval, isSameDay } from "date-fns"
import { useHabitStore } from "@/lib/store"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export function HabitHeatmap() {
  const logs = useHabitStore((state) => state.logs)
  
  const today = new Date()
  const startDate = subMonths(today, 3) // Last 3 months for now
  
  const days = useMemo(() => {
    return eachDayOfInterval({ start: startDate, end: today })
  }, [startDate, today])

  // Aggregate completion count per day across all habits
  const activityMap = useMemo(() => {
    const map = new Map<string, number>()
    Object.values(logs).flat().forEach(log => {
      if (log.completed) {
        const dateKey = log.date
        map.set(dateKey, (map.get(dateKey) || 0) + 1)
      }
    })
    return map
  }, [logs])

  const maxActivity = Math.max(...Array.from(activityMap.values()), 1)

  const getColor = (count: number) => {
    if (count === 0) return "bg-secondary"
    const intensity = count / maxActivity
    if (intensity < 0.25) return "bg-green-200 dark:bg-green-900"
    if (intensity < 0.5) return "bg-green-400 dark:bg-green-700"
    if (intensity < 0.75) return "bg-green-600 dark:bg-green-500"
    return "bg-green-800 dark:bg-green-300"
  }

  return (
    <div className="w-full overflow-x-auto pb-4">
       <div className="min-w-[600px] flex gap-1 flex-wrap">
          {days.map((day) => {
            const dateStr = format(day, "yyyy-MM-dd")
            const count = activityMap.get(dateStr) || 0
            
            return (
              <TooltipProvider key={dateStr}>
                <Tooltip delayDuration={0}>
                  <TooltipTrigger>
                    <div 
                      className={`w-3 h-3 rounded-sm ${getColor(count)} hover:ring-2 ring-ring/50 transition-all`}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-xs font-medium">{format(day, "MMM d")}: {count} completions</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )
          })}
       </div>
       <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
         <span>Less</span>
         <div className="w-3 h-3 rounded-sm bg-secondary" />
         <div className="w-3 h-3 rounded-sm bg-green-200 dark:bg-green-900" />
         <div className="w-3 h-3 rounded-sm bg-green-400 dark:bg-green-700" />
         <div className="w-3 h-3 rounded-sm bg-green-600 dark:bg-green-500" />
         <div className="w-3 h-3 rounded-sm bg-green-800 dark:bg-green-300" />
         <span>More</span>
       </div>
    </div>
  )
}

