import { useSyncExternalStore } from 'react'

/* The last send from /start: { status, temp, message, answers, seen }. Kept
   outside the page, so a send that fails after the visitor has moved on is
   still told to them (Unsent.jsx). In memory only: a refresh clears it. */
let last = null
const watchers = new Set()

export function setSending(next) {
  last = next
  watchers.forEach((tell) => tell())
}
const watch = (tell) => {
  watchers.add(tell)
  return () => watchers.delete(tell)
}
export const getSending = () => last
export const useSending = () => useSyncExternalStore(watch, getSending)
