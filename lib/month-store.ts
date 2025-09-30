"use client"

import { create } from "zustand"

type MonthStore = {
  selectedMonth: string
  setSelectedMonth: (month: string) => void
}

export const useMonthStore = create<MonthStore>((set) => {
  const now = new Date()
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`

  return {
    selectedMonth: currentMonth,
    setSelectedMonth: (month) => set({ selectedMonth: month }),
  }
})
