"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { 
  LayoutDashboard, 
  BarChart2, 
  Users, 
  Trophy
} from "lucide-react"
import { UserNav } from "@/components/user-nav"
import { ModeToggle } from "@/components/mode-toggle"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname()

  return (
    <div className={cn("pb-12 min-h-screen border-r bg-background", className)}>
      <div className="space-y-4 py-4">
        <div className="px-4 py-2">
          <Link href="/" className="flex items-center gap-2 mb-6 px-2 hover:opacity-90 transition-opacity">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
               <Trophy className="w-6 h-6" />
             </div>
            <h2 className="text-xl font-bold tracking-tight">HabitWait</h2>
          </Link>
          <div className="space-y-1">
            <Button 
                asChild 
                variant={pathname === "/dashboard" ? "secondary" : "ghost"} 
                className="w-full justify-start"
            >
              <Link href="/dashboard">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </Button>
            <Button 
                asChild 
                variant={pathname === "/dashboard/analytics" ? "secondary" : "ghost"} 
                className="w-full justify-start"
            >
              <Link href="/dashboard/analytics">
                <BarChart2 className="mr-2 h-4 w-4" />
                Analytics
              </Link>
            </Button>
            <Button 
                asChild 
                variant={pathname === "/dashboard/social" ? "secondary" : "ghost"} 
                className="w-full justify-start"
            >
              <Link href="/dashboard/social">
                <Users className="mr-2 h-4 w-4" />
                Social
              </Link>
            </Button>
          </div>
        </div>
        <div className="px-4 py-2">
           <h3 className="mb-2 px-2 text-xs font-semibold tracking-tight text-muted-foreground">
             Settings
           </h3>
           <div className="space-y-1">
             <div className="flex items-center gap-2 px-2 py-1.5">
                <ModeToggle />
                <span className="text-sm">Theme</span>
             </div>
           </div>
        </div>
      </div>
      
      <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
             <UserNav showDetails />
          </div>
      </div>
    </div>
  )
}
