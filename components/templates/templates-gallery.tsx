"use client"

import { useData } from "@/lib/data-provider-db"
import { TemplateCard } from "./template-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function TemplatesGallery() {
  const { templates } = useData()

  const weightsTemplates = templates.filter((t) => t.workoutType.includes("Weights"))
  const calisthenicsTemplates = templates.filter((t) => t.workoutType.includes("Calisthenics"))
  const runTemplates = templates.filter((t) => t.workoutType.includes("Run"))

  return (
    <Tabs defaultValue="all" className="w-full">
      <TabsList>
        <TabsTrigger value="all">All Templates</TabsTrigger>
        <TabsTrigger value="weights">Weights</TabsTrigger>
        <TabsTrigger value="calisthenics">Calisthenics</TabsTrigger>
        <TabsTrigger value="run">Running</TabsTrigger>
      </TabsList>

      <TabsContent value="all" className="mt-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </TabsContent>

      <TabsContent value="weights" className="mt-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {weightsTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </TabsContent>

      <TabsContent value="calisthenics" className="mt-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {calisthenicsTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </TabsContent>

      <TabsContent value="run" className="mt-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {runTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </TabsContent>
    </Tabs>
  )
}
