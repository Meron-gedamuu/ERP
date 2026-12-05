import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer'
import dayjs from 'dayjs'
import groupByName from '../../../../../Utils/groupDocumentExtns'
import type { DocumentPalette } from '../../documentBrandColors'
import type { DocumentPrintPdfProps } from '../shared/types'
import {
  addressFieldSpan,
  hasCustomerData,
  hasMovementData,
  isValidDocumentNumber,
  PdfLineItemTable,
  PdfMeta,
  PdfPageFooterBlock,
  PdfTotalsAndExtrasBlock,
  preparePdfData,
  resolvePageSize,
  shouldShowAddressInfo,
} from '../shared/pdfHelpers'

function createStyles(c: DocumentPalette) {
  return StyleSheet.create({
    page: {
      paddingTop: 0,
      paddingHorizontal: 0,
      paddingBottom: 48,
      fontSize: 9.5,
      color: c.text,
      backgroundColor: '#ffffff',
    },
    masthead: {
      backgroundColor: c.ivory,
      borderBottomWidth: 2,
      borderBottomColor: c.primary,
      borderBottomStyle: 'solid',
      paddingHorizontal: 34,
      paddingVertical: 18,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14,
    },
    titleBlock: {
      borderLeftWidth: 4,
      borderLeftColor: c.primary,
      borderLeftStyle: 'solid',
      paddingLeft: 10,
      width: '52%',
    },
    docType: { fontSize: 9, fontWeight: 700, letterSpacing: 1.6, textTransform: 'uppercase', color: c.primary },
    docCode: { fontSize: 18, fontFamily: 'Helvetica-Bold', fontWeight: 700, color: c.text, marginTop: 2 },
    companyCard: {
      width: '45%',
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
      borderRadius: 6,
      padding: 8,
    },
    logo: { width: 36, height: 36, objectFit: 'contain', marginRight: 8 },
    companyName: { fontSize: 11, fontFamily: 'Helvetica-Bold', fontWeight: 700, color: c.text },
    companyMeta: { fontSize: 8, color: c.muted, marginTop: 1.5 },
    bodyWrap: { paddingHorizontal: 34 },
    chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
    chip: {
      paddingVertical: 5,
      paddingHorizontal: 9,
      borderRadius: 6,
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
      backgroundColor: '#ffffff',
    },
    chipLabel: { fontSize: 7, fontWeight: 700, textTransform: 'uppercase', color: c.muted, letterSpacing: 0.7 },
    chipValue: { fontSize: 9, fontWeight: 700, color: c.text, marginTop: 1 },
    panels: { flexDirection: 'row', gap: 12, marginBottom: 12 },
    panelLeft: { flex: 1.15, padding: 11, borderRadius: 6, backgroundColor: c.ivory },
    panelRight: { flex: 0.85, padding: 11, borderRadius: 6, borderWidth: 1, borderColor: c.hairline, borderStyle: 'solid' },
    panelTitle: { fontSize: 7.5, letterSpacing: 1.3, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700, marginBottom: 5 },
    partyName: { fontSize: 12.5, fontWeight: 700, marginBottom: 4, color: c.text },
    metaLabel: { fontSize: 7.5, letterSpacing: 0.8, textTransform: 'uppercase', color: c.muted },
    metaValue: { fontSize: 9, fontWeight: 600, marginBottom: 4, color: c.text },
    extensionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
    extensionItem: { marginBottom: 2 },
    addressBox: { marginBottom: 12, padding: 9, borderRadius: 6, borderWidth: 1, borderColor: c.hairline, borderStyle: 'solid' },
    addressRow: { flexDirection: 'row', marginBottom: 4 },
    addressCell: { paddingRight: 10 },
    addressLabel: { fontSize: 7.5, textTransform: 'uppercase', color: c.muted, letterSpacing: 0.8 },
    addressValue: { fontSize: 9.5, fontWeight: 600, color: c.text },
    table: { width: '100%', marginTop: 4, borderRadius: 6, borderWidth: 1, borderColor: c.hairline, borderStyle: 'solid', overflow: 'hidden' },
    tableHeader: { flexDirection: 'row', backgroundColor: c.ivory, borderBottomWidth: 1, borderBottomColor: c.hairline, borderBottomStyle: 'solid' },
    th: { fontSize: 7.5, letterSpacing: 1, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700, paddingVertical: 6.5, paddingHorizontal: 5 },
    tr: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1, borderBottomColor: c.hairline, borderBottomStyle: 'solid' },
    td: { fontSize: 8.5, color: c.text, paddingVertical: 7, paddingHorizontal: 5 },
    tdMuted: { fontSize: 8, color: c.muted, marginTop: 1 },
    totalsWrap: { marginTop: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 },
    words: { flex: 1, fontSize: 8.5, fontStyle: 'italic', color: c.text, padding: 9, borderRadius: 6, backgroundColor: c.ivory, textTransform: 'capitalize' },
    totals: { width: 215 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3.5 },
    grandTotal: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: c.primary, borderRadius: 4, paddingVertical: 7, paddingHorizontal: 8, marginTop: 4 },
    grandTotalText: { color: c.onPrimary, fontSize: 10.5, fontWeight: 700 },
    extras: { marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: c.hairline, borderTopStyle: 'solid', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    extraItem: { minWidth: 110 },
    terms: { marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: c.hairline, borderTopStyle: 'solid' },
    sectionTitle: { fontSize: 7.5, letterSpacing: 1.3, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700, marginBottom: 5 },
    note: { marginTop: 10, padding: 9, borderRadius: 6, backgroundColor: c.ivory, borderLeftWidth: 3, borderLeftColor: c.primary, borderLeftStyle: 'solid' },
    totalItemsRow: { marginTop: 12, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 },
    lastPageSpacer: { flexGrow: 1, minHeight: 16 },
    signaturesFooter: { width: '100%', marginBottom: 4, paddingTop: 6, borderTopWidth: 1, borderTopColor: c.hairline, borderTopStyle: 'solid' },
    activityRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
    activityText: { fontSize: 8.5, color: c.text },
    signatureBlank: { flexGrow: 1, minWidth: 72, marginLeft: 6, borderBottomWidth: 1, borderBottomColor: c.primary, borderBottomStyle: 'solid', height: 11 },
    signatureBlankSm: { width: 72, marginHorizontal: 4, borderBottomWidth: 1, borderBottomColor: c.primary, borderBottomStyle: 'solid', height: 11 },
    signatureBlankMd: { width: 96, marginHorizontal: 4, borderBottomWidth: 1, borderBottomColor: c.primary, borderBottomStyle: 'solid', height: 11 },
    pageFooter: { position: 'absolute', left: 34, right: 34, bottom: 14, flexDirection: 'column', alignItems: 'center' },
    stampWatermarkWrap: { position: 'absolute', left: 34, right: 34, alignItems: 'center', justifyContent: 'center' },
    stampWatermark: { width: 80, height: 80, objectFit: 'contain', opacity: 0.8 },
    footerBannerWrap: { width: '100%', height: 30, maxHeight: 30, overflow: 'hidden' },
    footerBanner: { width: '100%', height: 30, maxHeight: 30, objectFit: 'cover' },
  })
}

export function ModernMinimalistPdf(props: DocumentPrintPdfProps) {
  const data = preparePdfData(props)
  const { palette, voucher, companyName, tin, address, addressRows, headerImage, stampUrl, logoSrc, extensions, shouldShowStamp, hasFooterImage, pagePaddingBottom } = data
  const styles = createStyles(palette)
  const showCustomer = hasCustomerData(props.documentAttachment)
  const showLogistics = hasMovementData(props.documentAttachment, false)

  const metaChips = [
    { label: 'Issued Date', value: voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('DD MMM YYYY · HH:mm') : null },
    { label: 'Branch', value: voucher?.branch },
    { label: 'FS No.', value: isValidDocumentNumber(voucher?.fsNumber) ? String(voucher.fsNumber).trim() : null },
    { label: 'MRS No.', value: isValidDocumentNumber(voucher?.mrsNumber) ? String(voucher.mrsNumber).trim() : null },
  ].filter((c) => Boolean(c.value))

  return (
    <Document title={voucher?.code || 'Document'} author={companyName || ''}>
      <Page size={resolvePageSize(props.paperSize)} style={[styles.page, { paddingBottom: pagePaddingBottom }]} wrap>
        {shouldShowStamp ? (
          <View style={[styles.stampWatermarkWrap, { bottom: hasFooterImage ? 46 : 14 }]} fixed>
            <Image src={stampUrl} cache={false} style={styles.stampWatermark} />
          </View>
        ) : null}

        {headerImage ? <Image src={headerImage} cache={false} style={{ width: '100%', height: 50, objectFit: 'cover' }} /> : null}

        <View style={styles.masthead} wrap={false}>
          <View style={styles.titleBlock}>
            <Text style={styles.docType}>{voucher?.voucherDefinitionName}</Text>
            <Text style={styles.docCode}>{`#${voucher?.code || ''}`}</Text>
          </View>
          <View style={styles.companyCard}>
            {logoSrc && !headerImage ? <Image src={logoSrc} cache={false} style={styles.logo} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={styles.companyName}>{companyName}</Text>
              <Text style={styles.companyMeta}>{`TIN ${tin || ''} · ${address}`}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bodyWrap}>
          {shouldShowAddressInfo(props.brandingDetails, props.documentAttachment?.address_info) && addressRows.length > 0 && (
            <View style={styles.addressBox} wrap={false}>
              {addressRows.map((row, rowIndex) => (
                <View key={rowIndex} style={styles.addressRow}>
                  {row.map((info, cellIndex) => (
                    <View key={info?.description} style={[styles.addressCell, { width: `${addressFieldSpan(row, cellIndex) * 33.33}%` }]}>
                      <Text style={styles.addressLabel}>{info?.description || ''}</Text>
                      <Text style={styles.addressValue}>{info?.value || ''}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          )}

          {metaChips.length > 0 && (
            <View style={styles.chipsRow} wrap={false}>
              {metaChips.map((chip) => (
                <View key={chip.label} style={styles.chip}>
                  <Text style={styles.chipLabel}>{chip.label}</Text>
                  <Text style={styles.chipValue}>{String(chip.value)}</Text>
                </View>
              ))}
            </View>
          )}

          {(showCustomer || showLogistics) && (
            <View style={styles.panels} wrap={false}>
              {showCustomer && (
                <View style={[styles.panelLeft, !showLogistics ? { flex: 1 } : {}]}>
                  <Text style={styles.panelTitle}>{(voucher?.main_consignee?.gslName || 'Prepared for').toUpperCase()}</Text>
                  <Text style={styles.partyName}>{voucher?.main_consignee?.name || ''}</Text>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    <PdfMeta styles={styles} label="TIN" value={voucher?.main_consignee?.idNumber} />
                    <PdfMeta styles={styles} label="Phone" value={voucher?.main_consignee?.Address?.phone} />
                  </View>
                  <PdfMeta styles={styles} label={voucher?.first_consignee?.gslName} value={voucher?.first_consignee?.name} />
                </View>
              )}
              {showLogistics && (
                <View style={[styles.panelRight, !showCustomer ? { flex: 1 } : {}]}>
                  <Text style={[styles.panelTitle, { color: palette.text }]}>Logistics</Text>
                  <PdfMeta styles={styles} label="Source" value={props.documentAttachment?.store_taransaction_data?.source ? props.documentAttachment?.store_taransaction_data?.sourceName : ''} />
                  <PdfMeta styles={styles} label="Destination" value={props.documentAttachment?.store_taransaction_data?.destination ? props.documentAttachment?.store_taransaction_data?.destinationName : ''} />
                  {extensions.length > 0 && (
                    <View style={styles.extensionRow}>
                      {extensions.map((ext) => (
                        <View key={ext} style={styles.extensionItem}>
                          <PdfMeta styles={styles} label={ext} value={groupByName(props.documentAttachment.voucher_extension_transaction_data)[ext].map((i: any) => i.number).join()} />
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </View>
          )}

          {props.type === 'L' && <PdfLineItemTable data={data} props={props} styles={styles} palette={palette} />}
          <PdfTotalsAndExtrasBlock data={data} props={props} styles={styles} palette={palette} />
        </View>

        <View style={styles.lastPageSpacer} />
        <PdfPageFooterBlock data={data} styles={styles} />
      </Page>
    </Document>
  )
}
