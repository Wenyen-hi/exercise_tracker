"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { TopBar } from "@/components/top-bar"
import { KPICard } from "@/components/dashboard/kpi-card"
import { WeeklyVolumeChart } from "@/components/dashboard/weekly-volume-chart"
import { VolumeByExerciseChart } from "@/components/dashboard/volume-by-exercise-chart"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { SessionTypeBadge } from "@/components/dashboard/session-type-badge"
import { useData } from "@/lib/data-provider-db"
import { DataMigration } from "@/components/data-migration"
import { ClientOnly } from "@/components/client-only"
import { useMonthStore } from "@/lib/month-store"
import { Activity, Dumbbell, TrendingUp, Timer, Award } from "lucide-react"
import type { WorkoutType } from "@/lib/types"

export default function DashboardPage() {
  const { sessions } = useData()
  const { selectedMonth } = useMonthStore()

  // Filter sessions for selected month
  const monthSessions = sessions.filter((s) => s.computed?.monthKey === selectedMonth)

  // Calculate KPIs
  const totalWorkouts = monthSessions.length
  const totalSets = monthSessions.reduce((sum, s) => sum + (s.computed?.totalSets || 0), 0)
  const totalVolume = monthSessions.reduce((sum, s) => sum + (s.computed?.totalVolumeKg || 0), 0)
  const totalDistance = monthSessions.reduce((sum, s) => sum + (s.computed?.totalDistanceKm || 0), 0)

  // Best lifts
  const bestSquat = Math.max(
    0,
    ...monthSessions.flatMap((s) =>
      s.entries
        .filter((e) => e.exerciseNameSnapshot === "Back Squat")
        .flatMap((e) => e.sets.filter((set) => set.reps === 5).map((set) => set.weightKg || 0)),
    ),
  )

  const bestDeadlift = Math.max(
    0,
    ...monthSessions.flatMap((s) =>
      s.entries
        .filter((e) => e.exerciseNameSnapshot === "Deadlift")
        .flatMap((e) => e.sets.filter((set) => set.reps === 1).map((set) => set.weightKg || 0)),
    ),
  )

  const bestPullups = Math.max(
    0,
    ...monthSessions.flatMap((s) =>
      s.entries.filter((e) => e.exerciseNameSnapshot === "Pull-up").flatMap((e) => e.sets.map((set) => set.reps || 0)),
    ),
  )

  const bestLsit = Math.max(
    0,
    ...monthSessions.flatMap((s) =>
      s.entries.filter((e) => e.exerciseNameSnapshot === "L-sit").flatMap((e) => e.sets.map((set) => set.timeMin || 0)),
    ),
  )

  // Session counts by type
  const sessionCounts = monthSessions.reduce(
    (acc, s) => {
      acc[s.workoutType] = (acc[s.workoutType] || 0) + 1
      return acc
    },
    {} as Record<WorkoutType, number>,
  )

  return (
    <div className="flex min-h-screen">
      <AppSidebar />
      <div className="ml-64 flex-1">
        <TopBar showDatePicker={false} />
        <main className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="mt-2 text-muted-foreground">Your workout overview and statistics</p>
          </div>

          {/* Data Migration Banner */}
          <ClientOnly>
            <DataMigration />
          </ClientOnly>

          {/* KPI Cards */}
          <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard title="Total Workouts" value={totalWorkouts} icon={Activity} />
            <KPICard title="Total Sets" value={totalSets} icon={Dumbbell} />
            <KPICard title="Total Volume" value={`${totalVolume.toFixed(0)} kg`} icon={TrendingUp} />
            <KPICard title="Running Distance" value={`${totalDistance.toFixed(1)} km`} icon={Timer} />
          </div>

          {/* Personal Bests */}
          <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KPICard
              title="Best 5-rep Squat"
              value={bestSquat > 0 ? `${bestSquat} kg` : "—"}
              icon={Award}
              subtitle="Back Squat"
            />
            <KPICard
              title="Best 1-rep Deadlift"
              value={bestDeadlift > 0 ? `${bestDeadlift} kg` : "—"}
              icon={Award}
              subtitle="Deadlift"
            />
            <KPICard
              title="Best Pull-up Reps"
              value={bestPullups > 0 ? bestPullups : "—"}
              icon={Award}
              subtitle="Single set"
            />
            <KPICard
              title="Best L-sit Time"
              value={bestLsit > 0 ? `${(bestLsit * 60).toFixed(0)}s` : "—"}
              icon={Award}
              subtitle="Single hold"
            />
          </div>

          {/* Session Type Counts */}
          <div className="mb-6">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-card">
              <h3 className="mb-3 text-sm font-medium text-muted-foreground">Session Counts</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(sessionCounts).map(([type, count]) => (
                  <SessionTypeBadge key={type} type={type as WorkoutType} count={count} />
                ))}
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="mb-6 grid gap-6 lg:grid-cols-2">
            <WeeklyVolumeChart sessions={monthSessions} />
            <VolumeByExerciseChart sessions={monthSessions} />
          </div>

          {/* Recent Activity */}
          <RecentActivity sessions={sessions} />
        </main>
      </div>
    </div>
  )
}
