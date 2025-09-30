"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts"
import type { Session } from "@/lib/types"

type VolumeByExerciseChartProps = {
  sessions: Session[]
}

export function VolumeByExerciseChart({ sessions }: VolumeByExerciseChartProps) {
  // Calculate volume per exercise
  const exerciseVolumes = sessions.reduce(
    (acc, session) => {
      for (const entry of session.entries) {
        const exerciseName = entry.exerciseNameSnapshot
        if (!acc[exerciseName]) {
          acc[exerciseName] = 0
        }
        for (const set of entry.sets) {
          if (set.reps && set.weightKg) {
            acc[exerciseName] += set.reps * set.weightKg
          }
        }
      }
      return acc
    },
    {} as Record<string, number>,
  )

  // Get top 8 exercises by volume
  const data = Object.entries(exerciseVolumes)
    .map(([exercise, volume]) => ({ exercise, volume }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 8)

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Volume by Exercise</CardTitle>
        <CardDescription>Top 8 exercises by total volume this month</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <YAxis type="category" dataKey="exercise" stroke="hsl(var(--muted-foreground))" fontSize={12} width={120} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
              formatter={(value: number) => [`${value.toFixed(0)} kg`, "Volume"]}
            />
            <Bar dataKey="volume" fill="hsl(var(--chart-2))" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
