"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Search, Loader2, UserPlus, Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const searchSchema = z.object({
  query: z.string().min(1, "Enter a username to search"),
})

type Profile = {
  id: string
  username: string | null
  avatar_url: string | null
  level: number | null
}

type FriendEdge = {
  user_id?: string
  friend_id?: string
  status: 'pending' | 'accepted'
}

export function UserSearch() {
  const [results, setResults] = useState<Profile[]>([])
  const [loading, setLoading] = useState(false)
  const [requestStatus, setRequestStatus] = useState<Record<string, 'pending' | 'sent' | 'none' | 'friends' | 'incoming'>>({})
  const { toast } = useToast()
  const supabase = createClient()

  const form = useForm<z.infer<typeof searchSchema>>({
    resolver: zodResolver(searchSchema),
    defaultValues: { query: "" },
  })

  async function onSearch(values: z.infer<typeof searchSchema>) {
    setLoading(true)
    setResults([])

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      toast({ title: "Sign in required", description: "Please sign in to search for friends." })
      setLoading(false)
      return
    }
    
    // Simple username search
    const { data: profiles, error } = await supabase
      .from('profiles')
      .select('*')
      .ilike('username', `%${values.query}%`)
      .limit(5)
    
    if (error) {
      setLoading(false)
      toast({ variant: "destructive", title: "Search failed", description: error.message })
      return
    }

    if (profiles) {
        const typedProfiles = profiles as Profile[]
        const filteredProfiles = typedProfiles.filter((p) => p.id !== user.id)
        const profileIds = filteredProfiles.map((p) => p.id)
        
        // Check outgoing (I added them)
        const { data: sent } = await supabase
            .from('friendships')
            .select('friend_id, status')
            .eq('user_id', user.id)
            .in('friend_id', profileIds)

        // Check incoming (They added me)
        const { data: received } = await supabase
            .from('friendships')
            .select('user_id, status')
            .eq('friend_id', user.id)
            .in('user_id', profileIds)

        const outgoingEdges = (sent ?? []) as FriendEdge[]
        const incomingEdges = (received ?? []) as FriendEdge[]
        const statusMap: Record<string, 'pending' | 'sent' | 'none' | 'friends' | 'incoming'> = {}

        filteredProfiles.forEach((profile) => {
            const outgoing = outgoingEdges.find((f) => f.friend_id === profile.id)
            const incoming = incomingEdges.find((f) => f.user_id === profile.id)

            if (outgoing?.status === 'accepted' || incoming?.status === 'accepted') {
                 statusMap[profile.id] = 'friends'
            } else if (outgoing?.status === 'pending') {
                 statusMap[profile.id] = 'sent'
            } else if (incoming?.status === 'pending') {
                 statusMap[profile.id] = 'incoming'
            } else {
                 statusMap[profile.id] = 'none'
            }
        })

        setRequestStatus(statusMap)
        setResults(filteredProfiles)
    }
    
    setLoading(false)
  }

  async function sendRequest(userId: string) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      if (user.id === userId) {
          toast({ title: "You cannot add yourself!" })
          return
      }

      setRequestStatus(prev => ({ ...prev, [userId]: 'pending' }))

      const { error } = await supabase
          .from('friendships')
          .insert({
              user_id: user.id,
              friend_id: userId,
              status: 'pending'
          })

      if (error) {
          toast({ variant: "destructive", title: "Failed to send request", description: error.message })
          setRequestStatus(prev => ({ ...prev, [userId]: 'none' }))
      } else {
          toast({ title: "Friend request sent!" })
          setRequestStatus(prev => ({ ...prev, [userId]: 'sent' }))
      }
  }

  return (
    <div className="space-y-4">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSearch)} className="flex gap-2">
          <FormField
            control={form.control}
            name="query"
            render={({ field }) => (
              <FormItem className="flex-1">
                <FormControl>
                  <div className="relative">
                     <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                     <Input className="pl-9" placeholder="Search users by username..." {...field} />
                  </div>
                </FormControl>
              </FormItem>
            )}
          />
          <Button type="submit" disabled={loading}>
             {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
          </Button>
        </form>
      </Form>

      <div className="space-y-2">
         {results.map(profile => (
             <div key={profile.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                 <div className="flex items-center gap-3">
                     <Avatar>
                         <AvatarImage src={profile.avatar_url ?? undefined} />
                         <AvatarFallback>{profile.username?.[0]?.toUpperCase() ?? "U"}</AvatarFallback>
                     </Avatar>
                     <div>
                         <p className="font-medium">{profile.username ?? "Unknown user"}</p>
                         <p className="text-xs text-muted-foreground">Level {profile.level ?? 1}</p>
                     </div>
                 </div>
                 <Button 
                    size="sm" 
                    variant={requestStatus[profile.id] === 'sent' || requestStatus[profile.id] === 'friends' ? "secondary" : "default"}
                    disabled={requestStatus[profile.id] !== 'none'}
                    onClick={() => sendRequest(profile.id)}
                 >
                    {requestStatus[profile.id] === 'sent' ? (
                        <><Check className="mr-2 w-3 h-3" /> Sent</>
                    ) : requestStatus[profile.id] === 'friends' ? (
                        <><Check className="mr-2 w-3 h-3" /> Friends</>
                    ) : requestStatus[profile.id] === 'incoming' ? (
                        <><UserPlus className="mr-2 w-3 h-3" /> Accept</>
                    ) : (
                        <><UserPlus className="mr-2 w-3 h-3" /> Add</>
                    )}
                 </Button>
             </div>
         ))}
         {results.length === 0 && !loading && form.formState.isSubmitted && (
             <p className="text-sm text-center text-muted-foreground py-4">No users found.</p>
         )}
      </div>
    </div>
  )
}

