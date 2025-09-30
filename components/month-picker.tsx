"use client"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useMonthStore } from "@/lib/month-store"

export function MonthPicker() {
  const { selectedMonth, setSelectedMonth } = useMonthStore()

  const handlePrevMonth = () => {
    const [year, month] = selectedMonth.split("-").map(Number)
    const date = new Date(year, month - 1)
    date.setMonth(date.getMonth() - 1)
    const newMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    setSelectedMonth(newMonth)
  }

  const handleNextMonth = () => {
    const [year, month] = selectedMonth.split("-").map(Number)
    const date = new Date(year, month - 1)
    date.setMonth(date.getMonth() + 1)
    const newMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
    setSelectedMonth(newMonth)
  }

  const formatMonth = (monthKey: string) => {
    const [year, month] = monthKey.split("-").map(Number)
    const date = new Date(year, month - 1)
    return date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
  }

  return (
    <div className="flex items-center justify-between">
      <Button variant="ghost" size="icon" onClick={handlePrevMonth} className="h-8 w-8">
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <span className="text-sm font-medium text-sidebar-foreground">{formatMonth(selectedMonth)}</span>
      <Button variant="ghost" size="icon" onClick={handleNextMonth} className="h-8 w-8">
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}
