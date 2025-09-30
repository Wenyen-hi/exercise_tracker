"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"
import type { Session } from "@/lib/types"

type WeeklyVolumeChartProps = {
  sessions: Session[]
}

export function WeeklyVolumeChart({ sessions }: WeeklyVolumeChartProps) {
  // Group by week and sum volume
  const weeklyData = sessions.reduce(
    (acc, session) => {
      if (!session.computed) return acc
      const week = session.computed.weekNumber
      if (!acc[week]) {
        acc[week] = { week, volume: 0, sets: 0 }
      }
      acc[week].volume += session.computed.totalVolumeKg
      acc[week].sets += session.computed.totalSets
      return acc
    },
    {} as Record<number, { week: number; volume: number; sets: number }>,
  )

  const data = Object.values(weeklyData).sort((a, b) => a.week - b.week)

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Weekly Volume</CardTitle>
        <CardDescription>Total training volume by week (kg)</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `W${v}`} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              labelFormatter={(v) => `Week ${v}`}
              formatter={(value: number) => [`${value.toFixed(0)} kg`, "Volume"]}
            />
            <Line type="monotone" dataKey="volume" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
