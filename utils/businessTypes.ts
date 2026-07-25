import type { BusinessTypeInfo, BusinessTypeId } from '~/types'

export const BUSINESS_TYPES: BusinessTypeInfo[] = [
  { id: 'water', label: 'Water cans', icon: 'droplet', unit: 'can', cycle: 10 },
  { id: 'gas', label: 'Gas cylinders', icon: 'flame', unit: 'cylinder', cycle: 30 },
  { id: 'milk', label: 'Milk delivery', icon: 'bottle', unit: 'packet', cycle: 2 },
  { id: 'medicine', label: 'Medicine refills', icon: 'pill', unit: 'refill', cycle: 30 },
  { id: 'other', label: 'Something else', icon: 'package', unit: 'delivery', cycle: 14 }
]

export function getBusinessType(id: BusinessTypeId): BusinessTypeInfo {
  return BUSINESS_TYPES.find(t => t.id === id) ?? BUSINESS_TYPES[BUSINESS_TYPES.length - 1]
}

export function daysBetween(a: Date, b: Date): number {
  return Math.floor((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24))
}

export type UrgencyLevel = 'fresh' | 'soon' | 'over'

export function urgencyOf(daysSince: number, cycleDays: number): UrgencyLevel {
  const ratio = daysSince / cycleDays
  if (ratio >= 1) return 'over'
  if (ratio >= 0.8) return 'soon'
  return 'fresh'
}
