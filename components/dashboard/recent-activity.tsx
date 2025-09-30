"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Session } from "@/lib/types"
import { formatDistance, formatTime, formatVolume } from "@/lib/utils"
import { SessionTypeBadge } from "./session-type-badge"
import { format } from "date-fns"

type RecentActivityProps = {
  sessions: Session[]
}

export function RecentActivity({ sessions }: RecentActivityProps) {
  const recentSessions = [...sessions].sort((a, b) => b.dateISO.localeCompare(a.dateISO)).slice(0, 10)

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Last 10 workout sessions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recentSessions.map((session) => (
            <div
              key={session.id}
              className="flex items-center justify-between border-b border-border pb-3 last:border-0"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <SessionTypeBadge type={session.workoutType} count={1} />
                  <span className="text-sm font-medium">{format(new Date(session.dateISO), "MMM d, yyyy")}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground">
                  {session.entries.map((e) => e.exerciseNameSnapshot).join(", ")}
                </div>
              </div>
              <div className="text-right text-sm">
                {session.computed && (
                  <>
                    {session.computed.totalVolumeKg > 0 && (
                      <div className="font-medium">{formatVolume(session.computed.totalVolumeKg)}</div>
                    )}
                    {session.computed.totalDistanceKm > 0 && (
                      <div className="font-medium">{formatDistance(session.computed.totalDistanceKm)}</div>
                    )}
                    {session.computed.totalTimeMin > 0 && (
                      <div className="text-xs text-muted-foreground">{formatTime(session.computed.totalTimeMin)}</div>
                    )}
                    <div className="text-xs text-muted-foreground">{session.computed.totalSets} sets</div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
