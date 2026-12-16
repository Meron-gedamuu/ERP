export interface UomConversionHistoryItem {
  uom?: string
  uomDescription?: string
  quantity?: number | string
}

/**
 * Formats a quantity cleanly by removing floating-point noise and
 * unnecessary trailing decimal zeros while preserving meaningful precision.
 */
export function formatCleanQuantity(value: unknown): string {
  if (value === undefined || value === null || value === '') return ''
  const num = Number(value)
  if (!Number.isFinite(num)) return String(value)
  return Number(num.toFixed(6)).toString()
}

/**
 * Formats `uomConversionHistory` entries into a bracketed string when
 * `showConvertedQty` is enabled, or returns undefined when hidden/empty.
 */
export function formatUomConversionHistory(
  uomConversionHistory: UomConversionHistoryItem[] | undefined | null,
  showConvertedQty?: boolean
): string | undefined {
  if (!showConvertedQty || !Array.isArray(uomConversionHistory) || uomConversionHistory.length === 0) {
    return undefined
  }
  const parts = uomConversionHistory
    .filter((entry) => {
      if (!entry) return false
      const hasQty =
        entry.quantity !== undefined &&
        entry.quantity !== null &&
        entry.quantity !== '' &&
        Number.isFinite(Number(entry.quantity))
      const hasUom = Boolean(entry.uomDescription || entry.uom)
      return hasQty && hasUom
    })
    .map((entry) => {
      const qty = formatCleanQuantity(entry.quantity)
      const label = String(entry.uomDescription || entry.uom || '').toLowerCase()
      return `${qty} ${label}`.trim()
    })

  if (parts.length === 0) return undefined
  return `[${parts.join(', ')}]`
}

/**
 * Formats the primary line-item quantity and unit, optionally including
 * `lineitemConversions` only when `showConvertedQty` is enabled.
 */
export function formatLineItemQuantity(
  item: any,
  showConvertedQty?: boolean,
  overrideQuantity?: unknown
): string {
  const rawQty = overrideQuantity !== undefined ? overrideQuantity : item?.quantity
  const cleanQty = formatCleanQuantity(rawQty)
  const unit = String(item?.unit || '').toLowerCase()

  if (showConvertedQty && Array.isArray(item?.lineitemConversions) && item.lineitemConversions.length > 0) {
    const conversions = item.lineitemConversions
      .map((q: any) => `${formatCleanQuantity(q?.quantity)} ${String(q?.uomDescription || '').toLowerCase()}`.trim())
      .join(', ')
    return `${conversions} [${cleanQty} ${unit}]`.trim()
  }

  return `${cleanQty} ${unit}`.trim()
}
