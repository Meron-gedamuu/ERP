import { Document, Page, View, Text, Image, StyleSheet, Font, pdf } from '@react-pdf/renderer'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import formatToBirr from '../../../Utils/formatInBirr'
import TaxEnums from '../../../Utils/taxEnums'
import convertToWords from '../../../Utils/towords'
import groupByName from '../../../Utils/groupDocumentExtns'
import { getDocumentPalette } from './documentBrandColors'
import { hasCustomerData, hasMovementData, shouldShowAddressInfo } from './templates/shared/pdfHelpers'

Font.registerHyphenationCallback((word) => [word])
dayjs.extend(utc)

export function isValidDocumentNumber(value: any): boolean {
  if (value === null || value === undefined) return false
  const str = String(value).trim()
  if (!str) return false
  const lower = str.toLowerCase()
  return lower !== 'null' && lower !== 'undefined' && lower !== 'n/a' && lower !== 'none'
}

function titleCaseActivity(value?: string) {
  if (!value) return 'Prepared'
  return String(value).toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

function formatActivityStamp(stamp?: string) {
  if (!stamp) return ''
  return dayjs.utc(stamp).format('ddd, DD MMM YYYY HH:mm')
}

function groupAddressInfo(addressInfo: any[] = []) {
  const grouped: { description: string, value: string }[] = []
  const indexByDescription: Record<string, number> = {}
  addressInfo.forEach((info) => {
    const description = String(info?.description || '').trim()
    const value = String(info?.value || '').trim()
    if (!description && !value) return
    const key = description.toLowerCase()
    if (indexByDescription[key] === undefined) {
      indexByDescription[key] = grouped.length
      grouped.push({ description, value })
      return
    }
    if (!value) return
    const existing = grouped[indexByDescription[key]]
    const values = existing.value ? existing.value.split(', ').filter(Boolean) : []
    if (!values.includes(value)) {
      existing.value = [...values, value].join(', ')
    }
  })
  return grouped
}

function addressValueIsLong(value?: string) {
  const text = String(value || '')
  const parts = text.split(',').map((part) => part.trim()).filter(Boolean)
  return parts.length > 1 || text.length > 28
}

function chunkRows<T>(items: T[], size: number) {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size))
  }
  return rows
}

function addressFieldSpan(row: { value: string }[], indexInRow: number) {
  if (row.length === 3) return 1
  if (row.length === 1) return 3
  const long = row.map((field) => addressValueIsLong(field.value))
  if (long.filter(Boolean).length === 1) return long[indexInRow] ? 2 : 1
  return 1
}

function createPrintStyles(c: ReturnType<typeof getDocumentPalette>) {
  const ink = c.text
  const copper = c.primary
  const copperDark = c.primaryDark
  const muted = c.muted
  const hairline = c.hairline
  const paper = c.paper
  return StyleSheet.create({
    page: {
      paddingTop: 18,
      paddingHorizontal: 32,
      paddingBottom: 48,
      fontSize: 9.5,
      color: ink,
      backgroundColor: paper,
      borderLeftWidth: 7,
      borderLeftColor: copper,
      borderLeftStyle: 'solid',
    },
    runningHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      paddingBottom: 8,
      marginBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: copper,
      borderBottomStyle: 'solid',
    },
    runningTitle: {
      fontSize: 8,
      letterSpacing: 1.2,
      textTransform: 'uppercase',
      color: copper,
      fontWeight: 700,
    },
    runningMeta: {
      fontSize: 8,
      color: muted,
    },
    letterhead: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    companyBlock: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      width: '58%',
    },
    logo: {
      width: 56,
      height: 56,
    },
    logoBox: {
      width: 56,
      height: 56,
    },
    companyCopy: {
      paddingLeft: 10,
      width: '80%',
    },
    stampWrap: {
      alignItems: 'center',
      marginBottom: 8,
    },
    stamp: {
      width: 110,
      height: 110,
      objectFit: 'contain',
      opacity: 0.8,
    },
    companyName: {
      fontSize: 13,
      fontFamily: 'Helvetica-Bold',
      fontWeight: 700,
      lineHeight: 1.3,
    },
    companyMeta: {
      fontSize: 10,
      color: ink,
      marginTop: 2,
      lineHeight: 1.35,
      fontWeight: 500,
    },
    addressBox: {
      marginTop: 6,
      marginBottom: 10,
      paddingTop: 8,
      paddingBottom: 6,
      paddingHorizontal: 10,
      backgroundColor: paper,
      borderWidth: 1,
      borderColor: hairline,
      borderStyle: 'solid',
    },
    addressGrid: {
      flexDirection: 'column',
    },
    addressRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 6,
    },
    addressCell: {
      paddingRight: 12,
    },
    addressLabel: {
      fontSize: 8,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      color: copperDark,
      fontWeight: 700,
      marginBottom: 1,
    },
    addressValue: {
      fontSize: 11,
      color: ink,
      fontWeight: 700,
      lineHeight: 1.3,
    },
    docTypeWrap: {
      width: '40%',
      alignItems: 'flex-end',
    },
    docTypeStack: {
      alignItems: 'flex-start',
      alignSelf: 'flex-end',
    },
    docType: {
      fontSize: 12,
      fontFamily: 'Helvetica-Bold',
      fontWeight: 700,
      letterSpacing: 0.2,
      textTransform: 'uppercase',
      color: copper,
      textAlign: 'left',
      lineHeight: 1.2,
      marginBottom: 6,
    },
    docMetaBlock: {
      alignItems: 'flex-start',
    },
    docMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 3,
    },
    docMetaLabelBox: {
      width: 50,
      justifyContent: 'center',
    },
    docMetaValueBox: {
      justifyContent: 'center',
    },
    docMetaLabel: {
      fontSize: 9,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      color: copperDark,
      fontWeight: 700,
      lineHeight: 1.3,
    },
    docMetaValue: {
      fontSize: 10,
      fontWeight: 700,
      lineHeight: 1.3,
    },
    headerRule: {
      marginBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: copper,
      borderBottomStyle: 'dashed',
      paddingBottom: 10,
    },
    panels: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 14,
    },
    panel: {
      flex: 1,
      borderWidth: 1,
      borderColor: hairline,
      borderStyle: 'solid',
      borderLeftWidth: 3,
      borderLeftColor: copper,
      padding: 8,
      paddingLeft: 10,
    },
    panelTitle: {
      fontSize: 8,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
      color: copper,
      fontWeight: 700,
      marginBottom: 6,
    },
    partyName: {
      fontSize: 11,
      fontWeight: 700,
      marginBottom: 4,
    },
    metaLabel: {
      fontSize: 7.5,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: copperDark,
      fontWeight: 700,
    },
    metaValue: {
      fontSize: 9,
      fontWeight: 600,
      marginBottom: 4,
    },
    extensionRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginTop: 2,
    },
    extensionItem: {
      marginBottom: 4,
      flexGrow: 0,
      flexShrink: 1,
    },
    table: {
      width: '100%',
      marginTop: 4,
      borderWidth: 1,
      borderColor: ink,
      borderStyle: 'solid',
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: c.tableHeaderBg,
      borderBottomWidth: 1,
      borderBottomColor: ink,
      borderBottomStyle: 'solid',
    },
    th: {
      fontSize: 8,
      letterSpacing: 0.8,
      textTransform: 'uppercase',
      color: copperDark,
      fontWeight: 700,
      paddingVertical: 6,
      paddingHorizontal: 4,
      borderLeftWidth: 1,
      borderLeftColor: ink,
      borderLeftStyle: 'solid',
      overflow: 'hidden',
    },
    tr: {
      flexDirection: 'row',
      alignItems: 'stretch',
      borderBottomWidth: 1,
      borderBottomColor: ink,
      borderBottomStyle: 'solid',
    },
    td: {
      fontSize: 8.5,
      color: ink,
      paddingVertical: 5,
      paddingHorizontal: 4,
      borderLeftWidth: 1,
      borderLeftColor: ink,
      borderLeftStyle: 'solid',
      overflow: 'hidden',
    },
    tdMuted: {
      fontSize: 8,
      color: muted,
      marginTop: 1,
    },
    totalsWrap: {
      marginTop: 10,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 16,
    },
    words: {
      flex: 1,
      fontSize: 8.5,
      fontStyle: 'italic',
      color: muted,
      paddingRight: 12,
      textTransform: 'capitalize',
    },
    totals: {
      width: 210,
    },
    totalRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 3,
    },
    grandTotal: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: copper,
      color: c.onPrimary,
      paddingVertical: 6,
      paddingHorizontal: 8,
      marginTop: 4,
    },
    grandTotalText: {
      color: c.onPrimary,
      fontSize: 10,
      fontWeight: 700,
    },
    extras: {
      marginTop: 14,
      padding: 8,
      borderWidth: 1,
      borderColor: copper,
      borderStyle: 'dashed',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    extraItem: {
      minWidth: 120,
    },
    terms: {
      marginTop: 14,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: hairline,
      borderTopStyle: 'solid',
    },
    sectionTitle: {
      fontSize: 8,
      letterSpacing: 1.5,
      textTransform: 'uppercase',
      color: copper,
      fontWeight: 700,
      marginBottom: 6,
    },
    note: {
      marginTop: 10,
      padding: 8,
      paddingLeft: 10,
      borderLeftWidth: 3,
      borderLeftColor: copper,
      borderLeftStyle: 'solid',
    },
    totalItemsRow: {
      marginTop: 14,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      gap: 8,
    },
    lastPageSpacer: {
      flexGrow: 1,
      minHeight: 16,
    },
    signaturesFooter: {
      width: '100%',
      marginBottom: 4,
      paddingTop: 4,
      // borderTopWidth: 1,
      // borderTopColor: copper,
      // borderTopStyle: 'dashed',
    },
    activityRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      marginBottom: 4,
    },
    activityText: {
      fontSize: 9,
      color: ink,
      fontWeight: 600,
    },
    signatureBlank: {
      flexGrow: 1,
      minWidth: 72,
      marginLeft: 6,
      borderBottomWidth: 1,
      borderBottomColor: copper,
      borderBottomStyle: 'solid',
      height: 11,
    },
    signatureBlankSm: {
      width: 72,
      marginHorizontal: 4,
      borderBottomWidth: 1,
      borderBottomColor: copper,
      borderBottomStyle: 'solid',
      height: 11,
    },
    signatureBlankMd: {
      width: 96,
      marginHorizontal: 4,
      borderBottomWidth: 1,
      borderBottomColor: copper,
      borderBottomStyle: 'solid',
      height: 11,
    },
    pageFooter: {
      position: 'absolute',
      left: 32,
      right: 32,
      bottom: 12,
      flexDirection: 'column',
      alignItems: 'center',
    },
    footerStampWrap: {
      alignItems: 'center',
      marginBottom: 4,
    },
    footerStamp: {
      width: 80,
      height: 80,
      objectFit: 'contain',
      opacity: 0.85,
    },
    stampWatermarkWrap: {
      position: 'absolute',
      left: 32,
      right: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stampWatermark: {
      width: 80,
      height: 80,
      objectFit: 'contain',
      opacity: 0.8,
    },
    footerBannerWrap: {
      width: '100%',
      height: 30,
      maxHeight: 30,
      overflow: 'hidden',
    },
    footerBanner: {
      width: '100%',
      height: 30,
      maxHeight: 30,
      objectFit: 'cover',
    },
  })
}

export interface DocumentPrintPdfProps {
  documentAttachment: any
  companyInfo: any
  brandingDetails?: any
  printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly'
  hideVatColumn?: boolean
  printArticleCode?: boolean
  showItemCodeInsteadOfName?: boolean
  showOnlyGrandTotal?: boolean
  hideItemSpecification?: boolean
  targetCharacterToHideItemSpecification?: string
  isEmbasku?: boolean
  isEmbaskuDomain?: boolean
  type: 'L' | 'NL'
  categoryCodes?: string[]
  showTotalNumberOfItems?: boolean
  paperSize?: string
  logoSrc?: string
  headerImageSrc?: string
  stampSrc?: string
  footerImageSrc?: string
  documentStates?: any[],
  showStamp?: boolean
}

function resolvePageSize(paperSize?: string): 'A4' | 'LETTER' | 'A5' {
  const value = (paperSize || 'A4').toUpperCase()
  if (value.includes('LETTER')) return 'LETTER'
  if (value.includes('A5')) return 'A5'
  return 'A4'
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function toAbsoluteUrl(url: string) {
  if (/^(data:|blob:)/i.test(url)) return url
  if (url.startsWith('//')) {
    const protocol = typeof window !== 'undefined' ? window.location.protocol : 'https:'
    return `${protocol}${url}`
  }
  if (/^https?:/i.test(url)) return url
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  return `${origin}${url.startsWith('/') ? '' : '/'}${url}`
}

function printImageFetchUrl(url: string) {
  const absolute = toAbsoluteUrl(url)
  if (typeof window === 'undefined') return absolute
  try {
    const parsed = new URL(absolute, window.location.href)
    if (parsed.protocol === 'data:' || parsed.protocol === 'blob:') return absolute
    if (parsed.origin === window.location.origin) {
      return `${parsed.pathname}${parsed.search}`
    }
    return `/print-image-proxy?url=${encodeURIComponent(parsed.href)}`
  } catch {
    return url.startsWith('/') ? url : absolute
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, message: string) {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

function hasPrintableImageUrl(url?: string | null): url is string {
  if (typeof url !== 'string') return false
  const value = url.trim()
  return Boolean(value) && value !== 'null' && value !== 'undefined'
}

function isPdfReadyDataUrl(url: string) {
  return /^data:image\/(png|jpe?g);base64,/i.test(url)
}

function canvasToPngDataUrl(image: CanvasImageSource, width: number, height: number) {
  const safeWidth = Math.max(1, Math.round(width || 512))
  const safeHeight = Math.max(1, Math.round(height || 512))
  const max = 1600
  const scale = Math.min(1, max / Math.max(safeWidth, safeHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(safeWidth * scale))
  canvas.height = Math.max(1, Math.round(safeHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is not available')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/png')
}

function loadHtmlImage(src: string, anonymous = true) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new window.Image()
    if (anonymous) {
      img.crossOrigin = 'anonymous'
    }
    let settled = false
    const finish = (error?: Error) => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      if (error) reject(error)
      else resolve(img)
    }
    const timer = window.setTimeout(() => finish(new Error('Image load timed out')), 6000)
    img.onload = () => finish()
    img.onerror = () => finish(new Error('Image failed to load'))
    img.src = src
    if (img.complete && img.naturalWidth > 0) finish()
  })
}

function rasterizeHtmlImage(img: HTMLImageElement) {
  const width = img.naturalWidth || img.width || 512
  const height = img.naturalHeight || img.height || 512
  return canvasToPngDataUrl(img, width, height)
}

async function rasterizeBlobToPngDataUrl(blob: Blob) {
  const objectUrl = URL.createObjectURL(blob)
  try {
    const img = await loadHtmlImage(objectUrl, false)
    return rasterizeHtmlImage(img)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function isProbablyImageBlob(blob: Blob) {
  const type = (blob.type || '').toLowerCase()
  if (!type || type === 'application/octet-stream' || type === 'binary/octet-stream') return true
  return type.startsWith('image/')
}

async function fetchImageBlob(url: string) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 6000)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const blob = await response.blob()
    if (!blob.size || !isProbablyImageBlob(blob)) throw new Error('Not an image')
    return blob
  } finally {
    clearTimeout(timer)
  }
}

async function blobToPdfDataUrl(blob: Blob) {
  try {
    return await rasterizeBlobToPngDataUrl(blob)
  } catch (error) {
    const dataUrl = await blobToDataUrl(blob)
    if (isPdfReadyDataUrl(dataUrl)) return dataUrl.replace('data:image/jpg', 'data:image/jpeg')
    throw error
  }
}

export function getDefaultDocumentLogoUrl(isEmbasku?: boolean, isEmbaskuDomain?: boolean, brandingDetails?: any) {
  if (isEmbasku) return undefined
  if (hasPrintableImageUrl(brandingDetails?.documentLogoUrl)) return brandingDetails.documentLogoUrl
}
export async function imageUrlToDataUrl(url?: string | null) {
  if (!hasPrintableImageUrl(url)) return undefined
  if (isPdfReadyDataUrl(url)) return url.replace('data:image/jpg', 'data:image/jpeg')
  if (url.startsWith('data:image/')) {
    try {
      const response = await fetch(url)
      return await blobToPdfDataUrl(await response.blob())
    } catch {
      try {
        const img = await loadHtmlImage(url, false)
        return rasterizeHtmlImage(img)
      } catch {
        return url
      }
    }
  }

  // 1. Try direct fetch first (works when server supports CORS or is same-origin/relative)
  try {
    const blob = await fetchImageBlob(url)
    return await blobToPdfDataUrl(blob)
  } catch {
    // 2. If direct fetch fails (e.g. CORS), try dev image proxy
    const proxyUrl = printImageFetchUrl(url)
    if (proxyUrl !== url) {
      try {
        const blob = await fetchImageBlob(proxyUrl)
        return await blobToPdfDataUrl(blob)
      } catch {
        // Proxy fetch failed
      }
    }

    // 3. Try loading via HTML Image element with crossOrigin='anonymous'
    try {
      const img = await loadHtmlImage(url, true)
      return rasterizeHtmlImage(img)
    } catch {
      // 4. Return original URL as fallback so @react-pdf/renderer still has a chance to render it directly
      return url
    }
  }
}

export async function resolveDocumentPrintImages(props: DocumentPrintPdfProps): Promise<DocumentPrintPdfProps> {
  const resolveSrc = async (src?: string | null, fallback?: string | null) => {
    const url = hasPrintableImageUrl(src) ? src : (hasPrintableImageUrl(fallback) ? fallback : undefined)
    if (!url) return undefined
    if (isPdfReadyDataUrl(url)) return url
    try {
      const dataUrl = await withTimeout(imageUrlToDataUrl(url), 8000, 'Print image timed out')
      if (hasPrintableImageUrl(dataUrl)) return dataUrl
    } catch {
      // Fallback to original URL on timeout or conversion failure
    }
    return url
  }
  const hasHeaderImage = hasPrintableImageUrl(props.headerImageSrc) || hasPrintableImageUrl(props.brandingDetails?.headerImageUrl)
  try {
    const [logoSrc, headerImageSrc, stampSrc, footerImageSrc] = await Promise.all([
      hasHeaderImage
        ? Promise.resolve(undefined)
        : resolveSrc(props.logoSrc, getDefaultDocumentLogoUrl(props.isEmbasku, props.isEmbaskuDomain, props.brandingDetails)),
      resolveSrc(props.headerImageSrc, props.brandingDetails?.headerImageUrl),
      resolveSrc(props.stampSrc, props.brandingDetails?.stampUrl),
      resolveSrc(props.footerImageSrc, props.brandingDetails?.footerImageUrl),
    ])
    let documentAttachment = props.documentAttachment
    if (Array.isArray(documentAttachment?.line_item_data) && documentAttachment.line_item_data.some((it: any) => it?.attachment?.[0]?.url)) {
      try {
        const resolvedLineItems = await Promise.all(
          documentAttachment.line_item_data.map(async (item: any) => {
            const itemUrl = item?.attachment?.[0]?.url
            if (!hasPrintableImageUrl(itemUrl)) return item
            try {
              const resolvedUrl = await resolveSrc(itemUrl)
              if (resolvedUrl && resolvedUrl !== itemUrl) {
                const newAttachment = [...item.attachment]
                newAttachment[0] = { ...newAttachment[0], url: resolvedUrl }
                return { ...item, attachment: newAttachment }
              }
            } catch {
              // fallback
            }
            return item
          })
        )
        documentAttachment = {
          ...documentAttachment,
          line_item_data: resolvedLineItems,
        }
      } catch {
        // fallback
      }
    }
    return {
      ...props,
      documentAttachment,
      logoSrc,
      headerImageSrc,
      stampSrc,
      footerImageSrc,
    }
  } catch {
    return {
      ...props,
      logoSrc: hasHeaderImage ? undefined : (props.logoSrc || getDefaultDocumentLogoUrl(props.isEmbasku, props.isEmbaskuDomain, props.brandingDetails)),
      headerImageSrc: props.headerImageSrc || (hasPrintableImageUrl(props.brandingDetails?.headerImageUrl) ? props.brandingDetails.headerImageUrl : undefined),
      stampSrc: props.stampSrc || (hasPrintableImageUrl(props.brandingDetails?.stampUrl) ? props.brandingDetails.stampUrl : undefined),
      footerImageSrc: props.footerImageSrc || (hasPrintableImageUrl(props.brandingDetails?.footerImageUrl) ? props.brandingDetails.footerImageUrl : undefined),
    }
  }
}

function wrapLongToken(value?: string | number | null) {
  const text = value == null ? '' : String(value)
  return text.replace(/(.{6})/g, '$1\u200B')
}

function money(value: number | undefined | null) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return ''
  return formatToBirr(Number(value))
}

function qtyLabel(item: any) {
  if (Array.isArray(item?.lineitemConversions) && item.lineitemConversions.length > 0) {
    return `${item.lineitemConversions.map((q: any) => `${q.quantity} ${String(q.uomDescription || '').toLowerCase()}`).join(', ')} [${item.quantity} ${String(item.unit || '').toLowerCase()}]`
  }
  return `${item?.quantity ?? ''} ${String(item?.unit || '').toLowerCase()}`.trim()
}

function itemDescription(item: any, showItemCodeInsteadOfName?: boolean) {
  if (showItemCodeInsteadOfName) return item?.articleCode || ''
  return item?.remark || item?.articleName || ''
}

function uniquePrintActivities(activityData: any[] = []) {
  const seen: Record<string, boolean> = {}
  const result: any[] = []
  activityData.filter((item) => item?.isPrint).forEach((item) => {
    if (!seen[item.activitiyDefinition]) {
      seen[item.activitiyDefinition] = true
      result.push(item)
    }
  })
  return result
}

function pendingManualStates(documentStates: any[] = [], activityData: any[] = []) {
  const activityDefs = new Set(activityData.map((history: any) => history?.activitiyDefinition))
  return documentStates.filter((state: any) => state?.isManual && !activityDefs.has(state.code))
}

function Meta({ label, value, styles }: { label: string, value?: any, styles: ReturnType<typeof createPrintStyles> }) {
  if (value === undefined || value === null || value === false || value === '') return null
  return (
    <View>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{String(value)}</Text>
    </View>
  )
}

function TableHeader({ showCode, showImage, showQty, showAmounts, showTax, styles }: { showCode: boolean, showImage: boolean, showQty: boolean, showAmounts: boolean, showTax: boolean, styles: ReturnType<typeof createPrintStyles> }) {
  return (
    <View style={styles.tableHeader} wrap={false}>
      <Text style={[styles.th, { width: '5%', borderLeftWidth: 0 }]}>#</Text>
      {showCode && <Text style={[styles.th, { width: '16%' }]}>Code</Text>}
      <Text style={[styles.th, { flex: 1 }]}>Description</Text>
      {showImage && <Text style={[styles.th, { width: 44, textAlign: 'center' }]}>Image</Text>}
      {showQty && <Text style={[styles.th, { width: '14%', textAlign: 'right' }]}>Qty</Text>}
      {showAmounts && <Text style={[styles.th, { width: '16%', textAlign: 'right' }]}>Unit</Text>}
      {showTax && <Text style={[styles.th, { width: '14%', textAlign: 'right' }]}>Tax</Text>}
      {showAmounts && <Text style={[styles.th, { width: '16%', textAlign: 'right' }]}>Total</Text>}
    </View>
  )
}

export function DocumentPrintPdf(props: DocumentPrintPdfProps) {
  const {
    documentAttachment,
    companyInfo,
    brandingDetails,
    printValues,
    hideVatColumn,
    printArticleCode,
    showItemCodeInsteadOfName,
    showOnlyGrandTotal,
    hideItemSpecification,
    targetCharacterToHideItemSpecification,
    isEmbasku,
    isEmbaskuDomain,
    type,
    categoryCodes = [],
    showTotalNumberOfItems,
    paperSize,
    logoSrc: providedLogoSrc,
    headerImageSrc,
    stampSrc,
    footerImageSrc,
    documentStates = [],
    showStamp,
  } = props

  const palette = getDocumentPalette(brandingDetails)
  const styles = createPrintStyles(palette)

  const voucher = documentAttachment?.voucher_data || {}
  const companyName = isEmbasku ? 'Embaksu Trading plc' : companyInfo?.name
  const tin = isEmbasku ? '0043267334' : companyInfo?.TIN
  const address = companyInfo?.cityAddress || 'Addis Ababa, Ethiopia'
  const addressRows = chunkRows(groupAddressInfo(documentAttachment?.address_info), 3)
  const headerImage = headerImageSrc || (hasPrintableImageUrl(brandingDetails?.headerImageUrl) ? brandingDetails.headerImageUrl : undefined)
  const stampUrl = stampSrc || (hasPrintableImageUrl(brandingDetails?.stampUrl) ? brandingDetails.stampUrl : undefined)
  const footerImage = footerImageSrc || (hasPrintableImageUrl(brandingDetails?.footerImageUrl) ? brandingDetails.footerImageUrl : undefined)
  const logoSrc = providedLogoSrc || (!headerImage ? getDefaultDocumentLogoUrl(isEmbasku, isEmbaskuDomain, brandingDetails) : undefined)

  let lineItems: any[] = Array.isArray(documentAttachment?.line_item_data) ? [...documentAttachment.line_item_data] : []
  if (hideItemSpecification && targetCharacterToHideItemSpecification) {
    lineItems = lineItems.map((item) => {
      let articleName = item?.articleName
      if (articleName) {
        const index = articleName.indexOf(targetCharacterToHideItemSpecification)
        if (index !== -1) articleName = articleName.substring(0, index)
      }
      return { ...item, articleName }
    })
  }
  if (categoryCodes.length > 0) {
    lineItems = lineItems.filter((item) => categoryCodes.includes(item?.preference))
  }

  const showAmounts = printValues !== 'None' && type === 'L'
  const showQty = !showOnlyGrandTotal
  const showTax = showAmounts && !hideVatColumn && !showOnlyGrandTotal
  const showCode = Boolean(printArticleCode)
  const hasLineItemImages = lineItems.some((item) => Array.isArray(item?.attachment) && Boolean(item.attachment[0]?.url))
  const taxes = documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType !== 6) || []
  const withhold = documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType === 6)?.at?.(0)
  const extensions = Array.isArray(documentAttachment?.voucher_extension_transaction_data)
    ? Object.keys(groupByName(documentAttachment.voucher_extension_transaction_data))
    : []
  const printActivities = uniquePrintActivities(documentAttachment?.activity_data)
  const manualStates = pendingManualStates(documentStates, documentAttachment?.activity_data || [])
  const totalItems = showTotalNumberOfItems
    ? lineItems.reduce((acc: number, item: any) => acc + Number(item?.quantity || 0), 0)
    : undefined

  const shouldShowStamp = Boolean(stampUrl && (showStamp || showStamp === undefined || Boolean(stampSrc)))
  const hasSignatures = printActivities.length > 0 || manualStates.length > 0
  const hasFooterImage = Boolean(footerImage)
  const hasStamp = shouldShowStamp
  let pagePaddingBottom = 24
  if (hasSignatures) {
    if (hasFooterImage) {
      pagePaddingBottom = 75
    } else {
      pagePaddingBottom = 50
    }
  } else {
    if (hasFooterImage) {
      pagePaddingBottom = 48
    } else {
      pagePaddingBottom = 24
    }
  }

  return (
    <Document
      title={voucher?.code || 'Document'}
      author={companyName || ''}
    >
      <Page size={resolvePageSize(paperSize)} style={[styles.page, { paddingBottom: pagePaddingBottom }]} wrap>
        {/* Stamp Watermark rendered before content so content appears over it without pushing pages */}
        {shouldShowStamp ? (
          <View
            style={[
              styles.stampWatermarkWrap,
              { bottom: hasFooterImage ? 46 : 14 },
            ]}
            fixed
          >
            <Image src={stampUrl} cache={false} style={styles.stampWatermark} />
          </View>
        ) : null}

        <Text
          style={{
            fontSize: 8,
            color: palette.muted,
            marginBottom: 8,
            letterSpacing: 0.4,
          }}
          fixed
          render={({ pageNumber }) => (
            pageNumber > 1
              ? `${voucher?.voucherDefinitionName || ''}  ·  ${voucher?.code || ''}  ·  ${companyName || ''}`
              : ''
          )}
        />

        {headerImage ? (
          <Image src={headerImage} cache={false} style={{ width: '100%', height: 54, objectFit: 'cover', marginBottom: 10 }} />
        ) : null}

        <View style={styles.letterhead} wrap={false}>
          <View style={styles.companyBlock}>
            {logoSrc && !headerImage ? (
              <View style={styles.logoBox}>
                <Image src={logoSrc} cache={false} style={styles.logo} />
              </View>
            ) : null}
            <View style={styles.companyCopy}>
              <Text style={styles.companyName}>{companyName}</Text>
              <Text style={styles.companyMeta}>{`TIN ${tin || ''}`}</Text>
              <Text style={styles.companyMeta}>{address}</Text>
            </View>
          </View>
          <View style={styles.docTypeWrap}>
            <View style={styles.docTypeStack}>
              <View style={{ flexDirection: 'row' }}>
                <Text style={styles.docType}>{voucher?.voucherDefinitionName}</Text>
              </View>
              <View style={styles.docMetaBlock}>
                <View style={styles.docMetaRow}>
                  <View style={styles.docMetaLabelBox}>
                    <Text style={styles.docMetaLabel}>No.</Text>
                  </View>
                  <View style={styles.docMetaValueBox}>
                    <Text style={styles.docMetaValue}>{voucher?.code}</Text>
                  </View>
                </View>
                {isValidDocumentNumber(voucher?.fsNumber) && (
                  <View style={styles.docMetaRow}>
                    <View style={styles.docMetaLabelBox}>
                      <Text style={styles.docMetaLabel}>FS No.</Text>
                    </View>
                    <View style={styles.docMetaValueBox}>
                      <Text style={styles.docMetaValue}>{String(voucher.fsNumber).trim()}</Text>
                    </View>
                  </View>
                )}
                {isValidDocumentNumber(voucher?.mrsNumber) && (
                  <View style={styles.docMetaRow}>
                    <View style={styles.docMetaLabelBox}>
                      <Text style={styles.docMetaLabel}>MRS No.</Text>
                    </View>
                    <View style={styles.docMetaValueBox}>
                      <Text style={styles.docMetaValue}>{String(voucher.mrsNumber).trim()}</Text>
                    </View>
                  </View>
                )}
                <View style={styles.docMetaRow}>
                  <View style={styles.docMetaLabelBox}>
                    <Text style={styles.docMetaLabel}>Date</Text>
                  </View>
                  <View style={styles.docMetaValueBox}>
                    <Text style={styles.docMetaValue}>
                      {voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('ddd, DD MMM YYYY HH:mm') : ''}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {shouldShowAddressInfo(brandingDetails, documentAttachment?.address_info) && addressRows.length > 0 && (
          <View style={styles.addressBox} wrap={false}>
            <View style={styles.addressGrid}>
              {addressRows.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.addressRow}>
                  {row.map((info, cellIndex) => (
                    <View
                      key={info?.description || info?.code}
                      style={{
                        ...styles.addressCell,
                        width: `${addressFieldSpan(row, cellIndex) * 33.33}%`,
                      }}
                    >
                      <Text style={styles.addressLabel}>{info?.description || ''}</Text>
                      <Text style={styles.addressValue}>{info?.value || ''}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* <View style={styles.headerRule} /> */}

        {(hasCustomerData(documentAttachment) || hasMovementData(documentAttachment, true)) && (
          <View style={styles.panels} wrap={false}>
            {hasCustomerData(documentAttachment) && (
              <View style={styles.panel}>
                <Text style={styles.panelTitle}>
                  {(voucher?.main_consignee?.gslName || 'Prepared for').toUpperCase()}
                </Text>
                <Text style={styles.partyName}>{voucher?.main_consignee?.name || ''}</Text>
                <View style={{ flexDirection: 'row', gap: 14 }}>
                  <Meta styles={styles} label="TIN" value={voucher?.main_consignee?.idNumber} />
                  <Meta styles={styles} label="Phone" value={voucher?.main_consignee?.Address?.phone} />
                </View>
                <Meta styles={styles} label={voucher?.first_consignee?.gslName} value={voucher?.first_consignee?.name} />
              </View>
            )}
          {hasMovementData(documentAttachment, true) && (
            <View style={styles.panel}>
              <Text style={styles.panelTitle}>Movement</Text>
              <Meta styles={styles}
                label="Source"
                value={documentAttachment?.store_taransaction_data?.source
                  ? documentAttachment?.store_taransaction_data?.sourceName
                  : ''}
              />
              <Meta styles={styles}
                label="Destination"
                value={documentAttachment?.store_taransaction_data?.destination
                  ? documentAttachment?.store_taransaction_data?.destinationName
                  : ''}
              />
              <Meta styles={styles} label="Branch" value={voucher?.branch} />
              {extensions.length > 0 && (
                <View style={styles.extensionRow}>
                  {extensions.map((ext) => (
                    <View key={ext} style={styles.extensionItem}>
                      <Meta styles={styles}
                        label={ext}
                        value={groupByName(documentAttachment.voucher_extension_transaction_data)[ext].map((item: any) => item.number).join()}
                      />
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
        )}

        {type === 'L' && (
          <View style={styles.table}>
            <TableHeader
              styles={styles}
              showCode={showCode}
              showImage={hasLineItemImages}
              showQty={showQty}
              showAmounts={showAmounts && !showOnlyGrandTotal}
              showTax={showTax}
            />
            {lineItems.map((item, index) => (
              <View
                key={item?.lineItemCode || index}
                style={[styles.tr, index === lineItems.length - 1 ? { borderBottomWidth: 0 } : {}]}
                wrap={false}
              >
                <Text style={[styles.td, { width: '5%', borderLeftWidth: 0 }]}>{index + 1}</Text>
                {showCode && (
                  <View style={[styles.td, { width: '16%' }]}>
                    <Text style={{ fontSize: 8, color: palette.text }}>
                      {wrapLongToken(item?.articleCode)}
                    </Text>
                  </View>
                )}
                <View style={[styles.td, { flex: 1 }]}>
                  <Text style={{ fontSize: 9, color: palette.text }}>{itemDescription(item, showItemCodeInsteadOfName)}</Text>
                  {Array.isArray(item?.serial_definition) && item.serial_definition.filter((sDef: any) => sDef?.number !== 'forwaranty').length > 0 && (
                    <Text style={styles.tdMuted}>
                      {`[${item.serial_definition.filter((sDef: any) => sDef?.number !== 'forwaranty').map((sDef: any) => sDef?.number).join(', ')}]`}
                    </Text>
                  )}
                </View>
                {hasLineItemImages && (
                  <View style={[styles.td, { width: 44, alignItems: 'center', justifyContent: 'center', paddingVertical: 2, paddingHorizontal: 2 }]}>
                    {item?.attachment?.[0]?.url ? (
                      <Image
                        src={item.attachment[0].url}
                        cache={false}
                        style={{ width: 38, height: 38, objectFit: 'contain' }}
                      />
                    ) : (
                      <Text style={{ fontSize: 8, color: palette.muted }}>—</Text>
                    )}
                  </View>
                )}
                {showQty && (
                  <Text style={[styles.td, { width: '14%', textAlign: 'right' }]}>{qtyLabel(item)}</Text>
                )}
                {showAmounts && !showOnlyGrandTotal && (
                  <Text style={[styles.td, { width: '16%', textAlign: 'right' }]}>
                    {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(item?.unitAmt || 0)}
                  </Text>
                )}
                {showTax && (
                  <Text style={[styles.td, { width: '14%', textAlign: 'right' }]}>
                    {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(item?.taxAmount || 0)}
                  </Text>
                )}
                {showAmounts && (
                  <Text style={[styles.td, { width: '16%', textAlign: 'right' }]}>
                    {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(hideVatColumn ? item?.totalAmount : (item?.totalAmount || 0) + (item?.taxAmount || 0))}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {type === 'NL' && typeof voucher?.grandTotal === 'number' && (
          <Text style={{ marginTop: 8 }}>{`Sum of Birr : ${voucher.grandTotal}`}</Text>
        )}

        {(Number(voucher?.grandTotal) > 0 || (type === 'L' && showAmounts)) && (showAmounts || type === 'NL') && (
          <View style={styles.totalsWrap} wrap={false}>
            {Number(voucher?.grandTotal) > 0 ? (
              <Text style={styles.words}>
                {`${convertToWords(voucher.grandTotal)} only`}
              </Text>
            ) : null}
            {type === 'L' && showAmounts && (
              <View style={styles.totals}>
                {!showOnlyGrandTotal && (
                  <View style={styles.totalRow}>
                    <Text>Subtotal</Text>
                    <Text>{money(documentAttachment?.voucher_value_data?.subTotal)}</Text>
                  </View>
                )}
                {!showOnlyGrandTotal && taxes.map((tax: any) => (
                  <View style={styles.totalRow} key={tax?.taxType}>
                    <Text>{`Tax [${TaxEnums[tax?.taxType as 1 | 2 | 3 | 4]}%]`}</Text>
                    <Text>{money(tax?.taxAmount)}</Text>
                  </View>
                ))}
                {documentAttachment?.voucher_value_data?.discount > 0 && (
                  <View style={styles.totalRow}>
                    <Text>Discount</Text>
                    <Text>{money(documentAttachment?.voucher_value_data?.discount)}</Text>
                  </View>
                )}
                <View style={styles.grandTotal}>
                  <Text style={styles.grandTotalText}>
                    {documentAttachment?.voucher_value_data?.discount > 0 ? 'Net Total' : 'Total'}
                  </Text>
                  <Text style={styles.grandTotalText}>{money(voucher?.grandTotal)}</Text>
                </View>
                {withhold && printValues !== 'None' && (
                  <>
                    <View style={styles.totalRow}>
                      <Text>Withhold</Text>
                      <Text>{money(withhold?.taxAmount)}</Text>
                    </View>
                    <View style={styles.totalRow}>
                      <Text>Net Payment</Text>
                      <Text>{money((voucher?.grandTotal || 0) - (withhold?.taxAmount || 0))}</Text>
                    </View>
                  </>
                )}
              </View>
            )}
          </View>
        )}

        {(() => {
          const validPaymentInfo = Array.isArray(documentAttachment?.payment_info)
            ? documentAttachment.payment_info.filter(
                (info: any) =>
                  String(info?.description ?? '').trim() !== '' ||
                  (info?.amount !== undefined && info?.amount !== null && String(info.amount).trim() !== ''),
              )
            : []
          if (validPaymentInfo.length === 0) return null
          return (
          <View
            style={{
              marginTop: 10,
              alignSelf: 'flex-end',
              width: 215,
              padding: 7,
              backgroundColor: palette.ivory,
              borderWidth: 1,
              borderColor: palette.hairline,
              borderStyle: 'solid',
              borderLeftWidth: 3,
              borderLeftColor: palette.primary,
            }}
            wrap={false}
          >
            <Text
              style={{
                fontSize: 7.5,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                color: palette.primaryDark,
                fontWeight: 700,
                marginBottom: 4,
                paddingBottom: 3,
                borderBottomWidth: 1,
                borderBottomColor: palette.hairline,
                borderBottomStyle: 'dashed',
              }}
            >
              Payment Methods
            </Text>
            {validPaymentInfo.map((paymentInfo: any) => (
              <View
                key={paymentInfo?.description}
                style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 }}
              >
                <Text style={{ fontSize: 8.5, fontWeight: 600, color: palette.text }}>
                  {`${paymentInfo?.description}${paymentInfo?.depositRef ? ` (${paymentInfo.depositRef})` : ''}`}
                </Text>
                <Text style={{ fontSize: 8.5, fontWeight: 700, color: palette.text }}>
                  {money(paymentInfo?.amount)}
                </Text>
              </View>
            ))}
          </View>
          )
        })()}

        {(() => {
          const validDateExtensions = Array.isArray(documentAttachment?.date_extension)
            ? documentAttachment.date_extension.filter((ext: any) => {
                const hasLabel = String(ext?.name ?? ext?.description ?? '').trim() !== ''
                const hasSelection = String(ext?.selection_value ?? '').trim() !== ''
                const hasDate = Boolean(ext?.date && dayjs(ext.date).isValid())
                return hasLabel && (hasSelection || hasDate)
              })
            : []
          if (validDateExtensions.length === 0) return null
          return (
          <View style={styles.extras} wrap={false}>
            {validDateExtensions.map((dateExtension: any) => (
              <View key={dateExtension?.code} style={styles.extraItem}>
                <Meta styles={styles}
                  label={dateExtension?.name || dateExtension?.description}
                  value={
                    dateExtension?.selection_value
                      ? `${dateExtension.selection_value} ${dateExtension.selection_value_type || ''}`
                      : (dateExtension?.date ? dayjs(dateExtension.date).format('YYYY-MM-DD') : '')
                  }
                />
              </View>
            ))}
          </View>
          )
        })()}

        {(() => {
          const validUntilDate = documentAttachment?.date_extension?.find(
            (dateValue: any) => dateValue?.description === 'Valid Untill' && dateValue?.date && dayjs(dateValue.date).isValid(),
          )?.date
          const validTerms = Array.isArray(documentAttachment?.voucher_term)
            ? documentAttachment.voucher_term.filter(
                (term: any) =>
                  String(term?.description ?? '').trim() !== '' &&
                  String(term?.value ?? '').trim() !== '',
              )
            : []
          if (validTerms.length === 0 && !validUntilDate) return null
          return (
            <View style={styles.terms} wrap={false}>
              <Text style={styles.sectionTitle}>Terms</Text>
              {validUntilDate && (
                <Text>
                  {`Valid until : ${dayjs(validUntilDate).format('YYYY-MM-DD')}`}
                </Text>
              )}
              {validTerms.map((term: any) => (
                <Text key={term.description}>{`${term?.description} : ${term?.value}`}</Text>
              ))}
              <Text style={{ marginTop: 8, color: palette.muted, fontStyle: 'italic' }}>
                Please don't hesitate to contact us if you have any questions about the terms stated above.
              </Text>
            </View>
          )
        })()}

        {String(documentAttachment?.voucher_note_data?.note ?? '').trim().length > 0 && (
          <View style={styles.note} wrap={false}>
            <Text style={styles.sectionTitle}>Note</Text>
            <Text>{documentAttachment.voucher_note_data.note}</Text>
          </View>
        )}

        {typeof totalItems === 'number' && totalItems > 0 && (
          <View style={styles.totalItemsRow} wrap={false}>
            <Text style={{ fontSize: 9, color: palette.primary, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>
              Total items
            </Text>
            <Text style={{ fontSize: 11, fontWeight: 700 }}>{totalItems}</Text>
          </View>
        )}

        <View style={styles.lastPageSpacer} />

        {(footerImage || hasSignatures) ? (
          <View style={styles.pageFooter} fixed>
            {hasSignatures ? (
              <View
                style={{ width: '100%' }}
                render={({ pageNumber, totalPages }) => {
                  if (totalPages && pageNumber === totalPages) {
                    return (
                      <View style={styles.signaturesFooter}>
                        {printActivities.map((history: any) => (
                          <View key={history?.code || history?.activitiyDefinition} style={styles.activityRow} wrap={false}>
                            <Text style={styles.activityText} wrap={false}>
                              {`${titleCaseActivity(history?.ActivitiyDefinition_Desc)} by ${history?.user_name || ''} on ${formatActivityStamp(history?.startTimStamp)}`}
                            </Text>
                            <View style={styles.signatureBlank} />
                          </View>
                        ))}
                        {manualStates.map((state: any) => (
                          <View key={state?.code} style={styles.activityRow} wrap={false}>
                            <Text style={styles.activityText} wrap={false}>
                              {`${titleCaseActivity(state?.ObjectState)} by`}
                            </Text>
                            <View style={styles.signatureBlankSm} />
                            <Text style={styles.activityText} wrap={false}>on</Text>
                            <View style={styles.signatureBlankMd} />
                            {/* <Text style={styles.activityText} wrap={false}>and</Text> */}
                            <View style={styles.signatureBlank} />
                          </View>
                        ))}
                      </View>
                    )
                  }
                  return null
                }}
              />
            ) : null}

            {footerImage ? (
              <View style={styles.footerBannerWrap}>
                <Image src={footerImage} cache={false} style={styles.footerBanner} />
              </View>
            ) : null}
          </View>
        ) : null}
      </Page>
    </Document>
  )
}

export function isMobileEnvironment() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 600
}

export async function downloadDocumentPdf(
  props: DocumentPrintPdfProps,
  filename?: string,
  PdfComponent: React.ComponentType<DocumentPrintPdfProps> = DocumentPrintPdf,
) {
  const resolved = await resolveDocumentPrintImages(props)
  const blob = await pdf(<PdfComponent {...resolved} />).toBlob()
  const name = filename || `${props.documentAttachment?.voucher_data?.code || 'document'}.pdf`
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}

export async function openOrShareDocumentPdf(
  props: DocumentPrintPdfProps,
  filename?: string,
  PdfComponent: React.ComponentType<DocumentPrintPdfProps> = DocumentPrintPdf,
) {
  const resolved = await resolveDocumentPrintImages(props)
  const blob = await pdf(<PdfComponent {...resolved} />).toBlob()
  const name = filename || `${props.documentAttachment?.voucher_data?.code || 'document'}.pdf`
  const file = new File([blob], name, { type: 'application/pdf' })

  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: name,
      })
      return
    } catch (error: any) {
      if (error?.name === 'AbortError') return
    }
  }

  // Fallback: download on device
  await downloadDocumentPdf(props, name, PdfComponent)
}

export async function printDocumentPdf(
  props: DocumentPrintPdfProps,
  PdfComponent: React.ComponentType<DocumentPrintPdfProps> = DocumentPrintPdf,
) {
  if (isMobileEnvironment()) {
    await openOrShareDocumentPdf(props, undefined, PdfComponent)
    return
  }
  const resolved = await resolveDocumentPrintImages(props)
  const blob = await pdf(<PdfComponent {...resolved} />).toBlob()
  const url = URL.createObjectURL(blob)
  const iframe = document.createElement('iframe')
  iframe.style.display = 'none'
  iframe.src = url
  document.body.appendChild(iframe)
  iframe.onload = () => {
    iframe.contentWindow?.focus()
    iframe.contentWindow?.print()
  }
}

