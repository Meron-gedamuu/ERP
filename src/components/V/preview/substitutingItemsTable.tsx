import { Close, Help, KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { Autocomplete, Box, Button, Collapse, createFilterOptions, IconButton, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography, useTheme } from "@mui/material";
import Stack from "@mui/material/Stack";
import { ROW, StyledTableCell, StyledTableRow, TableTextField } from "../../../routes/v/documentPrepareForm";
import * as React from 'react'
import { randomId } from "@mui/x-data-grid-generator";
import DoDisturbOnOutlined from "@mui/icons-material/DoDisturbOnOutlined";
import { useQuery } from "@tanstack/react-query";
import { BranchContext } from "../../context/branchContext";
import getItems from "../../../api/Warehouse/item/getItems";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import getLookups from "../../../api/common/getLookups";
import getArticleInfo from "../../../api/Warehouse/item/getItemInfo";
import getItemDetailForDocument from "../../../api/Warehouse/item/getItemDetailForDocument";
import { ComputedLineItem } from "./substitiutionArea";
import toast from "react-hot-toast";
export interface SubsitutionRow extends ROW {
  code: string,
}
interface ISubstitutionItemsTable {
  valueType: string,
  valueIsTaxInclusive: boolean,
  enableUomConversion: boolean,
  enableFlexibleTax: boolean,
  enableLineitemExtenssion: boolean,
  valueRule: string,
  sourceStore: string,
  dId: string,
  sourceLineItemDetail: ComputedLineItem,
  stockBalanceViewOption: string,
  addToComputedLineitems: (lineitems: ComputedLineItem[]) => void,
  handleQtyChange: (lineitemCode: string, qtyToReplae: string) => void,
}

export default function SubstitutingItemsTable(props: ISubstitutionItemsTable) {
  const {
    valueType,
    valueIsTaxInclusive,
    enableUomConversion,
    enableFlexibleTax,
    enableLineitemExtenssion,
    valueRule,
    sourceStore,
    dId,
    stockBalanceViewOption,
    sourceLineItemDetail: lineitem,
    addToComputedLineitems,
    handleQtyChange,

  } = props
  const theme = useTheme();
  const initialRowState = [
    {
      id: randomId(),
      description: '',
      Qty: '1',
      unitAmnt: '0',
      placeHolder: 'click to select an item',
      itemCategory: '',
      itemCode: '',
      uomCode: '',
      uomDesc: '',
      taxableAmount: 0,
      taxAmount: 0,
      totalAmount: 0,
      taxValue: 0,
      taxId: '0',
      balanceOnSourceStore: 0,
      imageUrl: [],
      unitPrice: 0,
      defaultUomCode: '',
      conversionUomCodes: [],
      taxDescription: '',
    }
  ]
  const { activeBranch } = React.useContext(BranchContext)
  const [openCollapse, setOpenCollapse] = React.useState(false)
  const articleFilterOptions = createFilterOptions({
    stringify: (option: any) => option.ArticleName + option.ArticleCode
  });
  const [showUnitPrice, setShowUnitPrice] = React.useState({
    id: 'all',
    status: true,
  });
  const unitAmountRef = React.useRef<HTMLInputElement | null>(null)
  const [replacingItems, setReplacingItems] = React.useState<ComputedLineItem[]>(initialRowState)
  console.log(replacingItems, 'replacingItems')
  const [item, setItem] = React.useState<any>(null)
  const [itemInputValue, setItemInputValue] = React.useState('')
  const onlyOneItemLeft = replacingItems?.length === 1
  // const onReference = lineItemRows?.some((item)=>item?.referencedLineitem)
  const handleLineItemRemove = (id: string) => {
    if (onlyOneItemLeft) {
      return;
    }
    setItem(null);
    setReplacingItems(replacingItems.filter((row: any) => row.id !== id))
    // removeFromComputedLineItems(id)
  }
  const resetRow = (rowId: string) => {
    const rowsCopy = [...replacingItems]
    const rowIndexToUpdate = replacingItems?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = replacingItems?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = {
        ...rowToUpdate,
        Qty: '1',
        unitAmnt: '0',
        itemCategory: '',
        uomCode: '',
        uomDesc: '',
        itemCode: '',
        description: '',
        referencedLineitem: undefined,
        referencedDocumentCode: undefined,
        referringLineitemCode: undefined,
        taxAmount: 0,
        totalAmount: 0,
        unitPrice: 0,
        conversionUomCodes: [],
        defaultUomCode: '',
        imageUrl: '',
        taxId: '0',
        taxValue: 0,
        taxableAmount: 0,
      }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setReplacingItems(rowsCopy)
      // removeFromComputedLineItems(rowId)
    }
  }
  const handleLineItemAdd = () => {
    setItem(null)
    setItemInputValue('')
    setReplacingItems([...replacingItems, {
      id: randomId(),
      description: '',
      Qty: '1',
      unitAmnt: '0',
      placeHolder: 'click to select an item',
      itemCategory: '',
      itemCode: '',
      uomCode: '',
      uomDesc: '',
      taxableAmount: 0,
      taxAmount: 0,
      totalAmount: 0,
      taxValue: 0,
      taxId: '0',
      balanceOnSourceStore: 0,
      imageUrl: [],
      unitPrice: 0,
      defaultUomCode: '',
      conversionUomCodes: []
    }])
  }
  const handleRowChange = (rowId: string, name: string, value: string) => {
    let calculatedUnitPrice = 0;
    let taxAmount = 0;
    let totalAmount = 0;
    let quantity = '1';
    let unitAmnt = '0';

    const rowsCopy = [...replacingItems]
    const rowIndexToUpdate = replacingItems?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = replacingItems?.find((row) => row?.id === rowId)
    if (rowToUpdate) {
      if (name === 'unitAmnt') {
        unitAmnt = value
        quantity = rowToUpdate?.Qty as string
      }
      if (name == 'Qty') {
        unitAmnt = rowToUpdate?.unitAmnt as string
        quantity = value
      }
      calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(unitAmnt) / (1 + rowToUpdate?.taxValue / 100)) : Number(unitAmnt)
      taxAmount = valueType === 'NotApplicable' ? 0 :
        valueIsTaxInclusive ?
          (Number(quantity) * Number(unitAmnt)) / (1 + (rowToUpdate?.taxValue / 100)) * (rowToUpdate?.taxValue / 100)
          :
          (rowToUpdate?.taxValue / 100) * (Number(quantity) * Number(unitAmnt))
      totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(quantity) * Number(unitAmnt)) / (1 + (rowToUpdate?.taxValue / 100)) : (Number(quantity) * Number(unitAmnt))
      let updatedRow: any = {}
      if (rowIndexToUpdate !== -1 && rowToUpdate) {
        updatedRow = { ...rowToUpdate, [name]: value, unitPrice: calculatedUnitPrice, taxAmount: parseFloat(taxAmount.toFixed(3)), totalAmount: parseFloat(totalAmount.toFixed(3)) }
        rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
        setReplacingItems(rowsCopy)
        //  if(checkInComputedLineitems(rowId)){
        //     updateComputedLineItems({...updatedRow,id:rowId,replacement:{replacedLineitem:lineitem?.code,quantity:updatedRow?.Qty}})
        //     return;
        // }
        // addToComputedLineitems({...updatedRow,replacement:{replacedLineitem:lineitem?.code,quantity:updatedRow?.Qty}})
      }

    }
  }
  const setRowItemDetail = (rowId: string, ...rowDetails: { [key: string]: any }[]) => {
    const rowsCopy = [...replacingItems]
    const rowIndexToUpdate = rowsCopy?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = rowsCopy?.find((row) => row?.id === rowId)
    let updatedRow: any = rowToUpdate
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      for (const detail of rowDetails) {
        updatedRow = { ...updatedRow, [detail.name]: detail.value }
      }
    }
    rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
    setReplacingItems(rowsCopy)
    // if(checkInComputedLineitems(rowId)){
    //     updateComputedLineItems({...updatedRow,id:rowId,replacement:{replacedLineitem:lineitem?.code,quantity:updatedRow?.Qty}})
    //     return;
    // }
    // addToComputedLineitems({...updatedRow,replacement:{replacedLineitem:lineitem?.code,quantity:updatedRow?.Qty}})
  }
  const { data: items } = useQuery({
    queryFn: () => getItems({ branch: activeBranch }),
    queryKey: ['allItems', activeBranch]
  })
  const { data: uoms, isLoading: uomsLoading } = useQuery({
    queryKey: ['units'],
    queryFn: () => getLookups('Unit of Measurement', 'CoMP000000003'),
    enabled: enableUomConversion
  })
  const { data: itemInfo, isFetching: itemInfoLoading } = useQuery({
    queryKey: ['item', activeBranch],
    queryFn: () => getArticleInfo(activeBranch, 1),
    enabled: Boolean(activeBranch) && enableFlexibleTax
  })
  const { data: multipleItemDetails, isLoading: multipleItemDetailsLoading } = useQuery({
    queryKey: ['multiple_item_details', sourceStore, item],
    queryFn: () => getItemDetailForDocument({
      itemCodes: item?.ArticleCode,
      documentDef: dId,
      store: sourceStore,

    }),
    enabled: Boolean(item) && (valueType !== 'NotApplicable' || enableUomConversion)
  })
  const getBalanceOnSourceStore = (itemCode: string, uom?: string, qty?: number) => {
    if (!(Array.isArray(multipleItemDetails) && multipleItemDetails?.length > 0)) {
      return;
    }
    let stockBalance;
    const currentQty = 0
    const balances = multipleItemDetails?.map((itemDetail: any) => itemDetail?.stock_balance?.at(0))
    const itemBalance = balances?.find((balance: any) => balance?.article === itemCode)

    if (uom) {
      if (Array.isArray(itemBalance?.conversion) && itemBalance?.conversion?.length > 0) {
        const converted = itemBalance?.conversion?.find((conv: any) => conv?.uomCode === uom)
        if (converted) {
          stockBalance = converted?.balance + currentQty
        }
        else {
          stockBalance = itemBalance?.currentBalance + currentQty
        }
      }
      else {
        stockBalance = itemBalance?.currentBalance + currentQty
      }
    }
    return stockBalance
  }
  const getDetailOfItem = (itemCode: string) => {
    if (multipleItemDetailsLoading) {
      return;
    }
    const itemDetail = multipleItemDetails?.find((detail: any) => detail?.article_info?.code === itemCode)
    return itemDetail
  }
  React.useEffect(() => {
    if (Array.isArray(multipleItemDetails) && multipleItemDetails?.length > 0) {
      if (multipleItemDetails?.length === 1) {
        const code = multipleItemDetails?.at(0)?.article_info?.code
        const lineitemId = replacingItems?.filter(item => item?.itemCode === code)?.at(-1)?.id as string   // if items exist with the same code choose the last one
        const itemDetail = multipleItemDetails?.at(0)
        const itemValue = itemDetail?.article_info?.value || 0
        const itemTaxValue = Number(itemDetail?.article_info?.tax?.at(0)?.taxAmount)
        const itemTaxDescription = itemDetail?.article_info?.tax?.at(0)?.taxDescription
        const itemTaxId = itemDetail?.article_info?.tax?.at(0)?.taxCode
        const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + itemTaxValue / 100)) || 0 : Number(itemValue) || 0
        const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(itemValue)) / (1 + (itemTaxValue! / 100)) : Number(itemValue)
        const taxAmount = valueType === 'NotApplicable' ? 0 :
          valueIsTaxInclusive ?
            (Number(itemValue)) / (1 + (itemTaxValue / 100)) * (itemTaxValue / 100)
            :
            (itemTaxValue / 100) * (Number(itemValue))
        const itemImage = itemDetail?.attachment?.at(0)?.url
        const defaultItemUomCode = itemDetail?.article_info?.uom || ''
        const defaultItemUomDescription = itemDetail?.article_info?.description
        const conversionUomCodes1 = itemDetail?.conversion_definition?.map((conversion: any) => conversion.fromUOM) || []
        const conversionUomCodes = enableUomConversion ? [...conversionUomCodes1, defaultItemUomCode] : []
        const defaultUomCode = enableUomConversion ? conversionUomCodes?.at(0) || '' : defaultItemUomCode
        const defaultUomDescription = enableUomConversion && itemDetail?.conversion_definition?.at(0)?.description ? itemDetail?.conversion_definition?.at(0)?.description : defaultItemUomDescription
        setRowItemDetail(
          lineitemId,
          { name: 'unitAmnt', value: itemValue },
          { name: 'unitPrice', value: calculatedUnitPrice },
          { name: 'totalAmount', value: totalAmount },
          { name: 'taxAmount', value: taxAmount },
          { name: 'imageUrl', value: itemImage ? itemImage : '' },
          { name: 'defaultUomCode', value: defaultUomCode },
          { name: 'conversionUomCodes', value: conversionUomCodes ? conversionUomCodes : [] },
          { name: 'uomDesc', value: defaultUomDescription },
          { name: 'uomCode', value: defaultUomCode },
          { name: 'taxId', value: itemTaxId },
          { name: 'taxDescription', value: itemTaxDescription }
        )
        return;
      }
    }
  }, [multipleItemDetails])
  return (
    <>
      <TableRow
      >
        <StyledTableCell>
          {
            lineitem.description
          }
        </StyledTableCell>
        <StyledTableCell>
          {
            lineitem?.qtyToEdit
          }
        </StyledTableCell>
        <StyledTableCell>
          <TableTextField
            placeholder="Enter qty to be replaced"
            size="small"
            value={lineitem.qtyToReplace}
            onChange={(e) => {
              const value = e.target.value
              const sanitizedValue = value.replace(/[^0-9.]/g, '');
              const qtyToReplace = Number(sanitizedValue) > Number(lineitem?.qtyToEdit) ? String(lineitem?.qtyToEdit) : sanitizedValue
              handleQtyChange(lineitem?.code as string, qtyToReplace)
            }}
          />
        </StyledTableCell>
        {
          valueType !== 'NotApplicable' && (
            <StyledTableCell>
              {
                lineitem?.unitPrice
              }
            </StyledTableCell>
          )
        }
        <StyledTableCell>
          <IconButton
            onClick={() => {
              setOpenCollapse(!openCollapse)
            }}
            disabled={lineitem.qtyToReplace === '0'}
          >
            {
              openCollapse ? <KeyboardArrowUp /> : <KeyboardArrowDown />
            }
          </IconButton>
        </StyledTableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={4}>
          <Collapse unmountOnExit in={openCollapse}>
            <Stack
              spacing={1}
              sx={{
                m: 1,
                backgroundColor: '#f1efef',
                p: 1,
              }}
            >
              <Typography
                sx={{
                  backgroundColor: 'white',
                  p: 1,
                }}
              >
                Choose items to replace
              </Typography>
              <TableContainer
                sx={{
                  backgroundColor: 'white'
                }}
              >
                <Table size="small">
                  <TableHead>
                    <StyledTableRow>
                      <StyledTableCell
                        sx={{ width: '30%' }}
                      >
                        Item Details
                      </StyledTableCell>
                      <StyledTableCell
                        sx={{ width: '15%' }}
                      >
                        Qty
                      </StyledTableCell>
                      {
                        enableUomConversion && (
                          <StyledTableCell
                            sx={{ width: '15%' }}
                          >
                            UOM
                          </StyledTableCell>
                        )
                      }
                      {
                        enableFlexibleTax && (
                          <StyledTableCell
                            sx={{ width: '10%' }}
                          >
                            Tax
                          </StyledTableCell>
                        )
                      }
                      {
                        valueType !== 'NotApplicable' && (
                          <StyledTableCell
                            sx={{ width: '10%' }}
                          >
                            <Stack
                              direction={'row'}
                              alignItems={'center'}
                              justifyContent={'space-between'}
                            >
                              <Typography
                                variant='caption'
                                fontWeight={'bold'}
                              >
                                Unit Amt
                              </Typography>
                              <Tooltip
                                title={
                                  `
                                  The values being entered are ${valueIsTaxInclusive ? 'Including' : 'Excluding'} tax
                                  `
                                }
                              >
                                <Help
                                  fontSize='small'
                                  sx={{
                                    fontSize: '1rem'
                                  }}
                                />
                              </Tooltip>
                            </Stack>
                          </StyledTableCell>
                        )
                      }

                      {
                        valueType !== 'NotApplicable' && (
                          <StyledTableCell
                            align="center"
                            sx={{ width: '10%' }}
                          >
                            Tax Amt
                          </StyledTableCell>
                        )
                      }
                      {
                        valueType !== 'NotApplicable' && (
                          <StyledTableCell
                            align="right"
                            sx={{ width: '10%' }}
                          >
                            Total
                          </StyledTableCell>
                        )
                      }
                      <StyledTableCell sx={{ width: '10%' }} />
                    </StyledTableRow>
                  </TableHead>
                  <TableBody>
                    {
                      replacingItems?.map((row) => (
                        <StyledTableRow key={row?.id}>
                          <StyledTableCell>
                            <>
                              {
                                row?.itemCode ?
                                  (
                                    <>
                                      {
                                        getDetailOfItem(row?.itemCode)?.isLoading
                                          ?
                                          (
                                            <Skeleton width={'100%'} variant='text' animation="wave" />
                                          ) :
                                          (
                                            <Stack>
                                              <Box
                                                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}
                                              >
                                                <Box
                                                  sx={{ display: 'flex', gap: 1 }}
                                                >
                                                  <Box
                                                    sx={{
                                                      width: 40,
                                                    }}
                                                  >
                                                    <img
                                                      width={'100%'} src={row?.imageUrl?.at(0)?.url || ''}
                                                      style={{ objectFit: 'contain' }}
                                                      onError={(e) => {
                                                        e.currentTarget.src = '/fallbackPic.svg'
                                                      }}
                                                    />
                                                  </Box>
                                                  <Stack>
                                                    <Typography variant="caption" fontSize={'.8rem'}>
                                                      Category - {row?.itemCategory}
                                                    </Typography>
                                                    <Typography variant="caption">
                                                      Code - {row?.itemCode}
                                                    </Typography>
                                                  </Stack>
                                                </Box>
                                                <Tooltip title="Clear">
                                                  <IconButton
                                                    onClick={() => {
                                                      setItem(null)
                                                      setItemInputValue('')
                                                      //   handleClearSerialData(row.id)
                                                      resetRow(row.id)
                                                    }}
                                                    size='small'
                                                  >
                                                    <Close
                                                      color='error'
                                                      fontSize="small" />
                                                  </IconButton>
                                                </Tooltip>
                                              </Box>
                                              <Stack
                                                spacing={1}
                                                direction={'row'}
                                                alignItems={'center'}
                                              >
                                                <TextField
                                                  name={`description`}
                                                  sx={{
                                                    ml: '41px',
                                                    mt: .5,
                                                    flexGrow: 1
                                                  }}
                                                  // defaultValue={row.description}
                                                  InputProps={{ readOnly: !enableLineitemExtenssion }}
                                                  onChange={(e) => {
                                                    handleRowChange(row.id, 'description', e.target.value)
                                                  }}
                                                  value={row?.description}
                                                />
                                                {/* {
                                enableSerialNumber && !row?.referencedLineitem  && Array.isArray(getDetailOfItem(row?.itemCode!)?.serial_definition) && getDetailOfItem(row?.itemCode!)?.serial_definition?.length > 0 && (
                                  <>
                                <Tooltip
                                 title="Manage Batch"
                                 >
                                  <IconButton
                                  aria-describedby={serialSelectionId}
                                  onClick={(e)=>{
                                    handleOpenBatchControl(
                                      row?.id,
                                      row?.itemCode,
                                      row?.description,
                                      getDetailOfItem(row?.itemCode)?.serial_definition,
                                      getDetailOfItem(row?.itemCode)?.life_time
                                    )
                                  }}
                                  size='small'
                                  >
                                    <BatchPredictionIcon color='primary' fontSize='small'/>
                                   </IconButton>
                                  </Tooltip>
                                
                                  </>
                                 
                                )
                              } */}
                                              </Stack>
                                              {/* {
                                  Array.isArray(row?.serialData) && row?.serialData?.length>0&&(
                                   <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                                     <Typography sx={{mt:1,color:'#0D94CF'}} variant='body2'>
                                      {
                                        `Serial Number - ${row?.serialData?.map((s:any)=>s?.serialNumber).join(',')}`
                                      }
                                    </Typography>
                                    
                                { 
                                !row?.referencedLineitem
                                &&
                                (   <Tooltip title="clear serial data">
                                      <IconButton 
                                      size='small'
                                      onClick={()=>handleClearSerialData(row?.id)}
                                      >
                                        <CloseIcon fontSize='small'/>
                                      </IconButton>
                                    </Tooltip>)
                                    }
                                    </Stack>
                                  )
                                } */}
                                            </Stack>
                                          )
                                      }
                                    </>
                                  ) :
                                  (
                                    <Autocomplete
                                      sx={{ mt: 1 }}
                                      //   disabled={lineItemRows?.some((row=> Boolean(row?.referencedLineitem))) || fixedDirectItemSelection}
                                      disableClearable
                                      options={items ? items : []}
                                      renderInput={(params) => <TableTextField {...params} placeholder={row?.placeHolder} />}
                                      value={item?.rowId === row?.id ? item : null}
                                      inputValue={itemInputValue}
                                      onInputChange={(event, newInputValue) => {
                                        setItemInputValue(newInputValue);
                                      }}
                                      isOptionEqualToValue={(option, value) => option?.ArticleCode === value?.ArticleCode}
                                      filterOptions={articleFilterOptions}
                                      popupIcon={null}
                                      onChange={(e, newValue: any) => {
                                        setItem({ ...newValue, rowId: row.id, source: 'fromAutoComplete', sourceLineItemCode: lineitem?.code })
                                        // if uomConversion is enabled don't set uom detail to lineitems
                                        if (enableUomConversion) {
                                          setRowItemDetail(
                                            row?.id,

                                            {
                                              name: 'description',
                                              value: newValue?.ArticleName,
                                            },
                                            {
                                              name: 'itemCode',
                                              value: newValue?.ArticleCode,
                                            },
                                            {
                                              name: 'itemCategory',
                                              value: newValue?.preferenceDesc,
                                            },

                                            {
                                              name: 'taxValue',
                                              value: newValue?.TaxValue,
                                            },
                                            {
                                              name: 'taxId',
                                              value: String(newValue?.tax)
                                            },
                                          )
                                          return;
                                        }
                                        setRowItemDetail(
                                          row?.id,
                                          {
                                            name: 'description',
                                            value: newValue?.ArticleName,
                                          },
                                          {
                                            name: 'itemCode',
                                            value: newValue?.ArticleCode,
                                          },
                                          {
                                            name: 'itemCategory',
                                            value: newValue?.preferenceDesc,
                                          },

                                          {
                                            name: 'taxValue',
                                            value: newValue?.TaxValue,
                                          },
                                          {
                                            name: 'taxId',
                                            value: String(newValue?.tax)
                                          },
                                          {
                                            name: 'uomCode',
                                            value: String(newValue?.uom)
                                          },
                                          {
                                            name: 'uomDesc',
                                            value: String(newValue?.Unit)
                                          }
                                        )
                                      }}
                                      getOptionLabel={(option: any) => `${option.ArticleName}`}
                                      renderOption={(props, option, { inputValue }) => {
                                        const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                                        const nameParts = parse(option.ArticleName, nameMatches);
                                        const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                                        const codeParts = parse(option.ArticleCode, codeMatches);
                                        return (

                                          <Box component='li' sx={{ display: "flex" }} {...props} >
                                            <li style={{ flexGrow: 1 }}>
                                              <div>
                                                {nameParts.map((part: any, index: number) => (
                                                  <span
                                                    key={index}
                                                    style={{
                                                      fontWeight: part.highlight ? 700 : 400,
                                                      color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                    }}
                                                  >
                                                    {part.text.toLowerCase()}
                                                  </span>
                                                ))}
                                              </div>
                                            </li>

                                            <li>
                                              <div>
                                                {codeParts.map((part: any, index: number) => (
                                                  <span
                                                    key={index}
                                                    style={{
                                                      fontWeight: part.highlight ? 700 : 400,
                                                      color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                    }}
                                                  >
                                                    {part.text}
                                                  </span>
                                                ))}
                                              </div>
                                            </li>

                                          </Box>

                                        );
                                      }}
                                    />
                                  )
                              }
                            </>

                          </StyledTableCell>
                          <StyledTableCell >
                            <TableTextField
                              name={`Qty`}
                              onChange={(e) => {
                                const value = e.target.value
                                const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                handleRowChange(row.id, 'Qty', !row?.maxQty ? sanitizedValue : Number(sanitizedValue) > row?.maxQty ? String(row?.maxQty) : sanitizedValue)
                              }}
                              value={row?.Qty}
                              type="number"
                              InputProps={{
                                // readOnly:Boolean(row?.referencedLineitem) || !row?.itemCode,
                                readOnly: !row?.itemCode,

                              }}
                              inputProps={{
                                max: row.maxQty ? row.maxQty : undefined
                              }}
                            />
                            {
                              (multipleItemDetailsLoading && stockBalanceViewOption !== 'NotApplicable' && sourceStore) && (item?.rowId === row?.id)
                                // false
                                ?
                                <Skeleton variant='text' width={'100%'} animation="wave" />
                                :
                                (
                                  <>
                                    {
                                      row?.uomDesc && (typeof getBalanceOnSourceStore(row?.itemCode as string, row?.uomCode, Number(row?.qtyToEdit)) === 'number') && stockBalanceViewOption !== 'NotApplicable' ? (
                                        <Stack>
                                          <Typography
                                            sx={{
                                              ml: 1,
                                              color: (Number(row?.Qty) > Number(getBalanceOnSourceStore(row?.itemCode as string, row?.uomCode, Number(row?.qtyToEdit))) && sourceStore) ? theme.palette.error.main : ''
                                            }}
                                            variant="caption"
                                          >

                                            {
                                              `
                                      Stock on Hand
                                       ${row?.serialData?.some((serialData: any) => serialData?.selectedBatchBalance)
                                                ?
                                                row?.serialData?.reduce((acc: any, cv: any) => acc + cv?.selectedBatchBalance, 0)
                                                :
                                                `${getBalanceOnSourceStore(row?.itemCode as string, row?.uomCode, Number(row?.qtyToEdit))}`
                                              }
                                      ${row.uomDesc}
                                      `
                                            }
                                          </Typography>
                                          {/* <Typography
                                  variant='caption'
                                  sx={{
                                    ml:1,
                                    display:'flex',alignItems:'center',gap:.5,
                                    color:theme.palette.primary.main
                                  }}
                                  >
                                  <Store sx={{fontSize:'1rem'}} fontSize='small' color='primary'/>
                                  <span>
                                  {
                                    enableSourceStore? sourceStore?.remark:destinationStore?.remark
                                  }
                                  </span>
                                  </Typography> */}
                                        </Stack>
                                      ) :
                                        (

                                          null
                                        )
                                    }
                                  </>
                                )

                            }
                          </StyledTableCell>
                          {
                            enableUomConversion && (
                              <StyledTableCell>

                                <>
                                  {
                                    !row?.uomDesc
                                      ?
                                      (
                                        <>
                                          {
                                            (multipleItemDetailsLoading && enableUomConversion && item?.rowId === row?.id) ? (
                                              <Skeleton variant='text' width={'100%'} animation="wave" />
                                            ) :
                                              (
                                                <Autocomplete
                                                  loading={uomsLoading}
                                                  defaultValue={uoms?.find((uom: any) => uom?.code === row?.uomCode)}
                                                  disableClearable
                                                  onChange={(e, newValue: any) => {
                                                    // setItem({...newValue,rowId:row.id})
                                                    setRowItemDetail(
                                                      row?.id,
                                                      {
                                                        name: 'uomCode',
                                                        value: newValue?.code,
                                                      },
                                                      {
                                                        name: 'uomDesc',
                                                        value: newValue?.description,
                                                      },
                                                    )

                                                  }}

                                                  disabled={(Boolean(row?.uomCode) && row.conversionUomCodes?.length === 0) || !row?.itemCode}
                                                  options={
                                                    !uoms ? [] : Array.isArray(row?.conversionUomCodes) && row?.conversionUomCodes?.length > 0 ? uoms?.filter((uom: any) => [...row.conversionUomCodes, row?.defaultUomCode]?.includes(uom?.code)) : row?.defaultUomCode ? uoms?.filter((uom: any) => uom?.code === row?.defaultUomCode) : uoms
                                                  }
                                                  getOptionLabel={(option: any) => option?.description}
                                                  renderInput={(params) => <TableTextField {...params} placeholder='unit of measurement' />}
                                                  popupIcon={null}
                                                  renderOption={(props, option, { inputValue }) => {
                                                    const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                                    const descriptionParts = parse(option.description, descriptionMatches);
                                                    return (
                                                      <Box component='li' sx={{ display: "flex" }} {...props} >
                                                        <li style={{ flexGrow: 1 }}>
                                                          <div>
                                                            {descriptionParts?.map((part: any, index: number) => (
                                                              <span
                                                                key={index}
                                                                style={{
                                                                  fontWeight: part.highlight ? 700 : 400,
                                                                  color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                                }}
                                                              >
                                                                {part.text.toLowerCase()}
                                                              </span>
                                                            ))}
                                                          </div>
                                                        </li>
                                                      </Box>

                                                    );
                                                  }}
                                                />
                                              )
                                          }
                                        </>
                                      )
                                      :
                                      (
                                        <Stack
                                          spacing={1}
                                        >
                                          <Typography
                                            variant='body2'
                                            sx={{
                                              cursor: 'pointer'
                                            }}
                                            onClick={() => {
                                              setRowItemDetail(
                                                row?.id,
                                                {
                                                  name: 'uomDesc',
                                                  value: '',
                                                },
                                              )
                                            }}
                                          >
                                            {
                                              row.uomDesc
                                            }
                                          </Typography>
                                          {
                                            row?.conversionUomCodes?.length > 1 && (
                                              <Typography
                                                variant='caption'
                                                sx={{
                                                  color: theme.palette.primary.main
                                                }}
                                              >
                                                Other Units of measurments are available for selection
                                              </Typography>
                                            )
                                          }
                                        </Stack>
                                      )
                                  }
                                </>


                              </StyledTableCell>
                            )
                          }
                          {
                            enableFlexibleTax && (
                              <StyledTableCell>
                                {
                                  !row?.taxDescription ?
                                    (
                                      <>
                                        {
                                          (itemInfoLoading && enableFlexibleTax) ? (
                                            <Skeleton variant='text' width={'100%'} animation="wave" />
                                          ) :
                                            (
                                              <Autocomplete
                                                loading={itemInfoLoading}
                                                defaultValue={itemInfo?.tax_by_catagory?.find((tax: any) => tax?.code === row?.taxId)}
                                                disableClearable
                                                onChange={(e, newValue: any) => {
                                                  const itemTaxValue = newValue?.amount
                                                  const itemValue = Number(row?.unitAmnt)
                                                  const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + itemTaxValue / 100)) || 0 : Number(itemValue) || 0
                                                  const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(itemValue)) / (1 + (itemTaxValue / 100)) : Number(itemValue)
                                                  const taxAmount = valueType === 'NotApplicable' ? 0 :

                                                    valueIsTaxInclusive ?
                                                      (Number(itemValue)) / (1 + (itemTaxValue / 100)) * (itemTaxValue / 100)
                                                      :
                                                      (itemTaxValue / 100) * (Number(itemValue))

                                                  setRowItemDetail(
                                                    row?.id,
                                                    {
                                                      name: 'taxValue',
                                                      value: newValue?.amount,
                                                    },
                                                    {
                                                      name: 'taxDescription',
                                                      value: newValue?.description,
                                                    },
                                                    {
                                                      name: 'taxId',
                                                      value: newValue?.code,
                                                    },
                                                    { name: 'unitPrice', value: calculatedUnitPrice },
                                                    { name: 'totalAmount', value: totalAmount },
                                                    { name: 'taxAmount', value: taxAmount },

                                                  )

                                                }}
                                                options={itemInfo ? itemInfo?.tax_by_catagory : []}
                                                getOptionLabel={(option: any) => option?.description}
                                                renderInput={(params) => <TableTextField {...params} placeholder='Tax' />}
                                                popupIcon={null}
                                                renderOption={(props, option, { inputValue }) => {
                                                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                                  const descriptionParts = parse(option.description, descriptionMatches);
                                                  return (

                                                    <Box component='li' sx={{ display: "flex" }} {...props} >
                                                      <li style={{ flexGrow: 1 }}>
                                                        <div>
                                                          {descriptionParts?.map((part: any, index: number) => (
                                                            <span
                                                              key={index}
                                                              style={{
                                                                fontWeight: part.highlight ? 700 : 400,
                                                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                              }}
                                                            >
                                                              {part.text.toLowerCase()}
                                                            </span>
                                                          ))}
                                                        </div>
                                                      </li>
                                                    </Box>

                                                  );
                                                }}
                                              />
                                            )
                                        }
                                      </>
                                    ) :
                                    (
                                      <Stack
                                        spacing={1}
                                      >
                                        <Typography
                                          variant='body2'
                                          sx={{
                                            cursor: 'pointer'
                                          }}
                                          onClick={() => {
                                            setRowItemDetail(
                                              row?.id,
                                              {
                                                name: 'taxDescription',
                                                value: '',
                                              },
                                            )
                                          }}
                                        >
                                          {
                                            row.taxDescription
                                          }
                                        </Typography>
                                      </Stack>
                                    )
                                }
                              </StyledTableCell>
                            )
                          }
                          {
                            valueType !== 'NotApplicable' && (
                              <StyledTableCell >
                                {
                                  ((multipleItemDetailsLoading)) && (item?.rowId === row?.id)

                                    ?
                                    (
                                      <Skeleton variant='text' width={'100%'} animation="wave" />
                                    ) :
                                    (
                                      (showUnitPrice.status && showUnitPrice.id === row?.id) || showUnitPrice.id === 'all' ? (
                                        <Typography
                                          variant='body2'
                                          sx={{
                                            cursor: 'pointer'
                                          }}
                                          onClick={() => {
                                            setShowUnitPrice({
                                              status: false,
                                              id: row?.id,
                                            })
                                            unitAmountRef?.current?.focus()
                                            unitAmountRef?.current?.click()
                                          }}
                                        >
                                          {
                                            new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(row?.unitPrice || 0)
                                          }
                                        </Typography>
                                      ) :
                                        (
                                          <TableTextField
                                            ref={unitAmountRef}
                                            name={'unitAmnt'}
                                            onChange={(e) => {
                                              handleRowChange(row.id, 'unitAmnt', e.target.value)
                                            }}
                                            value={row?.unitAmnt}
                                            type="number"
                                            inputProps={{
                                              min: 0
                                            }}
                                            InputProps={{ readOnly: valueRule === 'Fixed' || !row?.itemCode }}
                                            onBlur={() => {
                                              setShowUnitPrice({
                                                status: true,
                                                id: 'all',
                                              })
                                            }}

                                          />
                                        )
                                    )
                                }
                              </StyledTableCell>
                            )
                          }
                          {
                            valueType !== 'NotApplicable' && (
                              <StyledTableCell align="center">
                                <Typography
                                  variant="body2"

                                >
                                  {
                                    `
                                  ${new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 })
                                      .format(row?.taxAmount || 0)} / [${row?.taxValue}%]
                                  `
                                  }
                                </Typography>
                              </StyledTableCell>
                            )
                          }
                          {
                            valueType !== 'NotApplicable' && (
                              <StyledTableCell align="right">
                                <Typography
                                  variant="body2"
                                  fontWeight={'bold'}
                                >
                                  {
                                    new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 })
                                      .format(row?.totalAmount as number + (row?.taxAmount || 0))
                                  }
                                </Typography>
                              </StyledTableCell>
                            )
                          }
                          <StyledTableCell>
                            <Tooltip
                              title={onlyOneItemLeft ? "" : "Remove"}
                              arrow={false}
                              placement="right-end"
                            >
                              <IconButton
                                onClick={() => {
                                  handleLineItemRemove(row?.id)
                                }}
                              >
                                <DoDisturbOnOutlined sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </StyledTableCell>
                        </StyledTableRow>
                      ))
                    }
                  </TableBody>
                </Table>
              </TableContainer>
              <Stack
                direction={'row'}
                alignItems={'center'}
                spacing={1}
                sx={{
                  alignSelf: 'flex-end'
                }}

              >
                <Button
                  size="small"
                  onClick={handleLineItemAdd}
                  sx={{
                    alignSelf: 'flex-end'
                  }}
                >
                  New Row
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    if (valueType !== 'NotApplicable') {
                      if (replacingItems?.filter((rl) => rl.itemCode).some((ri) => Number(ri?.unitAmnt) === 0)) {
                        toast.error('Unit amount cannot be 0')
                        return;
                      }
                    }
                    addToComputedLineitems(replacingItems?.filter((rl) => rl.itemCode).map((ri) => ({ ...ri, replacement: { replacedLineitem: lineitem?.code as string, quantity: ri?.Qty } })))
                    setOpenCollapse(false)
                  }}
                  disabled={lineitem.qtyToReplace === '0' || replacingItems.every((rl) => !rl.itemCode)}
                >
                  Done
                </Button>
              </Stack>
            </Stack>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  )
}