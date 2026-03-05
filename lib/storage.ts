// lib/storage.ts
import type { HikkoshiData } from './tasks'

const PREFIX = 'hikkoshi_'

export function saveData(data: HikkoshiData): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(PREFIX + data.id, JSON.stringify(data))
}

export function loadData(id: string): HikkoshiData | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(PREFIX + id)
  if (!raw) return null
  try { return JSON.parse(raw) } catch { return null }
}

export function updateData(id: string, updater: (d: HikkoshiData) => HikkoshiData): void {
  const existing = loadData(id)
  if (!existing) return
  saveData(updater(existing))
}
