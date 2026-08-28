import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import convertToWords from '../../../Utils/towords'
import formatToBirr from '../../../Utils/formatInBirr';
import { forwardRef, useContext } from 'react'
import { Grid, Box, Divider, useTheme, Stack, Typography, Autocomplete, TextField, Button, IconButton, Tooltip } from '@mui/material'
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
// import groupByVariationDescription from '../../../Utils/groupSeLineitemVariations';
import uniqueBy from '../../../Utils/uniqueBy';
import { Block } from '@mui/icons-material';
import VoidCredentialDialog from '../voidCredentialDialog';
import { documentPaletteCssVars, getDocumentPalette } from './documentBrandColors';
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
function DocumentMetaRow({ label, children }: { label: string, children?: React.ReactNode }) {
  if (children === undefined || children === null || children === false || children === '') return null
  return (
    <Box>
      <Typography
        sx={{
          fontSize: 10,
          letterSpacing: 1.3,
          textTransform: 'uppercase',
          color: 'black',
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
          color: 'black',
          lineHeight: 1.35,
        }}
      >
        {children}
      </Typography>
    </Box>
  )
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
    '72.62.21.78', '153.92.209.128','app.endurancealuminum.cloud',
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
  return (
    <>
      <Box sx={{
        ...documentPaletteCssVars(palette),
        display: 'flex',
        flexDirection: 'column',
        px: 2.5,
        py: 2,
        gap: 2,
        backgroundColor: ivory,
        color: ink,
        borderLeft: `8px solid ${copper}`,
        WebkitPrintColorAdjust: 'exact',
        printColorAdjust: 'exact',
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
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Stack direction='row' spacing={1.5} alignItems='flex-start' sx={{ minWidth: 0, flex: 1 }}>
            {
              !isEmbasku && (
                <img
                  src={brandingDetails?.documentLogoUrl || (isEmbaskuDomain ? '/logo_endurance.png' : '/documentLogo.png')}
                  height={56}
                  style={{
                    objectFit: 'contain',
                    flexShrink: 0,
                    mixBlendMode: 'multiply',
                  }}
                />
              )
            }
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  fontWeight: 800,
                  fontSize: 16,
                  lineHeight: 1.25,
                  letterSpacing: 0.2,
                  color: ink,
                }}
              >
                {isEmbasku ? 'Embaksu Trading plc' : companyInfo?.name}
              </Typography>
              <Typography sx={{ fontSize: 13, color: ink, mt: 0.5, fontWeight: 600 }}>
                {`TIN ${isEmbasku ? '0043267334' : companyInfo?.TIN}`}
              </Typography>
              <Typography sx={{ fontSize: 13, color: ink, mt: 0.15, fontWeight: 600 }}>
                {companyInfo?.cityAddress || 'Addis Ababa, Ethiopia'}
              </Typography>
            </Box>
          </Stack>
          <Box sx={{ flexShrink: 0, maxWidth: '48%', ml: 'auto' }}>
            <Typography
              sx={{
                fontSize: { xs: 14, sm: 16 },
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
                gridTemplateColumns: 'auto auto',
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
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: ink, fontVariantNumeric: 'tabular-nums', textAlign: 'left' }}>
                {documentAttachment?.voucher_data?.code}
              </Typography>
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
              <Typography sx={{ fontSize: 13, fontWeight: 700, color: ink, textAlign: 'left' }}>
                {documentAttachment?.voucher_data?.IssuedDate
                  ? dayjs(documentAttachment.voucher_data.IssuedDate).format('ddd, DD MMM YYYY HH:mm')
                  : ''}
              </Typography>
            </Box>
          </Box>
        </Box>
        {
          Array.isArray(documentAttachment?.address_info) && documentAttachment?.address_info?.length > 0 && (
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
                  display: 'flex',
                  flexWrap: 'wrap',
                  columnGap: 4,
                  rowGap: 1,
                  alignItems: 'flex-start',
                }}
              >
                {groupAddressInfo(documentAttachment.address_info).map((addressInfo) => {
                  const longValue = addressValueIsLong(addressInfo.value)
                  return (
                    <Box
                      key={addressInfo.description}
                      sx={{
                        flex: longValue ? '1 1 240px' : '0 0 auto',
                        minWidth: longValue ? 0 : 'max-content',
                        maxWidth: '100%',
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
                          whiteSpace: longValue ? 'nowrap' : 'normal',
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
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: '1.15fr 0.85fr',
                gap: 1.5,
                '@media (max-width: 600px)': {
                  gridTemplateColumns: '1fr',
                },
                '@media print': {
                  gridTemplateColumns: '1.15fr 0.85fr',
                },
              }}
            >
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
                {
                  (documentAttachment?.voucher_data?.main_consignee || documentAttachment?.voucher_data?.first_consignee) ? (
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
                  ) : (
                    <Typography variant='body2' sx={{ color: '#9a8878' }}>—</Typography>
                  )
                }
              </Box>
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
            </Box>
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
                            width: 300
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
                  <TableContainer
                    sx={{
                      width: '100%',
                      mt: 1,
                      backgroundColor: paper,
                      border: `1px solid ${hairline}`,
                      overflow: 'hidden',
                    }}
                  >
                    <Table
                      size='small'
                      sx={{
                        backgroundColor: paper,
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
                                      colSpan={8}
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
              direction={'row'}
              alignItems={'center'}
              justifyContent={'space-between'}
            >
              <div>
                {
                  (printValues !== 'None' || showGrandTotalInfo) && documentAttachment?.voucher_data?.grandTotal > 0 && type === 'L' && (
                    <Box sx={{ mt: 1, width: 300, }}>
                      <Typography variant='caption' fontStyle={'italic'} fontWeight={'bold'}>
                        {convertToWords(documentAttachment?.voucher_data?.grandTotal)} only
                      </Typography>
                    </Box>
                  )
                }
              </div>
              {
                type === 'L' && (
                  <Box sx={{ mt: 1, }}>
                    <Stack
                      spacing={2}
                    >
                      <Table size='small'>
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
                    width: 300,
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
              Array.isArray(documentAttachment?.payment_info) && documentAttachment?.payment_info?.length > 0 && (
                <Stack
                  alignSelf={'flex-end'}
                  sx={{
                    mt: 2,
                  }}
                >
                  <Typography
                    fontWeight={'bold'}
                  >
                    Payment Methods
                  </Typography>
                  {
                    documentAttachment?.payment_info?.map((paymentInfo: any) => (
                      <Typography
                        variant='body2'
                        textAlign={'center'}
                        key={paymentInfo?.description}
                        fontWeight={'bold'}
                        fontStyle={'italic'}
                      >
                        {
                          `${paymentInfo?.description} : ${formatToBirr(paymentInfo?.amount)}`
                        }
                        {
                          paymentInfo?.depositRef && (
                            <Typography variant='caption' color={'primary'}>
                              {
                                ` (${paymentInfo?.depositRef})`
                              }
                            </Typography>
                          )
                        }
                      </Typography>
                    ))
                  }
                  {
                    paymentDate && (
                      <Typography variant='caption' color={'secondary'} fontWeight={'bold'}>
                        {
                          `Payment Date : ${dayjs(paymentDate?.date).format('YYYY-MM-DD')}`
                        }
                      </Typography>
                    )
                  }
                </Stack>
              )
            }
          </Stack>
          {
            Array.isArray(documentAttachment?.date_extension) && documentAttachment?.date_extension?.length > 0 && (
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
                  documentAttachment?.date_extension?.map((dateExtension: any) => (
                    <DocumentMetaRow key={dateExtension?.code} label={dateExtension?.name || dateExtension?.description}>
                      {
                        dateExtension?.selection_value
                          ? `${dateExtension?.selection_value} ${dateExtension?.selection_value_type}`
                          : dayjs(dateExtension?.date).format('YYYY-MM-DD')
                      }
                    </DocumentMetaRow>
                  ))
                }
              </Box>
            )
          }
          {
            ((Array.isArray(documentAttachment?.voucher_term) && documentAttachment?.voucher_term?.length > 0) || Boolean(documentExpirationDate))
            && (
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
                    documentExpirationDate?.date && (
                      <Typography variant='body2' sx={{ color: ink }}>
                        {
                          `Terms of Validity : ${dayjs(documentExpirationDate?.date).from(dayjs(documentAttachment?.voucher_data?.IssuedDate))}`
                        }
                      </Typography>
                    )
                  }
                  {
                    documentAttachment?.voucher_term?.map((term: any) => (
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
          }
          {
            documentAttachment?.voucher_note_data?.note && (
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