import { forwardRef } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import dayjs from 'dayjs'
import { documentPaletteCssVars } from '../../documentBrandColors'
import type { IPreviewBodyProps } from '../shared/types'
import {
  addressFieldSpan,
  copper,
  copperDark,
  DocumentMetaRow,
  groupAddressInfo,
  groupByName,
  hairline,
  hasCustomerData,
  hasMovementData,
  ink,
  isValidDocumentNumber,
  muted,
  onPrimary,
  paper,
  PreviewLineItemsBlock,
  PreviewReferencesSection,
  PreviewTotalsAndExtras,
  PreviewVoidDialog,
  shouldShowAddressInfo,
  tableHeaderBg,
  usePreviewBodyData,
} from '../shared/previewHelpers'

const ClassicCorporateBody = forwardRef((props: IPreviewBodyProps, ref) => {
  const { documentAttachment, showAncestorReference } = props
  const data = usePreviewBodyData(props)
  const {
    brandingDetails,
    palette,
    companyName,
    companyTin,
    companyAddress,
    addSearchParam,
    previlagedDocumentCodes,
    showMoreReferedBy,
    setShowMoreReferredBy,
    openVoidDialog,
    voidItem,
    handleVoidDialogClose,
  } = data

  const voucher = documentAttachment?.voucher_data || {}
  const showCustomer = hasCustomerData(documentAttachment)
  const showMovement = hasMovementData(documentAttachment, true)

  return (
    <>
      <Box
        ref={ref}
        sx={{
          ...documentPaletteCssVars(palette),
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 1.5, sm: 2.5 },
          gap: 1.75,
          backgroundColor: paper,
          color: ink,
          border: `3px double ${copper}`,
          borderBottom: 'none',
          minWidth: 0,
          maxWidth: '100%',
          overflowX: 'hidden',
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact',
        }}
      >
        {brandingDetails?.headerImageUrl && (
          <Box
            component="img"
            src={brandingDetails.headerImageUrl}
            alt="Header Banner"
            sx={{ width: '100%', height: 'auto', maxHeight: 110, objectFit: 'cover' }}
          />
        )}

        {/* Centered Crest Letterhead */}
        <Stack alignItems="center" spacing={0.5} sx={{ textAlign: 'center', pt: 0.5 }}>
          {!brandingDetails?.headerImageUrl && brandingDetails?.documentLogoUrl && (
            <Box
              component="img"
              src={brandingDetails.documentLogoUrl}
              alt=""
              sx={{ height: 56, width: 'auto', maxWidth: 84, objectFit: 'contain', mb: 0.5 }}
            />
          )}
          <Typography sx={{ fontWeight: 800, fontSize: { xs: 16, sm: 20 }, letterSpacing: 1.2, textTransform: 'uppercase', color: copperDark }}>
            {companyName}
          </Typography>
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: muted }}>
            {`TIN ${companyTin || ''}  ·  ${companyAddress}`}
          </Typography>
        </Stack>

        {/* Full-Width Double-Ruled Document Ribbon */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr auto 1fr' },
            alignItems: 'center',
            gap: 1.5,
            py: 1,
            px: 1.5,
            backgroundColor: tableHeaderBg,
            borderTop: `3px double ${copper}`,
            borderBottom: `3px double ${copper}`,
            '@media print': { gridTemplateColumns: '1fr auto 1fr' },
          }}
        >
          <Box sx={{ textAlign: { xs: 'center', sm: 'left' }, '@media print': { textAlign: 'left' } }}>
            <Typography sx={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', color: muted, letterSpacing: 1 }}>
              Document No.
            </Typography>
            <Typography sx={{ fontSize: 13, fontWeight: 800, color: ink, fontVariantNumeric: 'tabular-nums' }}>
              {voucher?.code}
            </Typography>
            {isValidDocumentNumber(voucher?.fsNumber) && (
              <Typography sx={{ fontSize: 11, fontWeight: 600, color: ink }}>
                {`FS No. ${String(voucher.fsNumber).trim()}`}
              </Typography>
            )}
          </Box>

          <Box sx={{ textAlign: 'center', px: 2 }}>
            <Typography sx={{ fontSize: { xs: 15, sm: 17 }, fontWeight: 800, letterSpacing: 1.8, textTransform: 'uppercase', color: copperDark }}>
              {voucher?.voucherDefinitionName}
            </Typography>
          </Box>

          <Box sx={{ textAlign: { xs: 'center', sm: 'right' }, '@media print': { textAlign: 'right' } }}>
            <Typography sx={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', color: muted, letterSpacing: 1 }}>
              Issued Date
            </Typography>
            <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: ink }}>
              {voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('ddd, DD MMM YYYY HH:mm') : ''}
            </Typography>
            {isValidDocumentNumber(voucher?.mrsNumber) && (
              <Typography sx={{ fontSize: 11, fontWeight: 600, color: ink }}>
                {`MRS No. ${String(voucher.mrsNumber).trim()}`}
              </Typography>
            )}
          </Box>
        </Box>

        {shouldShowAddressInfo(brandingDetails, documentAttachment?.address_info) && (
          <Box sx={{ p: 1.25, border: `1px solid ${hairline}`, backgroundColor: tableHeaderBg }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: 1.25,
                '@media print': { gridTemplateColumns: 'repeat(3, 1fr)' },
              }}
            >
              {groupAddressInfo(documentAttachment.address_info).map((info, index, fields) => {
                const span = addressFieldSpan(fields, index)
                return (
                  <Box key={info.description} sx={{ gridColumn: { sm: span > 1 ? `span ${span}` : 'auto' } }}>
                    <DocumentMetaRow label={info.description}>{info.value}</DocumentMetaRow>
                  </Box>
                )
              })}
            </Box>
          </Box>
        )}

        {/* Unified 2-Column Ledger Box */}
        {(showCustomer || showMovement) && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: showCustomer && showMovement ? '1fr 1fr' : '1fr' },
              border: `1px solid ${copper}`,
              '@media print': { gridTemplateColumns: showCustomer && showMovement ? '1fr 1fr' : '1fr' },
            }}
          >
            {showCustomer && (
              <Box sx={{ borderRight: showMovement ? { sm: `1px solid ${copper}` } : 'none', '@media print': { borderRight: showMovement ? `1px solid ${copper}` : 'none' } }}>
                <Box sx={{ px: 1.5, py: 0.65, backgroundColor: copper, color: onPrimary }}>
                  <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, textTransform: 'uppercase' }}>
                    {voucher?.main_consignee?.gslName || 'Prepared For'}
                  </Typography>
                </Box>
                <Box sx={{ p: 1.5 }}>
                  <Stack spacing={0.75}>
                    {voucher?.main_consignee && (
                      <>
                        <Typography sx={{ fontWeight: 700, fontSize: 15, color: ink }}>{voucher.main_consignee.name}</Typography>
                        <Stack direction="row" spacing={2.5} flexWrap="wrap" useFlexGap>
                          <DocumentMetaRow label="TIN">{voucher.main_consignee.idNumber}</DocumentMetaRow>
                          <DocumentMetaRow label="Phone">{voucher.main_consignee.Address?.phone}</DocumentMetaRow>
                        </Stack>
                      </>
                    )}
                    {voucher?.first_consignee && (
                      <DocumentMetaRow label={voucher.first_consignee.gslName}>{voucher.first_consignee.name}</DocumentMetaRow>
                    )}
                  </Stack>
                </Box>
              </Box>
            )}

            {showMovement && (
              <Box sx={{ borderTop: showCustomer ? { xs: `1px solid ${copper}`, sm: 'none' } : 'none', '@media print': { borderTop: 'none' } }}>
                <Box sx={{ px: 1.5, py: 0.65, backgroundColor: copper, color: onPrimary }}>
                  <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, textTransform: 'uppercase' }}>
                    Movement &amp; Register
                  </Typography>
                </Box>
                <Box sx={{ p: 1.5 }}>
                  <Stack spacing={0.75}>
                    <DocumentMetaRow label="Source">
                      {documentAttachment?.store_taransaction_data?.source ? documentAttachment?.store_taransaction_data?.sourceName : ''}
                    </DocumentMetaRow>
                    <DocumentMetaRow label="Destination">
                      {documentAttachment?.store_taransaction_data?.destination
                        ? documentAttachment?.store_taransaction_data?.destinationName
                        : ''}
                    </DocumentMetaRow>
                    <DocumentMetaRow label="Branch">{voucher?.branch}</DocumentMetaRow>
                    {Array.isArray(documentAttachment?.voucher_extension_transaction_data) &&
                      documentAttachment.voucher_extension_transaction_data.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                          {Object.keys(groupByName(documentAttachment.voucher_extension_transaction_data)).map((ext) => (
                            <DocumentMetaRow key={ext} label={ext}>
                              {groupByName(documentAttachment.voucher_extension_transaction_data)[ext]
                                .map((item: any) => item.number)
                                .join(', ')}
                            </DocumentMetaRow>
                          ))}
                        </Box>
                      )}
                  </Stack>
                </Box>
              </Box>
            )}
          </Box>
        )}

        <PreviewReferencesSection
          documentAttachment={documentAttachment}
          showAncestorReference={showAncestorReference}
          previlagedDocumentCodes={previlagedDocumentCodes}
          addSearchParam={addSearchParam}
          showMoreReferedBy={showMoreReferedBy}
          setShowMoreReferredBy={setShowMoreReferredBy}
        />

        <PreviewLineItemsBlock
          props={props}
          data={data}
          tableStyle={{
            striped: true,
            containerSx: { border: `1px solid ${copper}` },
            tableSx: { '&& .MuiTableCell-root': { border: `1px solid ${hairline}` } },
            headCellSx: {
              backgroundColor: tableHeaderBg,
              color: copperDark,
              borderBottom: `2px solid ${copper}`,
              fontSize: 10.5,
              fontWeight: 800,
              py: 1,
            },
            bodyCellSx: { py: 0.9 },
          }}
        />

        <PreviewTotalsAndExtras
          props={props}
          data={data}
          wordsBoxSx={{
            p: 1.25,
            border: `1px solid ${copper}`,
            backgroundColor: tableHeaderBg,
            alignSelf: 'flex-start',
          }}
          noteSx={{
            border: `1px solid ${copper}`,
            borderLeft: `4px solid ${copper}`,
            backgroundColor: tableHeaderBg,
          }}
        />
      </Box>

      <PreviewVoidDialog
        openVoidDialog={openVoidDialog}
        voidItem={voidItem}
        handleVoidDialogClose={handleVoidDialogClose}
        orderCode={documentAttachment?.voucher_data?.code as string}
      />
    </>
  )
})

export default ClassicCorporateBody
