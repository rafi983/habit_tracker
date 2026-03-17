"use client"

import { Trophy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { UserSearch } from "@/components/social/user-search"
import { FriendRequests } from "@/components/social/friend-requests"
import { FriendList } from "@/components/social/friend-list"

export default function SocialPage() {
  return (
    <div className="flex-1 space-y-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Social Connect</h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="col-span-2 space-y-4">
             <Tabs defaultValue="friends" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="friends">Leaderboard</TabsTrigger>
                    <TabsTrigger value="find">Find Friends</TabsTrigger>
                </TabsList>
                <TabsContent value="friends" className="space-y-4 mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Your Circle</CardTitle>
                            <CardDescription>See who is leading the pack this week.</CardDescription>
                        </CardHeader>
                        <CardContent>
                             <FriendList />
                        </CardContent>
                    </Card>
                </TabsContent>
                <TabsContent value="find" className="space-y-4 mt-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Discovery</CardTitle>
                            <CardDescription>Search for friends by username to add them.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <UserSearch />
                        </CardContent>
                    </Card>
                </TabsContent>
             </Tabs>
        </div>

        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">Requests</CardTitle>
                </CardHeader>
                <CardContent>
                    <FriendRequests />
                </CardContent>
            </Card>
            
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 p-6 rounded-xl border border-primary/20 text-center space-y-2">
                <div className="bg-background w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                    <Trophy className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-bold">Weekly Challenge</h3>
                <p className="text-sm text-muted-foreground">Complete 20 habits this week to earn the &quot;Consistent&quot; badge.</p>
                <Button size="sm" className="w-full mt-2" variant="outline">Join Challenge</Button>
            </div>
        </div>
      </div>
    </div>
  )
}
