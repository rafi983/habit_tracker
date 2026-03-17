"use client"

import { useState } from "react"
import Link from "next/link"
import { format, addDays, subDays, isToday, isSameDay } from "date-fns"
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Trophy, Flame, ChartBar, Users } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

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
// Import Tabs components
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HabitHeatmap } from "@/components/analytics/habit-heatmap"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ModeToggle } from "@/components/mode-toggle"
import { UserNav } from "@/components/user-nav"
import { AuthDialog } from "@/components/auth-dialog" // New

export function Dashboard() {
  const [date, setDate] = useState<Date>(new Date())
  const { getHabitsForDate, habits } = useHabitStore()
  
  // Calculate some basic stats for the gamification header
  const totalHabits = habits.length
  // Mock XP calculation - ideally this comes from the store/database
  const currentLevel = 5
  const currentXP = 2450
  const nextLevelXP = 3000
  const progressPercent = (currentXP / nextLevelXP) * 100

  const todaysHabits = getHabitsForDate(format(date, "yyyy-MM-dd"))
  const completedCount = todaysHabits.filter(h => useHabitStore.getState().getCompletion(h.id, format(date, "yyyy-MM-dd"))).length
  const progress = todaysHabits.length > 0 ? (completedCount / todaysHabits.length) * 100 : 0

  return (
    <div className="flex flex-col min-h-screen bg-background pb-20 md:pb-0">
      {/* Header / Gamification Bar */}
      <header className="sticky top-0 z-30 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex items-center justify-between h-16 px-4 mx-auto">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl hover:opacity-90 transition-opacity">
             <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
               <Trophy className="w-5 h-5" />
             </div>
             <span>HabitWait</span>
          </Link>

          <div className="flex items-center gap-4">
            <ModeToggle />
            <div className="hidden md:flex flex-col items-end mr-2">
                <span className="text-xs text-muted-foreground font-medium">Level {currentLevel}</span>
                <div className="w-32 h-2 bg-secondary rounded-full overflow-hidden">
                   <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-purple-500" 
                      style={{ width: `${progressPercent}%` }}
                   />
                </div>
            </div>
            <CreateHabitDialog />
            <UserNav />
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto p-4 max-w-4xl space-y-8">
        <Tabs defaultValue="daily" className="w-full">
            <div className="flex items-center justify-between mb-4">
               <TabsList>
                  <TabsTrigger value="daily">Daily Habits</TabsTrigger>
                  <TabsTrigger value="analytics">Analytics</TabsTrigger>
                  <TabsTrigger value="social">Social</TabsTrigger>
               </TabsList>
            </div>

            <TabsContent value="daily" className="space-y-8">
                {/* Date Navigation */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 py-4">
                    <div className="flex items-center gap-2 bg-secondary/30 p-1 rounded-lg">
                        <Button variant="ghost" size="icon" onClick={() => setDate(subDays(date, 1))}>
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn(
                                "w-[240px] justify-start text-left font-normal border-none bg-transparent hover:bg-background shadow-none",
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
                    </div>

                    <div className="text-right hidden md:block">
                        <p className="text-sm text-muted-foreground">
                            {isToday(date) ? "Today's Progress" : `Progress for ${format(date, "MMM d")}`}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="text-2xl font-bold">{Math.round(progress)}%</span>
                            <span className="text-sm text-muted-foreground">({completedCount}/{todaysHabits.length})</span>
                        </div>
                    </div>
                </div>

                {/* Habits List */}
                <div className="space-y-4">
                    {todaysHabits.length === 0 ? (
                        <div className="text-center py-20 border-2 border-dashed rounded-xl">
                            <p className="text-muted-foreground mb-4">No habits scheduled for this day.</p>
                            <p className="text-sm text-muted-foreground">Relax or add a new habit!</p>
                        </div>
                    ) : (
                        <AnimatePresence mode="popLayout">
                            {todaysHabits.map((habit) => (
                                <HabitCard key={habit.id} habit={habit} date={date} />
                            ))}
                        </AnimatePresence>
                    )}
                </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
                <Card>
                   <CardHeader>
                      <CardTitle>Activity Heatmap</CardTitle>
                      <CardDescription>Your habit completion history over the last 90 days.</CardDescription>
                   </CardHeader>
                   <CardContent>
                      <HabitHeatmap />
                   </CardContent>
                </Card>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                   <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Total Habits</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{habits.length}</div>
                      </CardContent>
                   </Card>
                   <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Longest Streak</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                            {Math.max(0, ...habits.map(h => h.streak))} days
                        </div>
                      </CardContent>
                   </Card>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">
                           {/* Calculate Completion Rate (Past 30 Days) */}
                           {(() => {
                               const past30Days = 30
                               let totalPossible = 0
                               let totalCompleted = 0
                               const { logs, habits } = useHabitStore.getState()
                               
                               for (let i = 0; i < past30Days; i++) {
                                   const dateStr = format(subDays(date, i), "yyyy-MM-dd")
                                   const dayHabits = getHabitsForDate(dateStr)
                                   totalPossible += dayHabits.length
                                   
                                   dayHabits.forEach(h => {
                                       if (logs[h.id]?.some(l => l.date === dateStr && l.completed)) {
                                           totalCompleted++
                                       }
                                   })
                               }
                               
                               return totalPossible > 0 
                                   ? Math.round((totalCompleted / totalPossible) * 100) + "%" 
                                   : "0%"
                           })()}
                        </div>
                      </CardContent>
                   </Card>
                </div>
            </TabsContent>

            <TabsContent value="social">
               <div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed rounded-xl">
                  <div className="bg-secondary p-4 rounded-full mb-4">
                     <Users className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold">Social Challenges</h3>
                  <p className="text-muted-foreground max-w-sm mt-2 mb-6">
                     Connect with friends, compete in challenges, and share your progress.
                     Enable online sync to start.
                  </p>
                  <div className="flex gap-2 justify-center">
                      <AuthDialog />
                  </div>
               </div>
            </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}

