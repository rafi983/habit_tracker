"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Trophy, Loader2, Star, Zap } from "lucide-react"

type Profile = {
  id: string
  username: string | null
  avatar_url: string | null
  xp: number | null
  level: number | null
}

export function FriendList() {
  const [friends, setFriends] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchFriends() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        setFriends([])
        setLoading(false)
        return
      }

      // Since we create reciprocal rows on accept, simple query works
      const { data: friendships, error } = await supabase
        .from('friendships')
        .select('friend_id')
        .eq('user_id', user.id)
        .eq('status', 'accepted')

      if (error) {
          setLoading(false)
          return
      }

      if (friendships && friendships.length > 0) {
          const friendIds = friendships.map(f => f.friend_id)
          const { data: profiles, error: profilesError } = await supabase
              .from('profiles')
              .select('*')
              .in('id', friendIds)

          if (profilesError) {
              setFriends([])
              setLoading(false)
              return
          }
          
          if (profiles) {
              // Sort by XP for leaderboard
              const sorted = (profiles as Profile[]).sort((a, b) => (b.xp || 0) - (a.xp || 0))
              setFriends(sorted)
          }
      } else {
          setFriends([])
      }
      setLoading(false)
    }
    fetchFriends()
  }, [supabase])

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>

  if (friends.length === 0) {
      return (
          <div className="text-center py-12 border-2 border-dashed rounded-xl bg-muted/10">
              <p className="text-muted-foreground mb-4">You haven&apos;t added any friends yet.</p>
              <p className="text-sm">Search for users to build your leaderboard!</p>
          </div>
      )
  }

  return (
    <div className="space-y-4">
      {friends.map((friend, index) => (
        <Card key={friend.id} className="overflow-hidden">
           <CardContent className="p-4 flex items-center gap-4">
              <div className="font-bold text-lg w-6 text-center text-muted-foreground">
                  {index + 1}
              </div>
              <Avatar className="h-10 w-10 border-2 border-background">
                 <AvatarImage src={friend.avatar_url ?? undefined} />
                 <AvatarFallback>{friend.username?.[0] ?? "U"}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                 <div className="flex items-center gap-2">
                    <span className="font-semibold">{friend.username ?? "Unknown user"}</span>
                    {index === 0 && <Trophy className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                 </div>
                 <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                    <span className="flex items-center gap-1">
                        <Star className="w-3 h-3" /> Lvl {friend.level ?? 1}
                    </span>
                    <span className="flex items-center gap-1">
                        <Zap className="w-3 h-3" /> {friend.xp ?? 0} XP
                    </span>
                 </div>
              </div>
           </CardContent>
           {/* Progress bar relative to top friend could go here */}
        </Card>
      ))}
    </div>
  )
}
