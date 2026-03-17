"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Check, X, Loader2 } from "lucide-react"

type Profile = {
  id: string
  username: string | null
  avatar_url: string | null
}

export function FriendRequests() {
  const [requests, setRequests] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    async function fetchRequests() {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          setRequests([])
          setLoading(false)
          return
        }

        const { data: friendRequests, error } = await supabase
          .from('friendships')
          .select('user_id')
          .eq('friend_id', user.id)
          .eq('status', 'pending')

        if (error) {
           toast({ variant: "destructive", title: "Error", description: error.message })
        } else if (friendRequests && friendRequests.length > 0) {
           const senderIds = friendRequests.map(r => r.user_id)
           const { data: profiles, error: profilesError } = await supabase
             .from('profiles')
             .select('*')
             .in('id', senderIds)

           if (profilesError) {
             toast({ variant: "destructive", title: "Error", description: profilesError.message })
             setRequests([])
             setLoading(false)
             return
           }
           
           setRequests((profiles || []) as Profile[])
        } else {
           setRequests([])
        }
        setLoading(false)
    }
    fetchRequests()
    // Optional: Realtime subscription
  }, [supabase, toast])

  async function handleResponse(senderId: string, accept: boolean) {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      if (accept) {
          // Update status to 'accepted'
          const { error } = await supabase
              .from('friendships')
              .update({ status: 'accepted' })
              .match({ user_id: senderId, friend_id: user.id })
          
          if (!error) {
              // Also create reverse friendship for bidirectional logic simplicity?
              // The schema is unidirectional or bidirectional? Usually bidirectional needs two rows or complex queries.
              // Let's stick to simple: if accepted, relationship exists. queries need OR logic.
              // But for simpler displaying, inserting the reciprocal row is easier.
              const { error: reverseError } = await supabase.from('friendships').upsert({
                  user_id: user.id,
                  friend_id: senderId,
                  status: 'accepted'
              })

              if (reverseError) {
                toast({ variant: "destructive", title: "Accepted with warning", description: reverseError.message })
              }
              
              toast({ title: "Friend request accepted!" })
              setRequests(prev => prev.filter(r => r.id !== senderId))
          } else {
              toast({ variant: "destructive", title: "Failed to accept request", description: error.message })
          }
      } else {
          // Reject = delete request? or status 'rejected'
          const { error } = await supabase
              .from('friendships')
              .delete()
              .match({ user_id: senderId, friend_id: user.id })
          
          if (!error) {
               setRequests(prev => prev.filter(r => r.id !== senderId))
               toast({ title: "Request declined." })
          } else {
               toast({ variant: "destructive", title: "Failed to decline request", description: error.message })
          }
      }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-muted-foreground">Pending Requests</h3>
      {loading ? (
          <div className="flex justify-center p-4"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
      ) : requests.length === 0 ? (
          <p className="text-sm text-center text-muted-foreground py-2">No pending requests.</p>
      ) : (
          requests.map(req => (
              <div key={req.id} className="flex items-center justify-between p-3 rounded-lg border bg-card/50">
                  <div className="flex items-center gap-3">
                     <Avatar>
                        <AvatarImage src={req.avatar_url ?? undefined} />
                        <AvatarFallback>{req.username?.[0] ?? "U"}</AvatarFallback>
                     </Avatar>
                     <div>
                        <p className="font-medium text-sm">{req.username ?? "Unknown user"}</p>
                        <p className="text-xs text-muted-foreground">Wants to be friends</p>
                     </div>
                  </div>
                  <div className="flex gap-2">
                     <Button size="icon" variant="ghost" onClick={() => handleResponse(req.id, true)} className="h-8 w-8 text-green-500 hover:text-green-600 hover:bg-green-100 dark:hover:bg-green-900/20">
                        <Check className="w-4 h-4" />
                     </Button>
                     <Button size="icon" variant="ghost" onClick={() => handleResponse(req.id, false)} className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20">
                        <X className="w-4 h-4" />
                     </Button>
                  </div>
              </div>
          ))
      )}
    </div>
  )
}
