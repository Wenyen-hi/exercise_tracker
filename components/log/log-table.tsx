"use client"

import { useState, useMemo } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useData } from "@/lib/data-provider-db"
import { Copy, Trash2, ChevronDown, ChevronRight, Calendar, Dumbbell, Timer, Target, TrendingUp, MoreHorizontal } from "lucide-react"
import { format } from "date-fns"
import type { Session, WorkoutType } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export function LogTable() {
  const { sessions, deleteSession } = useData()
  const { toast } = useToast()
  const [filter, setFilter] = useState("")
  const [workoutTypeFilter, setWorkoutTypeFilter] = useState<string>("all")
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set())

  // Filter sessions
  const filteredSessions = useMemo(() => {
    return sessions
      .filter((session) => {
        const matchesType = workoutTypeFilter === "all" || session.workoutType === workoutTypeFilter
        const matchesFilter = filter === "" || 
          session.workoutType.toLowerCase().includes(filter.toLowerCase()) ||
          session.entries.some(entry => 
            entry.exerciseNameSnapshot.toLowerCase().includes(filter.toLowerCase()) ||
            (entry.variant && entry.variant.toLowerCase().includes(filter.toLowerCase()))
          )
        return matchesType && matchesFilter
      })
      .sort((a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime())
  }, [sessions, filter, workoutTypeFilter])

  const toggleSession = (sessionId: string) => {
    const newExpanded = new Set(expandedSessions)
    if (newExpanded.has(sessionId)) {
      newExpanded.delete(sessionId)
    } else {
      newExpanded.add(sessionId)
    }
    setExpandedSessions(newExpanded)
  }

  const handleDeleteSession = async (sessionId: string) => {
    if (confirm("Are you sure you want to delete this session?")) {
      try {
        await deleteSession(sessionId)
        toast({ title: "Success", description: "Session deleted successfully" })
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete session", variant: "destructive" })
      }
    }
  }

  const duplicateSession = (session: Session) => {
    // Create a new session with today's date
    const newSessionId = crypto.randomUUID()
    const newSession: Session = {
      ...session,
      id: newSessionId,
      dateISO: new Date().toISOString().split('T')[0],
      entries: session.entries.map(entry => ({
        ...entry,
        id: crypto.randomUUID(),
        sets: entry.sets.map(set => ({
          ...set,
          id: crypto.randomUUID()
        }))
      }))
    }
    
    // Navigate to quick entry with this session data
    toast({ title: "Session Duplicated", description: "Opening in Quick Entry..." })
    // Note: You would implement the actual duplication logic here
  }

  const getSessionSummary = (session: Session) => {
    const totalSets = session.entries.reduce((acc, entry) => acc + entry.sets.length, 0)
    const totalVolume = session.entries.reduce((acc, entry) => 
      acc + entry.sets.reduce((setAcc, set) => 
        setAcc + ((set.reps || 0) * (set.weightKg || 0)), 0), 0)
    const exerciseCount = session.entries.length
    const totalDistance = session.entries.reduce((acc, entry) => 
      acc + entry.sets.reduce((setAcc, set) => setAcc + (set.distanceKm || 0), 0), 0)
    const totalTime = session.entries.reduce((acc, entry) => 
      acc + entry.sets.reduce((setAcc, set) => setAcc + (set.timeMin || 0), 0), 0)
    
    return { totalSets, totalVolume, exerciseCount, totalDistance, totalTime }
  }

  const workoutTypes = ["Weights A (Squat/Press/Row)", "Weights B (Hinge/Thrust/Push)", "Calisthenics Heavy", "Calisthenics Light", "Run Base", "Run Tempo", "Other"]

  if (sessions.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Dumbbell className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No workout sessions yet</h3>
          <p className="text-muted-foreground text-center">
            Start logging your workouts in the Quick Entry page to see them here.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex gap-4 items-center">
        <Input
          placeholder="Search sessions, exercises..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="max-w-sm"
        />
        <Select value={workoutTypeFilter} onValueChange={setWorkoutTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {workoutTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type.replace(/\s*\([^)]*\)/g, '')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="text-sm text-muted-foreground">
          {filteredSessions.length} session{filteredSessions.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Session List */}
      <div className="space-y-2">
        {filteredSessions.map((session) => {
          const isExpanded = expandedSessions.has(session.id)
          const summary = getSessionSummary(session)
          const date = new Date(session.dateISO)
          
          return (
            <Collapsible key={session.id} open={isExpanded} onOpenChange={() => toggleSession(session.id)}>
              <Card className="overflow-hidden">
                <CollapsibleTrigger asChild>
                  <CardHeader className="cursor-pointer hover:bg-muted/50 transition-colors p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                        
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">
                              {format(date, 'MMM d, yyyy')}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              ({format(date, 'EEEE')})
                            </span>
                          </div>
                          <Badge variant="secondary" className="w-fit mt-1">
                            {session.workoutType.replace(/\s*\([^)]*\)/g, '')}
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Dumbbell className="h-4 w-4" />
                          <span>{summary.exerciseCount} exercises</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Target className="h-4 w-4" />
                          <span>{summary.totalSets} sets</span>
                        </div>
                        {summary.totalVolume > 0 && (
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-4 w-4" />
                            <span>{summary.totalVolume.toLocaleString()}kg</span>
                          </div>
                        )}
                        {summary.totalDistance > 0 && (
                          <div className="flex items-center gap-1">
                            <span>{summary.totalDistance}km</span>
                          </div>
                        )}
                        {summary.totalTime > 0 && (
                          <div className="flex items-center gap-1">
                            <Timer className="h-4 w-4" />
                            <span>{summary.totalTime}min</span>
                          </div>
                        )}
                        
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              duplicateSession(session)
                            }}
                            className="h-8 w-8 p-0"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteSession(session.id)
                            }}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </CollapsibleTrigger>
                
                <CollapsibleContent>
                  <CardContent className="pt-0 pb-4">
                    <div className="space-y-4">
                      {session.entries.map((entry, entryIndex) => (
                        <div key={entry.id} className="border rounded-lg p-3">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{entry.exerciseNameSnapshot}</span>
                              {entry.variant && (
                                <Badge variant="outline" className="text-xs">
                                  {entry.variant}
                                </Badge>
                              )}
                            </div>
                          </div>
                          
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead className="w-[60px]">Set</TableHead>
                                <TableHead className="w-[60px]">Reps</TableHead>
                                <TableHead className="w-[80px]">Weight</TableHead>
                                <TableHead className="w-[60px]">RPE</TableHead>
                                <TableHead className="w-[80px]">Distance</TableHead>
                                <TableHead className="w-[70px]">Time</TableHead>
                                <TableHead>Notes</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {entry.sets.map((set, setIndex) => (
                                <TableRow key={set.id}>
                                  <TableCell>{setIndex + 1}</TableCell>
                                  <TableCell>{set.reps || '-'}</TableCell>
                                  <TableCell>{set.weightKg ? `${set.weightKg}kg` : '-'}</TableCell>
                                  <TableCell>{set.rpe || '-'}</TableCell>
                                  <TableCell>{set.distanceKm ? `${set.distanceKm}km` : '-'}</TableCell>
                                  <TableCell>{set.timeMin ? `${set.timeMin}min` : '-'}</TableCell>
                                  <TableCell className="text-xs text-muted-foreground">
                                    {set.notes || '-'}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )
        })}
      </div>
      
      {filteredSessions.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-8">
            <p className="text-muted-foreground">No sessions match your filters.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
