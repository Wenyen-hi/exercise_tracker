"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useData } from "@/lib/data-provider-db"
import { useMonthStore } from "@/lib/month-store"
import { SessionTypeBadge } from "@/components/dashboard/session-type-badge"
import { formatVolume, formatDistance, formatTime } from "@/lib/utils"
import type { Session, WorkoutType } from "@/lib/types"
import { format } from "date-fns"
import { Plus } from "lucide-react"
import { useRouter } from "next/navigation"

type DayCell = {
  date: Date
  dateISO: string
  isCurrentMonth: boolean
  sessions: Session[]
}

export function CalendarGrid() {
  const { sessions, applyTemplate, templates } = useData()
  const { selectedMonth } = useMonthStore()
  const router = useRouter()
  const [selectedDay, setSelectedDay] = useState<DayCell | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // Generate calendar grid
  const generateCalendar = (): DayCell[] => {
    const [year, month] = selectedMonth.split("-").map(Number)
    const firstDay = new Date(year, month - 1, 1)
    const lastDay = new Date(year, month, 0)

    // Get the starting Monday
    const startDate = new Date(firstDay)
    const dayOfWeek = startDate.getDay()
    const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1
    startDate.setDate(startDate.getDate() - daysToSubtract)

    // Generate 6 weeks (42 days)
    const cells: DayCell[] = []
    const currentDate = new Date(startDate)

    for (let i = 0; i < 42; i++) {
      // Create dateISO in local timezone to avoid timezone issues
      const dateISO = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`
      const daySessions = sessions.filter((s) => s.dateISO === dateISO)

      cells.push({
        date: new Date(currentDate),
        dateISO,
        isCurrentMonth: currentDate.getMonth() === month - 1,
        sessions: daySessions,
      })

      currentDate.setDate(currentDate.getDate() + 1)
    }

    return cells
  }

  const calendarDays = generateCalendar()

  const handleDayClick = (day: DayCell) => {
    setSelectedDay(day)
    setIsDrawerOpen(true)
  }

  const handleAddSession = (templateId: string) => {
    if (!selectedDay) return
    applyTemplate(templateId, selectedDay.dateISO)
    setIsDrawerOpen(false)
    router.refresh()
  }

  const handleQuickEntry = () => {
    if (!selectedDay) return
    console.log('Navigating to quick entry with date:', selectedDay.dateISO)
    router.push(`/quick-entry?date=${selectedDay.dateISO}`)
    setIsDrawerOpen(false)
  }

  // Count session types for a day
  const getSessionTypeCounts = (sessions: Session[]) => {
    return sessions.reduce(
      (acc, s) => {
        acc[s.workoutType] = (acc[s.workoutType] || 0) + 1
        return acc
      },
      {} as Record<WorkoutType, number>,
    )
  }

  return (
    <>
      <Card className="shadow-card p-4">
        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
            <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((day) => {
            const totalSets = day.sessions.reduce((sum, s) => sum + (s.computed?.totalSets || 0), 0)
            const sessionCounts = getSessionTypeCounts(day.sessions)
            // Fix timezone issue by creating date in local timezone
            const today = new Date()
            const todayISO = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
            const isToday = day.dateISO === todayISO

            return (
              <button
                key={day.dateISO}
                onClick={() => handleDayClick(day)}
                className={`
                  min-h-[100px] p-2 rounded-lg border transition-colors text-left
                  ${day.isCurrentMonth ? "bg-card border-border" : "bg-muted/30 border-transparent"}
                  ${isToday ? "ring-2 ring-primary" : ""}
                  hover:bg-accent hover:border-accent-foreground/20
                `}
              >
                <div className="flex flex-col h-full">
                  <div className="text-sm font-medium mb-1">{day.date.getDate()}</div>

                  {day.sessions.length > 0 && (
                    <div className="space-y-1 flex-1">
                      <div className="text-xs text-muted-foreground">{totalSets} sets</div>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(sessionCounts).map(([type, count]) => (
                          <SessionTypeBadge key={type} type={type as WorkoutType} count={count} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </Card>

      {/* Day Detail Drawer */}
      <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>{selectedDay && format(selectedDay.date, "EEEE, MMMM d, yyyy")}</SheetTitle>
            <SheetDescription>
              {selectedDay?.sessions.length || 0} session{selectedDay?.sessions.length !== 1 ? "s" : ""} logged
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6">
            {/* Existing Sessions */}
            {selectedDay?.sessions.map((session) => (
              <Card key={session.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <SessionTypeBadge type={session.workoutType} count={1} />
                </div>

                <div className="space-y-2">
                  {session.entries.map((entry) => (
                    <div key={entry.id} className="text-sm">
                      <div className="font-medium">
                        {entry.exerciseNameSnapshot}
                        {entry.variant && <span className="text-muted-foreground ml-1">({entry.variant})</span>}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {entry.sets.length} set{entry.sets.length !== 1 ? "s" : ""}
                        {entry.sets[0]?.reps && ` × ${entry.sets[0].reps} reps`}
                        {entry.sets[0]?.weightKg && ` @ ${entry.sets[0].weightKg} kg`}
                      </div>
                    </div>
                  ))}
                </div>

                {session.computed && (
                  <div className="mt-3 pt-3 border-t border-border text-xs text-muted-foreground space-y-1">
                    {session.computed.totalVolumeKg > 0 && (
                      <div>Volume: {formatVolume(session.computed.totalVolumeKg)}</div>
                    )}
                    {session.computed.totalDistanceKm > 0 && (
                      <div>Distance: {formatDistance(session.computed.totalDistanceKm)}</div>
                    )}
                    {session.computed.totalTimeMin > 0 && <div>Time: {formatTime(session.computed.totalTimeMin)}</div>}
                  </div>
                )}
              </Card>
            ))}

            {/* Add Session */}
            <div className="space-y-3">
              <h4 className="text-sm font-medium">Add Session</h4>

              <Button onClick={handleQuickEntry} className="w-full bg-transparent" variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Quick Entry
              </Button>

              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Or apply a template:</p>
                {templates.map((template) => (
                  <Button
                    key={template.id}
                    onClick={() => handleAddSession(template.id)}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                  >
                    {template.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
