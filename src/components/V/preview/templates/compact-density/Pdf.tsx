import { Document, Page, View, Text, Image, StyleSheet } from '@react-pdf/renderer'
import dayjs from 'dayjs'
import groupByName from '../../../../../Utils/groupDocumentExtns'
import type { DocumentPalette } from '../../documentBrandColors'
import type { DocumentPrintPdfProps } from '../shared/types'
import {
  groupAddressInfo,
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
      paddingTop: 14,
      paddingHorizontal: 18,
      paddingBottom: 40,
      fontSize: 8,
      color: c.text,
      backgroundColor: '#ffffff',
      borderWidth: 1.5,
      borderColor: c.text,
      borderStyle: 'solid',
    },
    titleBlock: {
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: c.text,
      borderStyle: 'solid',
      marginBottom: 6,
    },
    companyCell: {
      width: '60%',
      padding: 6,
      backgroundColor: c.tableHeaderBg,
      borderRightWidth: 1,
      borderRightColor: c.text,
      borderRightStyle: 'solid',
      flexDirection: 'row',
      alignItems: 'center',
    },
    logo: { width: 28, height: 28, objectFit: 'contain', marginRight: 6 },
    companyName: { fontSize: 10.5, fontFamily: 'Helvetica-Bold', fontWeight: 700, color: c.text },
    companyMeta: { fontSize: 7.5, color: c.muted, marginTop: 1 },
    microGrid: { width: '40%', flexDirection: 'column' },
    microTop: { paddingVertical: 3, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: c.text, borderBottomStyle: 'solid' },
    docType: { fontSize: 9.5, fontFamily: 'Helvetica-Bold', fontWeight: 700, textTransform: 'uppercase', color: c.primaryDark },
    microRow: { flexDirection: 'row', flex: 1 },
    microLeft: { flex: 1, paddingVertical: 3, paddingHorizontal: 6, borderRightWidth: 1, borderRightColor: c.text, borderRightStyle: 'solid' },
    microRight: { flex: 1, paddingVertical: 3, paddingHorizontal: 6 },
    microLabel: { fontSize: 6.5, fontWeight: 700, textTransform: 'uppercase', color: c.muted },
    microVal: { fontSize: 8, fontWeight: 700, color: c.text },
    panels: {
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: c.text,
      borderStyle: 'solid',
      marginBottom: 6,
    },
    panelCol: { flex: 1, padding: 5 },
    panelColDivided: { flex: 1, padding: 5, borderLeftWidth: 1, borderLeftColor: c.text, borderLeftStyle: 'solid' },
    panelTitle: { fontSize: 7, letterSpacing: 0.6, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700, marginBottom: 2 },
    partyName: { fontSize: 9, fontWeight: 700, marginBottom: 2, color: c.text },
    metaLabel: { fontSize: 6.5, letterSpacing: 0.5, textTransform: 'uppercase', color: c.muted, fontWeight: 700 },
    metaValue: { fontSize: 7.5, fontWeight: 600, marginBottom: 2, color: c.text },
    table: { width: '100%', marginTop: 2, borderWidth: 1, borderColor: c.text, borderStyle: 'solid' },
    tableHeader: { flexDirection: 'row', backgroundColor: c.tableHeaderBg, borderBottomWidth: 1.5, borderBottomColor: c.text, borderBottomStyle: 'solid' },
    th: {
      fontSize: 7,
      letterSpacing: 0.5,
      textTransform: 'uppercase',
      color: c.text,
      fontWeight: 700,
      paddingVertical: 3.5,
      paddingHorizontal: 3,
      borderLeftWidth: 1,
      borderLeftColor: c.text,
      borderLeftStyle: 'solid',
    },
    tr: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: 1, borderBottomColor: c.text, borderBottomStyle: 'solid' },
    td: {
      fontSize: 7.5,
      color: c.text,
      paddingVertical: 3,
      paddingHorizontal: 3,
      borderLeftWidth: 1,
      borderLeftColor: c.text,
      borderLeftStyle: 'solid',
    },
    tdMuted: { fontSize: 7, color: c.muted, marginTop: 1 },
    totalsWrap: { marginTop: 6, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
    words: { flex: 1, fontSize: 7.5, fontStyle: 'italic', color: c.muted, paddingRight: 8, textTransform: 'capitalize' },
    totals: { width: 185 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
    grandTotal: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: c.tableHeaderBg,
      borderTopWidth: 1.5,
      borderTopColor: c.text,
      borderTopStyle: 'solid',
      borderBottomWidth: 1.5,
      borderBottomColor: c.text,
      borderBottomStyle: 'solid',
      paddingVertical: 4,
      paddingHorizontal: 4,
      marginTop: 2,
    },
    grandTotalText: { color: c.text, fontSize: 9, fontWeight: 700 },
    extras: { marginTop: 6, padding: 5, borderWidth: 1, borderColor: c.text, borderStyle: 'solid', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    extraItem: { minWidth: 90 },
    terms: { marginTop: 6, paddingTop: 4, borderTopWidth: 1, borderTopColor: c.text, borderTopStyle: 'solid' },
    sectionTitle: { fontSize: 7, letterSpacing: 0.9, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700, marginBottom: 2 },
    note: { marginTop: 6, padding: 5, borderWidth: 1, borderColor: c.text, borderStyle: 'solid', borderLeftWidth: 3, backgroundColor: c.tableHeaderBg },
    totalItemsRow: { marginTop: 6, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 6 },
    lastPageSpacer: { flexGrow: 1, minHeight: 10 },
    signaturesFooter: { width: '100%', marginBottom: 2, paddingTop: 4, borderTopWidth: 1, borderTopColor: c.text, borderTopStyle: 'solid' },
    activityRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 2.5 },
    activityText: { fontSize: 7.5, color: c.text, fontWeight: 600 },
    signatureBlank: { flexGrow: 1, minWidth: 60, marginLeft: 4, borderBottomWidth: 1, borderBottomColor: c.text, borderBottomStyle: 'solid', height: 9 },
    signatureBlankSm: { width: 60, marginHorizontal: 3, borderBottomWidth: 1, borderBottomColor: c.text, borderBottomStyle: 'solid', height: 9 },
    signatureBlankMd: { width: 80, marginHorizontal: 3, borderBottomWidth: 1, borderBottomColor: c.text, borderBottomStyle: 'solid', height: 9 },
    pageFooter: { position: 'absolute', left: 18, right: 18, bottom: 10, flexDirection: 'column', alignItems: 'center' },
    stampWatermarkWrap: { position: 'absolute', left: 18, right: 18, alignItems: 'center', justifyContent: 'center' },
    stampWatermark: { width: 66, height: 66, objectFit: 'contain', opacity: 0.8 },
    footerBannerWrap: { width: '100%', height: 24, maxHeight: 24, overflow: 'hidden' },
    footerBanner: { width: '100%', height: 24, maxHeight: 24, objectFit: 'cover' },
  })
}

export function CompactDensityPdf(props: DocumentPrintPdfProps) {
  const data = preparePdfData(props)
  const { palette, voucher, companyName, tin, address, headerImage, stampUrl, logoSrc, extensions, shouldShowStamp, hasFooterImage, pagePaddingBottom } = data
  const styles = createStyles(palette)
  const showAddress = shouldShowAddressInfo(props.brandingDetails, props.documentAttachment?.address_info)
  const addressFields = showAddress ? groupAddressInfo(props.documentAttachment?.address_info) : []
  const showCustomer = hasCustomerData(props.documentAttachment)
  const showMovement = hasMovementData(props.documentAttachment, true)

  return (
    <Document title={voucher?.code || 'Document'} author={companyName || ''}>
      <Page size={resolvePageSize(props.paperSize)} style={[styles.page, { paddingBottom: pagePaddingBottom }]} wrap>
        {shouldShowStamp ? (
          <View style={[styles.stampWatermarkWrap, { bottom: hasFooterImage ? 36 : 10 }]} fixed>
            <Image src={stampUrl} cache={false} style={styles.stampWatermark} />
          </View>
        ) : null}

        {headerImage ? <Image src={headerImage} cache={false} style={{ width: '100%', height: 38, objectFit: 'cover', marginBottom: 5 }} /> : null}

        <View style={styles.titleBlock} wrap={false}>
          <View style={styles.companyCell}>
            {logoSrc && !headerImage ? <Image src={logoSrc} cache={false} style={styles.logo} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={styles.companyName}>{companyName}</Text>
              <Text style={styles.companyMeta}>{`TIN ${tin || ''} · ${address}`}</Text>
            </View>
          </View>
          <View style={styles.microGrid}>
            <View style={styles.microTop}>
              <Text style={styles.docType}>{voucher?.voucherDefinitionName}</Text>
            </View>
            <View style={styles.microRow}>
              <View style={styles.microLeft}>
                <Text style={styles.microLabel}>Doc No.</Text>
                <Text style={styles.microVal}>{voucher?.code}</Text>
              </View>
              <View style={styles.microRight}>
                <Text style={styles.microLabel}>Date</Text>
                <Text style={styles.microVal}>
                  {voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('DD/MM/YY HH:mm') : ''}
                </Text>
              </View>
            </View>
            {(isValidDocumentNumber(voucher?.fsNumber) || isValidDocumentNumber(voucher?.mrsNumber)) && (
              <View style={[styles.microRow, { borderTopWidth: 1, borderTopColor: palette.text, borderTopStyle: 'solid' }]}>
                <View style={styles.microLeft}>
                  <Text style={styles.microVal}>
                    {isValidDocumentNumber(voucher?.fsNumber) ? `FS: ${String(voucher.fsNumber).trim()}` : '—'}
                  </Text>
                </View>
                <View style={styles.microRight}>
                  <Text style={styles.microVal}>
                    {isValidDocumentNumber(voucher?.mrsNumber) ? `MRS: ${String(voucher.mrsNumber).trim()}` : '—'}
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {addressFields.length > 0 && (
          <View style={[styles.panels, { flexWrap: 'wrap', gap: 8 }]} wrap={false}>
            {addressFields.map((info) => (
              <View key={info.description} style={{ width: '31%' }}>
                <PdfMeta styles={styles} label={info.description} value={info.value} />
              </View>
            ))}
          </View>
        )}

        {(showCustomer || showMovement) && (
          <View style={styles.panels} wrap={false}>
            {showCustomer && (
              <View style={styles.panelCol}>
                <Text style={styles.panelTitle}>{(voucher?.main_consignee?.gslName || 'Consignee').toUpperCase()}</Text>
                <Text style={styles.partyName}>{voucher?.main_consignee?.name || ''}</Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <PdfMeta styles={styles} label="TIN" value={voucher?.main_consignee?.idNumber} />
                  <PdfMeta styles={styles} label="Phone" value={voucher?.main_consignee?.Address?.phone} />
                </View>
                <PdfMeta styles={styles} label={voucher?.first_consignee?.gslName} value={voucher?.first_consignee?.name} />
              </View>
            )}
            {showMovement && (
              <View style={showCustomer ? styles.panelColDivided : styles.panelCol}>
                <Text style={styles.panelTitle}>Movement</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  <PdfMeta styles={styles} label="Source" value={props.documentAttachment?.store_taransaction_data?.source ? props.documentAttachment?.store_taransaction_data?.sourceName : ''} />
                  <PdfMeta styles={styles} label="Dest" value={props.documentAttachment?.store_taransaction_data?.destination ? props.documentAttachment?.store_taransaction_data?.destinationName : ''} />
                  <PdfMeta styles={styles} label="Branch" value={voucher?.branch} />
                  {extensions.map((ext) => (
                    <PdfMeta key={ext} styles={styles} label={ext} value={groupByName(props.documentAttachment.voucher_extension_transaction_data)[ext].map((i: any) => i.number).join()} />
                  ))}
                </View>
              </View>
            )}
          </View>
        )}

        {props.type === 'L' && <PdfLineItemTable data={data} props={props} styles={styles} palette={palette} compact />}
        <PdfTotalsAndExtrasBlock data={data} props={props} styles={styles} palette={palette} />
        <View style={styles.lastPageSpacer} />
        <PdfPageFooterBlock data={data} styles={styles} />
      </Page>
    </Document>
  )
}
