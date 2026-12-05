import { forwardRef } from 'react'
import { Box, Stack, Typography } from '@mui/material'
import dayjs from 'dayjs'
import { documentPaletteCssVars } from '../../documentBrandColors'
import type { IPreviewBodyProps } from '../shared/types'
import {
  addressFieldSpan,
  copper,
  DocumentMetaRow,
  groupAddressInfo,
  groupByName,
  hairline,
  hasCustomerData,
  hasMovementData,
  ink,
  isValidDocumentNumber,
  ivory,
  paper,
  PreviewLineItemsBlock,
  PreviewReferencesSection,
  PreviewTotalsAndExtras,
  PreviewVoidDialog,
  secondary,
  shouldShowAddressInfo,
  usePreviewBodyData,
} from '../shared/previewHelpers'

const ExecutiveBannerBody = forwardRef((props: IPreviewBodyProps, ref) => {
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
          backgroundColor: '#f8fafc',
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

        {/* Two-Tone Gradient Hero Header */}
        <Box
          sx={{
            background: `linear-gradient(135deg, ${secondary} 0%, ${copper} 100%)`,
            color: '#ffffff',
            px: { xs: 2, sm: 3.5 },
            pt: { xs: 2.5, sm: 3 },
            pb: { xs: 5, sm: 5.5 },
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 2,
            '@media print': { flexDirection: 'row', pb: 5 },
          }}
        >
          <Stack direction="row" spacing={1.75} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
            {!brandingDetails?.headerImageUrl && brandingDetails?.documentLogoUrl && (
              <Box
                component="img"
                src={brandingDetails.documentLogoUrl}
                alt=""
                sx={{
                  height: 56,
                  width: 56,
                  objectFit: 'contain',
                  backgroundColor: '#ffffff',
                  borderRadius: 2,
                  p: 0.75,
                  flexShrink: 0,
                }}
              />
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 800, fontSize: { xs: 17, sm: 21 }, color: '#ffffff', lineHeight: 1.2 }}>
                {companyName}
              </Typography>
              <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,0.88)', mt: 0.4 }}>
                {`TIN ${companyTin || ''}  ·  ${companyAddress}`}
              </Typography>
            </Box>
          </Stack>

          <Box sx={{ textAlign: { xs: 'left', sm: 'right' }, '@media print': { textAlign: 'right' } }}>
            <Box
              sx={{
                display: 'inline-block',
                px: 1.25,
                py: 0.35,
                borderRadius: '999px',
                backgroundColor: 'rgba(255,255,255,0.18)',
                border: '1px solid rgba(255,255,255,0.35)',
                mb: 0.75,
              }}
            >
              <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#ffffff', letterSpacing: 0.8 }}>
                {`#${voucher?.code || ''}`}
              </Typography>
            </Box>
            <Typography sx={{ fontSize: { xs: 16, sm: 20 }, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, color: '#ffffff' }}>
              {voucher?.voucherDefinitionName}
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: 'rgba(255,255,255,0.86)', mt: 0.25 }}>
              {[
                voucher?.IssuedDate ? dayjs(voucher.IssuedDate).format('ddd, DD MMM YYYY HH:mm') : null,
                isValidDocumentNumber(voucher?.fsNumber) ? `FS ${String(voucher.fsNumber).trim()}` : null,
                isValidDocumentNumber(voucher?.mrsNumber) ? `MRS ${String(voucher.mrsNumber).trim()}` : null,
              ]
                .filter(Boolean)
                .join('  ·  ')}
            </Typography>
          </Box>
        </Box>

        {/* Body Content with Floating Overlap Cards */}
        <Box sx={{ px: { xs: 2, sm: 3.5 }, pb: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {showAddress && (
            <Box
              sx={{
                mt: -3.5,
                p: 1.5,
                borderRadius: 2,
                backgroundColor: paper,
                border: `1px solid ${hairline}`,
                boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)',
              }}
            >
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
                      <DocumentMetaRow label={info.description} labelColor={secondary}>
                        {info.value}
                      </DocumentMetaRow>
                    </Box>
                  )
                })}
              </Box>
            </Box>
          )}

          {(showCustomer || showMovement) && (
            <Box
              sx={{
                mt: showAddress ? 0 : -3.5,
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: showCustomer && showMovement ? '1.1fr 0.9fr' : '1fr' },
                gap: 2,
                '@media print': {
                  gridTemplateColumns: showCustomer && showMovement ? '1.1fr 0.9fr' : '1fr',
                  mt: showAddress ? 0 : -3.5,
                },
              }}
            >
              {showCustomer && (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    backgroundColor: paper,
                    border: `1px solid ${hairline}`,
                    boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)',
                  }}
                >
                  <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, textTransform: 'uppercase', color: copper, mb: 0.9 }}>
                    {voucher?.main_consignee?.gslName || 'Prepared For'}
                  </Typography>
                  <Stack spacing={0.75}>
                    {voucher?.main_consignee && (
                      <>
                        <Typography sx={{ fontWeight: 800, fontSize: 16, color: ink }}>{voucher.main_consignee.name}</Typography>
                        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                          <DocumentMetaRow label="TIN" labelColor={secondary}>
                            {voucher.main_consignee.idNumber}
                          </DocumentMetaRow>
                          <DocumentMetaRow label="Phone" labelColor={secondary}>
                            {voucher.main_consignee.Address?.phone}
                          </DocumentMetaRow>
                        </Stack>
                      </>
                    )}
                    {voucher?.first_consignee && (
                      <DocumentMetaRow label={voucher.first_consignee.gslName} labelColor={secondary}>
                        {voucher.first_consignee.name}
                      </DocumentMetaRow>
                    )}
                  </Stack>
                </Box>
              )}

              {showMovement && (
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    backgroundColor: paper,
                    border: `1px solid ${hairline}`,
                    boxShadow: '0 6px 18px rgba(15, 23, 42, 0.08)',
                  }}
                >
                  <Typography sx={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.4, textTransform: 'uppercase', color: secondary, mb: 0.9 }}>
                    Movement &amp; Details
                  </Typography>
                  <Stack spacing={0.75}>
                    <DocumentMetaRow label="Source" labelColor={secondary}>
                      {documentAttachment?.store_taransaction_data?.source ? documentAttachment?.store_taransaction_data?.sourceName : ''}
                    </DocumentMetaRow>
                    <DocumentMetaRow label="Destination" labelColor={secondary}>
                      {documentAttachment?.store_taransaction_data?.destination
                        ? documentAttachment?.store_taransaction_data?.destinationName
                        : ''}
                    </DocumentMetaRow>
                    <DocumentMetaRow label="Branch" labelColor={secondary}>
                      {voucher?.branch}
                    </DocumentMetaRow>
                    {Array.isArray(documentAttachment?.voucher_extension_transaction_data) &&
                      documentAttachment.voucher_extension_transaction_data.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
                          {Object.keys(groupByName(documentAttachment.voucher_extension_transaction_data)).map((ext) => (
                            <DocumentMetaRow key={ext} label={ext} labelColor={secondary}>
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
              headerBarBg: secondary,
              headerBarColor: '#ffffff',
              containerSx: { border: `1px solid ${hairline}`, borderRadius: 2, overflow: 'hidden' },
              headCellSx: {
                backgroundColor: secondary,
                color: '#ffffff',
                borderBottom: `3px solid ${copper}`,
                py: 1.2,
              },
              bodyCellSx: {
                borderLeft: 'none',
                borderRight: 'none',
                borderBottom: `1px solid ${hairline}`,
                py: 1.1,
              },
            }}
          />

          <PreviewTotalsAndExtras
            props={props}
            data={data}
            wordsBoxSx={{
              p: 1.25,
              borderRadius: 2,
              backgroundColor: ivory,
              border: `1px solid ${hairline}`,
            }}
            grandTotalRowSx={{
              backgroundColor: secondary,
              '& .MuiTableCell-root': {
                color: '#ffffff',
                fontWeight: 800,
                backgroundColor: secondary,
                borderColor: secondary,
                borderTop: `3px solid ${copper}`,
                fontSize: 14.5,
              },
            }}
            noteSx={{
              borderRadius: 2,
              borderLeft: `4px solid ${copper}`,
              backgroundColor: paper,
              border: `1px solid ${hairline}`,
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

export default ExecutiveBannerBody
