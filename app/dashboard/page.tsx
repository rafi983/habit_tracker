"use client"

import { useState } from "react"
import { format, addDays, subDays, isToday } from "date-fns"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Filter, Layers } from "lucide-react"
import { AnimatePresence } from "framer-motion"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useHabitStore } from "@/lib/store"
import { HabitCard } from "@/components/habit-card"
import { CreateHabitDialog } from "@/components/create-habit-dialog"
import { cn } from "@/lib/utils"

export default function DashboardPage() {
  const [date, setDate] = useState<Date>(new Date())
  const { getHabitsForDate } = useHabitStore()

  const todaysHabits = getHabitsForDate(format(date, "yyyy-MM-dd"))
  const completedCount = todaysHabits.filter(h => 
      useHabitStore.getState().getCompletion(h.id, format(date, "yyyy-MM-dd"))
  ).length
  
  const progress = todaysHabits.length > 0 
      ? Math.round((completedCount / todaysHabits.length) * 100) 
      : 0

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Today&apos;s Focus</h1>
          <p className="text-muted-foreground mt-1">
             Manage your daily rituals and keep the streak alive.
          </p>
        </div>
        <div className="flex items-center gap-2">
           <Button variant="outline" size="sm" className="hidden sm:flex">
             <Filter className="mr-2 w-4 h-4" /> Filter
           </Button>
           <CreateHabitDialog />
        </div>
      </div>

      {/* Date Navigation & Progress */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-card border rounded-xl p-4 shadow-sm">
         <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setDate(subDays(date, 1))}>
                <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <Popover>
                <PopoverTrigger asChild>
                <Button
                    variant={"outline"}
                    className={cn(
                    "w-[240px] justify-start text-left font-normal border-none bg-secondary/50 hover:bg-secondary",
                    !date && "text-muted-foreground"
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(d) => d && setDate(d)}
                    initialFocus
                />
                </PopoverContent>
            </Popover>

            <Button variant="ghost" size="icon" onClick={() => setDate(addDays(date, 1))}>
                <ChevronRight className="w-4 h-4" />
            </Button>

            {isToday(date) && (
               <span className="ml-2 text-xs font-medium bg-primary/10 text-primary px-2 py-1 rounded-full">
                  Today
               </span>
            )}
         </div>

         <div className="flex items-center gap-4 w-full sm:w-auto">
             <div className="flex-1 sm:flex-none text-right">
                 <span className="text-sm font-medium text-muted-foreground">Daily Goal</span>
                 <div className="flex items-center justify-end gap-2">
                    <span className="text-2xl font-bold">{progress}%</span>
                    <span className="text-xs text-muted-foreground">({completedCount}/{todaysHabits.length})</span>
                 </div>
             </div>
             {/* Circular Progress (CSS only for simplicity) */}
             <div 
               className="w-12 h-12 rounded-full border-4 border-secondary flex items-center justify-center relative"
               style={{ 
                   background: `conic-gradient(var(--primary) ${progress}%, transparent 0)`
               }}
             >
                <div className="absolute inset-1 bg-card rounded-full" />
             </div>
         </div>
      </div>

      {/* Habits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
         <AnimatePresence mode="popLayout">
            {todaysHabits.length > 0 ? (
                todaysHabits.map((habit) => (
                    <HabitCard key={habit.id} habit={habit} date={date} />
                ))
            ) : (
                <div className="col-span-full flex flex-col items-center justify-center py-20 bg-muted/20 border-2 border-dashed rounded-xl">
                   <Layers className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
                   <p className="text-muted-foreground font-medium">No habits scheduled for {format(date, "MMMM do")}</p>
                   <Button variant="link" onClick={() => setDate(new Date())}>Go to Today</Button>
                </div>
            )}
         </AnimatePresence>
      </div>
    </div>
  )
}

