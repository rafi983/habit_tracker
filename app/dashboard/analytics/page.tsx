"use client"

import { HabitHeatmap } from "@/components/analytics/habit-heatmap"
import { StatsCards } from "@/components/analytics/stats-cards"
import { WeeklyPerformanceChart } from "@/components/analytics/weekly-chart"
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AnalyticsPage() {
  return (
    <div className="flex-1 space-y-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h2>
      </div>
      <StatsCards />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
            <CardHeader>
            <CardTitle>Completion Heatmap</CardTitle>
                <CardDescription>Your consistency over time.</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
            <HabitHeatmap />
            </CardContent>
        </Card>
        <Card className="col-span-3">
            <CardHeader>
            <CardTitle>Weekly Performance</CardTitle>
            <CardDescription>Which days are you most productive?</CardDescription>
            </CardHeader>
            <CardContent>
            <WeeklyPerformanceChart />
            </CardContent>
        </Card>
      </div>
    </div>
  )
}


