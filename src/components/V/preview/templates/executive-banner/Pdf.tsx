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
      backgroundColor: '#f8fafc',
    },
    banner: {
      backgroundColor: c.secondary,
      borderBottomWidth: 4,
      borderBottomColor: c.primary,
      borderBottomStyle: 'solid',
      paddingHorizontal: 30,
      paddingTop: 18,
      paddingBottom: 34,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    companyBlock: { flexDirection: 'row', alignItems: 'center', width: '56%' },
    logoWrap: { backgroundColor: '#ffffff', borderRadius: 6, padding: 4, marginRight: 10 },
    logo: { width: 44, height: 44, objectFit: 'contain' },
    companyName: { fontSize: 15, fontFamily: 'Helvetica-Bold', fontWeight: 700, color: '#ffffff' },
    companyMeta: { fontSize: 9, color: '#e2e8f0', marginTop: 2 },
    docTypeWrap: { width: '42%', alignItems: 'flex-end' },
    pillBadge: {
      backgroundColor: c.primary,
      paddingVertical: 3,
      paddingHorizontal: 9,
      borderRadius: 10,
      marginBottom: 4,
    },
    pillText: { fontSize: 8.5, fontWeight: 700, color: c.onPrimary },
    docType: { fontSize: 14, fontFamily: 'Helvetica-Bold', fontWeight: 700, textTransform: 'uppercase', color: '#ffffff', marginBottom: 2 },
    docMetaLine: { fontSize: 8.5, color: '#e2e8f0', marginTop: 1.5 },
    bodyWrap: { paddingHorizontal: 30 },
    overlapPanels: { flexDirection: 'row', gap: 12, marginTop: -20, marginBottom: 12 },
    panel: {
      flex: 1,
      padding: 10,
      borderRadius: 6,
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
    },
    panelTitle: { fontSize: 8, letterSpacing: 1.2, textTransform: 'uppercase', color: c.primary, fontWeight: 700, marginBottom: 5 },
    partyName: { fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: c.text },
    metaLabel: { fontSize: 7.5, letterSpacing: 0.8, textTransform: 'uppercase', color: c.secondary, fontWeight: 700 },
    metaValue: { fontSize: 9, fontWeight: 600, marginBottom: 4, color: c.text },
    extensionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
    extensionItem: { marginBottom: 2 },
    addressBox: {
      marginBottom: 12,
      padding: 9,
      borderRadius: 6,
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
    },
    addressRow: { flexDirection: 'row', marginBottom: 4 },
    addressCell: { paddingRight: 10 },
    addressLabel: { fontSize: 7.5, textTransform: 'uppercase', color: c.secondary, fontWeight: 700 },
    addressValue: { fontSize: 9.5, fontWeight: 600, color: c.text },
    table: {
      width: '100%',
      marginTop: 4,
      backgroundColor: '#ffffff',
      borderRadius: 6,
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
      overflow: 'hidden',
    },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: c.secondary,
      borderBottomWidth: 2.5,
      borderBottomColor: c.primary,
      borderBottomStyle: 'solid',
    },
    th: { fontSize: 8, letterSpacing: 0.8, textTransform: 'uppercase', color: '#ffffff', fontWeight: 700, paddingVertical: 6.5, paddingHorizontal: 5 },
    tr: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1, borderBottomColor: c.hairline, borderBottomStyle: 'solid' },
    td: { fontSize: 8.5, color: c.text, paddingVertical: 6.5, paddingHorizontal: 5 },
    tdMuted: { fontSize: 8, color: c.muted, marginTop: 1 },
    totalsWrap: { marginTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 },
    words: {
      flex: 1,
      fontSize: 8.5,
      fontStyle: 'italic',
      color: c.text,
      padding: 8,
      borderRadius: 6,
      backgroundColor: c.ivory,
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
      textTransform: 'capitalize',
    },
    totals: { width: 215 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
    grandTotal: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: c.secondary,
      borderTopWidth: 2.5,
      borderTopColor: c.primary,
      borderTopStyle: 'solid',
      paddingVertical: 7,
      paddingHorizontal: 8,
      marginTop: 4,
    },
    grandTotalText: { color: '#ffffff', fontSize: 10.5, fontWeight: 700 },
    extras: {
      marginTop: 12,
      padding: 8,
      borderRadius: 6,
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'dashed',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    extraItem: { minWidth: 110 },
    terms: { marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: c.hairline, borderTopStyle: 'solid' },
    sectionTitle: { fontSize: 8, letterSpacing: 1.3, textTransform: 'uppercase', color: c.secondary, fontWeight: 700, marginBottom: 5 },
    note: { marginTop: 10, padding: 9, borderRadius: 6, backgroundColor: '#ffffff', borderLeftWidth: 4, borderLeftColor: c.primary, borderLeftStyle: 'solid' },
    totalItemsRow: { marginTop: 12, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 },
    lastPageSpacer: { flexGrow: 1, minHeight: 16 },
    signaturesFooter: { width: '100%', marginBottom: 4, paddingTop: 6, borderTopWidth: 1.5, borderTopColor: c.secondary, borderTopStyle: 'solid' },
    activityRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
    activityText: { fontSize: 8.5, color: c.text, fontWeight: 600 },
    signatureBlank: { flexGrow: 1, minWidth: 72, marginLeft: 6, borderBottomWidth: 1, borderBottomColor: c.secondary, borderBottomStyle: 'solid', height: 11 },
    signatureBlankSm: { width: 72, marginHorizontal: 4, borderBottomWidth: 1, borderBottomColor: c.secondary, borderBottomStyle: 'solid', height: 11 },
    signatureBlankMd: { width: 96, marginHorizontal: 4, borderBottomWidth: 1, borderBottomColor: c.secondary, borderBottomStyle: 'solid', height: 11 },
    pageFooter: { position: 'absolute', left: 30, right: 30, bottom: 12, flexDirection: 'column', alignItems: 'center' },
    stampWatermarkWrap: { position: 'absolute', left: 30, right: 30, alignItems: 'center', justifyContent: 'center' },
    stampWatermark: { width: 80, height: 80, objectFit: 'contain', opacity: 0.8 },
    footerBannerWrap: { width: '100%', height: 30, maxHeight: 30, overflow: 'hidden' },
    footerBanner: { width: '100%', height: 30, maxHeight: 30, objectFit: 'cover' },
  })
}

export function ExecutiveBannerPdf(props: DocumentPrintPdfProps) {
  const data = preparePdfData(props)
  const { palette, voucher, companyName, tin, address, addressRows, headerImage, stampUrl, logoSrc, extensions, shouldShowStamp, hasFooterImage, pagePaddingBottom } = data
  const styles = createStyles(palette)
  const showAddress = shouldShowAddressInfo(props.brandingDetails, props.documentAttachment?.address_info) && addressRows.length > 0
  const showCustomer = hasCustomerData(props.documentAttachment)
  const showMovement = hasMovementData(props.documentAttachment, true)

  return (
    <Document title={voucher?.code || 'Document'} author={companyName || ''}>
      <Page size={resolvePageSize(props.paperSize)} style={[styles.page, { paddingBottom: pagePaddingBottom }]} wrap>
        {shouldShowStamp ? (
          <View style={[styles.stampWatermarkWrap, { bottom: hasFooterImage ? 46 : 14 }]} fixed>
            <Image src={stampUrl} cache={false} style={styles.stampWatermark} />
          </View>
        ) : null}

        {headerImage ? <Image src={headerImage} cache={false} style={{ width: '100%', height: 50, objectFit: 'cover' }} /> : null}

        <View style={styles.banner} wrap={false}>
          <View style={styles.companyBlock}>
            {logoSrc && !headerImage ? (
              <View style={styles.logoWrap}>
                <Image src={logoSrc} cache={false} style={styles.logo} />
              </View>
            ) : null}
            <View>
              <Text style={styles.companyName}>{companyName}</Text>
              <Text style={styles.companyMeta}>{`TIN ${tin || ''}  ·  ${address}`}</Text>
            </View>
          </View>
          <View style={styles.docTypeWrap}>
            <View style={styles.pillBadge}>
              <Text style={styles.pillText}>{`#${voucher?.code || ''}`}</Text>
            </View>
            <Text style={styles.docType}>{voucher?.voucherDefinitionName}</Text>
            <Text style={styles.docMetaLine}>
              {[
                voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('ddd, DD MMM YYYY HH:mm') : null,
                isValidDocumentNumber(voucher?.fsNumber) ? `FS ${String(voucher.fsNumber).trim()}` : null,
                isValidDocumentNumber(voucher?.mrsNumber) ? `MRS ${String(voucher.mrsNumber).trim()}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
        </View>

        <View style={styles.bodyWrap}>
          {showAddress && (
            <View style={[styles.addressBox, { marginTop: -20 }]} wrap={false}>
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

          {(showCustomer || showMovement) && (
            <View style={[styles.overlapPanels, showAddress ? { marginTop: 0 } : {}]} wrap={false}>
              {showCustomer && (
                <View style={styles.panel}>
                  <Text style={styles.panelTitle}>{(voucher?.main_consignee?.gslName || 'Prepared for').toUpperCase()}</Text>
                  <Text style={styles.partyName}>{voucher?.main_consignee?.name || ''}</Text>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    <PdfMeta styles={styles} label="TIN" value={voucher?.main_consignee?.idNumber} />
                    <PdfMeta styles={styles} label="Phone" value={voucher?.main_consignee?.Address?.phone} />
                  </View>
                  <PdfMeta styles={styles} label={voucher?.first_consignee?.gslName} value={voucher?.first_consignee?.name} />
                </View>
              )}
              {showMovement && (
                <View style={styles.panel}>
                  <Text style={[styles.panelTitle, { color: palette.secondary }]}>Movement &amp; Details</Text>
                  <PdfMeta styles={styles} label="Source" value={props.documentAttachment?.store_taransaction_data?.source ? props.documentAttachment?.store_taransaction_data?.sourceName : ''} />
                  <PdfMeta styles={styles} label="Destination" value={props.documentAttachment?.store_taransaction_data?.destination ? props.documentAttachment?.store_taransaction_data?.destinationName : ''} />
                  <PdfMeta styles={styles} label="Branch" value={voucher?.branch} />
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
