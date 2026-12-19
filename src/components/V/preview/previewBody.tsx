import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import convertToWords from '../../../Utils/towords'
import formatToBirr from '../../../Utils/formatInBirr';
import { forwardRef, useContext } from 'react'
import { Grid, Box, useTheme, Stack, Typography, Autocomplete, TextField, Button, IconButton, Tooltip } from '@mui/material'
import TaxEnums from '../../../Utils/taxEnums';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import { styled as styled2 } from '@mui/material/styles';
import useReactRouterQuery from '../../../Utils/hooks/useQuery';
import { useQuery } from '@tanstack/react-query';
import getBrandingDetails from '../../../api/settings/branding/getBrandingDetails';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { sampleDocuments } from '../../../Utils/sampleDocuments';
import relativeTime from 'dayjs/plugin/relativeTime'
import * as React from 'react'
import { BranchContext } from '../../context/branchContext';
import styled from '@emotion/styled';
import groupByName from '../../../Utils/groupDocumentExtns';
import groupLineItemDataByShippingPlace from '../../../Utils/groupLineitemsByShippingPlace';
import uniqueBy from '../../../Utils/uniqueBy';
import { Block } from '@mui/icons-material';
import VoidCredentialDialog from '../voidCredentialDialog';
import { documentPaletteCssVars, getDocumentPalette } from './documentBrandColors';
import { isValidDocumentNumber } from './documentPrintPdf';
import { hasCustomerData, hasMovementData, shouldShowAddressInfo } from './templates/shared/previewHelpers';
dayjs.extend(relativeTime)
const ink = 'var(--doc-text)'
const copper = 'var(--doc-primary)'
const copperDark = 'var(--doc-primary-dark)'
const ivory = 'var(--doc-ivory)'
const paper = 'var(--doc-paper)'
const hairline = 'var(--doc-hairline)'
const CategoryFilter = styled.footer`
  align-self: flex-end;
  background: ${ivory};
  @media print {
    display: none;
  }
`;
const StyledTableCell = styled2(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: 'transparent',
    color: copperDark,
    padding: '10px 8px',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    borderBottom: `2px solid ${copper}`,
    borderTop: 'none',
    borderLeft: 'none',
    borderRight: 'none',
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 12.5,
    color: ink,
    borderBottom: `1px solid ${hairline}`,
    borderTop: 'none',
    borderLeft: 'none',
    borderRight: 'none',
    padding: '8px',
    backgroundColor: 'transparent',
  },
}));
const StyledTableRow = styled2(TableRow)(({ theme }) => ({
  '&:last-child td, &:last-child th': {
  },
}))
const documentPanelSx = {
  position: 'relative',
  p: 1.5,
  pl: 1.75,
  minHeight: 108,
  backgroundColor: paper,
  border: `1px solid ${hairline}`,
  borderLeft: `4px solid ${copper}`,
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
function addressFieldSpan(fields: { value: string }[], index: number) {
  const row = fields.slice(Math.floor(index / 3) * 3, Math.floor(index / 3) * 3 + 3)
  const pos = index % 3
  if (row.length === 3) return 1
  if (row.length === 1) return 3
  const long = row.map((field) => addressValueIsLong(field.value))
  if (long.filter(Boolean).length === 1) return long[pos] ? 2 : 1
  return 1
}
function DocumentMetaRow({ label, children }: { label: string, children?: React.ReactNode }) {
  if (children === undefined || children === null || children === false || children === '') return null
  return (
    <Box>
      <Typography
        sx={{
          fontSize: 10,
          letterSpacing: 1.3,
          textTransform: 'uppercase',
          color: copperDark,
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: 13.5,
          fontWeight: 600,
          color: ink,
          lineHeight: 1.35,
        }}
      >
        {children}
      </Typography>
    </Box>
  )
}
function formatLineAmount(value?: number) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return ''
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(Number(value))
}
function LineItemDescription({ item, showItemCodeInsteadOfName }: { item: any, showItemCodeInsteadOfName?: boolean }) {
  const variants = Array.isArray(item?.package_info) ? item.package_info.filter((packInfo: any) => !packInfo?.is_base_item) : []
  const serials = Array.isArray(item?.serial_definition) ? item.serial_definition.filter((sDef: any) => sDef?.number !== 'forwaranty') : []
  const warrantyEnd = item?.serial_definition?.at?.(0)?.warrantyEndDate
  return (
    <Stack spacing={0.5}>
      <Typography variant='caption' fontWeight={variants.length > 0 ? 'bold' : 'normal'} sx={{ color: ink }}>
        {showItemCodeInsteadOfName ? item?.articleCode : (item?.remark || item?.articleName || item?.name)}
      </Typography>
      {variants.map((variation: any) => (
        <Typography variant='caption' key={variation.id} sx={{ color: ink, ml: 1 }}>
          {`${variation.variation_description} - ${variation.name}`}
        </Typography>
      ))}
      {serials.length > 0 && (
        <Typography variant='caption' sx={{ color: ink }}>
          {`[ ${serials.map((sDef: any) => sDef?.number).join(', ')} ]`}
        </Typography>
      )}
      {warrantyEnd && (
        <Typography variant='caption' sx={{ color: ink }}>
          {`Warranty end date - ${dayjs(warrantyEnd).format('DD/MM/YYYY')}`}
        </Typography>
      )}
    </Stack>
  )
}
function LineItemAmountCell({ label, value }: { label: string, value?: React.ReactNode }) {
  if (value === undefined || value === null || value === false || value === '') return null
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 1.1,
          textTransform: 'uppercase',
          color: copperDark,
          mb: 0.15,
        }}
      >
        {label}
      </Typography>
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant='caption' sx={{ color: ink, display: 'block' }}>
          {value}
        </Typography>
      ) : value}
    </Box>
  )
}
function LineItemCard({
  index,
  item,
  quantityLabel,
  conversionLabel,
  printArticleCode,
  showItemCodeInsteadOfName,
  showOnlyGrandTotal,
  printValues,
  hideVatColumn,
  hasReferenceColumn,
  referenceContent,
  showQueue,
  onVoid,
  highlight,
  isSubstitution,
}: {
  index: number | string
  item: any
  quantityLabel?: string
  conversionLabel?: string
  printArticleCode?: boolean
  showItemCodeInsteadOfName?: boolean
  showOnlyGrandTotal?: boolean
  printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly'
  hideVatColumn?: boolean
  hasReferenceColumn?: boolean
  referenceContent?: React.ReactNode
  showQueue?: boolean
  onVoid?: () => void
  highlight?: 'removed' | 'bincard' | 'sub'
  isSubstitution?: boolean
}) {
  const isAlert = highlight === 'removed' || highlight === 'sub'
  const itemImageUrl = Array.isArray(item?.attachment) && item.attachment[0]?.url ? item.attachment[0].url : undefined
  const amountCells = [
    !showOnlyGrandTotal && {
      label: 'Qty',
      value: conversionLabel ? (
        <Stack spacing={0.2}>
          <Typography variant='caption' sx={{ color: ink }}>{quantityLabel}</Typography>
          <Typography variant='caption' textTransform='lowercase' sx={{ color: ink }}>{conversionLabel}</Typography>
        </Stack>
      ) : quantityLabel,
    },
    printValues !== 'None' && !showOnlyGrandTotal && { label: 'Unit', value: formatLineAmount(item?.unitAmt) },
    printValues !== 'None' && !hideVatColumn && !showOnlyGrandTotal && { label: 'Tax', value: formatLineAmount(item?.taxAmount) },
    printValues !== 'None' && {
      label: 'Total',
      value: formatLineAmount(hideVatColumn ? item?.totalAmount : Number(item?.totalAmount || 0) + Number(item?.taxAmount || 0)),
    },
  ].filter(Boolean) as { label: string, value: React.ReactNode }[]
  return (
    <Box
      sx={{
        px: 1.25,
        py: 1.15,
        pl: isSubstitution ? 2.25 : 1.25,
        backgroundColor: isAlert ? '#feecec' : highlight === 'bincard' ? '#fff8c5' : 'transparent',
      }}
    >
      <Stack direction="row" spacing={1} alignItems="flex-start">
        <Box
          sx={{
            width: 22,
            minWidth: 22,
            height: 22,
            borderRadius: '50%',
            mt: 0.15,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isAlert ? '#e57373' : copper,
            color: isAlert ? '#fff' : 'var(--doc-on-primary)',
            fontSize: isSubstitution ? 8 : 10,
            fontWeight: 700,
            letterSpacing: isSubstitution ? 0.2 : 0,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          {isSubstitution ? 'S' : index}
        </Box>
        {itemImageUrl && (
          <Box
            component="img"
            src={itemImageUrl}
            alt={item?.articleName || 'item image'}
            onClick={() => window.open(itemImageUrl, '_blank')}
            sx={{
              width: 56,
              height: 56,
              objectFit: 'contain',
              borderRadius: 1,
              border: `1px solid ${hairline}`,
              backgroundColor: '#fff',
              flexShrink: 0,
              cursor: 'pointer',
            }}
          />
        )}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={0.75}>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              {printArticleCode && item?.articleCode && (
                <Typography variant='caption' sx={{ color: ink, display: 'block', mb: 0.15 }}>
                  {item.articleCode}
                </Typography>
              )}
              <LineItemDescription item={item} showItemCodeInsteadOfName={showItemCodeInsteadOfName} />
            </Box>
            {onVoid && (
              <Tooltip title="Void item">
                <IconButton color='error' size='small' onClick={onVoid} sx={{ mt: -0.5, mr: -0.5 }}>
                  <Block fontSize='small' />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
          {amountCells.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: `repeat(${amountCells.length}, minmax(0, 1fr))`,
                gap: 0.75,
                mt: 1,
                px: 1,
                py: 0.7,
                backgroundColor: isAlert ? 'rgba(255,255,255,0.55)' : 'var(--doc-table-header)',
              }}
            >
              {amountCells.map((cell) => (
                <LineItemAmountCell key={cell.label} label={cell.label} value={cell.value} />
              ))}
            </Box>
          )}
          {hasReferenceColumn && !showOnlyGrandTotal && referenceContent && (
            <Box sx={{ mt: 0.75 }}>
              <Typography
                sx={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: 1.1,
                  textTransform: 'uppercase',
                  color: copperDark,
                  mb: 0.2,
                }}
              >
                Ref. Qty
              </Typography>
              {referenceContent}
            </Box>
          )}
          {showQueue && (
            <Typography variant='caption' sx={{ mt: 0.6, color: ink, display: 'block' }}>
              Queue #{item?.queueNumber || '-'}
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  )
}
interface IPreviewBodyProps {
  printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly'
  documentAttachment: any,
  companyInfo: any,
  isFromPreparation: boolean,
  showGrandTotalInfo?: boolean,
  hideVatColumn?: boolean
  dId?: string
  category: any[]
  categoryInputValue: string
  setCategoryInputValue: React.Dispatch<React.SetStateAction<string>>
  setCategory: React.Dispatch<React.SetStateAction<any[]>>
  type: 'L' | 'NL' // lineitem or non lineitem,
  hasReferenceColumn?: boolean,
  shipmentGroupedLineitemDisplay?: boolean,
  showAncestorReference?: boolean,
  enableLineitemRemoval?: boolean
  showItemCodeInsteadOfName?: boolean
  showOnlyGrandTotal?: boolean
  targetCharacterToHideItemSpecification?: string,
  hideItemSpecification?: boolean,
  printArticleCode?: boolean,
  totalItems?: number,
}

const PreviewBody = forwardRef((props: IPreviewBodyProps, ref) => {
  const {
    printValues,
    documentAttachment,
    companyInfo,
    showGrandTotalInfo,
    hideVatColumn,
    category,
    categoryInputValue,
    setCategoryInputValue,
    setCategory,
    type,
    hasReferenceColumn,
    shipmentGroupedLineitemDisplay,
    showAncestorReference,
    enableLineitemRemoval,
    showItemCodeInsteadOfName,
    showOnlyGrandTotal,
    targetCharacterToHideItemSpecification,
    hideItemSpecification,
    printArticleCode,
    totalItems,
  } = props
  const userLoggedIn = localStorage.getItem('code')
  const categoryCodes = category?.map((c: any) => c?.code)
  const theme = useTheme()
  const { data: brandingDetails } = useQuery({
    queryKey: ['get_branding_detail'],
    queryFn: () => getBrandingDetails(),
    staleTime: Infinity,
    enabled: Boolean(userLoggedIn)
  })
  const palette = getDocumentPalette(brandingDetails)
  const Zamount = documentAttachment?.voucher_extension_transaction_data?.find((ext: any) => ext?.name === 'Z')?.number
  const DepositAmount = documentAttachment?.voucher_extension_transaction_data?.find((ext: any) => ext?.name === 'Deposit')?.number
  const documentExpirationDate = documentAttachment?.date_extension?.find((dateValue: any) => dateValue?.description === "Valid Untill")
  const paymentDate = documentAttachment?.date_extension?.find((dateValue: any) => dateValue?.description === "Payment Date")
  const query = useReactRouterQuery()
  const binCardItem = query?.get('binCardItem')
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());

  // const updateQueryParameter = (key: string, value: string, documentDef: number, isLineitem: boolean) => {
  //   const documentType = isLineitem ? 'L' : 'NL'
  //   const searchParams = new URLSearchParams(location.search);
  //   searchParams.set(key, value);
  //   searchParams.set('type', documentType)
  //   navigate(`/document/${sampleDocuments?.find((s: any) => s.voucherDef === String(documentDef))?.name?.replace(/\s/g, '-')}/view?${searchParams.toString()}&type=${documentType}`);
  // };
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const previlagedDocumentCodes = sampleDocuments?.map((sample: any) => sample?.voucherDef)
  const { activeBranch } = useContext(BranchContext)
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'endurance.technotrendset.net',
    'test.4loopes.com',
    "endurance.4loop.tech",
    // 'localhost',
    // "imperial.4loop.tech",
  ].includes(window.location.hostname);
  // Determine if current branch is one of the Embasku branches AND on the specified domain
  const isEmbasku = (
    activeBranch === 'OUD100007990' ||
    activeBranch === 'OUD100007984' ||
    activeBranch === 'OUD100007985' ||
    activeBranch === 'OUD100007836'
  ) && isEmbaskuDomain
  const [categories, setCategories] = React.useState<{ code: string, name: string }[]>([])
  const [lineItems, setLineItems] = React.useState<any[]>([])
  const [showMoreReferedBy, setShowMoreReferredBy] = React.useState(false)
  const [showMoreReferences, setShowMoreReferences] = React.useState(false);
  const [openVoidDialog, setOpenVoidDialog] = React.useState(false)
  const [voidItem, setVoidItem] = React.useState<{
    article: string,
    quantity: number,
    unitAmt: number,
    totalAmount: number,
    lineitemCode: string,
    uom: string,
    name: string
  } | null>(null)
  const handleVoidDialogClose = () => {
    setOpenVoidDialog(false);
    setVoidItem(null)
  }
  React.useEffect(() => {
    if (documentAttachment?.line_item_data?.length > 0) {
      const cats = documentAttachment?.line_item_data?.map((lineitem: any) => ({
        code: lineitem?.preference,
        name: lineitem?.preferenceName
      }))
      const uniqueCats: any[] = Array.from(new Map(cats?.map((c: any) => [c.code, c])).values())
      setCategories(uniqueCats)

      let processedLineItems = documentAttachment?.line_item_data;
      if (hideItemSpecification && targetCharacterToHideItemSpecification) {
        processedLineItems = processedLineItems.map((item: any) => {
          let articleName = item?.articleName;
          if (articleName) {
            const index = articleName.indexOf(targetCharacterToHideItemSpecification);
            if (index !== -1) {
              articleName = articleName.substring(0, index);
            }
          }
          return {
            ...item,
            articleName
          };
        });
      }
      setLineItems(processedLineItems)

      if (Array.isArray(documentAttachment?.referedBy) && [...new Set(documentAttachment?.referedBy)]?.length > 3) {
        setShowMoreReferredBy(true)
      }
      if (Array.isArray(documentAttachment?.referening) && [...new Set(documentAttachment?.referening)]?.length > 3) {
        setShowMoreReferences(true)
      }
    }
  }, [documentAttachment, hideItemSpecification, targetCharacterToHideItemSpecification])

  const effectiveLineItems = lineItems?.length > 0 ? lineItems : (documentAttachment?.line_item_data || [])
  const displayedLineItems = effectiveLineItems?.filter((lt: any) => category.length === 0 ? true : categoryCodes?.includes(lt?.preference))
  const hasLineItemImages = Boolean(
    displayedLineItems?.some((lt: any) => Array.isArray(lt?.attachment) && Boolean(lt.attachment[0]?.url))
  )

  return (
    <>
      <Box sx={{
        ...documentPaletteCssVars(palette),
        display: 'flex',
        flexDirection: 'column',
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 1.5, sm: 2 },
        gap: { xs: 1.5, sm: 2 },
        backgroundColor: ivory,
        color: ink,
        borderLeft: { xs: `5px solid ${copper}`, sm: `8px solid ${copper}` },
        minWidth: 0,
        maxWidth: '100%',
        overflowX: 'hidden',
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
        '@media print': {
          px: 2.5,
          py: 2,
          borderLeft: `8px solid ${copper}`,
        },
      }}
        ref={ref}
      >
        {brandingDetails?.headerImageUrl && (
          <Box
            component="img"
            src={brandingDetails.headerImageUrl}
            alt="Header Banner"
            sx={{
              width: '100%',
              height: 'auto',
              maxHeight: 120,
              objectFit: 'cover',
              mb: 0.5
            }}
          />
        )}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'flex-start' },
            justifyContent: 'space-between',
            gap: { xs: 1.5, sm: 2 },
            minWidth: 0,
            '@media print': {
              flexDirection: 'row',
              alignItems: 'flex-start',
            },
          }}
        >
          <Stack direction='row' spacing={1.5} alignItems='flex-start' sx={{ minWidth: 0, flex: 1 }}>
            {
              !brandingDetails?.headerImageUrl && (
                <Box
                  component="img"
                  src={brandingDetails?.documentLogoUrl}
                  alt=""
                  sx={{
                    height: { xs: 44, sm: 56 },
                    width: 'auto',
                    maxWidth: 72,
                    objectFit: 'contain',
                    flexShrink: 0,
                    mixBlendMode: 'multiply',
                    '@media print': {
                      height: 56,
                    },
                  }}
                />
              )
            }
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: 15, sm: 16 },
                  lineHeight: 1.3,
                  letterSpacing: 0.2,
                  color: ink,
                  overflowWrap: 'break-word',
                }}
              >
                {isEmbasku ? 'Embaksu Trading plc' : companyInfo?.name}
              </Typography>
              <Typography sx={{ fontSize: { xs: 12, sm: 13 }, color: ink, mt: 0.5, fontWeight: 600 }}>
                {`TIN ${isEmbasku ? '0043267334' : companyInfo?.TIN}`}
              </Typography>
              <Typography sx={{ fontSize: { xs: 12, sm: 13 }, color: ink, mt: 0.15, fontWeight: 600, overflowWrap: 'break-word' }}>
                {companyInfo?.cityAddress || 'Addis Ababa, Ethiopia'}
              </Typography>
            </Box>
          </Stack>
          <Box
            sx={{
              flexShrink: 0,
              width: { xs: '100%', sm: 'auto' },
              maxWidth: { xs: '100%', sm: '48%' },
              ml: { xs: 0, sm: 'auto' },
              pt: { xs: 1, sm: 0 },
              borderTop: { xs: `1px dashed ${hairline}`, sm: 'none' },
              '@media print': {
                width: 'auto',
                maxWidth: '48%',
                ml: 'auto',
                pt: 0,
                borderTop: 'none',
              },
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: 15, sm: 16 },
                fontWeight: 800,
                letterSpacing: 0.2,
                lineHeight: 1.2,
                textTransform: 'uppercase',
                color: copper,
                mb: 0.75,
                textAlign: 'left',
              }}
            >
              {documentAttachment?.voucher_data?.voucherDefinitionName}
            </Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0, 1fr)',
                columnGap: 1,
                rowGap: 0.35,
                justifyContent: 'start',
                justifyItems: 'start',
                alignItems: 'center',
              }}
            >
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  textTransform: 'uppercase',
                  color: copperDark,
                  textAlign: 'left',
                }}
              >
                No.
              </Typography>
              <Typography sx={{ fontSize: { xs: 12, sm: 13 }, fontWeight: 700, color: ink, fontVariantNumeric: 'tabular-nums', textAlign: 'left', overflowWrap: 'anywhere' }}>
                {documentAttachment?.voucher_data?.code}
              </Typography>
              {isValidDocumentNumber(documentAttachment?.voucher_data?.fsNumber) && (
                <>
                  <Typography
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 0.8,
                      textTransform: 'uppercase',
                      color: copperDark,
                      textAlign: 'left',
                    }}
                  >
                    FS No.
                  </Typography>
                  <Typography sx={{ fontSize: { xs: 12, sm: 13 }, fontWeight: 700, color: ink, fontVariantNumeric: 'tabular-nums', textAlign: 'left', overflowWrap: 'anywhere' }}>
                    {String(documentAttachment?.voucher_data?.fsNumber).trim()}
                  </Typography>
                </>
              )}
              {isValidDocumentNumber(documentAttachment?.voucher_data?.mrsNumber) && (
                <>
                  <Typography
                    sx={{
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 0.8,
                      textTransform: 'uppercase',
                      color: copperDark,
                      textAlign: 'left',
                    }}
                  >
                    MRS No.
                  </Typography>
                  <Typography sx={{ fontSize: { xs: 12, sm: 13 }, fontWeight: 700, color: ink, fontVariantNumeric: 'tabular-nums', textAlign: 'left', overflowWrap: 'anywhere' }}>
                    {String(documentAttachment?.voucher_data?.mrsNumber).trim()}
                  </Typography>
                </>
              )}
              <Typography
                sx={{
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  textTransform: 'uppercase',
                  color: copperDark,
                  textAlign: 'left',
                }}
              >
                Date
              </Typography>
              <Typography sx={{ fontSize: { xs: 12, sm: 13 }, fontWeight: 700, color: ink, textAlign: 'left', overflowWrap: 'break-word' }}>
                {documentAttachment?.voucher_data?.IssuedDate
                  ? dayjs(documentAttachment.voucher_data.IssuedDate).format('ddd, DD MMM YYYY HH:mm')
                  : ''}
              </Typography>
            </Box>
          </Box>
        </Box>
        {
          shouldShowAddressInfo(brandingDetails, documentAttachment?.address_info) && (
            <Box
              sx={{
                mt: 0.5,
                mb: 0.25,
                px: 1.5,
                py: 1.15,
                backgroundColor: paper,
                border: `1px solid ${hairline}`,
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, minmax(0, 1fr))',
                    md: 'repeat(3, minmax(0, 1fr))',
                  },
                  columnGap: { xs: 1.5, sm: 3 },
                  rowGap: 1.25,
                  alignItems: 'start',
                  '@media print': {
                    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  },
                }}
              >
                {groupAddressInfo(documentAttachment.address_info).map((addressInfo, index, fields) => {
                  const span = addressFieldSpan(fields, index)
                  return (
                    <Box
                      key={addressInfo.description}
                      sx={{
                        minWidth: 0,
                        gridColumn: {
                          xs: 'auto',
                          sm: 'auto',
                          md: span > 1 ? `span ${span}` : 'auto',
                        },
                        '@media print': {
                          gridColumn: span > 1 ? `span ${span}` : 'auto',
                        },
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: 0.8,
                          textTransform: 'uppercase',
                          color: copperDark,
                          mb: 0.15,
                        }}
                      >
                        {addressInfo?.description}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 13.5,
                          fontWeight: 700,
                          color: ink,
                          lineHeight: 1.3,
                          overflowWrap: 'break-word',
                        }}
                      >
                        {addressInfo?.value}
                      </Typography>
                    </Box>
                  )
                })}
              </Box>
            </Box>
          )
        }
        <Box sx={{ pb: 0.5 }} />
        <Box>
          <Stack
            spacing={1.5}
          >
            {(hasCustomerData(documentAttachment) || hasMovementData(documentAttachment, true)) && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns:
                    hasCustomerData(documentAttachment) && hasMovementData(documentAttachment, true) ? '1.15fr 0.85fr' : '1fr',
                  gap: 1.5,
                  '@media (max-width: 600px)': {
                    gridTemplateColumns: '1fr',
                  },
                  '@media print': {
                    gridTemplateColumns:
                      hasCustomerData(documentAttachment) && hasMovementData(documentAttachment, true) ? '1.15fr 0.85fr' : '1fr',
                  },
                }}
              >
                {hasCustomerData(documentAttachment) && (
                  <Box sx={documentPanelSx}>
                    <Typography
                      sx={{
                        display: 'block',
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: 1.8,
                        color: copper,
                        mb: 0.9,
                      }}
                    >
                      {(documentAttachment?.voucher_data?.main_consignee?.gslName || 'PREPARED FOR').toUpperCase()}
                    </Typography>
                    <Stack spacing={0.85}>
                      {
                        documentAttachment?.voucher_data?.main_consignee && (
                          <>
                            <Typography sx={{ fontWeight: 800, fontSize: 16, color: ink, lineHeight: 1.2 }}>
                              {documentAttachment?.voucher_data?.main_consignee?.name}
                            </Typography>
                            <Stack direction='row' spacing={2} flexWrap='wrap' useFlexGap>
                              <DocumentMetaRow label='TIN'>
                                {documentAttachment?.voucher_data?.main_consignee?.idNumber}
                              </DocumentMetaRow>
                              <DocumentMetaRow label='Phone'>
                                {documentAttachment?.voucher_data?.main_consignee?.Address?.phone}
                              </DocumentMetaRow>
                            </Stack>
                          </>
                        )
                      }
                      {
                        documentAttachment?.voucher_data?.first_consignee && (
                          <DocumentMetaRow label={documentAttachment?.voucher_data?.first_consignee?.gslName}>
                            {documentAttachment?.voucher_data?.first_consignee?.name}
                          </DocumentMetaRow>
                        )
                      }
                    </Stack>
                  </Box>
                )}
              {hasMovementData(documentAttachment, true) && (
                <Box sx={documentPanelSx}>
                  <Typography
                    sx={{
                      display: 'block',
                      fontSize: 10,
                      fontWeight: 700,
                      letterSpacing: 1.8,
                      color: copper,
                      mb: 0.9,
                    }}
                  >
                    MOVEMENT
                  </Typography>
                  <Stack spacing={0.9}>
                    <DocumentMetaRow label='Source'>
                      {documentAttachment?.store_taransaction_data?.source
                        ? documentAttachment?.store_taransaction_data?.sourceName
                        : ''}
                    </DocumentMetaRow>
                    <DocumentMetaRow label='Destination'>
                      {documentAttachment?.store_taransaction_data?.destination
                        ? documentAttachment?.store_taransaction_data?.destinationName
                        : ''}
                    </DocumentMetaRow>
                    <DocumentMetaRow label='Branch'>
                      {documentAttachment?.voucher_data?.branch}
                    </DocumentMetaRow>
                    {
                      Array.isArray(documentAttachment?.voucher_extension_transaction_data) && documentAttachment.voucher_extension_transaction_data?.length > 0 && (
                        <Box
                          sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            justifyContent: 'space-between',
                            rowGap: 0.75,
                            alignItems: 'flex-start',
                          }}
                        >
                          {Object.keys(groupByName(documentAttachment?.voucher_extension_transaction_data))?.map((ext) => (
                            <Box key={ext} sx={{ flex: '0 1 auto', maxWidth: '100%' }}>
                              <DocumentMetaRow label={ext}>
                                {groupByName(documentAttachment?.voucher_extension_transaction_data)[ext].map((item: any) => item.number).join()}
                              </DocumentMetaRow>
                            </Box>
                          ))}
                        </Box>
                      )
                    }
                  </Stack>
                </Box>
              )}
            </Box>
            )}
            <Stack
              spacing={.5}
            >
              {
                documentAttachment?.referening?.length > 0 && (
                  <Box>
                    <Stack direction={'row'} alignItems={'center'} spacing={1}>
                      <Typography variant='body2' fontWeight={'bold'}>
                        References:
                      </Typography>
                      <Stack direction={'row'} alignItems={'center'} gap={.5}>
                        {
                          [...new Set(documentAttachment?.referening)]?.map((ref: any) => (
                            <Stack
                              direction='row'
                              alignItems='center'
                              spacing={1}
                              key={ref?.code as string}
                            >
                              <Typography
                                variant='body2'
                                sx={{
                                  cursor: 'pointer',
                                  color: copper,
                                  textDecoration: 'underline',
                                  textUnderlineOffset: '3px',
                                }}
                                onClick={() => {
                                  if (previlagedDocumentCodes?.includes(String(ref?.referredVoucherDefn))) {
                                    // updateQueryParameter('selectedDocument',`${ref?.code}`,documentAttachment?.referredVoucherDefn,ref?.isLineitem)
                                    addSearchParam('selectedDocument', ref?.code)
                                    addSearchParam('type', ref?.isLineitem ? 'L' : 'NL')
                                  }
                                }}

                              >
                                {
                                  `${ref?.code}`
                                }
                              </Typography>
                              {
                                showAncestorReference && Array.isArray(ref?.ancestors) && ref?.ancestors.length > 0 && (
                                  <>
                                    {
                                      ref?.ancestors.map((ancestor: any, index: number) => (
                                        <Stack
                                          key={ancestor?.ancestor as string}
                                          direction={'row'}
                                          alignItems={'center'}
                                          spacing={.5}
                                        >
                                          <Typography variant='body2'>
                                            {
                                              `${ancestor?.ancestorVoucherDefinitionName}#`
                                            }
                                          </Typography>
                                          <Typography
                                            variant='body2'
                                            sx={{
                                              cursor: 'pointer',
                                              color: copper,
                                              textDecoration: 'underline'
                                            }}
                                            onClick={() => {
                                              if (previlagedDocumentCodes?.includes(String(ancestor?.ancestorVoucherDefinition))) {
                                                // updateQueryParameter('selectedDocument',`${ancestor?.ancestor}`,ancestor?.ancestorVoucherDefinition,true)
                                                addSearchParam('selectedDocument', ancestor?.ancestor)
                                                addSearchParam('type', 'L')
                                              }
                                            }}
                                          >
                                            {
                                              `${ancestor?.ancestor}`
                                            }
                                          </Typography>
                                        </Stack>
                                      ))
                                    }
                                  </>
                                )
                              }
                            </Stack>
                          ))
                        }
                      </Stack>
                    </Stack>
                  </Box>
                )
              }
              {
                documentAttachment?.referedBy?.length > 0 && (
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    gap={.5}
                    sx={{
                      flexWrap: 'wrap'
                    }}
                  >
                    <Typography variant='body2' fontWeight={'bold'}>
                      Referred by :
                    </Typography>
                    <Stack direction={'row'} alignItems={'center'} spacing={1}>
                      <Stack
                        direction={'row'}
                        alignItems={'center'}
                        spacing={.5}
                        sx={{
                          flexWrap: 'wrap'
                        }}
                      >
                        {
                          [...new Set(documentAttachment?.referedBy)]?.slice(0, !showMoreReferedBy ? [...new Set(documentAttachment?.referedBy)]?.length : 3)?.map((ref: any) => (
                            <Typography
                              key={ref?.code as string}
                              variant='body2'
                              sx={{
                                cursor: 'pointer',
                                color: copper,
                                textDecoration: 'underline',
                                textUnderlineOffset: '3px',
                              }}
                              onClick={() => {
                                if (previlagedDocumentCodes?.includes(String(ref?.voucherDefinition))) {
                                  addSearchParam('selectedDocument', ref?.code)
                                  addSearchParam('type', ref?.isLineitem ? 'L' : 'NL')
                                }
                              }}
                            >
                              {
                                `${ref?.code}, `
                              }
                            </Typography>

                          ))
                        }
                        {
                          [...new Set(documentAttachment?.referedBy)]?.length > 3 && (
                            <Button
                              size='small'
                              variant='text'
                              onClick={() => setShowMoreReferredBy(!showMoreReferedBy)}
                            >
                              {
                                !showMoreReferedBy ? 'Show Less' : `+${[...new Set(documentAttachment?.referedBy)]?.length - 3} More`
                              }
                            </Button>
                          )
                        }
                      </Stack>
                    </Stack>
                  </Stack>

                )
              }
            </Stack>
          </Stack>

          <Stack
          >
            {
              type == 'NL' && (
                <Box
                  sx={{
                    mt: 2
                  }}
                >
                  {
                    typeof documentAttachment?.voucher_data?.grandTotal === 'number' && (
                      <>
                        <Typography
                        >
                          {
                            `Sum of Birr : ${documentAttachment?.voucher_data?.grandTotal}`
                          }
                        </Typography>

                      </>
                    )
                  }
                  {
                    typeof documentAttachment?.voucher_data?.grandTotal === 'number' && (
                      <>
                        <Typography
                          fontStyle={'italic'}
                          textTransform={'capitalize'}
                        >
                          {
                            `In Words : ${convertToWords(documentAttachment?.voucher_data?.grandTotal)}`
                          }
                        </Typography>

                      </>
                    )
                  }
                </Box>
              )
            }
            {
              type === 'L' && (
                <>
                  {
                    categories.length > 1 && type === 'L' && (
                      <CategoryFilter>
                        <Autocomplete
                          value={category}
                          onChange={(e: any, newValue: any) => {
                            setCategory(newValue)
                          }}
                          inputValue={categoryInputValue}
                          onInputChange={(e: any, newValue: any) => {
                            setCategoryInputValue(newValue)
                          }}
                          options={categories}
                          multiple
                          getOptionLabel={(option: any) => option?.name}
                          renderInput={(params) => <TextField {...params} label="Category" />}
                          size='small'
                          sx={{
                            width: { xs: '100%', sm: 300 },
                          }}
                        />
                      </CategoryFilter>
                    )
                  }
                  {
                    category.length > 0 && (
                      <Typography variant='body2'>
                        {category?.map((c: any) => c?.name).join(', ')} Items :
                      </Typography>
                    )
                  }
                  <Box
                    sx={{
                      display: { xs: 'flex', sm: 'none' },
                      flexDirection: 'column',
                      mt: 1.25,
                      backgroundColor: paper,
                      border: `1px solid ${hairline}`,
                      overflow: 'hidden',
                      '@media print': { display: 'none' },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 1.25,
                        py: 0.7,
                        backgroundColor: copper,
                        color: 'var(--doc-on-primary)',
                      }}
                    >
                      <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.1, textTransform: 'uppercase' }}>
                        Items
                      </Typography>
                      <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.8 }}>
                        {lineItems?.filter((lt: any) => category.length === 0 ? true : categoryCodes?.includes(lt?.preference))?.length || 0}
                      </Typography>
                    </Box>
                    {
                      shipmentGroupedLineitemDisplay ? (
                        Object.entries(groupLineItemDataByShippingPlace(
                          lineItems?.filter((lt: any) => category.length === 0 ? true : categoryCodes?.includes(lt?.preference))
                        )).map(([key, group]) => (
                          <Box key={key}>
                            <Typography
                              sx={{
                                fontSize: 10,
                                fontWeight: 700,
                                letterSpacing: 1,
                                textTransform: 'uppercase',
                                color: copper,
                                px: 1.25,
                                py: 0.65,
                                backgroundColor: ivory,
                                borderTop: `1px solid ${hairline}`,
                                borderBottom: `1px solid ${hairline}`,
                              }}
                            >
                              {key}
                            </Typography>
                            <Box>
                              {group.items.map(({ lineItem: lt, quantity }, index) => (
                                <Box
                                  key={`${lt.lineItemCode}-${index}`}
                                  sx={{ borderTop: index === 0 ? 'none' : `1px solid ${hairline}` }}
                                >
                                  <LineItemCard
                                    index={index + 1}
                                    item={lt}
                                    quantityLabel={`${quantity} ${String(lt.unit || '').toLowerCase()}`}
                                    conversionLabel={lt?.conversion ? `[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]` : undefined}
                                    printArticleCode={printArticleCode}
                                    showItemCodeInsteadOfName={showItemCodeInsteadOfName}
                                    showOnlyGrandTotal={showOnlyGrandTotal}
                                    printValues={printValues}
                                    hideVatColumn={hideVatColumn}
                                    hasReferenceColumn={hasReferenceColumn}
                                    showQueue={documentAttachment?.voucher_data?.voucherDefinition === 264}
                                    highlight={lt?.substitutionType === 'removed' ? 'removed' : (binCardItem === lt?.articleCode ? 'bincard' : undefined)}
                                    referenceContent={
                                      Array.isArray(lt?.referenced_info) && lt.referenced_info.length > 0 ? (
                                        <Stack spacing={0.25} alignItems="flex-end">
                                          {lt.referenced_info.filter((ref: any) => group.code ? ref?.shippingBranch === group.code : true).map((ref: any) => (
                                            <Typography key={ref?.code} sx={{ fontSize: 12, fontWeight: 600, color: ink, textAlign: 'right' }}>
                                              {ref?.voucherDefName} · consumed {ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty}, remaining {(quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0) >= 0) ? quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0) : '-'}
                                            </Typography>
                                          ))}
                                        </Stack>
                                      ) : null
                                    }
                                  />
                                  {Array.isArray(lt?.replacement_info) && lt.replacement_info.map((rLineitem: any) => (
                                    <Box key={rLineitem?.code} sx={{ borderTop: `1px dashed ${hairline}` }}>
                                      <LineItemCard
                                        index="sub"
                                        item={{ ...rLineitem, articleName: rLineitem?.name }}
                                        quantityLabel={
                                          Array.isArray(rLineitem?.lineitemConversions) && rLineitem?.lineitemConversions?.length > 0
                                            ? `${rLineitem?.lineitemConversions.map((q: any) => `${q.quantity} ${q.uomDescription.toLowerCase()}`).join(', ')} [${rLineitem?.quantity} ${rLineitem?.unit?.toLowerCase()}]`
                                            : `${rLineitem?.quantity} ${String(rLineitem?.unit || '').toLowerCase()}`
                                        }
                                        printValues={printValues}
                                        hideVatColumn={hideVatColumn}
                                        highlight="sub"
                                        isSubstitution
                                      />
                                    </Box>
                                  ))}
                                </Box>
                              ))}
                            </Box>
                          </Box>
                        ))
                      ) : (
                        lineItems?.filter((lt: any) => category.length === 0 ? true : categoryCodes?.includes(lt?.preference))?.map((lt: any, index: number) => (
                          <Box
                            key={lt?.lineItemCode}
                            sx={{ borderTop: index === 0 ? 'none' : `1px solid ${hairline}` }}
                          >
                            <LineItemCard
                              index={index + 1}
                              item={lt}
                              quantityLabel={
                                Array.isArray(lt?.lineitemConversions) && lt?.lineitemConversions?.length > 0
                                  ? `${lt?.lineitemConversions.map((q: any) => `${q.quantity} ${q.uomDescription.toLowerCase()}`).join(', ')} [${lt?.quantity} ${lt?.unit?.toLowerCase()}]`
                                  : `${lt?.quantity} ${String(lt?.unit || '').toLowerCase()}`
                              }
                              conversionLabel={lt?.conversion ? `[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]` : undefined}
                              printArticleCode={printArticleCode}
                              showItemCodeInsteadOfName={showItemCodeInsteadOfName}
                              showOnlyGrandTotal={showOnlyGrandTotal}
                              printValues={printValues}
                              hideVatColumn={hideVatColumn}
                              hasReferenceColumn={hasReferenceColumn}
                              showQueue={documentAttachment?.voucher_data?.voucherDefinition === 264}
                              highlight={lt?.substitutionType === 'removed' ? 'removed' : (binCardItem === lt?.articleCode ? 'bincard' : undefined)}
                              onVoid={
                                enableLineitemRemoval && documentAttachment?.voucher_data?.voucherDefinition === 264 && documentAttachment?.voucher_data?.latestObj === 'OSD000000050'
                                  ? () => {
                                    setOpenVoidDialog(true)
                                    setVoidItem({
                                      article: lt?.articleCode,
                                      quantity: lt?.quantity,
                                      unitAmt: lt?.unitAmt,
                                      totalAmount: lt?.totalAmount,
                                      lineitemCode: lt?.lineItemCode,
                                      uom: lt?.uom,
                                      name: lt?.articleName,
                                    })
                                  }
                                  : undefined
                              }
                              referenceContent={
                                Array.isArray(lt?.referenced_info) && lt?.referenced_info?.length > 0 ? (
                                  <Stack spacing={0.25} alignItems="flex-end">
                                    {uniqueBy(lt?.referenced_info, (referenced: any) => referenced?.voucherDefCode)?.map((ref: any) => (
                                      <Typography key={ref?.code} sx={{ fontSize: 12, fontWeight: 600, color: ink, textAlign: 'right' }}>
                                        {ref?.voucherDefName} · consumed {ref?.consumedQty}, remaining {(lt?.quantity - (ref?.consumedQty || 0) >= 0) ? lt?.quantity - (ref?.consumedQty || 0) : '-'}
                                      </Typography>
                                    ))}
                                  </Stack>
                                ) : null
                              }
                            />
                            {Array.isArray(lt?.replacement_info) && lt?.replacement_info.map((rLineitem: any) => (
                              <Box key={rLineitem?.code} sx={{ borderTop: `1px dashed ${hairline}` }}>
                                <LineItemCard
                                  index="sub"
                                  item={{ ...rLineitem, articleName: rLineitem?.name }}
                                  quantityLabel={`${rLineitem?.quantity} ${String(rLineitem?.unit || '').toLowerCase()}`}
                                  conversionLabel={rLineitem?.conversion ? `[${rLineitem?.conversion?.balance} ${rLineitem?.conversion?.defaultUomDescription}]` : undefined}
                                  printValues={printValues}
                                  hideVatColumn={hideVatColumn}
                                  highlight="sub"
                                  isSubstitution
                                />
                              </Box>
                            ))}
                          </Box>
                        ))
                      )
                    }
                  </Box>
                  <TableContainer
                    sx={{
                      display: { xs: 'none', sm: 'block' },
                      width: '100%',
                      maxWidth: '100%',
                      mt: 1,
                      backgroundColor: paper,
                      border: `1px solid ${hairline}`,
                      overflowX: 'auto',
                      '@media print': {
                        display: 'block',
                      },
                    }}
                  >
                    <Table
                      size='small'
                      sx={{
                        backgroundColor: paper,
                        minWidth: '100%',
                        '&& .MuiTableCell-root': {
                          border: `1px solid ${hairline}`,
                        },
                      }}
                    >
                      <TableHead>
                        <TableRow>
                          <StyledTableCell >#</StyledTableCell>
                          {
                            printArticleCode && (
                              <StyledTableCell >Code</StyledTableCell>
                            )
                          }
                          <StyledTableCell>Description</StyledTableCell>
                          {
                            hasLineItemImages && (
                              <StyledTableCell align='center'>Image</StyledTableCell>
                            )
                          }
                          {
                            !showOnlyGrandTotal && (
                              <StyledTableCell align='center'>Qty</StyledTableCell>
                            )
                          }
                          {
                            hasReferenceColumn && !showOnlyGrandTotal && (
                              <StyledTableCell align='center'>Ref. Qty</StyledTableCell>
                            )
                          }
                          {
                            !(printValues === 'None') && !showOnlyGrandTotal && (
                              <StyledTableCell align='center'>Unit Amount</StyledTableCell>
                            )
                          }
                          {
                            !(printValues === 'None') && !hideVatColumn && !showOnlyGrandTotal && (
                              <StyledTableCell align='center'>Tax Amount</StyledTableCell>
                            )
                          }
                          {
                            !(printValues === 'None') && (
                              <StyledTableCell align='center'>Total Amount</StyledTableCell>
                            )
                          }

                          {
                            documentAttachment?.voucher_data?.voucherDefinition === 264 && (
                              <StyledTableCell >Queue #</StyledTableCell>
                            )
                          }
                          {
                            enableLineitemRemoval && documentAttachment?.voucher_data?.voucherDefinition === 264 && documentAttachment?.voucher_data?.latestObj === 'OSD000000050' && (
                              <StyledTableCell >Void</StyledTableCell>
                            )
                          }
                        </TableRow>
                      </TableHead>
                      {
                        shipmentGroupedLineitemDisplay ? (
                          <TableBody>
                            {Object.entries(groupLineItemDataByShippingPlace(
                              lineItems?.filter((lt: any) => category.length === 0 ? true : categoryCodes?.includes(lt?.preference))
                            ))
                              .map(([key, group]) => (
                                <React.Fragment key={key}>
                                  <TableRow>
                                    <StyledTableCell
                                      colSpan={12}
                                      sx={{
                                        backgroundColor: '#f5f5f5',

                                      }}
                                    >
                                      <Typography
                                        sx={{
                                          fontWeight: 'bold',
                                          textTransform: 'uppercase',
                                        }}
                                        variant='body2'
                                      >
                                        {key}
                                      </Typography>
                                    </StyledTableCell>
                                  </TableRow>

                                  {/* ITEMS OF THIS SHIPPING PLACE */}
                                  {group.items.map(({ lineItem: lt, quantity }, index) => (
                                    <React.Fragment key={`${lt.lineItemCode}-${index}`}>
                                      <StyledTableRow
                                        sx={{
                                          backgroundColor: lt?.substitutionType === 'removed' ? '#ffebee' : (binCardItem === lt?.articleCode ? 'yellow' : '')
                                        }}
                                      >
                                        <StyledTableCell>{index + 1}</StyledTableCell>
                                        {
                                          printArticleCode && (
                                            <StyledTableCell>
                                              {lt?.articleCode}
                                            </StyledTableCell>
                                          )
                                        }

                                        {/* Description */}
                                        <StyledTableCell>
                                          <Stack spacing={.5}>
                                            <Typography variant='caption' fontWeight={Array.isArray(lt?.package_info) && lt?.package_info?.filter((packInfo: any) => !packInfo?.is_base_item).length > 0 ? 'bold' : 'normal'}>
                                              {
                                                showItemCodeInsteadOfName ? lt?.articleCode : (lt?.remark ? lt?.remark : lt?.articleName)
                                              }
                                            </Typography>
                                            {
                                              // set variant information
                                              Array.isArray(lt?.package_info) && lt?.package_info?.filter((packInfo: any) => !packInfo?.is_base_item).length > 0 && (
                                                <Stack spacing={.5} sx={{ ml: 1 }}>
                                                  {
                                                    lt?.package_info?.filter((packInfo: any) => !packInfo?.is_base_item).map((variation: any) => (
                                                      <Typography variant='caption' key={variation.id}>
                                                        {
                                                          `${variation.variation_description} - ${variation.name}`
                                                        }
                                                      </Typography>
                                                    ))

                                                  }
                                                </Stack>
                                              )
                                            }
                                            {/* Serial numbers */}
                                            {Array.isArray(lt?.serial_definition) &&
                                              lt.serial_definition.filter((s: any) => s.number !== "forwaranty").length > 0 && (
                                                <Typography variant='caption'>
                                                  {`[ ${lt.serial_definition.filter((s: any) => s.number !== "forwaranty").map((s: any) => s.number).join(', ')} ]`}
                                                </Typography>
                                              )}
                                            {
                                              Array.isArray(lt?.serial_definition) && lt?.serial_definition?.length > 0 && lt?.serial_definition?.at(0)?.warrantyEndDate && (
                                                <Typography variant='caption'>
                                                  {`Waranty end date - ${dayjs(lt?.serial_definition?.at(0)?.warrantyEndDate).format('DD/MM/YYYY')}`}
                                                </Typography>
                                              )
                                            }
                                          </Stack>
                                        </StyledTableCell>
                                        {
                                          hasLineItemImages && (
                                            <StyledTableCell align='center' sx={{ width: 60, minWidth: 60, p: 0.5 }}>
                                              {Array.isArray(lt?.attachment) && lt.attachment[0]?.url ? (
                                                <Box
                                                  component="img"
                                                  src={lt.attachment[0].url}
                                                  alt={lt?.articleName || 'item image'}
                                                  onClick={() => window.open(lt.attachment[0].url, '_blank')}
                                                  sx={{
                                                    width: 48,
                                                    height: 48,
                                                    objectFit: 'contain',
                                                    borderRadius: 1,
                                                    border: `1px solid ${hairline}`,
                                                    backgroundColor: '#fff',
                                                    cursor: 'pointer',
                                                    display: 'block',
                                                    margin: '0 auto',
                                                  }}
                                                />
                                              ) : (
                                                '-'
                                              )}
                                            </StyledTableCell>
                                          )
                                        }

                                        {/* Qty (but override with shipping-place quantity) */}
                                        {
                                          !showOnlyGrandTotal && (
                                            <StyledTableCell align='center'>
                                              <Stack spacing={.2}>
                                                <Typography variant='caption'>
                                                  {`${quantity} ${lt.unit?.toLowerCase()}`}
                                                </Typography>

                                                {lt?.conversion && (
                                                  <Typography variant='caption' textTransform={'lowercase'}>
                                                    {`[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]`}
                                                  </Typography>
                                                )}
                                              </Stack>
                                            </StyledTableCell>
                                          )
                                        }

                                        {/* Reference column */}
                                        {hasReferenceColumn && !showOnlyGrandTotal && (
                                          <StyledTableCell>
                                            {Array.isArray(lt?.referenced_info) &&
                                              lt.referenced_info.length > 0 ? (
                                              <Stack direction='row' alignItems='center' spacing={.5}>
                                                {lt.referenced_info.filter((ref: any) => group.code ? ref?.shippingBranch === group.code : true)?.map((ref: any) => (
                                                  <Typography variant='caption' key={ref?.code}>
                                                    {ref?.voucherDefName} [
                                                    <Typography component="span" variant="caption" sx={{ color: 'success.main' }}>
                                                      Consumed {ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty}
                                                    </Typography>
                                                    ,{' '}
                                                    <Typography component="span" variant="caption" sx={{ color: 'error.main' }}>
                                                      Remaining {(quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0) >= 0) ? quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0) : '-'}
                                                    </Typography>
                                                    ]
                                                  </Typography>
                                                ))}
                                              </Stack>
                                            ) : (
                                              <span>-</span>
                                            )}
                                          </StyledTableCell>
                                        )}

                                        {/* Unit Amount */}
                                        {printValues !== 'None' && !showOnlyGrandTotal && (
                                          <StyledTableCell align='center'>
                                            {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(lt.unitAmt)}
                                          </StyledTableCell>
                                        )}

                                        {/* Tax Amount */}
                                        {printValues !== 'None' && !hideVatColumn && !showOnlyGrandTotal && (
                                          <StyledTableCell align='center'>
                                            {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(lt.taxAmount)}
                                          </StyledTableCell>
                                        )}

                                        {/* Total Amount */}
                                        {printValues !== 'None' && (
                                          <StyledTableCell align='center'>
                                            {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(
                                              hideVatColumn ? lt.totalAmount : lt.totalAmount + lt.taxAmount
                                            )}
                                          </StyledTableCell>
                                        )}

                                        {/* Queue Number */}
                                        {documentAttachment?.voucher_data?.voucherDefinition === 264 && (
                                          <StyledTableCell>
                                            {lt?.queueNumber || '-'}
                                          </StyledTableCell>
                                        )}

                                      </StyledTableRow>

                                      {/* Substitution items */}
                                      {Array.isArray(lt?.replacement_info) &&
                                        lt.replacement_info.length > 0 &&
                                        lt.replacement_info.map((rLineitem: any) => (
                                          <StyledTableRow key={rLineitem?.code} sx={{ backgroundColor: '#feecec' }}>
                                            <StyledTableCell align='right'>sub</StyledTableCell>
                                            {
                                              printArticleCode && (
                                                <StyledTableCell />
                                              )
                                            }
                                            <StyledTableCell align='right'>
                                              <Stack spacing={.5}>
                                                <Typography variant='caption'>{rLineitem?.name}</Typography>
                                                {Array.isArray(rLineitem?.serial_definition) &&
                                                  rLineitem.serial_definition.filter((s: any) => s.number !== "forwaranty").length > 0 && (
                                                    <Typography variant='caption'>
                                                      {`[ ${rLineitem.serial_definition.filter((s: any) => s.number !== "forwaranty").map((s: any) => s.number).join(', ')} ]`}
                                                    </Typography>
                                                  )}
                                              </Stack>
                                            </StyledTableCell>
                                            {
                                              hasLineItemImages && (
                                                <StyledTableCell align='center' sx={{ width: 60, minWidth: 60, p: 0.5 }}>
                                                  {Array.isArray(rLineitem?.attachment) && rLineitem.attachment[0]?.url ? (
                                                    <Box
                                                      component="img"
                                                      src={rLineitem.attachment[0].url}
                                                      alt={rLineitem?.name || 'sub item image'}
                                                      onClick={() => window.open(rLineitem.attachment[0].url, '_blank')}
                                                      sx={{
                                                        width: 48,
                                                        height: 48,
                                                        objectFit: 'contain',
                                                        borderRadius: 1,
                                                        border: `1px solid ${hairline}`,
                                                        backgroundColor: '#fff',
                                                        cursor: 'pointer',
                                                        display: 'block',
                                                        margin: '0 auto',
                                                      }}
                                                    />
                                                  ) : null}
                                                </StyledTableCell>
                                              )
                                            }

                                            <StyledTableCell align='center'>
                                              {
                                                Array.isArray(rLineitem?.lineitemConversions) && rLineitem?.lineitemConversions?.length > 0 ? `${rLineitem?.lineitemConversions.map((q: any) => `${q.quantity} ${q.uomDescription.toLowerCase()}`).join(', ')} [${rLineitem?.quantity} ${rLineitem?.unit?.toLowerCase()}]` : `${rLineitem?.quantity} ${rLineitem?.unit?.toLowerCase()}`
                                              }
                                            </StyledTableCell>

                                            {hasReferenceColumn && <StyledTableCell />}

                                            {printValues !== 'None' && (
                                              <StyledTableCell align='center'>
                                                {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(rLineitem.unitAmt)}
                                              </StyledTableCell>
                                            )}

                                            {printValues !== 'None' && (
                                              <StyledTableCell align='center'>
                                                {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(rLineitem.taxAmount)}
                                              </StyledTableCell>
                                            )}

                                            {printValues !== 'None' && (
                                              <StyledTableCell align='center'>
                                                {new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(
                                                  rLineitem.totalAmount + rLineitem.taxAmount
                                                )}
                                              </StyledTableCell>
                                            )}
                                          </StyledTableRow>
                                        ))}

                                    </React.Fragment>
                                  ))}
                                </React.Fragment>
                              ))}
                          </TableBody>
                        ) :
                          (
                            <TableBody>
                              {
                                lineItems?.filter((lt: any) => category.length === 0 ? true : categoryCodes?.includes(lt?.preference))?.map((lt: any, index: number) => (
                                  <React.Fragment
                                    key={lt?.lineItemCode}
                                  >
                                    <StyledTableRow
                                      sx={{
                                        backgroundColor: lt?.substitutionType === 'removed' ? '#ffebee' : (binCardItem === lt?.articleCode ? 'yellow' : '')
                                      }}
                                    >
                                      <StyledTableCell component="th" scope="row">
                                        {index + 1}
                                      </StyledTableCell>
                                      {
                                        printArticleCode && (
                                          <StyledTableCell>
                                            {lt?.articleCode}
                                          </StyledTableCell>
                                        )
                                      }
                                      <StyledTableCell >
                                        <Stack spacing={.5}>
                                          <Typography variant='caption' fontWeight={Array.isArray(lt?.package_info) && lt?.package_info?.filter((packInfo: any) => !packInfo?.is_base_item).length > 0 ? 'bold' : 'normal'}>
                                            {
                                              showItemCodeInsteadOfName ? lt?.articleCode : (lt?.remark ? lt?.remark : lt?.articleName)
                                            }
                                          </Typography>
                                          {
                                            // set variant information
                                            Array.isArray(lt?.package_info) && lt?.package_info?.filter((packInfo: any) => !packInfo?.is_base_item).length > 0 && (
                                              <Stack spacing={.5} sx={{ ml: 1 }}>
                                                {
                                                  lt?.package_info?.filter((packInfo: any) => !packInfo?.is_base_item).map((variation: any) => (
                                                    <Typography variant='caption' key={variation.id}>
                                                      {
                                                        `${variation.variation_description} - ${variation.name}`
                                                      }
                                                    </Typography>
                                                  ))
                                                }
                                              </Stack>
                                            )
                                          }
                                          {
                                            Array.isArray(lt?.serial_definition) && lt?.serial_definition?.filter((sDef: any) => sDef?.number !== "forwaranty").length > 0 && (
                                              <Typography variant='caption'>
                                                {
                                                  `[ ${lt?.serial_definition?.filter((sDef: any) => sDef?.number !== "forwaranty").map((sDef: any) => sDef?.number)?.join(',')} ]`
                                                }
                                              </Typography>
                                            )
                                          }
                                          {
                                            Array.isArray(lt?.serial_definition) && lt?.serial_definition?.length > 0 && lt?.serial_definition?.at(0)?.warrantyEndDate && (
                                              <Typography variant='caption'>
                                                {`Waranty end date - ${dayjs(lt?.serial_definition?.at(0)?.warrantyEndDate).format('DD/MM/YYYY')}`}
                                              </Typography>
                                            )
                                          }
                                        </Stack>
                                      </StyledTableCell>
                                      {
                                        hasLineItemImages && (
                                          <StyledTableCell align='center' sx={{ width: 60, minWidth: 60, p: 0.5 }}>
                                            {Array.isArray(lt?.attachment) && lt.attachment[0]?.url ? (
                                              <Box
                                                component="img"
                                                src={lt.attachment[0].url}
                                                alt={lt?.articleName || 'item image'}
                                                onClick={() => window.open(lt.attachment[0].url, '_blank')}
                                                sx={{
                                                  width: 48,
                                                  height: 48,
                                                  objectFit: 'contain',
                                                  borderRadius: 1,
                                                  border: `1px solid ${hairline}`,
                                                  backgroundColor: '#fff',
                                                  cursor: 'pointer',
                                                  display: 'block',
                                                  margin: '0 auto',
                                                }}
                                              />
                                            ) : (
                                              '-'
                                            )}
                                          </StyledTableCell>
                                        )
                                      }
                                      {
                                        !showOnlyGrandTotal && (
                                          <StyledTableCell align='center'>
                                            <Stack
                                              spacing={.2}
                                            >
                                              <Typography
                                                variant='caption'
                                              >
                                                {
                                                  Array.isArray(lt?.lineitemConversions) && lt?.lineitemConversions?.length > 0 ? `${lt?.lineitemConversions.map((q: any) => `${q.quantity} ${q.uomDescription.toLowerCase()}`).join(', ')} [${lt?.quantity} ${lt?.unit?.toLowerCase()}]` : `${lt?.quantity} ${lt?.unit?.toLowerCase()}`
                                                }
                                              </Typography>
                                              {
                                                lt?.conversion && (
                                                  <Typography
                                                    variant='caption'
                                                    textTransform={'lowercase'}
                                                  >
                                                    {
                                                      `[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]`
                                                    }
                                                  </Typography>
                                                )
                                              }
                                            </Stack>
                                          </StyledTableCell>
                                        )
                                      }
                                      {
                                        hasReferenceColumn && !showOnlyGrandTotal && (
                                          <StyledTableCell>
                                            {
                                              Array.isArray(lt?.referenced_info) && lt?.referenced_info?.length > 0 ? (
                                                <Stack direction={'row'} alignItems={'center'} spacing={.5}>
                                                  {
                                                    uniqueBy(lt?.referenced_info, (referenced: any) => referenced?.voucherDefCode)?.map((ref: any) => (
                                                      // <Typography variant='caption'>
                                                      //   {
                                                      //     `${referenced?.voucherDefName} [Consumed - ${referenced?.consumedQty}, Remaining - ${lt?.quantity - referenced?.consumedQty}]`
                                                      //   }
                                                      // </Typography>
                                                      <Typography variant='caption' key={ref?.code}>
                                                        {ref?.voucherDefName} [
                                                        <Typography component="span" variant="caption" sx={{ color: 'success.main' }}>
                                                          Consumed {ref?.consumedQty}
                                                        </Typography>
                                                        ,{' '}
                                                        <Typography component="span" variant="caption" sx={{ color: 'error.main' }}>
                                                          Remaining {(lt?.quantity - (ref?.consumedQty || 0) >= 0) ? lt?.quantity - (ref?.consumedQty || 0) : '-'}
                                                        </Typography>
                                                        ]
                                                      </Typography>
                                                    ))
                                                  }
                                                </Stack>
                                              ) :
                                                (
                                                  <span>-</span>
                                                )
                                            }
                                          </StyledTableCell>
                                        )
                                      }
                                      {
                                        !(printValues === 'None') && !showOnlyGrandTotal && (
                                          <StyledTableCell align='center'>{
                                            new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(lt?.unitAmt)
                                          }
                                          </StyledTableCell>
                                        )
                                      }
                                      {
                                        !(printValues === 'None') && !hideVatColumn && !showOnlyGrandTotal && (
                                          <StyledTableCell align='center'>{
                                            new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(lt?.taxAmount)
                                          }
                                          </StyledTableCell>
                                        )
                                      }
                                      {
                                        !(printValues === 'None') && (
                                          <StyledTableCell align='center'>{
                                            new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(hideVatColumn ? lt?.totalAmount : lt?.totalAmount + lt?.taxAmount)
                                          }
                                          </StyledTableCell>
                                        )
                                      }
                                      {
                                        documentAttachment?.voucher_data?.voucherDefinition === 264 && (
                                          <StyledTableCell>
                                            {
                                              lt?.queueNumber || '-'
                                            }
                                          </StyledTableCell>
                                        )
                                      }
                                      {enableLineitemRemoval && documentAttachment?.voucher_data?.voucherDefinition === 264 && documentAttachment?.voucher_data?.latestObj === 'OSD000000050' && (
                                        <StyledTableCell>
                                          <Tooltip title="Void item">
                                            <IconButton
                                              color='error'
                                              size='small'
                                              onClick={() => {
                                                setOpenVoidDialog(true)
                                                setVoidItem({
                                                  article: lt?.articleCode,
                                                  quantity: lt?.quantity,
                                                  unitAmt: lt?.unitAmt,
                                                  totalAmount: lt?.totalAmount,
                                                  lineitemCode: lt?.lineItemCode,
                                                  uom: lt?.uom,
                                                  name: lt?.articleName,
                                                })
                                              }}
                                            >
                                              <Block fontSize='small' />
                                            </IconButton>
                                          </Tooltip>
                                        </StyledTableCell>
                                      )}
                                    </StyledTableRow>
                                    {
                                      // for subsitution 
                                      Array.isArray(lt?.replacement_info) && lt?.replacement_info.length > 0 && (
                                        <>
                                          {
                                            lt?.replacement_info?.map((rLineitem: any) => (
                                              <StyledTableRow
                                                key={rLineitem?.code}
                                                sx={{
                                                  backgroundColor: '#feecec'
                                                }}
                                              >
                                                <StyledTableCell component="th" scope="row" align='right'>
                                                  {'sub'}
                                                </StyledTableCell>
                                                {
                                                  printArticleCode && (
                                                    <StyledTableCell />
                                                  )
                                                }
                                                <StyledTableCell align='right'>
                                                  <Stack spacing={.5}>
                                                    <Typography variant='caption'>
                                                      {rLineitem?.name}
                                                    </Typography>
                                                    {
                                                      Array.isArray(rLineitem?.serial_definition) && rLineitem?.serial_definition?.filter((sDef: any) => sDef?.number !== "forwaranty").length > 0 && (
                                                        <Typography variant='caption'>
                                                          {
                                                            `[ ${rLineitem?.serial_definition?.filter((sDef: any) => sDef?.number !== "forwaranty").map((sDef: any) => sDef?.number)?.join(',')} ]`
                                                          }
                                                        </Typography>
                                                      )
                                                    }
                                                  </Stack>
                                                </StyledTableCell>
                                                {
                                                  hasLineItemImages && (
                                                    <StyledTableCell align='center' sx={{ width: 60, minWidth: 60, p: 0.5 }}>
                                                      {Array.isArray(rLineitem?.attachment) && rLineitem.attachment[0]?.url ? (
                                                        <Box
                                                          component="img"
                                                          src={rLineitem.attachment[0].url}
                                                          alt={rLineitem?.name || 'sub item image'}
                                                          onClick={() => window.open(rLineitem.attachment[0].url, '_blank')}
                                                          sx={{
                                                            width: 48,
                                                            height: 48,
                                                            objectFit: 'contain',
                                                            borderRadius: 1,
                                                            border: `1px solid ${hairline}`,
                                                            backgroundColor: '#fff',
                                                            cursor: 'pointer',
                                                            display: 'block',
                                                            margin: '0 auto',
                                                          }}
                                                        />
                                                      ) : null}
                                                    </StyledTableCell>
                                                  )
                                                }
                                                <StyledTableCell align='center'>
                                                  <Stack
                                                    spacing={.2}
                                                  >
                                                    <Typography
                                                      variant='caption'
                                                    >
                                                      {`${rLineitem?.quantity} ${rLineitem?.unit?.toLowerCase()}`}
                                                    </Typography>
                                                    {
                                                      rLineitem?.conversion && (
                                                        <Typography
                                                          variant='caption'
                                                          textTransform={'lowercase'}
                                                        >
                                                          {
                                                            `[${rLineitem?.conversion?.balance} ${rLineitem?.conversion?.defaultUomDescription}]`
                                                          }
                                                        </Typography>
                                                      )
                                                    }
                                                  </Stack>
                                                </StyledTableCell>
                                                {
                                                  hasReferenceColumn && (
                                                    <StyledTableCell />
                                                  )
                                                }
                                                {
                                                  !(printValues === 'None') && (
                                                    <StyledTableCell align='center'>{
                                                      new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(rLineitem?.unitAmt)
                                                    }
                                                    </StyledTableCell>
                                                  )
                                                }
                                                {
                                                  !(printValues === 'None') && (
                                                    <StyledTableCell align='center'>{
                                                      new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(rLineitem?.taxAmount)
                                                    }
                                                    </StyledTableCell>
                                                  )
                                                }
                                                {
                                                  !(printValues === 'None') && (
                                                    <StyledTableCell align='center'>{
                                                      new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(rLineitem?.totalAmount + rLineitem?.taxAmount)
                                                    }
                                                    </StyledTableCell>
                                                  )
                                                }
                                              </StyledTableRow>
                                            ))
                                          }
                                        </>
                                      )
                                    }

                                  </React.Fragment>

                                ))}
                            </TableBody>
                          )
                      }
                    </Table>
                  </TableContainer>
                </>
              )
            }
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              alignItems={{ xs: 'stretch', sm: 'flex-start' }}
              justifyContent={'space-between'}
              spacing={{ xs: 1.5, sm: 0 }}
              sx={{
                '@media print': {
                  flexDirection: 'row',
                  alignItems: 'flex-start',
                },
              }}
            >
              <div>
                {
                  (printValues !== 'None' || showGrandTotalInfo) && documentAttachment?.voucher_data?.grandTotal > 0 && type === 'L' && (
                    <Box sx={{ mt: 1, width: { xs: '100%', sm: 300 } }}>
                      <Typography variant='caption' fontStyle={'italic'} fontWeight={'bold'} textTransform={'capitalize'} sx={{ overflowWrap: 'break-word' }}>
                        {convertToWords(documentAttachment?.voucher_data?.grandTotal)} only
                      </Typography>
                    </Box>
                  )
                }
              </div>
              {
                type === 'L' && (
                  <Box sx={{ mt: { xs: 0, sm: 1 }, width: { xs: '100%', sm: 'auto' }, alignSelf: { xs: 'stretch', sm: 'flex-end' } }}>
                    <Stack
                      spacing={2}
                    >
                      <Table size='small' sx={{ width: { xs: '100%', sm: 'auto' } }}>
                        <TableBody>
                          {
                            (printValues !== 'None' || showGrandTotalInfo) && !showOnlyGrandTotal && (
                              <StyledTableRow>
                                <StyledTableCell colSpan={2}>Subtotal</StyledTableCell>
                                <StyledTableCell>
                                  {
                                    formatToBirr(documentAttachment?.voucher_value_data?.subTotal)
                                  }
                                </StyledTableCell>
                              </StyledTableRow>
                            )
                          }
                          {
                            (printValues !== 'None' || showGrandTotalInfo) && !showOnlyGrandTotal && (
                              <>
                                {
                                  documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType !== 6)?.map((tax: any) => (
                                    <StyledTableRow key={tax?.taxType}>
                                      <StyledTableCell>
                                        {
                                          `Tax [${TaxEnums[tax?.taxType as 1 | 2 | 3 | 4]}%]`
                                        }
                                      </StyledTableCell>

                                      <StyledTableCell>
                                        {
                                          (documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType !== 6)?.length > 1 || documentAttachment?.voucher_value_data?.discount > 0) ? formatToBirr(tax?.taxableAmount) : ''
                                        }
                                      </StyledTableCell>

                                      <StyledTableCell >
                                        {
                                          formatToBirr(tax?.taxAmount)

                                        }
                                      </StyledTableCell>
                                    </StyledTableRow>
                                  ))
                                }
                              </>
                            )
                          }
                          {
                            (printValues !== 'None' || showGrandTotalInfo) && documentAttachment?.voucher_value_data?.discount > 0 && (
                              <StyledTableRow>
                                <StyledTableCell colSpan={2}>Total</StyledTableCell>
                                <StyledTableCell>
                                  {
                                    formatToBirr(documentAttachment?.voucher_value_data?.discount + documentAttachment?.voucher_data?.grandTotal)
                                  }
                                </StyledTableCell>
                              </StyledTableRow>
                            )
                          }
                          {
                            (printValues !== 'None' || showGrandTotalInfo) && documentAttachment?.voucher_value_data?.discount > 0 && (
                              <StyledTableRow>
                                <StyledTableCell colSpan={2}>Discount</StyledTableCell>
                                <StyledTableCell>
                                  {
                                    formatToBirr(documentAttachment?.voucher_value_data?.discount)
                                  }
                                </StyledTableCell>
                              </StyledTableRow>
                            )
                          }
                          {
                            (printValues !== 'None' || showGrandTotalInfo) && (
                              <StyledTableRow
                                sx={{
                                  backgroundColor: copper,
                                  '& .MuiTableCell-root': {
                                    color: '#fff',
                                    fontWeight: 800,
                                    borderColor: copper,
                                    backgroundColor: copper,
                                    fontSize: 13.5,
                                  }
                                }}
                              >
                                <StyledTableCell>
                                  {documentAttachment?.voucher_value_data?.discount > 0 ? `Net Total` : `Total`}
                                </StyledTableCell>
                                <StyledTableCell />
                                <StyledTableCell>
                                  {
                                    formatToBirr(documentAttachment?.voucher_data?.grandTotal)
                                  }
                                </StyledTableCell>
                              </StyledTableRow>
                            )
                          }

                        </TableBody>
                      </Table>
                      {
                        (Zamount && DepositAmount) && (
                          <Stack
                            direction={'row'}
                            alignItems={'center'}
                            spacing={1}
                            sx={{
                              backgroundColor: 'var(--doc-table-header)',
                              border: `1px dashed ${copper}`,
                              p: .5
                            }}
                          >
                            <Typography variant='body2'>
                              {
                                `GT - Z =  ${(documentAttachment?.voucher_data?.grandTotal - Number(Zamount)).toFixed(3)}`
                              }
                            </Typography>
                            <Typography variant='body2'>
                              {
                                `GT - Deposit =  ${(documentAttachment?.voucher_data?.grandTotal - Number(DepositAmount)).toFixed(3)}`
                              }
                            </Typography>
                          </Stack>
                        )
                      }

                    </Stack>
                  </Box>
                )
              }
            </Stack>
            {
              (Array.isArray(documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType === 6)) && documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType === 6)?.length > 0) && printValues !== 'None' && (
                <Stack
                  sx={{
                    my: 2,
                    width: { xs: '100%', sm: 300 },
                  }}
                >
                  <Grid
                    container
                    spacing={1}
                  >
                    <Grid
                      item
                      xs={12}
                      sm={6}
                    >
                      <Typography
                        fontWeight={'bold'}
                      >
                        Withhold Amount
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      sm={6}
                    >
                      <Typography
                        fontWeight={'bold'}
                      >
                        {
                          formatToBirr(documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType === 6)?.at(0)?.taxAmount)
                        }
                      </Typography>
                    </Grid>
                  </Grid>
                  <Grid
                    container
                    spacing={1}
                  >
                    <Grid
                      item
                      xs={12}
                      sm={6}
                    >
                      <Typography
                        fontWeight={'bold'}
                      >
                        Net Payment
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      xs={12}
                      sm={6}
                    >
                      <Typography
                        fontWeight={'bold'}
                      >
                        {
                          formatToBirr((documentAttachment?.voucher_data?.grandTotal) - (documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType === 6)?.at(0)?.taxAmount))
                        }
                      </Typography>
                    </Grid>
                  </Grid>

                </Stack>
              )
            }
            {
              (() => {
                const validPaymentInfo = Array.isArray(documentAttachment?.payment_info)
                  ? documentAttachment.payment_info.filter(
                      (info: any) =>
                        String(info?.description ?? '').trim() !== '' ||
                        (info?.amount !== undefined && info?.amount !== null && String(info.amount).trim() !== ''),
                    )
                  : []
                if (validPaymentInfo.length === 0) return null
                return (
                <Box
                  sx={{
                    alignSelf: { xs: 'stretch', sm: 'flex-end' },
                    minWidth: { xs: '100%', sm: 260 },
                    mt: 2,
                    p: 1.25,
                    backgroundColor: ivory,
                    border: `1px solid ${hairline}`,
                    borderLeft: `3px solid ${copper}`,
                    borderRadius: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: 1.3,
                      textTransform: 'uppercase',
                      color: copperDark,
                      mb: 0.6,
                      pb: 0.4,
                      borderBottom: `1px dashed ${hairline}`,
                    }}
                  >
                    Payment Methods
                  </Typography>
                  <Stack spacing={0.4}>
                    {validPaymentInfo.map((paymentInfo: any) => (
                      <Stack
                        key={paymentInfo?.description}
                        direction='row'
                        justifyContent='space-between'
                        alignItems='baseline'
                        spacing={2}
                      >
                        <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: ink }}>
                          {paymentInfo?.description}
                          {paymentInfo?.depositRef && (
                            <Typography component='span' sx={{ fontSize: 11, color: copperDark, ml: 0.5 }}>
                              {`(${paymentInfo?.depositRef})`}
                            </Typography>
                          )}
                        </Typography>
                        <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: ink, fontVariantNumeric: 'tabular-nums' }}>
                          {formatToBirr(paymentInfo?.amount)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                  {paymentDate && (
                    <Typography
                      sx={{
                        display: 'block',
                        mt: 0.6,
                        pt: 0.4,
                        borderTop: `1px dashed ${hairline}`,
                        fontSize: 11,
                        color: copperDark,
                        fontWeight: 600,
                      }}
                    >
                      {`Payment Date : ${dayjs(paymentDate?.date).format('YYYY-MM-DD')}`}
                    </Typography>
                  )}
                </Box>
                )
              })()
            }
          </Stack>
          {
            (() => {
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
              <Box
                sx={{
                  mt: 3,
                  p: 1.5,
                  backgroundColor: paper,
                  border: `1px dashed ${copper}`,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  columnGap: 2,
                  rowGap: 1,
                }}
              >
                {
                  validDateExtensions.map((dateExtension: any) => (
                    <DocumentMetaRow key={dateExtension?.code} label={dateExtension?.name || dateExtension?.description}>
                      {
                        dateExtension?.selection_value
                          ? `${dateExtension?.selection_value} ${dateExtension?.selection_value_type}`
                          : dayjs(dateExtension?.date).format('YYYY-MM-DD HH:mm:ss.SSS')
                      }
                    </DocumentMetaRow>
                  ))
                }
              </Box>
              )
            })()
          }
          {
            (() => {
              const validTerms = Array.isArray(documentAttachment?.voucher_term)
                ? documentAttachment.voucher_term.filter(
                    (term: any) =>
                      String(term?.description ?? '').trim() !== '' &&
                      String(term?.value ?? '').trim() !== '',
                  )
                : []
              const hasValidExpiration = Boolean(documentExpirationDate?.date && dayjs(documentExpirationDate.date).isValid())
              if (validTerms.length === 0 && !hasValidExpiration) return null
              return (
              <Box sx={{
                mt: 3,
                pt: 2,
                borderTop: `1px solid ${hairline}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5
              }}>
                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: 1.8,
                    color: copper,
                  }}
                >
                  TERMS
                </Typography>
                <Stack>
                  {
                    hasValidExpiration && (
                      <Typography variant='body2' sx={{ color: ink }}>
                        {
                          `Terms of Validity : ${dayjs(documentExpirationDate?.date).from(dayjs(documentAttachment?.voucher_data?.IssuedDate))}`
                        }
                      </Typography>
                    )
                  }
                  {
                    validTerms.map((term: any) => (
                      <Typography variant='body2' key={term.description} sx={{ color: ink }}>
                        {
                          `${term?.description} : ${term?.value}`
                        }
                      </Typography>
                    ))
                  }
                </Stack>
                <Stack
                  spacing={.5}
                >
                  <Typography variant='body2' sx={{ color: 'var(--doc-muted)', fontStyle: 'italic' }}>
                    Please don't hesitate to contact us if you have any questions about the terms stated above.
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: copperDark }}>
                    Best regards
                  </Typography>
                </Stack>
              </Box>
              )
            })()
          }
          {
            String(documentAttachment?.voucher_note_data?.note ?? '').trim().length > 0 && (
              <Box
                sx={{
                  mt: 2.5,
                  p: 1.5,
                  backgroundColor: paper,
                  borderLeft: `4px solid ${copper}`,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: 1.8,
                    color: copper,
                    mb: 0.5,
                  }}
                >
                  NOTE
                </Typography>
                <Typography variant='body2' sx={{ color: ink }}>
                  {
                    documentAttachment?.voucher_note_data?.note
                  }
                </Typography>
              </Box>
            )
          }
          {
            totalItems && totalItems > 0 ? (
              <Box
                sx={{
                  mt: 2,
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Typography
                  sx={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: 1.4,
                    textTransform: 'uppercase',
                    color: copper,
                  }}
                >
                  Total items
                </Typography>
                <Typography sx={{ fontSize: 13, fontWeight: 700, color: ink }}>
                  {totalItems}
                </Typography>
              </Box>
            ) : null
          }

        </Box>
      </Box>
      {
        openVoidDialog && voidItem && (
          <VoidCredentialDialog
            open={openVoidDialog}
            handleClose={handleVoidDialogClose}
            item={voidItem}
            orderCode={documentAttachment?.voucher_data?.code as string}
          />
        )
      }
    </>
  )

})
export default PreviewBody