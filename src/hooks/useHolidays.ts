import { useMemo } from 'react'
import type { Holiday } from '../data/holidays'
import { US_FEDERAL_HOLIDAYS } from '../data/holidays'

export function useHolidays(year: number): Record<string, Holiday> {
  return useMemo(() => {
    const map: Record<string, Holiday> = {}
    US_FEDERAL_HOLIDAYS
      .filter(h => h.date.startsWith(String(year)))
      .forEach(h => { map[h.date] = h })
    return map
  }, [year])
}