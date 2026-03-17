"use client"

import { useEffect, useMemo } from "react"
import { createClient } from "@/lib/supabase/client"
import { useHabitStore } from "@/lib/store"
import { useToast } from "@/hooks/use-toast"
import { HabitLog } from "@/types"
import { User } from "@supabase/supabase-js"

export function useSync() {
    const { setHabits, setLogs, reset } = useHabitStore()
    const { toast } = useToast()
    const supabase = useMemo(() => createClient(), [])

    useEffect(() => {
        const syncData = async (userId?: string, userHint?: User) => {
             const authUser = userHint ?? (await supabase.auth.getUser()).data.user
             const resolvedUserId = userId ?? authUser?.id
             if (!resolvedUserId) return

             // Remote is source-of-truth for signed-in users.
             const { data: remoteHabits, error: habitsError } = await supabase
                .from('habits')
                .select('*')
                .eq('user_id', resolvedUserId)
            
             if (habitsError) {
                 toast({
                     variant: "destructive",
                     title: "Sync Error",
                     description: "Failed to fetch habits."
                 })
                 return
             }

             setHabits(remoteHabits ?? [])

             const { data: remoteLogs, error: logsError } = await supabase
                .from('habit_logs')
                .select('*')
                .eq('user_id', resolvedUserId)
            
             if (logsError) {
                 toast({
                     variant: "destructive",
                     title: "Sync Error",
                     description: "Failed to fetch habit logs."
                 })
                 return
             }

             setLogs((remoteLogs ?? []) as HabitLog[])

             const { data: profile } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', resolvedUserId)
                .single()
             
             if (!profile) {
                 const base = (authUser?.email?.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase()
                 const username = `${base}_${resolvedUserId.slice(0, 6)}`
                 await supabase.from('profiles').insert({
                     id: resolvedUserId,
                     username,
                     avatar_url: authUser?.user_metadata?.avatar_url ?? null,
                     xp: 0,
                     level: 1
                 })
             }
        }
        
        // Initial sync on mount
        syncData()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
                reset()
                syncData(session?.user?.id, session?.user)
            } else if (event === 'SIGNED_OUT') {
                reset()
            }
        })

        return () => {
            subscription.unsubscribe()
        }
    }, [supabase, toast, setHabits, setLogs, reset])
}
