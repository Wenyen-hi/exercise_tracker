import type { WorkoutType } from "@/lib/types"
import { Badge } from "@/components/ui/badge"

type SessionTypeBadgeProps = {
  type: WorkoutType
  count: number
}

const typeAbbreviations: Record<WorkoutType, string> = {
  "Weights A (Squat/Press/Row)": "A",
  "Weights B (Hinge/Thrust/Push)": "B",
  "Calisthenics Heavy": "CH",
  "Calisthenics Light": "CL",
  "Run Base": "RB",
  "Run Tempo": "RT",
  Other: "O",
}

const typeColors: Record<WorkoutType, string> = {
  "Weights A (Squat/Press/Row)": "bg-chart-2 text-white",
  "Weights B (Hinge/Thrust/Push)": "bg-chart-3 text-white",
  "Calisthenics Heavy": "bg-chart-4 text-white",
  "Calisthenics Light": "bg-chart-5 text-white",
  "Run Base": "bg-primary text-primary-foreground",
  "Run Tempo": "bg-chart-1 text-white",
  Other: "bg-muted text-muted-foreground",
}

export function SessionTypeBadge({ type, count }: SessionTypeBadgeProps) {
  const abbr = typeAbbreviations[type]
  const colorClass = typeColors[type]

  return (
    <Badge className={`${colorClass} font-mono text-xs`} title={type}>
      {abbr} × {count}
    </Badge>
  )
}
