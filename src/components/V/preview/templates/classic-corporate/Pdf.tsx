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
      paddingTop: 18,
      paddingHorizontal: 26,
      paddingBottom: 48,
      fontSize: 9,
      color: c.text,
      backgroundColor: '#ffffff',
      borderWidth: 2,
      borderColor: c.primary,
      borderStyle: 'solid',
    },
    crestHeader: {
      alignItems: 'center',
      marginBottom: 10,
    },
    logo: { width: 48, height: 48, objectFit: 'contain', marginBottom: 4 },
    companyName: { fontSize: 15, fontFamily: 'Helvetica-Bold', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: c.primaryDark, textAlign: 'center' },
    companyMeta: { fontSize: 9, color: c.muted, marginTop: 2, textAlign: 'center' },
    ribbon: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: c.tableHeaderBg,
      borderTopWidth: 2,
      borderTopColor: c.primary,
      borderTopStyle: 'solid',
      borderBottomWidth: 2,
      borderBottomColor: c.primary,
      borderBottomStyle: 'solid',
      paddingVertical: 7,
      paddingHorizontal: 10,
      marginBottom: 10,
    },
    ribbonSide: { width: '28%' },
    ribbonCenter: { width: '44%', alignItems: 'center' },
    ribbonLabel: { fontSize: 7.5, fontWeight: 700, textTransform: 'uppercase', color: c.muted, letterSpacing: 0.8 },
    ribbonValue: { fontSize: 9.5, fontWeight: 700, color: c.text },
    docType: { fontSize: 12.5, fontFamily: 'Helvetica-Bold', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1.4, color: c.primaryDark, textAlign: 'center' },
    ledgerBox: {
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: c.primary,
      borderStyle: 'solid',
      marginBottom: 10,
    },
    ledgerColLeft: { flex: 1, borderRightWidth: 1, borderRightColor: c.primary, borderRightStyle: 'solid' },
    ledgerColRight: { flex: 1 },
    panelHeader: { backgroundColor: c.primary, paddingVertical: 4, paddingHorizontal: 8 },
    panelTitle: { fontSize: 8, letterSpacing: 1.2, textTransform: 'uppercase', color: c.onPrimary, fontWeight: 700 },
    panelBody: { padding: 8 },
    partyName: { fontSize: 10.5, fontWeight: 700, marginBottom: 4, color: c.text },
    metaLabel: { fontSize: 7.5, letterSpacing: 0.7, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700 },
    metaValue: { fontSize: 9, fontWeight: 600, marginBottom: 4, color: c.text },
    extensionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 2 },
    extensionItem: { marginBottom: 2 },
    addressBox: {
      marginBottom: 10,
      padding: 8,
      backgroundColor: c.tableHeaderBg,
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
    },
    addressRow: { flexDirection: 'row', marginBottom: 4 },
    addressCell: { paddingRight: 10 },
    addressLabel: { fontSize: 7.5, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700 },
    addressValue: { fontSize: 9.5, fontWeight: 600, color: c.text },
    table: { width: '100%', marginTop: 4, borderWidth: 1, borderColor: c.primary, borderStyle: 'solid' },
    tableHeader: {
      flexDirection: 'row',
      backgroundColor: c.tableHeaderBg,
      borderBottomWidth: 1.5,
      borderBottomColor: c.primary,
      borderBottomStyle: 'solid',
    },
    th: {
      fontSize: 8,
      letterSpacing: 0.7,
      textTransform: 'uppercase',
      color: c.primaryDark,
      fontWeight: 700,
      paddingVertical: 6,
      paddingHorizontal: 4,
      borderLeftWidth: 1,
      borderLeftColor: c.hairline,
      borderLeftStyle: 'solid',
    },
    tr: {
      flexDirection: 'row',
      alignItems: 'stretch',
      borderBottomWidth: 1,
      borderBottomColor: c.hairline,
      borderBottomStyle: 'solid',
    },
    td: {
      fontSize: 8.5,
      color: c.text,
      paddingVertical: 5,
      paddingHorizontal: 4,
      borderLeftWidth: 1,
      borderLeftColor: c.hairline,
      borderLeftStyle: 'solid',
    },
    tdMuted: { fontSize: 8, color: c.muted, marginTop: 1 },
    totalsWrap: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 },
    words: {
      flex: 1,
      fontSize: 8.5,
      fontStyle: 'italic',
      color: c.text,
      padding: 7,
      backgroundColor: c.tableHeaderBg,
      borderWidth: 1,
      borderColor: c.primary,
      borderStyle: 'solid',
      textTransform: 'capitalize',
    },
    totals: { width: 210 },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
    grandTotal: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      backgroundColor: c.primary,
      paddingVertical: 6,
      paddingHorizontal: 8,
      marginTop: 4,
    },
    grandTotalText: { color: c.onPrimary, fontSize: 10, fontWeight: 700 },
    extras: {
      marginTop: 12,
      padding: 8,
      borderWidth: 1,
      borderColor: c.hairline,
      borderStyle: 'solid',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    extraItem: { minWidth: 110 },
    terms: { marginTop: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: c.hairline, borderTopStyle: 'solid' },
    sectionTitle: { fontSize: 8, letterSpacing: 1.2, textTransform: 'uppercase', color: c.primaryDark, fontWeight: 700, marginBottom: 5 },
    note: {
      marginTop: 10,
      padding: 8,
      backgroundColor: c.tableHeaderBg,
      borderWidth: 1,
      borderColor: c.primary,
      borderStyle: 'solid',
      borderLeftWidth: 4,
    },
    totalItemsRow: { marginTop: 12, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8 },
    lastPageSpacer: { flexGrow: 1, minHeight: 16 },
    signaturesFooter: { width: '100%', marginBottom: 4, paddingTop: 6, borderTopWidth: 1, borderTopColor: c.primary, borderTopStyle: 'solid' },
    activityRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 4 },
    activityText: { fontSize: 8.5, color: c.text, fontWeight: 600 },
    signatureBlank: { flexGrow: 1, minWidth: 72, marginLeft: 6, borderBottomWidth: 1, borderBottomColor: c.primary, borderBottomStyle: 'solid', height: 11 },
    signatureBlankSm: { width: 72, marginHorizontal: 4, borderBottomWidth: 1, borderBottomColor: c.primary, borderBottomStyle: 'solid', height: 11 },
    signatureBlankMd: { width: 96, marginHorizontal: 4, borderBottomWidth: 1, borderBottomColor: c.primary, borderBottomStyle: 'solid', height: 11 },
    pageFooter: { position: 'absolute', left: 26, right: 26, bottom: 12, flexDirection: 'column', alignItems: 'center' },
    stampWatermarkWrap: { position: 'absolute', left: 26, right: 26, alignItems: 'center', justifyContent: 'center' },
    stampWatermark: { width: 80, height: 80, objectFit: 'contain', opacity: 0.8 },
    footerBannerWrap: { width: '100%', height: 30, maxHeight: 30, overflow: 'hidden' },
    footerBanner: { width: '100%', height: 30, maxHeight: 30, objectFit: 'cover' },
  })
}

export function ClassicCorporatePdf(props: DocumentPrintPdfProps) {
  const data = preparePdfData(props)
  const { palette, voucher, companyName, tin, address, addressRows, headerImage, stampUrl, logoSrc, extensions, shouldShowStamp, hasFooterImage, pagePaddingBottom } = data
  const styles = createStyles(palette)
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

        {headerImage ? <Image src={headerImage} cache={false} style={{ width: '100%', height: 50, objectFit: 'cover', marginBottom: 8 }} /> : null}

        <View style={styles.crestHeader} wrap={false}>
          {logoSrc && !headerImage ? <Image src={logoSrc} cache={false} style={styles.logo} /> : null}
          <Text style={styles.companyName}>{companyName}</Text>
          <Text style={styles.companyMeta}>{`TIN ${tin || ''}  ·  ${address}`}</Text>
        </View>

        <View style={styles.ribbon} wrap={false}>
          <View style={styles.ribbonSide}>
            <Text style={styles.ribbonLabel}>Document No.</Text>
            <Text style={styles.ribbonValue}>{voucher?.code}</Text>
            {isValidDocumentNumber(voucher?.fsNumber) && (
              <Text style={{ fontSize: 8, color: palette.text }}>{`FS No. ${String(voucher.fsNumber).trim()}`}</Text>
            )}
          </View>
          <View style={styles.ribbonCenter}>
            <Text style={styles.docType}>{voucher?.voucherDefinitionName}</Text>
          </View>
          <View style={[styles.ribbonSide, { alignItems: 'flex-end' }]}>
            <Text style={styles.ribbonLabel}>Issued Date</Text>
            <Text style={[styles.ribbonValue, { textAlign: 'right' }]}>
              {voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('ddd, DD MMM YYYY HH:mm') : ''}
            </Text>
            {isValidDocumentNumber(voucher?.mrsNumber) && (
              <Text style={{ fontSize: 8, color: palette.text }}>{`MRS No. ${String(voucher.mrsNumber).trim()}`}</Text>
            )}
          </View>
        </View>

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

        {(showCustomer || showMovement) && (
          <View style={styles.ledgerBox} wrap={false}>
            {showCustomer && (
              <View style={[styles.ledgerColLeft, !showMovement ? { borderRightWidth: 0 } : {}]}>
                <View style={styles.panelHeader}>
                  <Text style={styles.panelTitle}>{(voucher?.main_consignee?.gslName || 'Prepared for').toUpperCase()}</Text>
                </View>
                <View style={styles.panelBody}>
                  <Text style={styles.partyName}>{voucher?.main_consignee?.name || ''}</Text>
                  <View style={{ flexDirection: 'row', gap: 14 }}>
                    <PdfMeta styles={styles} label="TIN" value={voucher?.main_consignee?.idNumber} />
                    <PdfMeta styles={styles} label="Phone" value={voucher?.main_consignee?.Address?.phone} />
                  </View>
                  <PdfMeta styles={styles} label={voucher?.first_consignee?.gslName} value={voucher?.first_consignee?.name} />
                </View>
              </View>
            )}
            {showMovement && (
              <View style={styles.ledgerColRight}>
                <View style={styles.panelHeader}>
                  <Text style={styles.panelTitle}>Movement &amp; Register</Text>
                </View>
                <View style={styles.panelBody}>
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
              </View>
            )}
          </View>
        )}

        {props.type === 'L' && <PdfLineItemTable data={data} props={props} styles={styles} palette={palette} striped />}
        <PdfTotalsAndExtrasBlock data={data} props={props} styles={styles} palette={palette} />
        <View style={styles.lastPageSpacer} />
        <PdfPageFooterBlock data={data} styles={styles} />
      </Page>
    </Document>
  )
}
