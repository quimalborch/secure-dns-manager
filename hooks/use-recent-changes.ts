"use client"

import { useCallback, useEffect, useState } from "react"

/** anondns.net publishes every few minutes and resolvers cache what they knew. */
const RECENT_MS = 10 * 60 * 1000
const STORAGE_KEY = "recent-changes"
const DELETION = "deletion"

/** When each record last changed. Holds ids only, never names or addresses. */
type Changes = Record<string, number>

const onlyRecent = (changes: Changes): Changes =>
  Object.fromEntries(Object.entries(changes).filter(([, at]) => Date.now() - at < RECENT_MS))

function read(): Changes {
  try {
    return onlyRecent(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"))
  } catch {
    return {}
  }
}

/** Remembers for ten minutes, across reloads, what was changed in this browser. */
export function useRecentChanges() {
  const [changes, setChanges] = useState<Changes>({})

  useEffect(() => {
    setChanges(read())
  }, [])

  useEffect(() => {
    const times = Object.values(changes)
    if (!times.length) return
    const next = Math.min(...times) + RECENT_MS - Date.now()
    const timer = setTimeout(() => setChanges(onlyRecent), Math.max(next, 0) + 50)
    return () => clearTimeout(timer)
  }, [changes])

  const mark = useCallback((key: string) => {
    const updated = { ...read(), [key]: Date.now() }
    setChanges(updated)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // Storage is blocked or full: the notice just won't survive a reload.
    }
  }, [])

  return {
    isRecent: (id: string) => id in changes,
    hasRecentDeletion: DELETION in changes,
    markChanged: mark,
    markDeletion: useCallback(() => mark(DELETION), [mark]),
  }
}
