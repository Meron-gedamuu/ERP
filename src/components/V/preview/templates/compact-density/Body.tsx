import { forwardRef } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import dayjs from 'dayjs'
import { documentPaletteCssVars } from '../../documentBrandColors'
import type { IPreviewBodyProps } from '../shared/types'
import {
  copperDark,
  DocumentMetaRow,
  groupAddressInfo,
  groupByName,
  hasCustomerData,
  hasMovementData,
  ink,
  isValidDocumentNumber,
  muted,
  paper,
  PreviewLineItemsBlock,
  PreviewReferencesSection,
  PreviewTotalsAndExtras,
  PreviewVoidDialog,
  shouldShowAddressInfo,
  tableHeaderBg,
  usePreviewBodyData,
} from '../shared/previewHelpers'

const CompactDensityBody = forwardRef((props: IPreviewBodyProps, ref) => {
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
  const showAddress = shouldShowAddressInfo(brandingDetails, documentAttachment?.address_info)
  const addressFields = showAddress ? groupAddressInfo(documentAttachment?.address_info) : []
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
          p: { xs: 1, sm: 1.5 },
          gap: 0.9,
          backgroundColor: paper,
          color: ink,
          border: `2px solid ${ink}`,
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
            sx={{ width: '100%', height: 'auto', maxHeight: 75, objectFit: 'cover' }}
          />
        )}

        {/* Engineering Title-Block Masthead */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1.25fr 0.75fr' },
            border: `1px solid ${ink}`,
            '@media print': { gridTemplateColumns: '1.25fr 0.75fr' },
          }}
        >
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{
              p: 1,
              backgroundColor: tableHeaderBg,
              borderRight: { sm: `1px solid ${ink}` },
              borderBottom: { xs: `1px solid ${ink}`, sm: 'none' },
              '@media print': { borderRight: `1px solid ${ink}`, borderBottom: 'none' },
            }}
          >
            {!brandingDetails?.headerImageUrl && brandingDetails?.documentLogoUrl && (
              <Box
                component="img"
                src={brandingDetails.documentLogoUrl}
                alt=""
                sx={{ height: 34, width: 34, objectFit: 'contain', flexShrink: 0 }}
              />
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 800, fontSize: 13.5, color: ink, lineHeight: 1.15 }}>
                {companyName}
              </Typography>
              <Typography sx={{ fontSize: 10.5, color: muted }}>
                {`TIN ${companyTin || ''}  ·  ${companyAddress}`}
              </Typography>
            </Box>
          </Stack>

          {/* 2x2 Micro-Grid */}
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ px: 1, py: 0.45, borderBottom: `1px solid ${ink}`, backgroundColor: paper }}>
              <Typography sx={{ fontSize: 11.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.8, color: copperDark }}>
                {voucher?.voucherDefinitionName}
              </Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', flex: 1 }}>
              <Box sx={{ px: 1, py: 0.45, borderRight: `1px solid ${ink}` }}>
                <Typography sx={{ fontSize: 8.5, fontWeight: 700, textTransform: 'uppercase', color: muted }}>Doc No.</Typography>
                <Typography sx={{ fontSize: 11, fontWeight: 800, color: ink, fontVariantNumeric: 'tabular-nums' }}>
                  {voucher?.code}
                </Typography>
              </Box>
              <Box sx={{ px: 1, py: 0.45 }}>
                <Typography sx={{ fontSize: 8.5, fontWeight: 700, textTransform: 'uppercase', color: muted }}>Date</Typography>
                <Typography sx={{ fontSize: 10.5, fontWeight: 700, color: ink }}>
                  {voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('DD/MM/YY HH:mm') : ''}
                </Typography>
              </Box>
            </Box>
            {(isValidDocumentNumber(voucher?.fsNumber) || isValidDocumentNumber(voucher?.mrsNumber)) && (
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: `1px solid ${ink}` }}>
                <Box sx={{ px: 1, py: 0.35, borderRight: `1px solid ${ink}` }}>
                  <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: ink }}>
                    {isValidDocumentNumber(voucher?.fsNumber) ? `FS: ${String(voucher.fsNumber).trim()}` : '—'}
                  </Typography>
                </Box>
                <Box sx={{ px: 1, py: 0.35 }}>
                  <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: ink }}>
                    {isValidDocumentNumber(voucher?.mrsNumber) ? `MRS: ${String(voucher.mrsNumber).trim()}` : '—'}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
        </Box>

        {addressFields.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: 0.75,
              p: 0.75,
              border: `1px solid ${ink}`,
              '@media print': { gridTemplateColumns: 'repeat(3, 1fr)' },
            }}
          >
            {addressFields.map((info) => (
              <DocumentMetaRow key={info.description} label={info.description} compact>
                {info.value}
              </DocumentMetaRow>
            ))}
          </Box>
        )}

        {/* Unified Tight 1px Solid Grid */}
        {(showCustomer || showMovement) && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: showCustomer && showMovement ? '1fr 1fr' : '1fr' },
              border: `1px solid ${ink}`,
              '@media print': { gridTemplateColumns: showCustomer && showMovement ? '1fr 1fr' : '1fr' },
            }}
          >
            {showCustomer && (
              <Box sx={{ p: 0.75 }}>
                <Typography sx={{ fontSize: 8.5, fontWeight: 800, textTransform: 'uppercase', color: copperDark, mb: 0.3 }}>
                  {voucher?.main_consignee?.gslName || 'Consignee'}
                </Typography>
                <Stack spacing={0.2}>
                  {voucher?.main_consignee && (
                    <Typography sx={{ fontWeight: 700, fontSize: 11.5, color: ink }}>{voucher.main_consignee.name}</Typography>
                  )}
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <DocumentMetaRow label="TIN" compact>{voucher?.main_consignee?.idNumber}</DocumentMetaRow>
                    <DocumentMetaRow label="Phone" compact>{voucher?.main_consignee?.Address?.phone}</DocumentMetaRow>
                  </Stack>
                  {voucher?.first_consignee && (
                    <DocumentMetaRow label={voucher.first_consignee.gslName} compact>{voucher.first_consignee.name}</DocumentMetaRow>
                  )}
                </Stack>
              </Box>
            )}

            {showMovement && (
              <Box sx={{ p: 0.75, borderLeft: showCustomer ? { sm: `1px solid ${ink}` } : 'none', borderTop: showCustomer ? { xs: `1px solid ${ink}`, sm: 'none' } : 'none', '@media print': { borderLeft: showCustomer ? `1px solid ${ink}` : 'none', borderTop: 'none' } }}>
                <Typography sx={{ fontSize: 8.5, fontWeight: 800, textTransform: 'uppercase', color: copperDark, mb: 0.3 }}>
                  Movement
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  <DocumentMetaRow label="Source" compact>
                    {documentAttachment?.store_taransaction_data?.source ? documentAttachment?.store_taransaction_data?.sourceName : ''}
                  </DocumentMetaRow>
                  <DocumentMetaRow label="Dest" compact>
                    {documentAttachment?.store_taransaction_data?.destination
                      ? documentAttachment?.store_taransaction_data?.destinationName
                      : ''}
                  </DocumentMetaRow>
                  <DocumentMetaRow label="Branch" compact>{voucher?.branch}</DocumentMetaRow>
                  {Array.isArray(documentAttachment?.voucher_extension_transaction_data) &&
                    Object.keys(groupByName(documentAttachment.voucher_extension_transaction_data)).map((ext) => (
                      <DocumentMetaRow key={ext} label={ext} compact>
                        {groupByName(documentAttachment.voucher_extension_transaction_data)[ext]
                          .map((item: any) => item.number)
                          .join(', ')}
                      </DocumentMetaRow>
                    ))}
                </Stack>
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
          compact
        />

        <PreviewLineItemsBlock
          props={props}
          data={data}
          tableStyle={{
            compact: true,
            headerBarBg: tableHeaderBg,
            headerBarColor: ink,
            containerSx: { border: `1px solid ${ink}` },
            tableSx: { '&& .MuiTableCell-root': { border: `1px solid ${ink}` } },
            headCellSx: {
              backgroundColor: tableHeaderBg,
              color: ink,
              borderBottom: `1.5px solid ${ink}`,
              fontSize: 9.5,
              fontWeight: 800,
              py: 0.45,
              px: 0.65,
            },
            bodyCellSx: {
              fontSize: 11,
              py: 0.4,
              px: 0.65,
            },
          }}
        />

        <PreviewTotalsAndExtras
          props={props}
          data={data}
          compact
          grandTotalRowSx={{
            backgroundColor: tableHeaderBg,
            '& .MuiTableCell-root': {
              color: ink,
              fontWeight: 800,
              backgroundColor: tableHeaderBg,
              borderTop: `2px solid ${ink}`,
              borderBottom: `2px solid ${ink}`,
              fontSize: 12,
              py: 0.5,
            },
          }}
          noteSx={{
            border: `1px solid ${ink}`,
            borderLeft: `4px solid ${ink}`,
            backgroundColor: tableHeaderBg,
            p: 0.75,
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

export default CompactDensityBody
