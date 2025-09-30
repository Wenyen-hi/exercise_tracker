"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Template } from "@/lib/types"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"
import { useData } from "@/lib/data-provider-db"
import { Zap } from "lucide-react"

type TemplateCardProps = {
  template: Template
}

export function TemplateCard({ template }: TemplateCardProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { applyTemplate } = useData()

  const handleApply = async () => {
    try {
      const today = new Date().toISOString().split("T")[0]
      await applyTemplate(template.id, today)
      toast({
        title: "Template Applied",
        description: `${template.name} has been added to today's workouts`,
      })
      router.push("/quick-entry")
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to apply template",
        variant: "destructive",
      })
    }
  }

  return (
    <Card className="shadow-card hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{template.name}</CardTitle>
            <CardDescription className="mt-1">
              <Badge variant="outline" className="text-xs">
                {template.workoutType}
              </Badge>
            </CardDescription>
          </div>
          <Button onClick={handleApply} size="sm">
            <Zap className="mr-2 h-4 w-4" />
            Apply
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-muted-foreground">Exercises ({template.exercises.length})</h4>
          <ul className="space-y-1.5">
            {template.exercises.map((ex, idx) => (
              <li key={idx} className="text-sm flex items-start gap-2">
                <span className="text-muted-foreground">•</span>
                <div className="flex-1">
                  <span className="font-medium">{ex.exerciseName}</span>
                  {ex.variant && <span className="text-muted-foreground ml-1">({ex.variant})</span>}
                  <div className="text-xs text-muted-foreground">
                    {ex.defaultSets && `${ex.defaultSets} sets`}
                    {ex.defaultReps && ` × ${ex.defaultReps} reps`}
                    {ex.defaultWeight && ` @ ${ex.defaultWeight} kg`}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
