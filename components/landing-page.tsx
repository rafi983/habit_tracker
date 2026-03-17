"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { motion } from "framer-motion"
import { Check, ArrowRight, Zap, BarChart3, Cloud, Layout } from "lucide-react"
import { ModeToggle } from "@/components/mode-toggle"

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="px-6 h-16 flex items-center justify-between border-b sticky top-0 bg-background/80 backdrop-blur z-50">
        <div className="flex items-center gap-2 font-bold text-xl">
           <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
             <Check className="w-5 h-5" />
           </div>
           <span>HabitWait</span>
        </div>
        <nav className="flex items-center gap-4">
           {/* <Link href="#features" className="text-sm font-medium hover:underline underline-offset-4 hidden md:block">
             Features
           </Link>
           <Link href="#pricing" className="text-sm font-medium hover:underline underline-offset-4 hidden md:block">
             Pricing
           </Link> */}
           <ModeToggle />
           <Button asChild>
             <Link href="/dashboard">Go to Dashboard</Link>
           </Button>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center py-20 md:py-32 px-4 text-center space-y-8 bg-gradient-to-b from-background to-secondary/20">
         <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-4 max-w-3xl"
         >
            <div className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary-foreground mb-4 border border-primary/10">
               Version 2.0 is live
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
               Build Better Habits,<br /> 
               <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  One Day at a Time.
               </span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
               The ultimate tracking tool for high achievers. Visualise your progress, gamify your life, and stay consistent with our local-first, cloud-synced platform.
            </p>
         </motion.div>

         <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center gap-4 pt-4"
         >
            <Button size="lg" className="h-12 px-8 text-base shadow-xl shadow-primary/20" asChild>
               <Link href="/dashboard">
                 Start Tracking Free <ArrowRight className="ml-2 w-4 h-4" />
               </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 px-8 text-base">
               View Demo
            </Button>
         </motion.div>
         
         {/* Mockup / Visual */}
         <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="w-full max-w-5xl mt-16 rounded-xl border bg-card p-2 shadow-2xl"
         >
             <div className="aspect-video w-full rounded-lg bg-secondary/50 overflow-hidden relative">
                 {/* Abstract representation of the dashboard */}
                 <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/20 font-bold text-4xl">
                    Dashboard Preview
                 </div>
                 {/* You could put a real screenshot here later */}
             </div>
         </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6 bg-secondary/10">
         <div className="container mx-auto max-w-6xl">
            <h2 className="text-3xl font-bold text-center mb-16">Everything you need to succeed</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
               <FeatureCard 
                  icon={<Zap className="w-6 h-6 text-yellow-500" />}
                  title="Instant Sync"
                  description="Use offline on the train, sync instantly when you reconnect. Your data is always safe."
               />
               <FeatureCard 
                  icon={<BarChart3 className="w-6 h-6 text-blue-500" />}
                  title="Deep Analytics"
                  description="Heatmaps, streak calendars, and completion rates help you understand your patterns."
               />
               <FeatureCard 
                  icon={<Layout className="w-6 h-6 text-purple-500" />}
                  title="Gamified Growth"
                  description="Level up as you complete tasks. Earn badges and track your XP visually."
               />
                <FeatureCard 
                  icon={<Cloud className="w-6 h-6 text-sky-500" />}
                  title="Cloud Backup"
                  description="Never lose your streaks. Secure cloud storage powered by Supabase."
               />
            </div>
         </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t text-center text-sm text-muted-foreground">
         <p>&copy; 2024 HabitWait. Built with Next.js & Supabase.</p>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
   return (
      <div className="p-6 rounded-2xl border bg-card hover:shadow-lg transition-shadow duration-300">
         <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center mb-4">
            {icon}
         </div>
         <h3 className="text-xl font-bold mb-2">{title}</h3>
         <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
   )
}

