/** Unit helpers (pure). The model works in metres; the client reads feet and inches. */
export const M_PER_FT = 0.3048
export const M_PER_IN = 0.0254
export const ft = (feet, inches = 0) => feet * M_PER_FT + inches * M_PER_IN

/** 3.6 → 11′ 10″ (rounded to the nearest inch). */
export function ftIn(m) {
  const total = Math.round(Math.abs(m) / M_PER_IN)
  const f = Math.floor(total / 12)
  const i = total - f * 12
  return `${m < 0 ? '−' : ''}${f}′ ${i}″`
}

/** Metres with a fixed number of decimals. */
export const mStr = (m, dp = 2) => `${(Math.round(m * 10 ** dp) / 10 ** dp).toFixed(dp)} m`

/** 3.6 → "3.60 m · 11′ 10″" */
export const dual = (m, dp = 2) => `${mStr(m, dp)} · ${ftIn(m)}`
