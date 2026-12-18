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
 * Builds the set of formatted quantity+unit labels already displayed in the
 * primary summary for `item` so they are not repeated in conversion details.
 */
function getSummaryQuantityLabels(item: any, overrideQuantity?: unknown): Set<string> {
  const labels = new Set<string>()
  if (!item) return labels

  const rawQty = overrideQuantity !== undefined ? overrideQuantity : item?.quantity
  const cleanQty = formatCleanQuantity(rawQty)
  const unit = String(item?.unit || '').trim().toLowerCase()
  const primary = `${cleanQty} ${unit}`.trim()
  if (primary) labels.add(primary)

  if (Array.isArray(item?.lineitemConversions)) {
    for (const conv of item.lineitemConversions) {
      const convQty = formatCleanQuantity(conv?.quantity)
      const convUnit = String(conv?.uomDescription || conv?.uom || '').trim().toLowerCase()
      const convLabel = `${convQty} ${convUnit}`.trim()
      if (convLabel) labels.add(convLabel)
    }
  }

  return labels
}

/**
 * Formats `uomConversionHistory` entries into a bracketed string when
 * `showConvertedQty` is enabled, or returns undefined when hidden/empty.
 * When `item` is provided, entries already shown in the primary quantity
 * summary are omitted to avoid redundancy.
 */
export function formatUomConversionHistory(
  uomConversionHistory: UomConversionHistoryItem[] | undefined | null,
  showConvertedQty?: boolean,
  item?: any,
  overrideQuantity?: unknown
): string | undefined {
  if (!showConvertedQty || !Array.isArray(uomConversionHistory) || uomConversionHistory.length === 0) {
    return undefined
  }

  const summaryLabels = getSummaryQuantityLabels(item, overrideQuantity)
  const rawSummaryQty = item ? (overrideQuantity !== undefined ? overrideQuantity : item?.quantity) : undefined
  const cleanSummaryQty = formatCleanQuantity(rawSummaryQty)
  const summaryUnit = String(item?.unit || '').trim().toLowerCase()

  const parts = uomConversionHistory
    .filter((entry) => {
      if (!entry) return false
      const hasQty =
        entry.quantity !== undefined &&
        entry.quantity !== null &&
        entry.quantity !== '' &&
        Number.isFinite(Number(entry.quantity))
      const hasUom = Boolean(entry.uomDescription || entry.uom)
      if (!hasQty || !hasUom) return false

      const qty = formatCleanQuantity(entry.quantity)
      const uomDesc = String(entry.uomDescription || '').trim().toLowerCase()
      const uomCode = String(entry.uom || '').trim().toLowerCase()
      const formatted = `${qty} ${uomDesc || uomCode}`.trim()

      if (summaryLabels.has(formatted)) return false
      if (cleanSummaryQty && summaryUnit && qty === cleanSummaryQty && (uomDesc === summaryUnit || uomCode === summaryUnit)) {
        return false
      }
      return true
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
