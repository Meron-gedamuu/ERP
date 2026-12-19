import * as React from 'react'
import { useContext } from 'react'
import {
  Autocomplete,
  Box,
  Button,
  Grid,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material'
import { tableCellClasses } from '@mui/material/TableCell'
import { styled as styled2 } from '@mui/material/styles'
import styled from '@emotion/styled'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { Block } from '@mui/icons-material'
import getBrandingDetails from '../../../../../api/settings/branding/getBrandingDetails'
import useReactRouterQuery from '../../../../../Utils/hooks/useQuery'
import { sampleDocuments } from '../../../../../Utils/sampleDocuments'
import { BranchContext } from '../../../../context/branchContext'
import groupByName from '../../../../../Utils/groupDocumentExtns'
import groupLineItemDataByShippingPlace from '../../../../../Utils/groupLineitemsByShippingPlace'
import uniqueBy from '../../../../../Utils/uniqueBy'
import convertToWords from '../../../../../Utils/towords'
import formatToBirr from '../../../../../Utils/formatInBirr'
import TaxEnums from '../../../../../Utils/taxEnums'
import VoidCredentialDialog from '../../../voidCredentialDialog'
import { getDocumentPalette } from '../../documentBrandColors'
import type { IPreviewBodyProps } from './types'

dayjs.extend(relativeTime)

export const ink = 'var(--doc-text)'
export const copper = 'var(--doc-primary)'
export const copperDark = 'var(--doc-primary-dark)'
export const secondary = 'var(--doc-secondary)'
export const muted = 'var(--doc-muted)'
export const ivory = 'var(--doc-ivory)'
export const paper = 'var(--doc-paper)'
export const hairline = 'var(--doc-hairline)'
export const onPrimary = 'var(--doc-on-primary)'
export const tableHeaderBg = 'var(--doc-table-header)'

export const CategoryFilter = styled.footer`
  align-self: flex-end;
  background: ${ivory};
  @media print {
    display: none;
  }
`

export function isValidDocumentNumber(value: any): boolean {
  if (value === null || value === undefined) return false
  const str = String(value).trim()
  if (!str) return false
  const lower = str.toLowerCase()
  return lower !== 'null' && lower !== 'undefined' && lower !== 'n/a' && lower !== 'none'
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

export function addressFieldSpan(fields: { value: string }[], index: number) {
  const row = fields.slice(Math.floor(index / 3) * 3, Math.floor(index / 3) * 3 + 3)
  const pos = index % 3
  if (row.length === 3) return 1
  if (row.length === 1) return 3
  const long = row.map((field) => addressValueIsLong(field.value))
  if (long.filter(Boolean).length === 1) return long[pos] ? 2 : 1
  return 1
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

export function formatLineAmount(value?: number) {
  if (value === undefined || value === null || Number.isNaN(Number(value))) return ''
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 }).format(Number(value))
}

export function usePreviewBodyData(props: IPreviewBodyProps) {
  const {
    documentAttachment,
    companyInfo,
    category,
    hideItemSpecification,
    targetCharacterToHideItemSpecification,
  } = props

  const userLoggedIn = typeof localStorage !== 'undefined' ? localStorage.getItem('code') : null
  const categoryCodes = category?.map((c: any) => c?.code)

  const { data: brandingDetails } = useQuery({
    queryKey: ['get_branding_detail'],
    queryFn: () => getBrandingDetails(),
    staleTime: Infinity,
    enabled: Boolean(userLoggedIn),
  })

  const palette = getDocumentPalette(brandingDetails)
  const Zamount = documentAttachment?.voucher_extension_transaction_data?.find((ext: any) => ext?.name === 'Z')?.number
  const DepositAmount = documentAttachment?.voucher_extension_transaction_data?.find((ext: any) => ext?.name === 'Deposit')?.number
  const documentExpirationDate = documentAttachment?.date_extension?.find((dateValue: any) => dateValue?.description === 'Valid Untill')
  const paymentDate = documentAttachment?.date_extension?.find((dateValue: any) => dateValue?.description === 'Payment Date')

  const query = useReactRouterQuery()
  const binCardItem = query?.get('binCardItem')
  const [searchParams, setSearchParams] = useSearchParams()
  const params = new URLSearchParams(searchParams.toString())

  const addSearchParam = (name: string, value: string) => {
    params.set(name, value)
    setSearchParams(params)
  }

  const previlagedDocumentCodes = sampleDocuments?.map((sample: any) => sample?.voucherDef)
  const { activeBranch } = useContext(BranchContext)

  const isEmbaskuDomain =
    typeof window !== 'undefined' &&
    [
      '72.62.21.78',
      '153.92.209.128',
      'app.endurancealuminum.cloud',
      'endurance.technotrendset.net',
      'test.4loopes.com',
      'endurance.4loop.tech',
    ].includes(window.location.hostname)

  const isEmbasku =
    (activeBranch === 'OUD100007990' ||
      activeBranch === 'OUD100007984' ||
      activeBranch === 'OUD100007985' ||
      activeBranch === 'OUD100007836') &&
    isEmbaskuDomain

  const [categories, setCategories] = React.useState<{ code: string; name: string }[]>([])
  const [lineItems, setLineItems] = React.useState<any[]>([])
  const [showMoreReferedBy, setShowMoreReferredBy] = React.useState(false)
  const [openVoidDialog, setOpenVoidDialog] = React.useState(false)
  const [voidItem, setVoidItem] = React.useState<{
    article: string
    quantity: number
    unitAmt: number
    totalAmount: number
    lineitemCode: string
    uom: string
    name: string
  } | null>(null)

  const handleVoidDialogClose = () => {
    setOpenVoidDialog(false)
    setVoidItem(null)
  }

  React.useEffect(() => {
    if (documentAttachment?.line_item_data?.length > 0) {
      const cats = documentAttachment?.line_item_data?.map((lineitem: any) => ({
        code: lineitem?.preference,
        name: lineitem?.preferenceName,
      }))
      const uniqueCats: any[] = Array.from(new Map(cats?.map((c: any) => [c.code, c])).values())
      setCategories(uniqueCats)

      let processedLineItems = documentAttachment?.line_item_data
      if (hideItemSpecification && targetCharacterToHideItemSpecification) {
        processedLineItems = processedLineItems.map((item: any) => {
          let articleName = item?.articleName
          if (articleName) {
            const index = articleName.indexOf(targetCharacterToHideItemSpecification)
            if (index !== -1) {
              articleName = articleName.substring(0, index)
            }
          }
          return {
            ...item,
            articleName,
          }
        })
      }
      setLineItems(processedLineItems)

      if (Array.isArray(documentAttachment?.referedBy) && [...new Set(documentAttachment?.referedBy)]?.length > 3) {
        setShowMoreReferredBy(true)
      }
    }
  }, [documentAttachment, hideItemSpecification, targetCharacterToHideItemSpecification])

  const effectiveLineItems = lineItems?.length > 0 ? lineItems : documentAttachment?.line_item_data || []
  const displayedLineItems = effectiveLineItems?.filter((lt: any) =>
    category.length === 0 ? true : categoryCodes?.includes(lt?.preference),
  )
  const hasLineItemImages = Boolean(
    displayedLineItems?.some((lt: any) => Array.isArray(lt?.attachment) && Boolean(lt.attachment[0]?.url)),
  )

  const companyName = isEmbasku ? 'Embaksu Trading plc' : companyInfo?.name
  const companyTin = isEmbasku ? '0043267334' : companyInfo?.TIN
  const companyAddress = companyInfo?.cityAddress || 'Addis Ababa, Ethiopia'

  return {
    brandingDetails,
    palette,
    Zamount,
    DepositAmount,
    documentExpirationDate,
    paymentDate,
    binCardItem,
    addSearchParam,
    previlagedDocumentCodes,
    isEmbasku,
    companyName,
    companyTin,
    companyAddress,
    categories,
    categoryCodes,
    lineItems: effectiveLineItems,
    displayedLineItems,
    hasLineItemImages,
    showMoreReferedBy,
    setShowMoreReferredBy,
    openVoidDialog,
    setOpenVoidDialog,
    voidItem,
    setVoidItem,
    handleVoidDialogClose,
  }
}

export function DocumentMetaRow({
  label,
  children,
  labelColor = copperDark,
  compact = false,
}: {
  label: string
  children?: React.ReactNode
  labelColor?: string
  compact?: boolean
}) {
  if (children === undefined || children === null || children === false || children === '') return null
  return (
    <Box>
      <Typography
        sx={{
          fontSize: compact ? 9 : 10,
          letterSpacing: compact ? 0.9 : 1.3,
          textTransform: 'uppercase',
          color: labelColor,
          fontWeight: 700,
          lineHeight: 1.2,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: compact ? 11.5 : 13.5,
          fontWeight: 600,
          color: ink,
          lineHeight: 1.3,
        }}
      >
        {children}
      </Typography>
    </Box>
  )
}

export function LineItemDescription({
  item,
  showItemCodeInsteadOfName,
  compact = false,
}: {
  item: any
  showItemCodeInsteadOfName?: boolean
  compact?: boolean
}) {
  const variants = Array.isArray(item?.package_info)
    ? item.package_info.filter((packInfo: any) => !packInfo?.is_base_item)
    : []
  const serials = Array.isArray(item?.serial_definition)
    ? item.serial_definition.filter((sDef: any) => sDef?.number !== 'forwaranty')
    : []
  const warrantyEnd = item?.serial_definition?.at?.(0)?.warrantyEndDate
  const fontSize = compact ? 11 : 12
  return (
    <Stack spacing={compact ? 0.2 : 0.45}>
      <Typography
        variant="caption"
        fontWeight={variants.length > 0 ? 'bold' : 'normal'}
        sx={{ color: ink, fontSize }}
      >
        {showItemCodeInsteadOfName ? item?.articleCode : item?.remark || item?.articleName || item?.name}
      </Typography>
      {variants.map((variation: any) => (
        <Typography variant="caption" key={variation.id} sx={{ color: ink, ml: 1, fontSize }}>
          {`${variation.variation_description} - ${variation.name}`}
        </Typography>
      ))}
      {serials.length > 0 && (
        <Typography variant="caption" sx={{ color: muted, fontSize: fontSize - 0.5 }}>
          {`[ ${serials.map((sDef: any) => sDef?.number).join(', ')} ]`}
        </Typography>
      )}
      {warrantyEnd && (
        <Typography variant="caption" sx={{ color: muted, fontSize: fontSize - 0.5 }}>
          {`Warranty end date - ${dayjs(warrantyEnd).format('DD/MM/YYYY')}`}
        </Typography>
      )}
    </Stack>
  )
}

function LineItemAmountCell({ label, value }: { label: string; value?: React.ReactNode }) {
  if (value === undefined || value === null || value === false || value === '') return null
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: 1,
          textTransform: 'uppercase',
          color: copperDark,
          mb: 0.15,
        }}
      >
        {label}
      </Typography>
      {typeof value === 'string' || typeof value === 'number' ? (
        <Typography variant="caption" sx={{ color: ink, display: 'block' }}>
          {value}
        </Typography>
      ) : (
        value
      )}
    </Box>
  )
}

export function LineItemCard({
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
          <Typography variant="caption" sx={{ color: ink }}>
            {quantityLabel}
          </Typography>
          <Typography variant="caption" textTransform="lowercase" sx={{ color: ink }}>
            {conversionLabel}
          </Typography>
        </Stack>
      ) : (
        quantityLabel
      ),
    },
    printValues !== 'None' && !showOnlyGrandTotal && { label: 'Unit', value: formatLineAmount(item?.unitAmt) },
    printValues !== 'None' && !hideVatColumn && !showOnlyGrandTotal && { label: 'Tax', value: formatLineAmount(item?.taxAmount) },
    printValues !== 'None' && {
      label: 'Total',
      value: formatLineAmount(hideVatColumn ? item?.totalAmount : Number(item?.totalAmount || 0) + Number(item?.taxAmount || 0)),
    },
  ].filter(Boolean) as { label: string; value: React.ReactNode }[]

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
            color: isAlert ? '#fff' : onPrimary,
            fontSize: isSubstitution ? 8 : 10,
            fontWeight: 700,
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
                <Typography variant="caption" sx={{ color: ink, display: 'block', mb: 0.15 }}>
                  {item.articleCode}
                </Typography>
              )}
              <LineItemDescription item={item} showItemCodeInsteadOfName={showItemCodeInsteadOfName} />
            </Box>
            {onVoid && (
              <Tooltip title="Void item">
                <IconButton color="error" size="small" onClick={onVoid} sx={{ mt: -0.5, mr: -0.5 }}>
                  <Block fontSize="small" />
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
                backgroundColor: isAlert ? 'rgba(255,255,255,0.55)' : tableHeaderBg,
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
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: 1,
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
            <Typography variant="caption" sx={{ mt: 0.6, color: ink, display: 'block' }}>
              Queue #{item?.queueNumber || '-'}
            </Typography>
          )}
        </Box>
      </Stack>
    </Box>
  )
}

export function PreviewReferencesSection({
  documentAttachment,
  showAncestorReference,
  previlagedDocumentCodes,
  addSearchParam,
  showMoreReferedBy,
  setShowMoreReferredBy,
  compact = false,
}: {
  documentAttachment: any
  showAncestorReference?: boolean
  previlagedDocumentCodes: any[]
  addSearchParam: (k: string, v: string) => void
  showMoreReferedBy: boolean
  setShowMoreReferredBy: React.Dispatch<React.SetStateAction<boolean>>
  compact?: boolean
}) {
  if (!documentAttachment?.referening?.length && !documentAttachment?.referedBy?.length) return null
  return (
    <Stack spacing={compact ? 0.25 : 0.5}>
      {documentAttachment?.referening?.length > 0 && (
        <Box>
          <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
            <Typography variant={compact ? 'caption' : 'body2'} fontWeight="bold">
              References:
            </Typography>
            <Stack direction="row" alignItems="center" gap={0.5} flexWrap="wrap">
              {[...new Set(documentAttachment?.referening)]?.map((ref: any) => (
                <Stack direction="row" alignItems="center" spacing={1} key={ref?.code as string}>
                  <Typography
                    variant={compact ? 'caption' : 'body2'}
                    sx={{
                      cursor: 'pointer',
                      color: copper,
                      textDecoration: 'underline',
                      textUnderlineOffset: '3px',
                    }}
                    onClick={() => {
                      if (previlagedDocumentCodes?.includes(String(ref?.referredVoucherDefn))) {
                        addSearchParam('selectedDocument', ref?.code)
                        addSearchParam('type', ref?.isLineitem ? 'L' : 'NL')
                      }
                    }}
                  >
                    {`${ref?.code}`}
                  </Typography>
                  {showAncestorReference &&
                    Array.isArray(ref?.ancestors) &&
                    ref?.ancestors.length > 0 &&
                    ref.ancestors.map((ancestor: any) => (
                      <Stack key={ancestor?.ancestor as string} direction="row" alignItems="center" spacing={0.5}>
                        <Typography variant={compact ? 'caption' : 'body2'}>
                          {`${ancestor?.ancestorVoucherDefinitionName}#`}
                        </Typography>
                        <Typography
                          variant={compact ? 'caption' : 'body2'}
                          sx={{ cursor: 'pointer', color: copper, textDecoration: 'underline' }}
                          onClick={() => {
                            if (previlagedDocumentCodes?.includes(String(ancestor?.ancestorVoucherDefinition))) {
                              addSearchParam('selectedDocument', ancestor?.ancestor)
                              addSearchParam('type', 'L')
                            }
                          }}
                        >
                          {`${ancestor?.ancestor}`}
                        </Typography>
                      </Stack>
                    ))}
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Box>
      )}
      {documentAttachment?.referedBy?.length > 0 && (
        <Stack direction="row" alignItems="center" gap={0.5} sx={{ flexWrap: 'wrap' }}>
          <Typography variant={compact ? 'caption' : 'body2'} fontWeight="bold">
            Referred by :
          </Typography>
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
            {[...new Set(documentAttachment?.referedBy)]
              ?.slice(0, !showMoreReferedBy ? [...new Set(documentAttachment?.referedBy)]?.length : 3)
              ?.map((ref: any) => (
                <Typography
                  key={ref?.code as string}
                  variant={compact ? 'caption' : 'body2'}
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
                  {`${ref?.code}, `}
                </Typography>
              ))}
            {[...new Set(documentAttachment?.referedBy)]?.length > 3 && (
              <Button size="small" variant="text" onClick={() => setShowMoreReferredBy(!showMoreReferedBy)}>
                {!showMoreReferedBy ? 'Show Less' : `+${[...new Set(documentAttachment?.referedBy)]?.length - 3} More`}
              </Button>
            )}
          </Stack>
        </Stack>
      )}
    </Stack>
  )
}

export function PreviewCategoryFilter({
  categories,
  category,
  setCategory,
  categoryInputValue,
  setCategoryInputValue,
}: {
  categories: any[]
  category: any[]
  setCategory: React.Dispatch<React.SetStateAction<any[]>>
  categoryInputValue: string
  setCategoryInputValue: React.Dispatch<React.SetStateAction<string>>
}) {
  if (categories.length <= 1) return null
  return (
    <CategoryFilter>
      <Autocomplete
        value={category}
        onChange={(_e: any, newValue: any) => setCategory(newValue)}
        inputValue={categoryInputValue}
        onInputChange={(_e: any, newValue: any) => setCategoryInputValue(newValue)}
        options={categories}
        multiple
        getOptionLabel={(option: any) => option?.name}
        renderInput={(params) => <TextField {...params} label="Category" />}
        size="small"
        sx={{ width: { xs: '100%', sm: 300 } }}
      />
    </CategoryFilter>
  )
}

export interface PreviewTableStyleOptions {
  containerSx?: any
  tableSx?: any
  headCellSx?: any
  bodyCellSx?: any
  groupRowSx?: any
  striped?: boolean
  compact?: boolean
  headerBarBg?: string
  headerBarColor?: string
}

export const DefaultStyledCell = styled2(TableCell)(() => ({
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
}))

export function PreviewLineItemsBlock({
  props,
  data,
  tableStyle = {},
}: {
  props: IPreviewBodyProps
  data: ReturnType<typeof usePreviewBodyData>
  tableStyle?: PreviewTableStyleOptions
}) {
  const {
    printValues,
    documentAttachment,
    hideVatColumn,
    category,
    categoryInputValue,
    setCategoryInputValue,
    setCategory,
    type,
    hasReferenceColumn,
    shipmentGroupedLineitemDisplay,
    enableLineitemRemoval,
    showItemCodeInsteadOfName,
    showOnlyGrandTotal,
    printArticleCode,
  } = props

  const {
    categories,
    displayedLineItems,
    hasLineItemImages,
    binCardItem,
    setOpenVoidDialog,
    setVoidItem,
  } = data

  const compact = Boolean(tableStyle.compact)

  if (type === 'NL') {
    return (
      <Box sx={{ mt: compact ? 1 : 2 }}>
        {typeof documentAttachment?.voucher_data?.grandTotal === 'number' && (
          <>
            <Typography sx={{ fontSize: compact ? 12 : 14 }}>
              {`Sum of Birr : ${documentAttachment?.voucher_data?.grandTotal}`}
            </Typography>
            <Typography fontStyle="italic" textTransform="capitalize" sx={{ fontSize: compact ? 12 : 14 }}>
              {`In Words : ${convertToWords(documentAttachment?.voucher_data?.grandTotal)}`}
            </Typography>
          </>
        )}
      </Box>
    )
  }

  const headSx = {
    ...(tableStyle.headCellSx || {}),
  }
  const bodySx = {
    ...(tableStyle.bodyCellSx || {}),
  }

  const renderQty = (lt: any, overrideQty?: number) => {
    if (overrideQty !== undefined) {
      return (
        <Stack spacing={0.2}>
          <Typography variant="caption" sx={{ fontSize: compact ? 11 : 12 }}>
            {`${overrideQty} ${lt.unit?.toLowerCase()}`}
          </Typography>
          {lt?.conversion && (
            <Typography variant="caption" textTransform="lowercase" sx={{ fontSize: compact ? 10.5 : 11.5 }}>
              {`[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]`}
            </Typography>
          )}
        </Stack>
      )
    }
    return (
      <Stack spacing={0.2}>
        <Typography variant="caption" sx={{ fontSize: compact ? 11 : 12 }}>
          {Array.isArray(lt?.lineitemConversions) && lt?.lineitemConversions?.length > 0
            ? `${lt?.lineitemConversions.map((q: any) => `${q.quantity} ${q.uomDescription.toLowerCase()}`).join(', ')} [${lt?.quantity} ${lt?.unit?.toLowerCase()}]`
            : `${lt?.quantity} ${lt?.unit?.toLowerCase()}`}
        </Typography>
        {lt?.conversion && (
          <Typography variant="caption" textTransform="lowercase" sx={{ fontSize: compact ? 10.5 : 11.5 }}>
            {`[${lt?.conversion?.balance} ${lt?.conversion?.defaultUomDescription}]`}
          </Typography>
        )}
      </Stack>
    )
  }

  return (
    <>
      <PreviewCategoryFilter
        categories={categories}
        category={category}
        setCategory={setCategory}
        categoryInputValue={categoryInputValue}
        setCategoryInputValue={setCategoryInputValue}
      />
      {category.length > 0 && (
        <Typography variant="body2">{category?.map((c: any) => c?.name).join(', ')} Items :</Typography>
      )}

      {/* Mobile Cards */}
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
            backgroundColor: tableStyle.headerBarBg || copper,
            color: tableStyle.headerBarColor || onPrimary,
          }}
        >
          <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.1, textTransform: 'uppercase' }}>
            Items
          </Typography>
          <Typography sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 0.8 }}>
            {displayedLineItems?.length || 0}
          </Typography>
        </Box>
        {shipmentGroupedLineitemDisplay
          ? Object.entries(groupLineItemDataByShippingPlace(displayedLineItems)).map(([key, group]) => (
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
                    <Box key={`${lt.lineItemCode}-${index}`} sx={{ borderTop: index === 0 ? 'none' : `1px solid ${hairline}` }}>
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
                        highlight={lt?.substitutionType === 'removed' ? 'removed' : binCardItem === lt?.articleCode ? 'bincard' : undefined}
                        referenceContent={
                          Array.isArray(lt?.referenced_info) && lt.referenced_info.length > 0 ? (
                            <Stack spacing={0.25} alignItems="flex-end">
                              {lt.referenced_info
                                .filter((ref: any) => (group.code ? ref?.shippingBranch === group.code : true))
                                .map((ref: any) => (
                                  <Typography key={ref?.code} sx={{ fontSize: 12, fontWeight: 600, color: ink, textAlign: 'right' }}>
                                    {ref?.voucherDefName} · consumed{' '}
                                    {ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty}, remaining{' '}
                                    {quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0) >= 0
                                      ? quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0)
                                      : '-'}
                                  </Typography>
                                ))}
                            </Stack>
                          ) : null
                        }
                      />
                      {Array.isArray(lt?.replacement_info) &&
                        lt.replacement_info.map((rLineitem: any) => (
                          <Box key={rLineitem?.code} sx={{ borderTop: `1px dashed ${hairline}` }}>
                            <LineItemCard
                              index="sub"
                              item={{ ...rLineitem, articleName: rLineitem?.name }}
                              quantityLabel={`${rLineitem?.quantity} ${String(rLineitem?.unit || '').toLowerCase()}`}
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
          : displayedLineItems?.map((lt: any, index: number) => (
              <Box key={lt?.lineItemCode || index} sx={{ borderTop: index === 0 ? 'none' : `1px solid ${hairline}` }}>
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
                  highlight={lt?.substitutionType === 'removed' ? 'removed' : binCardItem === lt?.articleCode ? 'bincard' : undefined}
                  onVoid={
                    enableLineitemRemoval &&
                    documentAttachment?.voucher_data?.voucherDefinition === 264 &&
                    documentAttachment?.voucher_data?.latestObj === 'OSD000000050'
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
                    Array.isArray(lt?.referenced_info) && lt.referenced_info.length > 0 ? (
                      <Stack spacing={0.25} alignItems="flex-end">
                        {uniqueBy(lt?.referenced_info, (referenced: any) => referenced?.voucherDefCode)?.map((ref: any) => (
                          <Typography key={ref?.code} sx={{ fontSize: 12, fontWeight: 600, color: ink, textAlign: 'right' }}>
                            {ref?.voucherDefName} · consumed {ref?.consumedQty}, remaining{' '}
                            {lt?.quantity - (ref?.consumedQty || 0) >= 0 ? lt?.quantity - (ref?.consumedQty || 0) : '-'}
                          </Typography>
                        ))}
                      </Stack>
                    ) : null
                  }
                />
                {Array.isArray(lt?.replacement_info) &&
                  lt.replacement_info.map((rLineitem: any) => (
                    <Box key={rLineitem?.code} sx={{ borderTop: `1px dashed ${hairline}` }}>
                      <LineItemCard
                        index="sub"
                        item={{ ...rLineitem, articleName: rLineitem?.name }}
                        quantityLabel={`${rLineitem?.quantity} ${String(rLineitem?.unit || '').toLowerCase()}`}
                        conversionLabel={
                          rLineitem?.conversion
                            ? `[${rLineitem?.conversion?.balance} ${rLineitem?.conversion?.defaultUomDescription}]`
                            : undefined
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

      {/* Desktop / Print Table */}
      <TableContainer
        sx={{
          display: { xs: 'none', sm: 'block' },
          width: '100%',
          maxWidth: '100%',
          mt: compact ? 0.5 : 1,
          backgroundColor: paper,
          border: `1px solid ${hairline}`,
          overflowX: 'auto',
          '@media print': { display: 'block' },
          ...(tableStyle.containerSx || {}),
        }}
      >
        <Table
          size="small"
          sx={{
            backgroundColor: paper,
            minWidth: '100%',
            ...(tableStyle.tableSx || {}),
          }}
        >
          <TableHead>
            <TableRow>
              <DefaultStyledCell sx={headSx}>#</DefaultStyledCell>
              {printArticleCode && <DefaultStyledCell sx={headSx}>Code</DefaultStyledCell>}
              <DefaultStyledCell sx={headSx}>Description</DefaultStyledCell>
              {hasLineItemImages && (
                <DefaultStyledCell align="center" sx={headSx}>
                  Image
                </DefaultStyledCell>
              )}
              {!showOnlyGrandTotal && (
                <DefaultStyledCell align="center" sx={headSx}>
                  Qty
                </DefaultStyledCell>
              )}
              {hasReferenceColumn && !showOnlyGrandTotal && (
                <DefaultStyledCell align="center" sx={headSx}>
                  Ref. Qty
                </DefaultStyledCell>
              )}
              {printValues !== 'None' && !showOnlyGrandTotal && (
                <DefaultStyledCell align="center" sx={headSx}>
                  Unit Amount
                </DefaultStyledCell>
              )}
              {printValues !== 'None' && !hideVatColumn && !showOnlyGrandTotal && (
                <DefaultStyledCell align="center" sx={headSx}>
                  Tax Amount
                </DefaultStyledCell>
              )}
              {printValues !== 'None' && (
                <DefaultStyledCell align="center" sx={headSx}>
                  Total Amount
                </DefaultStyledCell>
              )}
              {documentAttachment?.voucher_data?.voucherDefinition === 264 && (
                <DefaultStyledCell sx={headSx}>Queue #</DefaultStyledCell>
              )}
              {enableLineitemRemoval &&
                documentAttachment?.voucher_data?.voucherDefinition === 264 &&
                documentAttachment?.voucher_data?.latestObj === 'OSD000000050' && (
                  <DefaultStyledCell sx={headSx}>Void</DefaultStyledCell>
                )}
            </TableRow>
          </TableHead>

          {shipmentGroupedLineitemDisplay ? (
            <TableBody>
              {Object.entries(groupLineItemDataByShippingPlace(displayedLineItems)).map(([key, group]) => (
                <React.Fragment key={key}>
                  <TableRow>
                    <DefaultStyledCell colSpan={12} sx={{ backgroundColor: '#f5f5f5', ...(tableStyle.groupRowSx || {}) }}>
                      <Typography sx={{ fontWeight: 'bold', textTransform: 'uppercase' }} variant="body2">
                        {key}
                      </Typography>
                    </DefaultStyledCell>
                  </TableRow>
                  {group.items.map(({ lineItem: lt, quantity }, index) => (
                    <React.Fragment key={`${lt.lineItemCode}-${index}`}>
                      <TableRow
                        sx={{
                          backgroundColor:
                            lt?.substitutionType === 'removed'
                              ? '#ffebee'
                              : binCardItem === lt?.articleCode
                                ? 'yellow'
                                : tableStyle.striped && index % 2 === 1
                                  ? ivory
                                  : undefined,
                        }}
                      >
                        <DefaultStyledCell sx={bodySx}>{index + 1}</DefaultStyledCell>
                        {printArticleCode && <DefaultStyledCell sx={bodySx}>{lt?.articleCode}</DefaultStyledCell>}
                        <DefaultStyledCell sx={bodySx}>
                          <LineItemDescription item={lt} showItemCodeInsteadOfName={showItemCodeInsteadOfName} compact={compact} />
                        </DefaultStyledCell>
                        {hasLineItemImages && (
                          <DefaultStyledCell align="center" sx={{ width: 60, minWidth: 60, p: 0.5, ...bodySx }}>
                            {Array.isArray(lt?.attachment) && lt.attachment[0]?.url ? (
                              <Box
                                component="img"
                                src={lt.attachment[0].url}
                                alt={lt?.articleName || 'item image'}
                                onClick={() => window.open(lt.attachment[0].url, '_blank')}
                                sx={{
                                  width: compact ? 36 : 48,
                                  height: compact ? 36 : 48,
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
                          </DefaultStyledCell>
                        )}
                        {!showOnlyGrandTotal && (
                          <DefaultStyledCell align="center" sx={bodySx}>
                            {renderQty(lt, quantity)}
                          </DefaultStyledCell>
                        )}
                        {hasReferenceColumn && !showOnlyGrandTotal && (
                          <DefaultStyledCell sx={bodySx}>
                            {Array.isArray(lt?.referenced_info) && lt.referenced_info.length > 0 ? (
                              <Stack direction="row" alignItems="center" spacing={0.5}>
                                {lt.referenced_info
                                  .filter((ref: any) => (group.code ? ref?.shippingBranch === group.code : true))
                                  ?.map((ref: any) => (
                                    <Typography variant="caption" key={ref?.code}>
                                      {ref?.voucherDefName} [
                                      <Typography component="span" variant="caption" sx={{ color: 'success.main' }}>
                                        Consumed {ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty}
                                      </Typography>
                                      ,{' '}
                                      <Typography component="span" variant="caption" sx={{ color: 'error.main' }}>
                                        Remaining{' '}
                                        {quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0) >= 0
                                          ? quantity - (ref?.shippingBranch ? ref?.consumedShippingQuantity || 0 : ref?.consumedQty || 0)
                                          : '-'}
                                      </Typography>
                                      ]
                                    </Typography>
                                  ))}
                              </Stack>
                            ) : (
                              <span>-</span>
                            )}
                          </DefaultStyledCell>
                        )}
                        {printValues !== 'None' && !showOnlyGrandTotal && (
                          <DefaultStyledCell align="center" sx={bodySx}>
                            {formatLineAmount(lt?.unitAmt)}
                          </DefaultStyledCell>
                        )}
                        {printValues !== 'None' && !hideVatColumn && !showOnlyGrandTotal && (
                          <DefaultStyledCell align="center" sx={bodySx}>
                            {formatLineAmount(lt?.taxAmount)}
                          </DefaultStyledCell>
                        )}
                        {printValues !== 'None' && (
                          <DefaultStyledCell align="center" sx={bodySx}>
                            {formatLineAmount(hideVatColumn ? lt?.totalAmount : Number(lt?.totalAmount || 0) + Number(lt?.taxAmount || 0))}
                          </DefaultStyledCell>
                        )}
                        {documentAttachment?.voucher_data?.voucherDefinition === 264 && (
                          <DefaultStyledCell sx={bodySx}>{lt?.queueNumber || '-'}</DefaultStyledCell>
                        )}
                      </TableRow>
                    </React.Fragment>
                  ))}
                </React.Fragment>
              ))}
            </TableBody>
          ) : (
            <TableBody>
              {displayedLineItems?.map((lt: any, index: number) => (
                <React.Fragment key={lt?.lineItemCode || index}>
                  <TableRow
                    sx={{
                      backgroundColor:
                        lt?.substitutionType === 'removed'
                          ? '#ffebee'
                          : binCardItem === lt?.articleCode
                            ? 'yellow'
                            : tableStyle.striped && index % 2 === 1
                              ? ivory
                              : undefined,
                    }}
                  >
                    <DefaultStyledCell component="th" scope="row" sx={bodySx}>
                      {index + 1}
                    </DefaultStyledCell>
                    {printArticleCode && <DefaultStyledCell sx={bodySx}>{lt?.articleCode}</DefaultStyledCell>}
                    <DefaultStyledCell sx={bodySx}>
                      <LineItemDescription item={lt} showItemCodeInsteadOfName={showItemCodeInsteadOfName} compact={compact} />
                    </DefaultStyledCell>
                    {hasLineItemImages && (
                      <DefaultStyledCell align="center" sx={{ width: 60, minWidth: 60, p: 0.5, ...bodySx }}>
                        {Array.isArray(lt?.attachment) && lt.attachment[0]?.url ? (
                          <Box
                            component="img"
                            src={lt.attachment[0].url}
                            alt={lt?.articleName || 'item image'}
                            onClick={() => window.open(lt.attachment[0].url, '_blank')}
                            sx={{
                              width: compact ? 36 : 48,
                              height: compact ? 36 : 48,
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
                      </DefaultStyledCell>
                    )}
                    {!showOnlyGrandTotal && (
                      <DefaultStyledCell align="center" sx={bodySx}>
                        {renderQty(lt)}
                      </DefaultStyledCell>
                    )}
                    {hasReferenceColumn && !showOnlyGrandTotal && (
                      <DefaultStyledCell sx={bodySx}>
                        {Array.isArray(lt?.referenced_info) && lt.referenced_info.length > 0 ? (
                          <Stack direction="row" alignItems="center" spacing={0.5}>
                            {uniqueBy(lt?.referenced_info, (referenced: any) => referenced?.voucherDefCode)?.map((ref: any) => (
                              <Typography variant="caption" key={ref?.code}>
                                {ref?.voucherDefName} [
                                <Typography component="span" variant="caption" sx={{ color: 'success.main' }}>
                                  Consumed {ref?.consumedQty}
                                </Typography>
                                ,{' '}
                                <Typography component="span" variant="caption" sx={{ color: 'error.main' }}>
                                  Remaining {lt?.quantity - (ref?.consumedQty || 0) >= 0 ? lt?.quantity - (ref?.consumedQty || 0) : '-'}
                                </Typography>
                                ]
                              </Typography>
                            ))}
                          </Stack>
                        ) : (
                          <span>-</span>
                        )}
                      </DefaultStyledCell>
                    )}
                    {printValues !== 'None' && !showOnlyGrandTotal && (
                      <DefaultStyledCell align="center" sx={bodySx}>
                        {formatLineAmount(lt?.unitAmt)}
                      </DefaultStyledCell>
                    )}
                    {printValues !== 'None' && !hideVatColumn && !showOnlyGrandTotal && (
                      <DefaultStyledCell align="center" sx={bodySx}>
                        {formatLineAmount(lt?.taxAmount)}
                      </DefaultStyledCell>
                    )}
                    {printValues !== 'None' && (
                      <DefaultStyledCell align="center" sx={bodySx}>
                        {formatLineAmount(hideVatColumn ? lt?.totalAmount : Number(lt?.totalAmount || 0) + Number(lt?.taxAmount || 0))}
                      </DefaultStyledCell>
                    )}
                    {documentAttachment?.voucher_data?.voucherDefinition === 264 && (
                      <DefaultStyledCell sx={bodySx}>{lt?.queueNumber || '-'}</DefaultStyledCell>
                    )}
                    {enableLineitemRemoval &&
                      documentAttachment?.voucher_data?.voucherDefinition === 264 &&
                      documentAttachment?.voucher_data?.latestObj === 'OSD000000050' && (
                        <DefaultStyledCell sx={bodySx}>
                          <Tooltip title="Void item">
                            <IconButton
                              color="error"
                              size="small"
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
                              <Block fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </DefaultStyledCell>
                      )}
                  </TableRow>
                  {Array.isArray(lt?.replacement_info) &&
                    lt.replacement_info.map((rLineitem: any) => (
                      <TableRow key={rLineitem?.code} sx={{ backgroundColor: '#feecec' }}>
                        <DefaultStyledCell component="th" scope="row" align="right" sx={bodySx}>
                          sub
                        </DefaultStyledCell>
                        {printArticleCode && <DefaultStyledCell sx={bodySx} />}
                        <DefaultStyledCell align="right" sx={bodySx}>
                          <LineItemDescription item={{ ...rLineitem, articleName: rLineitem?.name }} compact={compact} />
                        </DefaultStyledCell>
                        {hasLineItemImages && (
                          <DefaultStyledCell align="center" sx={{ width: 60, minWidth: 60, p: 0.5, ...bodySx }}>
                            {Array.isArray(rLineitem?.attachment) && rLineitem.attachment[0]?.url ? (
                              <Box
                                component="img"
                                src={rLineitem.attachment[0].url}
                                alt={rLineitem?.name || 'sub item image'}
                                onClick={() => window.open(rLineitem.attachment[0].url, '_blank')}
                                sx={{
                                  width: compact ? 36 : 48,
                                  height: compact ? 36 : 48,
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
                          </DefaultStyledCell>
                        )}
                        <DefaultStyledCell align="center" sx={bodySx}>
                          {`${rLineitem?.quantity} ${rLineitem?.unit?.toLowerCase()}`}
                        </DefaultStyledCell>
                        {hasReferenceColumn && <DefaultStyledCell sx={bodySx} />}
                        {printValues !== 'None' && (
                          <DefaultStyledCell align="center" sx={bodySx}>
                            {formatLineAmount(rLineitem?.unitAmt)}
                          </DefaultStyledCell>
                        )}
                        {printValues !== 'None' && (
                          <DefaultStyledCell align="center" sx={bodySx}>
                            {formatLineAmount(rLineitem?.taxAmount)}
                          </DefaultStyledCell>
                        )}
                        {printValues !== 'None' && (
                          <DefaultStyledCell align="center" sx={bodySx}>
                            {formatLineAmount(Number(rLineitem?.totalAmount || 0) + Number(rLineitem?.taxAmount || 0))}
                          </DefaultStyledCell>
                        )}
                      </TableRow>
                    ))}
                </React.Fragment>
              ))}
            </TableBody>
          )}
        </Table>
      </TableContainer>
    </>
  )
}

export function PreviewTotalsAndExtras({
  props,
  data,
  grandTotalRowSx,
  wordsBoxSx,
  extrasContainerSx,
  termsSx,
  noteSx,
  compact = false,
}: {
  props: IPreviewBodyProps
  data: ReturnType<typeof usePreviewBodyData>
  grandTotalRowSx?: any
  wordsBoxSx?: any
  extrasContainerSx?: any
  termsSx?: any
  noteSx?: any
  compact?: boolean
}) {
  const { printValues, documentAttachment, showGrandTotalInfo, type, showOnlyGrandTotal, totalItems } = props
  const { Zamount, DepositAmount, documentExpirationDate, paymentDate } = data
  const withholdRows = documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType === 6) || []
  const hasAmountInWords =
    (printValues !== 'None' || showGrandTotalInfo) &&
    Number(documentAttachment?.voucher_data?.grandTotal) > 0 &&
    type === 'L'
  const showTotalsTable = type === 'L'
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
  const validTerms = Array.isArray(documentAttachment?.voucher_term)
    ? documentAttachment.voucher_term.filter(
        (term: any) =>
          String(term?.description ?? '').trim() !== '' &&
          String(term?.value ?? '').trim() !== '',
      )
    : []
  const hasValidExpiration = Boolean(documentExpirationDate?.date && dayjs(documentExpirationDate.date).isValid())
  const hasNote = String(documentAttachment?.voucher_note_data?.note ?? '').trim().length > 0

  return (
    <>
      {(hasAmountInWords || showTotalsTable) && (
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'stretch', sm: 'flex-start' }}
        justifyContent="space-between"
        spacing={{ xs: 1.5, sm: 2 }}
        sx={{
          '@media print': {
            flexDirection: 'row',
            alignItems: 'flex-start',
          },
        }}
      >
        {hasAmountInWords && (
        <Box sx={wordsBoxSx}>
              <Box sx={{ mt: 1, width: { xs: '100%', sm: 300 } }}>
                <Typography
                  variant="caption"
                  fontStyle="italic"
                  fontWeight="bold"
                  textTransform="capitalize"
                  sx={{ overflowWrap: 'break-word', fontSize: compact ? 11 : 12 }}
                >
                  {convertToWords(documentAttachment?.voucher_data?.grandTotal)} only
                </Typography>
              </Box>
        </Box>
        )}

        {showTotalsTable && (
          <Box sx={{ mt: { xs: 0, sm: 1 }, width: { xs: '100%', sm: 'auto' }, alignSelf: { xs: 'stretch', sm: 'flex-end' } }}>
            <Stack spacing={compact ? 1 : 2}>
              <Table size="small" sx={{ width: { xs: '100%', sm: 'auto' } }}>
                <TableBody>
                  {(printValues !== 'None' || showGrandTotalInfo) && !showOnlyGrandTotal && (
                    <TableRow>
                      <DefaultStyledCell colSpan={2} sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                        Subtotal
                      </DefaultStyledCell>
                      <DefaultStyledCell sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                        {formatToBirr(documentAttachment?.voucher_value_data?.subTotal)}
                      </DefaultStyledCell>
                    </TableRow>
                  )}
                  {(printValues !== 'None' || showGrandTotalInfo) &&
                    !showOnlyGrandTotal &&
                    documentAttachment?.tax_transaction_data
                      ?.filter((ttd: any) => ttd?.taxType !== 6)
                      ?.map((tax: any) => (
                        <TableRow key={tax?.taxType}>
                          <DefaultStyledCell sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                            {`Tax [${TaxEnums[tax?.taxType as 1 | 2 | 3 | 4]}%]`}
                          </DefaultStyledCell>
                          <DefaultStyledCell sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                            {documentAttachment?.tax_transaction_data?.filter((ttd: any) => ttd?.taxType !== 6)?.length > 1 ||
                            documentAttachment?.voucher_value_data?.discount > 0
                              ? formatToBirr(tax?.taxableAmount)
                              : ''}
                          </DefaultStyledCell>
                          <DefaultStyledCell sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                            {formatToBirr(tax?.taxAmount)}
                          </DefaultStyledCell>
                        </TableRow>
                      ))}
                  {(printValues !== 'None' || showGrandTotalInfo) && documentAttachment?.voucher_value_data?.discount > 0 && (
                    <>
                      <TableRow>
                        <DefaultStyledCell colSpan={2} sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                          Total
                        </DefaultStyledCell>
                        <DefaultStyledCell sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                          {formatToBirr(
                            documentAttachment?.voucher_value_data?.discount + documentAttachment?.voucher_data?.grandTotal,
                          )}
                        </DefaultStyledCell>
                      </TableRow>
                      <TableRow>
                        <DefaultStyledCell colSpan={2} sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                          Discount
                        </DefaultStyledCell>
                        <DefaultStyledCell sx={compact ? { py: 0.5, fontSize: 11.5 } : undefined}>
                          {formatToBirr(documentAttachment?.voucher_value_data?.discount)}
                        </DefaultStyledCell>
                      </TableRow>
                    </>
                  )}
                  {(printValues !== 'None' || showGrandTotalInfo) && (
                    <TableRow
                      sx={{
                        backgroundColor: copper,
                        '& .MuiTableCell-root': {
                          color: onPrimary,
                          fontWeight: 800,
                          borderColor: copper,
                          backgroundColor: copper,
                          fontSize: compact ? 12 : 13.5,
                        },
                        ...(grandTotalRowSx || {}),
                      }}
                    >
                      <DefaultStyledCell>
                        {documentAttachment?.voucher_value_data?.discount > 0 ? 'Net Total' : 'Total'}
                      </DefaultStyledCell>
                      <DefaultStyledCell />
                      <DefaultStyledCell>{formatToBirr(documentAttachment?.voucher_data?.grandTotal)}</DefaultStyledCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {Zamount && DepositAmount && (
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={1}
                  sx={{ backgroundColor: tableHeaderBg, border: `1px dashed ${copper}`, p: 0.5 }}
                >
                  <Typography variant="body2">
                    {`GT - Z = ${(documentAttachment?.voucher_data?.grandTotal - Number(Zamount)).toFixed(3)}`}
                  </Typography>
                  <Typography variant="body2">
                    {`GT - Deposit = ${(documentAttachment?.voucher_data?.grandTotal - Number(DepositAmount)).toFixed(3)}`}
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Box>
        )}
      </Stack>
      )}

      {Array.isArray(withholdRows) && withholdRows.length > 0 && printValues !== 'None' && (
        <Stack sx={{ my: compact ? 1 : 2, width: { xs: '100%', sm: 300 } }}>
          <Grid container spacing={1}>
            <Grid item xs={12} sm={6}>
              <Typography fontWeight="bold" sx={{ fontSize: compact ? 12 : 14 }}>
                Withhold Amount
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography fontWeight="bold" sx={{ fontSize: compact ? 12 : 14 }}>
                {formatToBirr(withholdRows.at(0)?.taxAmount)}
              </Typography>
            </Grid>
          </Grid>
          <Grid container spacing={1}>
            <Grid item xs={12} sm={6}>
              <Typography fontWeight="bold" sx={{ fontSize: compact ? 12 : 14 }}>
                Net Payment
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography fontWeight="bold" sx={{ fontSize: compact ? 12 : 14 }}>
                {formatToBirr(documentAttachment?.voucher_data?.grandTotal - withholdRows.at(0)?.taxAmount)}
              </Typography>
            </Grid>
          </Grid>
        </Stack>
      )}

      {validPaymentInfo.length > 0 && (
        <Box
          sx={{
            alignSelf: { xs: 'stretch', sm: 'flex-end' },
            minWidth: { xs: '100%', sm: 260 },
            mt: compact ? 1 : 2,
            p: compact ? 0.9 : 1.25,
            backgroundColor: ivory,
            border: `1px solid ${hairline}`,
            borderLeft: `3px solid ${copper}`,
            borderRadius: 1,
          }}
        >
          <Typography
            sx={{
              fontSize: compact ? 9.5 : 10,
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
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
                spacing={2}
              >
                <Typography sx={{ fontSize: compact ? 11.5 : 12.5, fontWeight: 600, color: ink }}>
                  {paymentInfo?.description}
                  {paymentInfo?.depositRef && (
                    <Typography component="span" sx={{ fontSize: compact ? 10.5 : 11, color: copperDark, ml: 0.5 }}>
                      {`(${paymentInfo.depositRef})`}
                    </Typography>
                  )}
                </Typography>
                <Typography sx={{ fontSize: compact ? 11.5 : 12.5, fontWeight: 700, color: ink, fontVariantNumeric: 'tabular-nums' }}>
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
                fontSize: compact ? 10.5 : 11,
                color: muted,
                fontWeight: 600,
              }}
            >
              {`Payment Date : ${dayjs(paymentDate?.date).format('YYYY-MM-DD')}`}
            </Typography>
          )}
        </Box>
      )}

      {validDateExtensions.length > 0 && (
        <Box
          sx={{
            mt: compact ? 1 : 1.5,
            p: compact ? 1 : 1.25,
            border: `1px dashed ${hairline}`,
            display: 'flex',
            flexWrap: 'wrap',
            gap: compact ? 1.5 : 2.5,
            ...(extrasContainerSx || {}),
          }}
        >
          {validDateExtensions.map((dateExtension: any) => (
            <Box key={dateExtension?.code}>
              <DocumentMetaRow label={dateExtension?.name || dateExtension?.description} compact={compact}>
                {dateExtension?.selection_value
                  ? `${dateExtension.selection_value} ${dateExtension.selection_value_type || ''}`
                  : dateExtension?.date
                    ? dayjs(dateExtension.date).format('YYYY-MM-DD')
                    : ''}
              </DocumentMetaRow>
            </Box>
          ))}
        </Box>
      )}

      {(validTerms.length > 0 || hasValidExpiration) && (
        <Box
          sx={{
            mt: compact ? 1 : 1.5,
            pt: compact ? 0.75 : 1.25,
            borderTop: `1px solid ${hairline}`,
            ...(termsSx || {}),
          }}
        >
          <Typography
            sx={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              color: copper,
              mb: 0.5,
            }}
          >
            Terms
          </Typography>
          {hasValidExpiration && (
            <Typography variant="body2" sx={{ fontSize: compact ? 11.5 : 13 }}>
              {`Valid until : ${dayjs(documentExpirationDate.date).format('YYYY-MM-DD')}`}
            </Typography>
          )}
          {validTerms.map((term: any) => (
            <Typography key={term.description} variant="body2" sx={{ fontSize: compact ? 11.5 : 13 }}>
              {`${term?.description} : ${term?.value}`}
            </Typography>
          ))}
          <Typography variant="caption" sx={{ display: 'block', mt: 0.75, color: muted, fontStyle: 'italic' }}>
            Please don't hesitate to contact us if you have any questions about the terms stated above.
          </Typography>
        </Box>
      )}

      {hasNote && (
        <Box
          sx={{
            mt: compact ? 1 : 1.5,
            p: compact ? 1 : 1.25,
            borderLeft: `3px solid ${copper}`,
            backgroundColor: paper,
            ...(noteSx || {}),
          }}
        >
          <Typography
            sx={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 1.5,
              textTransform: 'uppercase',
              color: copper,
              mb: 0.5,
            }}
          >
            Note
          </Typography>
          <Typography variant="body2" sx={{ color: ink, fontSize: compact ? 11.5 : 13 }}>
            {documentAttachment.voucher_note_data.note}
          </Typography>
        </Box>
      )}

      {totalItems && totalItems > 0 ? (
        <Box sx={{ mt: compact ? 1 : 2, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 1 }}>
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
          <Typography sx={{ fontSize: 13, fontWeight: 700, color: ink }}>{totalItems}</Typography>
        </Box>
      ) : null}
    </>
  )
}

export function PreviewVoidDialog({
  openVoidDialog,
  voidItem,
  handleVoidDialogClose,
  orderCode,
}: {
  openVoidDialog: boolean
  voidItem: any
  handleVoidDialogClose: () => void
  orderCode: string
}) {
  if (!openVoidDialog || !voidItem) return null
  return (
    <VoidCredentialDialog
      open={openVoidDialog}
      handleClose={handleVoidDialogClose}
      item={voidItem}
      orderCode={orderCode}
    />
  )
}

export { groupByName }
