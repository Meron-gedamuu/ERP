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
  ivory,
  muted,
  onPrimary,
  paper,
  PreviewLineItemsBlock,
  PreviewReferencesSection,
  PreviewTotalsAndExtras,
  PreviewVoidDialog,
  shouldShowAddressInfo,
  usePreviewBodyData,
} from '../shared/previewHelpers'

const ModernMinimalistBody = forwardRef((props: IPreviewBodyProps, ref) => {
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
  const showLogistics = hasMovementData(documentAttachment, false)
  const metaChips = [
    { label: 'Issued Date', value: voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('DD MMM YYYY · HH:mm') : null },
    { label: 'Branch', value: voucher?.branch },
    { label: 'FS No.', value: isValidDocumentNumber(voucher?.fsNumber) ? String(voucher.fsNumber).trim() : null },
    { label: 'MRS No.', value: isValidDocumentNumber(voucher?.mrsNumber) ? String(voucher.mrsNumber).trim() : null },
  ].filter((c) => Boolean(c.value))

  return (
    <>
      <Box
        ref={ref}
        sx={{
          ...documentPaletteCssVars(palette),
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: paper,
          color: ink,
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

        {/* Soft Tinted Gallery Masthead */}
        <Box
          sx={{
            px: { xs: 2.5, sm: 4 },
            py: { xs: 2.5, sm: 3 },
            backgroundColor: ivory,
            borderBottom: `2px solid ${copper}`,
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 2,
            '@media print': { flexDirection: 'row' },
          }}
        >
          <Box sx={{ borderLeft: `5px solid ${copper}`, pl: 2 }}>
            <Typography sx={{ fontSize: 10.5, fontWeight: 800, letterSpacing: 2, textTransform: 'uppercase', color: copper }}>
              {voucher?.voucherDefinitionName}
            </Typography>
            <Typography sx={{ fontSize: { xs: 22, sm: 26 }, fontWeight: 800, color: ink, letterSpacing: -0.5, mt: 0.25, fontVariantNumeric: 'tabular-nums' }}>
              {`#${voucher?.code || ''}`}
            </Typography>
          </Box>

          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{
              px: 1.75,
              py: 1,
              borderRadius: 2,
              backgroundColor: paper,
              border: `1px solid ${hairline}`,
            }}
          >
            {!brandingDetails?.headerImageUrl && brandingDetails?.documentLogoUrl && (
              <Box
                component="img"
                src={brandingDetails.documentLogoUrl}
                alt=""
                sx={{ height: 42, width: 42, objectFit: 'contain', flexShrink: 0 }}
              />
            )}
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14, color: ink }}>{companyName}</Typography>
              <Typography sx={{ fontSize: 11, color: muted }}>{`TIN ${companyTin || ''} · ${companyAddress}`}</Typography>
            </Box>
          </Stack>
        </Box>

        {/* Content Body */}
        <Box sx={{ px: { xs: 2.5, sm: 4 }, py: { xs: 2.5, sm: 3 }, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {shouldShowAddressInfo(brandingDetails, documentAttachment?.address_info) && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: 1.5,
                p: 1.75,
                borderRadius: 2,
                border: `1px solid ${hairline}`,
                '@media print': { gridTemplateColumns: 'repeat(3, 1fr)' },
              }}
            >
              {groupAddressInfo(documentAttachment.address_info).map((info, index, fields) => {
                const span = addressFieldSpan(fields, index)
                return (
                  <Box key={info.description} sx={{ gridColumn: { sm: span > 1 ? `span ${span}` : 'auto' } }}>
                    <DocumentMetaRow label={info.description} labelColor={muted}>
                      {info.value}
                    </DocumentMetaRow>
                  </Box>
                )
              })}
            </Box>
          )}

          {/* Rounded Metadata Chips */}
          {metaChips.length > 0 && (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25 }}>
              {metaChips.map((chip) => (
                <Box
                  key={chip.label}
                  sx={{
                    px: 1.5,
                    py: 0.75,
                    borderRadius: 2,
                    border: `1px solid ${hairline}`,
                    backgroundColor: paper,
                  }}
                >
                  <Typography sx={{ fontSize: 9.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: muted }}>
                    {chip.label}
                  </Typography>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: ink }}>{chip.value}</Typography>
                </Box>
              ))}
            </Box>
          )}

          {/* Gallery Cards: Tinted Consignee vs Outlined Movement */}
          {(showCustomer || showLogistics) && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: showCustomer && showLogistics ? '1.15fr 0.85fr' : '1fr' },
                gap: 2,
                '@media print': { gridTemplateColumns: showCustomer && showLogistics ? '1.15fr 0.85fr' : '1fr' },
              }}
            >
              {showCustomer && (
                <Box sx={{ p: 2, borderRadius: 2.5, backgroundColor: ivory }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: copper }} />
                    <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', color: copperDark }}>
                      {voucher?.main_consignee?.gslName || 'Prepared For'}
                    </Typography>
                  </Stack>
                  <Stack spacing={0.75}>
                    {voucher?.main_consignee && (
                      <>
                        <Typography sx={{ fontWeight: 700, fontSize: 17, color: ink }}>{voucher.main_consignee.name}</Typography>
                        <Stack direction="row" spacing={2.5} flexWrap="wrap" useFlexGap>
                          <DocumentMetaRow label="TIN" labelColor={muted}>
                            {voucher.main_consignee.idNumber}
                          </DocumentMetaRow>
                          <DocumentMetaRow label="Phone" labelColor={muted}>
                            {voucher.main_consignee.Address?.phone}
                          </DocumentMetaRow>
                        </Stack>
                      </>
                    )}
                    {voucher?.first_consignee && (
                      <DocumentMetaRow label={voucher.first_consignee.gslName} labelColor={muted}>
                        {voucher.first_consignee.name}
                      </DocumentMetaRow>
                    )}
                  </Stack>
                </Box>
              )}

              {showLogistics && (
                <Box sx={{ p: 2, borderRadius: 2.5, border: `1px solid ${hairline}`, backgroundColor: paper }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: ink }} />
                    <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.5, textTransform: 'uppercase', color: ink }}>
                      Logistics
                    </Typography>
                  </Stack>
                  <Stack spacing={0.85}>
                    <DocumentMetaRow label="Source" labelColor={muted}>
                      {documentAttachment?.store_taransaction_data?.source ? documentAttachment?.store_taransaction_data?.sourceName : ''}
                    </DocumentMetaRow>
                    <DocumentMetaRow label="Destination" labelColor={muted}>
                      {documentAttachment?.store_taransaction_data?.destination
                        ? documentAttachment?.store_taransaction_data?.destinationName
                        : ''}
                    </DocumentMetaRow>
                    {Array.isArray(documentAttachment?.voucher_extension_transaction_data) &&
                      documentAttachment.voucher_extension_transaction_data.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                          {Object.keys(groupByName(documentAttachment.voucher_extension_transaction_data)).map((ext) => (
                            <DocumentMetaRow key={ext} label={ext} labelColor={muted}>
                              {groupByName(documentAttachment.voucher_extension_transaction_data)[ext]
                                .map((item: any) => item.number)
                                .join(', ')}
                            </DocumentMetaRow>
                          ))}
                        </Box>
                      )}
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
          />

          <PreviewLineItemsBlock
            props={props}
            data={data}
            tableStyle={{
              containerSx: { border: `1px solid ${hairline}`, borderRadius: 2, overflow: 'hidden' },
              headCellSx: {
                backgroundColor: ivory,
                color: copperDark,
                borderBottom: `1px solid ${hairline}`,
                fontSize: 10,
                letterSpacing: 1.3,
                py: 1.25,
              },
              bodyCellSx: {
                borderLeft: 'none',
                borderRight: 'none',
                borderBottom: `1px solid ${hairline}`,
                py: 1.25,
              },
            }}
          />

          <PreviewTotalsAndExtras
            props={props}
            data={data}
            wordsBoxSx={{
              p: 1.5,
              borderRadius: 2,
              backgroundColor: ivory,
            }}
            grandTotalRowSx={{
              backgroundColor: copper,
              '& .MuiTableCell-root': {
                color: onPrimary,
                fontWeight: 800,
                fontSize: 15,
                backgroundColor: copper,
                borderColor: copper,
                py: 1.2,
              },
            }}
            noteSx={{
              borderRadius: 2,
              backgroundColor: ivory,
              borderLeft: `4px solid ${copper}`,
              p: 1.5,
            }}
          />
        </Box>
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

export default ModernMinimalistBody
