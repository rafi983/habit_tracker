"use client"

import { Check, Flame, Trophy } from "lucide-react"
import { motion } from "framer-motion"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { Habit } from "@/types"
import { useHabitStore } from "@/lib/store"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface HabitCardProps {
  habit: Habit
  date: Date
}

export function HabitCard({ habit, date }: HabitCardProps) {
  const dateStr = format(date, "yyyy-MM-dd")
  const { toggleHabit, getCompletion } = useHabitStore()
  const isCompleted = getCompletion(habit.id, dateStr)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      layoutId={habit.id}
    >
      <Card className={cn("transition-all duration-300", isCompleted && "bg-muted/50 border-primary/20")}>
        <CardContent className="p-4 flex items-center justify-between gap-4">
          <div className="flex-1">
            <h3 className={cn("font-medium text-lg transition-colors", isCompleted && "text-muted-foreground line-through decoration-primary/50")}>
              {habit.title}
            </h3>
            {habit.description && (
              <p className="text-sm text-muted-foreground line-clamp-1">{habit.description}</p>
            )}
            <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 text-orange-500">
                <Flame className="w-3 h-3 fill-orange-500" />
                {habit.streak} day streak
              </span>
              {habit.frequency !== 'daily' && (
                 <span className="bg-secondary px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider">
                   {habit.frequency}
                 </span>
              )}
            </div>
          </div>
          
          <Button
            size="icon"
            variant={isCompleted ? "default" : "outline"}
            className={cn(
              "h-12 w-12 rounded-full transition-all duration-500 shadow-sm",
              isCompleted 
                ? "bg-primary text-primary-foreground shadow-[0_0_15px_rgba(var(--primary),0.5)]" 
                : "hover:border-primary hover:text-primary"
            )}
            onClick={() => toggleHabit(habit.id, dateStr)}
          >
            <Check className={cn("h-6 w-6 transition-transform duration-500", isCompleted ? "scale-100" : "scale-0 opacity-0")} />
             {!isCompleted && <span className="h-4 w-4 rounded-full bg-muted-foreground/20" />}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

