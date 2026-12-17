/**
 * The cost estimate is private: it lives in src/private/ (gitignored) and is never published.
 * When that folder is present (the owner's machine), the full interface shows costs and the Budget
 * chapter; without it (the public repository, CI), every cost display is simply left out.
 */
import { useMemo } from 'react'
import { useStore } from '../state/store'
import { quantities } from '../lib/portalMath'

const lib = Object.values(import.meta.glob('../private/budget.js', { eager: true }))[0] || null
const panel = Object.values(import.meta.glob('../private/BudgetPanel.jsx', { eager: true }))[0] || null

export const HAS_BUDGET = !!(lib && panel)
export const BudgetPanel = HAS_BUDGET ? panel.default : null
export const formatLakh = (n) => (HAS_BUDGET && n != null ? lib.formatLakh(n) : '')

/** Preliminary total per option (with the user's overrides), or {} without the private budget. */
export function useVariantTotals() {
  const dims = useStore((s) => s.dims)
  const budget = useStore((s) => s.budget)
  return useMemo(
    () => (HAS_BUDGET ? Object.fromEntries(['A', 'B', 'C'].map((v) => [v, lib.summarise(lib.evaluateLines(v, quantities(v, dims[v]), budget[v])).total])) : {}),
    [dims, budget],
  )
}
