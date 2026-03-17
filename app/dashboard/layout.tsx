"use client"

import { Sidebar } from "@/components/sidebar"
import { useSync } from "@/hooks/use-sync"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MobileNav } from "@/components/mobile-nav"
import Link from "next/link"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  useSync()

  return (
    <div className="flex bg-background h-screen overflow-hidden">
      <Sidebar className="hidden lg:block w-64 flex-shrink-0" />
      <div className="flex-1 flex flex-col h-full bg-muted/20">
        <header className="h-14 border-b bg-background/50 backdrop-blur lg:hidden flex items-center px-4">
             <MobileNav />
             <Link href="/" className="font-bold ml-2 hover:opacity-90 transition-opacity">HabitWait</Link>
        </header>
        <ScrollArea className="flex-1 p-4 md:p-6 lg:p-10">
          <div className="container mx-auto max-w-7xl animate-in fade-in zoom-in-95 duration-500">
             {children}
          </div>
        </ScrollArea>
      </div>
    </div>
  )
}

