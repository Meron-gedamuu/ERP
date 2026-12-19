import * as React from 'react'
import { View, Text, Image, pdf } from '@react-pdf/renderer'
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc'
import formatToBirr from '../../../../../Utils/formatInBirr'
import TaxEnums from '../../../../../Utils/taxEnums'
import convertToWords from '../../../../../Utils/towords'
import groupByName from '../../../../../Utils/groupDocumentExtns'
import { getDocumentPalette, type DocumentPalette } from '../../documentBrandColors'
import type { DocumentPrintPdfProps } from './types'

dayjs.extend(utc)

export function isValidDocumentNumber(value: any): boolean {
  if (value === null || value === undefined) return false
  const str = String(value).trim()
  if (!str) return false
  const lower = str.toLowerCase()
  return lower !== 'null' && lower !== 'undefined' && lower !== 'n/a' && lower !== 'none'
}

export function titleCaseActivity(value?: string) {
  if (!value) return 'Prepared'
  return String(value).toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase())
}

export function formatActivityStamp(stamp?: string) {
  if (!stamp) return ''
  return dayjs.utc(stamp).format('ddd, DD MMM YYYY HH:mm')
}

export function groupAddressInfo(addressInfo: any[] = []) {
  const grouped: { description: string; value: string }[] = []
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

export function chunkRows<T>(items: T[], size: number) {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size))
  }
  return rows
}

export function addressFieldSpan(row: { value: string }[], indexInRow: number) {
  if (row.length === 3) return 1
  if (row.length === 1) return 3
  const long = row.map((field) => addressValueIsLong(field.value))
  if (long.filter(Boolean).length === 1) return long[indexInRow] ? 2 : 1
  return 1
}

export function resolvePageSize(paperSize?: string): 'A4' | 'LETTER' | 'A5' {
  const value = (paperSize || 'A4').toUpperCase()
  if (value.includes('LETTER')) return 'LETTER'
  if (value.includes('A5')) return 'A5'
  return 'A4'
}

export function hasPrintableImageUrl(url?: string | null): url is string {
  if (typeof url !== 'string') return false
  const value = url.trim()
  return Boolean(value) && value !== 'null' && value !== 'undefined'
}

export function getDefaultDocumentLogoUrl(isEmbasku?: boolean, _isEmbaskuDomain?: boolean, brandingDetails?: any) {
  if (isEmbasku) return undefined
  if (hasPrintableImageUrl(brandingDetails?.documentLogoUrl)) return brandingDetails.documentLogoUrl
  return undefined
}

export function shouldShowAddressInfo(brandingDetails: any, addressInfo: any) {
  const enabled = brandingDetails?.showAddressInfo !== false && brandingDetails?.showAddressInfo !== 'false'
  return enabled && Array.isArray(addressInfo) && addressInfo.length > 0
}

export function hasCustomerData(documentAttachment: any) {
  const voucher = documentAttachment?.voucher_data
  return Boolean(
    voucher?.main_consignee?.name ||
      voucher?.main_consignee?.idNumber ||
      voucher?.main_consignee?.Address?.phone ||
      voucher?.first_consignee?.name,
  )
}

export function hasMovementData(documentAttachment: any, includeBranch = true) {
  return Boolean(
    documentAttachment?.store_taransaction_data?.source ||
      documentAttachment?.store_taransaction_data?.destination ||
      (includeBranch && documentAttachment?.voucher_data?.branch) ||
      (Array.isArray(documentAttachment?.voucher_extension_transaction_data) &&
        documentAttachment.voucher_extension_transaction_data.length > 0),
  )
}

export function wrapLongToken(value?: string | number | null) {
  const text = value == null ? '' : String(value)
  return text.replace(/(.{6})/g, '$1\u200B')
}

export function money(value: number | undefined | null) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return ''
  return formatToBirr(Number(value))
}

export function qtyLabel(item: any) {
  if (Array.isArray(item?.lineitemConversions) && item.lineitemConversions.length > 0) {
    return `${item.lineitemConversions.map((q: any) => `${q.quantity} ${String(q.uomDescription || '').toLowerCase()}`).join(', ')} [${item.quantity} ${String(item.unit || '').toLowerCase()}]`
  }
  return `${item?.quantity ?? ''} ${String(item?.unit || '').toLowerCase()}`.trim()
}

export function itemDescription(item: any, showItemCodeInsteadOfName?: boolean) {
  if (showItemCodeInsteadOfName) return item?.articleCode || ''
  return item?.remark || item?.articleName || ''
}

export function uniquePrintActivities(activityData: any[] = []) {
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

export function pendingManualStates(documentStates: any[] = [], activityData: any[] = []) {
  const activityDefs = new Set(activityData.map((history: any) => history?.activitiyDefinition))
  return documentStates.filter((state: any) => state?.isManual && !activityDefs.has(state.code))
}

export function preparePdfData(props: DocumentPrintPdfProps) {
  const {
    documentAttachment,
    companyInfo,
    brandingDetails,
    printValues,
    hideVatColumn,
    printArticleCode,
    showOnlyGrandTotal,
    hideItemSpecification,
    targetCharacterToHideItemSpecification,
    isEmbasku,
    isEmbaskuDomain,
    type,
    categoryCodes = [],
    showTotalNumberOfItems,
    logoSrc: providedLogoSrc,
    headerImageSrc,
    stampSrc,
    footerImageSrc,
    documentStates = [],
    showStamp,
  } = props

  const palette = getDocumentPalette(brandingDetails)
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

  let pagePaddingBottom = 24
  if (hasSignatures) {
    pagePaddingBottom = hasFooterImage ? 75 : 50
  } else {
    pagePaddingBottom = hasFooterImage ? 48 : 24
  }

  return {
    palette,
    voucher,
    companyName,
    tin,
    address,
    addressRows,
    headerImage,
    stampUrl,
    footerImage,
    logoSrc,
    lineItems,
    showAmounts,
    showQty,
    showTax,
    showCode,
    hasLineItemImages,
    taxes,
    withhold,
    extensions,
    printActivities,
    manualStates,
    totalItems,
    shouldShowStamp,
    hasSignatures,
    hasFooterImage,
    pagePaddingBottom,
  }
}

export function PdfMeta({
  label,
  value,
  styles,
}: {
  label: string
  value?: any
  styles: { metaLabel: any; metaValue: any }
}) {
  if (value === undefined || value === null || value === false || value === '') return null
  return (
    <View>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{String(value)}</Text>
    </View>
  )
}

export function PdfLineItemTable({
  data,
  props,
  styles,
  palette,
  striped = false,
  compact = false,
}: {
  data: ReturnType<typeof preparePdfData>
  props: DocumentPrintPdfProps
  styles: any
  palette: DocumentPalette
  striped?: boolean
  compact?: boolean
}) {
  const { showCode, hasLineItemImages, showQty, showAmounts, showTax, lineItems } = data
  const { showOnlyGrandTotal, showItemCodeInsteadOfName, hideVatColumn } = props
  const showUnitAndTotal = showAmounts && !showOnlyGrandTotal
  const itemFontSize = compact ? 7.5 : 9
  const imgSize = compact ? 28 : 38

  return (
    <View style={styles.table}>
      <View style={styles.tableHeader} wrap={false}>
        <Text style={[styles.th, { width: '5%', borderLeftWidth: 0 }]}>#</Text>
        {showCode && <Text style={[styles.th, { width: '16%' }]}>Code</Text>}
        <Text style={[styles.th, { flex: 1 }]}>Description</Text>
        {hasLineItemImages && <Text style={[styles.th, { width: 44, textAlign: 'center' }]}>Image</Text>}
        {showQty && <Text style={[styles.th, { width: '14%', textAlign: 'right' }]}>Qty</Text>}
        {showUnitAndTotal && <Text style={[styles.th, { width: '16%', textAlign: 'right' }]}>Unit</Text>}
        {showTax && <Text style={[styles.th, { width: '14%', textAlign: 'right' }]}>Tax</Text>}
        {showAmounts && <Text style={[styles.th, { width: '16%', textAlign: 'right' }]}>Total</Text>}
      </View>

      {lineItems.map((item, index) => (
        <View
          key={item?.lineItemCode || index}
          style={[
            styles.tr,
            index === lineItems.length - 1 ? { borderBottomWidth: 0 } : {},
            striped && index % 2 === 1 ? { backgroundColor: palette.ivory } : {},
          ]}
          wrap={false}
        >
          <Text style={[styles.td, { width: '5%', borderLeftWidth: 0 }]}>{index + 1}</Text>
          {showCode && (
            <View style={[styles.td, { width: '16%' }]}>
              <Text style={{ fontSize: compact ? 7 : 8, color: palette.text }}>{wrapLongToken(item?.articleCode)}</Text>
            </View>
          )}
          <View style={[styles.td, { flex: 1 }]}>
            <Text style={{ fontSize: itemFontSize, color: palette.text }}>
              {itemDescription(item, showItemCodeInsteadOfName)}
            </Text>
            {Array.isArray(item?.serial_definition) &&
              item.serial_definition.filter((sDef: any) => sDef?.number !== 'forwaranty').length > 0 && (
                <Text style={styles.tdMuted}>
                  {`[${item.serial_definition
                    .filter((sDef: any) => sDef?.number !== 'forwaranty')
                    .map((sDef: any) => sDef?.number)
                    .join(', ')}]`}
                </Text>
              )}
          </View>
          {hasLineItemImages && (
            <View style={[styles.td, { width: 44, alignItems: 'center', justifyContent: 'center', paddingVertical: 2, paddingHorizontal: 2 }]}>
              {item?.attachment?.[0]?.url ? (
                <Image src={item.attachment[0].url} cache={false} style={{ width: imgSize, height: imgSize, objectFit: 'contain' }} />
              ) : (
                <Text style={{ fontSize: 8, color: palette.muted }}>—</Text>
              )}
            </View>
          )}
          {showQty && <Text style={[styles.td, { width: '14%', textAlign: 'right' }]}>{qtyLabel(item)}</Text>}
          {showUnitAndTotal && (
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
              {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(
                hideVatColumn ? item?.totalAmount : (item?.totalAmount || 0) + (item?.taxAmount || 0),
              )}
            </Text>
          )}
        </View>
      ))}
    </View>
  )
}

export function PdfTotalsAndExtrasBlock({
  data,
  props,
  styles,
  palette,
}: {
  data: ReturnType<typeof preparePdfData>
  props: DocumentPrintPdfProps
  styles: any
  palette: DocumentPalette
}) {
  const { voucher, showAmounts, taxes, withhold, totalItems } = data
  const { documentAttachment, type, showOnlyGrandTotal, printValues } = props
  const hasWords = Number(voucher?.grandTotal) > 0
  const showTotals = type === 'L' && showAmounts
  const validPaymentInfo = Array.isArray(documentAttachment?.payment_info)
    ? documentAttachment.payment_info.filter(
        (info: any) =>
          String(info?.description ?? '').trim() !== '' ||
          (info?.amount !== undefined && info?.amount !== null && String(info.amount).trim() !== ''),
      )
    : []
  const validDateExtensions = Array.isArray(documentAttachment?.date_extension)
    ? documentAttachment.date_extension.filter((ext: any) => {
        const hasLabel = String(ext?.name ?? ext?.description ?? '').trim() !== ''
        const hasSelection = String(ext?.selection_value ?? '').trim() !== ''
        const hasDate = Boolean(ext?.date && dayjs(ext.date).isValid())
        return hasLabel && (hasSelection || hasDate)
      })
    : []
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
  const hasNote = String(documentAttachment?.voucher_note_data?.note ?? '').trim().length > 0

  return (
    <>
      {type === 'NL' && typeof voucher?.grandTotal === 'number' && (
        <Text style={{ marginTop: 8 }}>{`Sum of Birr : ${voucher.grandTotal}`}</Text>
      )}

      {(hasWords || showTotals) && (showAmounts || type === 'NL') && (
        <View style={styles.totalsWrap} wrap={false}>
          {hasWords ? (
            <Text style={styles.words}>{`${convertToWords(voucher.grandTotal)} only`}</Text>
          ) : null}
          {showTotals && (
            <View style={styles.totals}>
              {!showOnlyGrandTotal && (
                <View style={styles.totalRow}>
                  <Text>Subtotal</Text>
                  <Text>{money(documentAttachment?.voucher_value_data?.subTotal)}</Text>
                </View>
              )}
              {!showOnlyGrandTotal &&
                taxes.map((tax: any) => (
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

      {validPaymentInfo.length > 0 && (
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
      )}

      {validDateExtensions.length > 0 && (
        <View style={styles.extras} wrap={false}>
          {validDateExtensions.map((dateExtension: any) => (
            <View key={dateExtension?.code} style={styles.extraItem}>
              <PdfMeta
                styles={styles}
                label={dateExtension?.name || dateExtension?.description}
                value={
                  dateExtension?.selection_value
                    ? `${dateExtension.selection_value} ${dateExtension.selection_value_type || ''}`
                    : dateExtension?.date
                      ? dayjs(dateExtension.date).format('YYYY-MM-DD')
                      : ''
                }
              />
            </View>
          ))}
        </View>
      )}

      {(validTerms.length > 0 || Boolean(validUntilDate)) && (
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
      )}

      {hasNote && (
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
    </>
  )
}

export function PdfPageFooterBlock({
  data,
  styles,
}: {
  data: ReturnType<typeof preparePdfData>
  styles: any
}) {
  const { footerImage, hasSignatures, printActivities, manualStates } = data
  if (!footerImage && !hasSignatures) return null

  return (
    <View style={styles.pageFooter} fixed>
      {hasSignatures ? (
        <View
          style={{ width: '100%' }}
          render={(renderProps: any) => {
            const { pageNumber, totalPages } = renderProps || {}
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
                      <Text style={styles.activityText} wrap={false}>
                        on
                      </Text>
                      <View style={styles.signatureBlankMd} />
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
  )
}

export function isMobileEnvironment() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth < 600
}

export async function renderPdfBlob(
  props: DocumentPrintPdfProps,
  resolveImages: (p: DocumentPrintPdfProps) => Promise<DocumentPrintPdfProps>,
  PdfComponent: React.ComponentType<DocumentPrintPdfProps>,
) {
  const resolved = await resolveImages(props)
  return pdf(<PdfComponent {...resolved} />).toBlob()
}

export async function downloadDocumentPdfWithComponent(
  props: DocumentPrintPdfProps,
  resolveImages: (p: DocumentPrintPdfProps) => Promise<DocumentPrintPdfProps>,
  PdfComponent: React.ComponentType<DocumentPrintPdfProps>,
  filename?: string,
) {
  const blob = await renderPdfBlob(props, resolveImages, PdfComponent)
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

export async function openOrShareDocumentPdfWithComponent(
  props: DocumentPrintPdfProps,
  resolveImages: (p: DocumentPrintPdfProps) => Promise<DocumentPrintPdfProps>,
  PdfComponent: React.ComponentType<DocumentPrintPdfProps>,
  filename?: string,
) {
  const blob = await renderPdfBlob(props, resolveImages, PdfComponent)
  const name = filename || `${props.documentAttachment?.voucher_data?.code || 'document'}.pdf`
  const file = new File([blob], name, { type: 'application/pdf' })

  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name })
      return
    } catch (error: any) {
      if (error?.name === 'AbortError') return
    }
  }
  await downloadDocumentPdfWithComponent(props, resolveImages, PdfComponent, name)
}

export async function printDocumentPdfWithComponent(
  props: DocumentPrintPdfProps,
  resolveImages: (p: DocumentPrintPdfProps) => Promise<DocumentPrintPdfProps>,
  PdfComponent: React.ComponentType<DocumentPrintPdfProps>,
) {
  if (isMobileEnvironment()) {
    await openOrShareDocumentPdfWithComponent(props, resolveImages, PdfComponent)
    return
  }
  const blob = await renderPdfBlob(props, resolveImages, PdfComponent)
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
