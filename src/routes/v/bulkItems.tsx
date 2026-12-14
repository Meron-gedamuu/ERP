import { Autocomplete, Button, Dialog, Divider, Fade, Grid, IconButton, InputBase, MenuItem, Paper, Stack, TextField, Typography, useTheme } from "@mui/material";
import toast from "react-hot-toast";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import DeleteIcon from '@mui/icons-material/Delete'
import { useQuery } from "@tanstack/react-query";
import { useContext, useEffect, useState, type ReactElement, type ReactNode } from "react";
import getCategories from "../../api/Warehouse/category/getCategories";
import { constructCategory } from "../item/itemForm";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { GridActionsCellItem, GridColDef, GridRowModel, GridRowSelectionModel, GridToolbar } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import { IUomQty, LineitemSet, ROW, SerialData, SetBaseItem, SetVariant, Substitutes } from "./documentPrepareForm";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { AddCircle, ArrowBack, BatchPredictionOutlined, DateRangeRounded, DoneAll, EventAvailable, GroupWork, Image, ParaglidingTwoTone, RemoveCircle, SwapVerticalCircle, SyncAlt } from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";
import getItemDetailForDocument from "../../api/Warehouse/item/getItemDetailForDocument";
import { randomId } from "@mui/x-data-grid-generator";
import LineItemSubstitutes from "./lineItemSubstitutes";
import SetVariantSelector from "./setVariantSelector";
import ImagePreview from "../../components/image/imagePreview";
import UomBasedQty from "./uomBasedQty";
import { formatNumber } from "../../Utils/formatNumber";
import { BranchContext } from "../../components/context/branchContext";
import { updateRow } from "ka-table/actionCreators";
export interface ISelectedItems {
  ArticleName: string,
  ArticleCode: string,
  qty: number,
  basePrice: number,
  defaultPriceValue: number,
  uomCode: string,
  uomDesc: string,
  taxTypeCode: number,
  taxTypeDesc: string,
  taxTypeValue: number,
  preferenceDesc: string,
  itemSubs?: Substitutes[],
  setInfo?: LineitemSet,
  articleType?: string,
  itemImages?: string[],
  uoms?: { description: string, value: string, conversionFactor: number }[],
  serialData?: SerialData[],
  warrantyEndDate?: string,
  uomQty?: IUomQty[],
}
interface BulkItemsProps {
  handleClose: () => void,
  articleType?: string,
  enableUomConversion?: boolean,
  enableSerialNumber?: boolean,
  documentDef: string,
  viewMode: 'inPage' | 'modal',
  setRowItemDetail?: (rowId: string, ...rowDetails: {
    [key: string]: any;
  }[]) => void,
  addLineItemWithValues?: (values: {
    unitAmnt: string;
    defaultPrice?: string;
    itemCategory: string;
    itemCode: string;
    uomCode: string;
    uomDesc: string;
    taxableAmount: number;
    taxAmount: number;
    totalAmount: number;
    taxValue: number;
    taxId: string;
    unitPrice: number;
    defaultUomCode: string;
    description: string;
  }[], appendExisting?: boolean) => void,
  handleAddItemsInbulk?: (items: {
    code: string,
    name: string,
    qty: number,
    price: number,
    uom: string,
    uomDesc: string,
    tax: number,
    taxDesc: string,
    taxValue: number,
    category: string,
  }[]
  ) => void,
  handleEmptyLineItemAdd?: () => void,
  existingLineItems?: ROW[],
  valueIsTaxInclusive: boolean,
  valueType: string,
  handleLineItemsRemove?: (ids: string[]) => void,
  clearItems?: boolean;
  unitAdjType?: 'Amount' | '%';
  unitAdjValue?: number;
  unitAdjSignal?: number; // increments when apply is clicked
  unitAdjClearSignal?: number; // increments when clear is clicked,
  unitAdjMode?: 'Addition' | 'Subtraction';
  selectedSetVariants?: {
    lineItemId: string;
    variantData: {
      groupId: string;
      groupDescription: string;
      itemCode: string;
      itemName: string;
      quantity: number;
    }[];
  }[],
  handleSetVariantItemSelection?: (lineItemId: string, variantData: {
    groupId: string;
    groupDescription: string;
    itemCode: string;
    itemName: string;
    quantity: number;
  }[]) => void
  enableItemSubstitution?: boolean;
  valueRuleFixed: boolean,
  userHasDiscountOnLineitemPrevillage?: boolean;
  userHasAdditionOnLineitemPrevillage?: boolean;
  userHasPriceUpdatePrevilage?: boolean;
  handleOpenBatchControl?: (rowId: string, itemCode: string, itemName: string, sDefData?: any, lifeSpanData?: any) => void
  enableWarrantyDate?: boolean;
  handleWarantyModalOpen?: (id: string, warantyEndDate?: string | undefined) => void,
  showCodeColumn?: boolean
  allowUomBasedQtyEntry?: boolean
  placeLastSelectedItemAtTheTop?: boolean
}

export default function BulkItems(props: BulkItemsProps) {
  const {
    handleClose, handleAddItemsInbulk, documentDef, viewMode,
    handleEmptyLineItemAdd, existingLineItems, addLineItemWithValues,
    enableUomConversion, valueIsTaxInclusive, valueType,
    handleLineItemsRemove, setRowItemDetail, clearItems, unitAdjType,
    unitAdjValue, unitAdjSignal, unitAdjClearSignal, unitAdjMode, articleType, selectedSetVariants,
    handleSetVariantItemSelection,
    enableItemSubstitution,
    valueRuleFixed,
    userHasDiscountOnLineitemPrevillage,
    userHasAdditionOnLineitemPrevillage,
    userHasPriceUpdatePrevilage,
    enableSerialNumber,
    handleOpenBatchControl,
    enableWarrantyDate,
    handleWarantyModalOpen,
    showCodeColumn,
    allowUomBasedQtyEntry,
    placeLastSelectedItemAtTheTop,
  } = props
  const { activeBranch } = useContext(BranchContext)
  const columns: GridColDef[] = [
    { field: 'ArticleName', headerName: 'Name', flex: 1, valueGetter: (_, value) => value?.article_info?.name },
  ];
  if (showCodeColumn) {
    columns.unshift({ field: 'ArticleCode', headerName: 'Code', width: 100, valueGetter: (_, value) => value?.article_info?.code });
  }
  const theme = useTheme()
  const [openSubstituteItems, setOpenSubstituteItems] = useState(false)
  const [selectedSubstituteLineitem, setSelectedSubstituteLineitem] = useState('')
  const [selectedSubstituteItemCode, setSelectedSubstituteItemCode] = useState('')
  const [selectedLineitemSubstitute, setSelectedLineitemSubstitute] = useState<Substitutes[]>([])
  const handleCloseSubstituteSelector = () => {
    setOpenSubstituteItems(false)
    setSelectedSubstituteLineitem('')
    setSelectedSubstituteItemCode('')
    setSelectedLineitemSubstitute([])
  }
  const [openSetVariationItems, setOpenSetVariationItems] = useState(false)
  const [selectedSetLineitem, setSelectedSetLineitem] = useState('');
  const [selectedLineItemVariants, setSelectedLineItemVariants] = useState<SetVariant[]>([])
  const handleCloseSetVaritionSelector = () => {
    setOpenSetVariationItems(false)
    setSelectedSetLineitem('')
  }
  const [category, setCategory] = useState<any>(null)
  const [categoryInputValue, setCategoryInputValue] = useState('')
  const [openImage, setOpenImage] = useState(false)
  const [selectedImage, setSelectedImage] = useState<{ src: string }[]>([])
  const [selectedItemName, setSelectedItemName] = useState('')
  const [selectedItemCode, setSelectedItemCode] = useState('')
  const { smallScreen } = useSmallScreen();
  const [showSelectedItemsOnSmScreen, setShowSelectedItemsOnSmScreen] = useState(false)
  const handleCategoryChange = (event: any, newValue: any) => {
    setCategory(newValue);
  };
  const handleCategoryInputValueChange = (event: any, newInputValue: any) => {
    setCategoryInputValue(newInputValue);
  }
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
  const [selectedItems, setSelectedItems] = useState<ISelectedItems[]>([])
  console.log(selectedItems, 'selectedItems')
  const [selectedItemsBackup, setSelectedItemsBackup] = useState<any[] | null>(null)
  const handleProcessRowUpdate = (newRow: GridRowModel, oldRow: GridRowModel) => {
    if (newRow.defaultPriceValue !== oldRow.defaultPriceValue) {
      const newValue = Number(newRow.defaultPriceValue)
      const basePrice = Number(oldRow.basePrice) || 0
      if (!userHasPriceUpdatePrevilage) {
        if (newValue > basePrice && !userHasAdditionOnLineitemPrevillage) {
          toast.error('You do not have permission to increase price')
          return oldRow
        }
        if (newValue < basePrice && !userHasDiscountOnLineitemPrevillage) {
          toast.error('You do not have permission to decrease price')
          return oldRow
        }
      }
    }
    // Update the rows state with the new data
    console.log('new row', newRow);
    console.log('old row', oldRow)
    const updatedData = selectedItems.map((row) => {
      if (row.ArticleCode === newRow.ArticleCode) {
        let updatedRow = { ...newRow }
        // if (newRow.uomDesc !== oldRow.uomDesc) {
        const selectedUom = row.uoms?.find((u: any) => u.description === newRow.uomDesc)
        if (selectedUom) {
          updatedRow.uomCode = selectedUom.value
        }
        // }
        return updatedRow
      }
      return row
    }
    );
    setSelectedItems(updatedData as ISelectedItems[]);
    if (setRowItemDetail) {
      const id = existingLineItems?.find((item) => item?.itemCode === newRow?.ArticleCode)?.id
      const updatedRow = updatedData.find((row) => row.ArticleCode === newRow.ArticleCode)
      if (id && updatedRow) {
        const calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(updatedRow?.defaultPriceValue) / (1 + Number(updatedRow?.taxTypeValue) / 100)) : Number(updatedRow?.defaultPriceValue)
        const taxAmount = valueType === 'NotApplicable' ? 0 :
          valueIsTaxInclusive ?
            (Number(updatedRow?.qty) * Number(updatedRow?.defaultPriceValue)) / (1 + (Number(updatedRow?.taxTypeValue) / 100)) * (Number(updatedRow?.taxTypeValue) / 100)
            :
            (Number(updatedRow?.taxTypeValue) / 100) * (Number(updatedRow?.qty) * Number(updatedRow?.defaultPriceValue))
        const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(updatedRow?.qty) * Number(updatedRow?.defaultPriceValue)) / (1 + (Number(updatedRow?.taxTypeValue) / 100)) : (Number(updatedRow?.qty) * Number(updatedRow?.defaultPriceValue))
        setRowItemDetail(id,
          { name: 'Qty', value: updatedRow?.qty },
          { name: 'unitAmnt', value: updatedRow?.defaultPriceValue },
          { name: 'defaultPrice', value: updatedRow?.basePrice },
          { name: 'unitPrice', value: calculatedUnitPrice },
          { name: 'taxAmount', value: taxAmount },
          { name: 'totalAmount', value: totalAmount },
          { name: 'taxableAmount', value: totalAmount },
          { name: 'uomCode', value: updatedRow?.uomCode },
          { name: 'uomDesc', value: updatedRow?.uomDesc },
        )
      }
    }
    return newRow; // Return the updated row
  };
  const updateSelectedItem = (id: string, row: ISelectedItems) => {
    const existingRow = selectedItems.find((item) => item.ArticleCode === id)
    if (existingRow) {
      const copy = [...selectedItems]
      const index = copy.findIndex((item) => item.ArticleCode === id)
      copy.splice(index, 1, row)
      setSelectedItems(copy)
    }
  };
  // Apply unit adjustment to visible selected items grid price column
  useEffect(() => {
    if (!unitAdjSignal) {
      return;
    }
    if (selectedItems.length === 0) {
      return;
    }
    if (unitAdjMode === 'Addition' && !userHasAdditionOnLineitemPrevillage && !userHasPriceUpdatePrevilage) {
      toast.error('You do not have permission to apply addition to price')
      return
    }
    if (unitAdjMode === 'Subtraction' && !userHasDiscountOnLineitemPrevillage && !userHasPriceUpdatePrevilage) {
      toast.error('You do not have permission to apply discount to price')
      return
    }
    // backup once on first apply in a series
    setSelectedItemsBackup(selectedItems)
    const adjusted = selectedItems.map((row) => {
      // const currentPrice = Number(row?.defaultPriceValue) || 0
      const currentPrice = Number(row?.defaultPriceValue) || 0
      const delta = unitAdjType === 'Amount' ? (unitAdjValue || 0) : (currentPrice * ((unitAdjValue || 0) / 100))
      // const newPrice = currentPrice + delta
      const newPrice = unitAdjMode === 'Subtraction' ? (currentPrice - delta) : (currentPrice + delta)
      return { ...row, defaultPriceValue: newPrice }
    })
    setSelectedItems(adjusted)
  }, [unitAdjSignal])

  // Clear unit adjustment and restore original prices
  useEffect(() => {
    if (!unitAdjClearSignal) {
      return;
    }
    if (Array.isArray(selectedItemsBackup)) {
      setSelectedItems(selectedItemsBackup)
      // setSelectedItems(selectedItemsBackup.map((i: any) => ({ ...i, defaultPriceValue: i?.unitAmnt })))
    }
    setSelectedItemsBackup(null)
  }, [unitAdjClearSignal])

  const handleRemoveRow = (articleCode: string) => {
    // Remove from selectedItems
    setSelectedItems(selectedItems.filter(item => item.ArticleCode !== articleCode));
    // Remove from rowSelectionModel
    setRowSelectionModel(rowSelectionModel.filter(id => id !== articleCode));
    // Handle line item removal if available
    if (handleLineItemsRemove) {
      const id = existingLineItems?.find((item) => item?.itemCode === articleCode)?.id
      if (id) {
        handleLineItemsRemove([id]);
      }
    }
  };
  const handleUomBasedQtyEntry = (detail: { uom: string, qty: number, rowId: string, uomDesc: string }) => {
    const selectedItemsCopy = [...selectedItems]
    const selectedItem = selectedItemsCopy.find((item) => item.ArticleCode === detail.rowId)
    const selectedItemIndex = selectedItemsCopy.findIndex((item) => item.ArticleCode === detail.rowId)
    if (selectedItem) {
      const uomQtyDetail = selectedItem?.uomQty || []
      const existingUOmQty = uomQtyDetail.find((uomQtyDetailItem) => uomQtyDetailItem.uomCode === detail.uom)
      const id = existingLineItems?.find((item) => item?.itemCode === detail.rowId)?.id
      if (existingUOmQty) {
        const existingUomQtyIndex = uomQtyDetail.findIndex((uomQtyDetailItem) => uomQtyDetailItem.uomCode === detail.uom)
        uomQtyDetail.splice(existingUomQtyIndex, 1, { ...existingUOmQty, quantity: detail.qty })
        selectedItemsCopy.splice(selectedItemIndex, 1, { ...selectedItem, uomQty: uomQtyDetail })
        if (setRowItemDetail && id) {
          setRowItemDetail(id, { name: 'uomQty', value: uomQtyDetail })
        }
      }
      else {
        uomQtyDetail.push({ uomCode: detail.uom, quantity: detail.qty, uomDesc: detail?.uomDesc })
        selectedItemsCopy.splice(selectedItemIndex, 1, { ...selectedItem, uomQty: uomQtyDetail })
        if (setRowItemDetail && id) {
          setRowItemDetail(id, { name: 'uomQty', value: uomQtyDetail })
        }
      }
      setSelectedItems(selectedItemsCopy)
    }
  }
  const handleClearAll = () => {
    // Clear all selected items
    setSelectedItems([]);
    setRowSelectionModel([]);

    // Handle line item removal for all items if available
    if (handleLineItemsRemove && existingLineItems) {
      existingLineItems.forEach((item) => {
        if (item?.id) {
          handleLineItemsRemove([item.id]);
        }
      });
    }

    // Call handleEmptyLineItemAdd if available
    if (handleEmptyLineItemAdd) {
      handleEmptyLineItemAdd();
    }
  };
  const getExistingLineItemId = (articleCode: string) => {
    return existingLineItems?.find((lt) => lt?.itemCode === articleCode)?.id
  }
  const getSelectedItemActions = (row: ISelectedItems) => {
    const actions: { key: string, icon: ReactNode, label: string, onClick: () => void }[] = [
      {
        key: 'remove',
        icon: <DeleteIcon color='error' fontSize="small" />,
        label: 'Remove',
        onClick: () => handleRemoveRow(row?.ArticleCode)
      }
    ]
    if (Array.isArray(row?.itemImages) && row?.itemImages?.length > 0) {
      actions.push({
        key: 'image',
        icon: <Image color='primary' fontSize="small" />,
        label: 'Image',
        onClick: () => {
          setSelectedImage(row?.itemImages?.map((url: string) => ({ src: url })))
          setSelectedItemName(row?.ArticleName)
          setSelectedItemCode(row?.ArticleCode)
          setOpenImage(true)
        }
      })
    }
    if (row?.itemSubs && row?.itemSubs?.length > 0 && enableItemSubstitution) {
      actions.push({
        key: 'substitutes',
        icon: <SwapVerticalCircle color='primary' fontSize="small" />,
        label: 'Substitutes',
        onClick: () => {
          const lineitemId = existingLineItems?.find((lt) => lt?.itemCode === row?.ArticleCode)?.id
          setOpenSubstituteItems(true)
          setSelectedSubstituteLineitem(lineitemId as string)
          setSelectedSubstituteItemCode(row?.ArticleCode as string)
          if (row?.itemSubs) {
            setSelectedLineitemSubstitute(row?.itemSubs)
          }
        }
      })
    }
    if (row?.setInfo && row?.setInfo?.variantItems?.length > 0) {
      actions.push({
        key: 'set-variants',
        icon: <GroupWork color='primary' fontSize="small" />,
        label: 'Set Variants',
        onClick: () => {
          const lineitemId = getExistingLineItemId(row?.ArticleCode)
          setOpenSetVariationItems(true)
          setSelectedSetLineitem(lineitemId as string)
          if (row?.setInfo) {
            setSelectedLineItemVariants(row?.setInfo?.variantItems)
          }
        }
      })
    }
    if (row?.serialData && row?.serialData?.length > 0) {
      actions.push({
        key: 'batch',
        icon: <BatchPredictionOutlined color='primary' fontSize="small" />,
        label: 'Manage Batch',
        onClick: () => {
          const lineitemId = getExistingLineItemId(row?.ArticleCode)
          handleOpenBatchControl && handleOpenBatchControl(lineitemId as string, row?.ArticleCode as string, row?.ArticleName as string, row?.serialData.map((sd: any) => ({ ...sd, code: sd?.serialDefCode })))
        }
      })
    }
    if (enableWarrantyDate && handleWarantyModalOpen) {
      actions.push({
        key: 'warranty',
        icon: row?.warrantyEndDate ? <EventAvailable color={'success'} fontSize="small" /> : <DateRangeRounded color={'primary'} fontSize="small" />,
        label: 'Add Warranty End Date',
        onClick: () => {
          const lineitemId = getExistingLineItemId(row?.ArticleCode)
          handleWarantyModalOpen(lineitemId as string, row?.warrantyEndDate)
        }
      })
    }
    return actions
  }
  const renderUomBasedQty = (row: ISelectedItems) => {
    let totalQtyInBaseUom = 0;
    const smallBaseUOm = row?.uoms?.find((uom: any) => uom.conversionFactor === 1);
    const otherConversionUoms = row?.uoms?.filter((uom: any) => uom.conversionFactor !== 1);
    otherConversionUoms?.forEach((uom: any) => {
      const existingUomQty = row?.uomQty?.find((uq: any) => uq.uomCode === uom?.value)
      totalQtyInBaseUom += existingUomQty && existingUomQty.quantity ? existingUomQty.quantity * uom.conversionFactor : 0
    })
    totalQtyInBaseUom += (smallBaseUOm && row?.uomQty) ? row?.uomQty?.find((uq: any) => uq.uomCode === smallBaseUOm?.value)?.quantity || 0 : 0
    return (
      <Stack spacing={.5} direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'stretch', sm: 'center' }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={'stretch'} spacing={1} sx={{ py: .5, width: '100%' }}>
          {
            row.uoms?.map((uom: any, index: number) => {
              const existingUomQty = row?.uomQty?.find((uq: any) => uq.uomCode === uom?.value)
              return (
                <Stack key={uom?.value + index} direction="row" alignItems="stretch" spacing={1} sx={{ width: { xs: '100%', sm: 'auto' }, flex: { sm: 1 } }}>
                  <Box sx={{ width: '100%' }}>
                    <UomBasedQty
                      uomCode={uom?.value}
                      uomDesc={uom?.description}
                      rowId={row.ArticleCode}
                      onQtyChange={handleUomBasedQtyEntry}
                      initialQty={existingUomQty ? existingUomQty.quantity : undefined}
                    />
                  </Box>
                  {
                    index < (row.uoms?.length || 0) - 1 && !smallScreen &&
                    <Divider orientation="vertical" flexItem />
                  }
                </Stack>
              )
            })
          }
        </Stack>
        {
          totalQtyInBaseUom > 0 && false &&
          <Typography fontWeight={'bold'} variant="caption">{`${formatNumber(totalQtyInBaseUom)} ${smallBaseUOm?.description?.toLowerCase() || 'pcs'}`}</Typography>
        }
      </Stack>
    )
  }
  const initialSelectedItemsColumns: GridColDef[] = [
    { field: 'ArticleName', headerName: 'Name', flex: 1 },
    {
      field: 'uomDesc',
      headerName: 'UOM',
      flex: 0.5,
      editable: enableUomConversion,
      type: 'singleSelect',
      valueOptions: (params) => {
        return params.row?.uoms?.map((uom: any) => uom.description) || []
      },
      renderCell: (params) => (
        <Stack direction="row" alignItems="center" spacing={0.5}>
          <Typography variant="body2">{params.value}</Typography>
          {enableUomConversion && params.row?.uoms?.length > 1 && (
            <SyncAlt sx={{ fontSize: 13, opacity: 0.7 }} color="primary" />
          )}
        </Stack>
      )
    },
    {
      field: 'qty',
      headerName: 'Qty',
      flex: smallScreen ? 1 : .5,
      editable: true,
    },

    {
      field: 'actions',
      type: 'actions',
      width: 50,
      getActions: ({ row }) => {
        return getSelectedItemActions(row).map((action) => (
          <GridActionsCellItem
            key={action.key}
            icon={action.icon as ReactElement}
            label={action.label}
            onClick={action.onClick}
          />
        ))
      }
    },
  ];
  const [selectedItemsColumns, setSelectedItemColumns] = useState<GridColDef[]>(initialSelectedItemsColumns)
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'test.4loopes.com',
    "endurance.4loop.tech",
    'endurance.technotrendset.net',
  ].includes(window.location.hostname);
  const { data: categories } = useQuery({
    queryKey: ['category',],
    queryFn: () => getCategories({
      component: 'CoMP000000060',
      reference: articleType || '1',
      user: localStorage.getItem('code') as string,
      voucherDefn: documentDef
    }),
  })
  const { data: itemDetails, isFetching } = useQuery({
    queryKey: ['item_details_by_category', category],
    queryFn: () => getItemDetailForDocument(
      {
        category: category?.code,
        documentDef,
        branch: isEmbaskuDomain ? undefined : activeBranch,
      }
    ),
    enabled: Boolean(category),
  })
  //console.log('itemDetails', itemDetails)
  const onContinueClick = () => {
    if (selectedItems.length > 0 && handleAddItemsInbulk) {
      handleAddItemsInbulk(
        selectedItems.map((item) => (
          {
            code: item?.ArticleCode,
            name: item?.ArticleName,
            qty: item?.qty,
            price: Number(item?.defaultPriceValue || 0),
            uom: item?.uomCode,
            uomDesc: item?.uomDesc,
            tax: item?.taxTypeCode,
            taxDesc: item?.taxTypeDesc,
            taxValue: item?.taxTypeValue,
            category: item?.preferenceDesc,
          }
        ))
      )
    }
  }
  useEffect(() => {
    const columnsCopy = [...initialSelectedItemsColumns]
    if (allowUomBasedQtyEntry) {
      const qtyColumnIndex = initialSelectedItemsColumns.findIndex((column) => column.field === 'qty')
      const uomColumnIndex = initialSelectedItemsColumns.findIndex((column) => column.field === 'uomDesc')
      if (qtyColumnIndex !== -1) {
        columnsCopy[qtyColumnIndex] = {
          field: 'qty',
          headerName: 'Qty',
          flex: 1,
          renderCell: (params) => renderUomBasedQty(params.row)
        }
        if (uomColumnIndex !== -1) {
          columnsCopy.splice(1, uomColumnIndex)
        }
      }
    }
    if (valueType !== 'NotApplicable') {
      const index = initialSelectedItemsColumns.length - 1
      columnsCopy.splice(index, 0, {
        field: 'defaultPriceValue',
        headerName: 'Amount',
        type: 'number',
        flex: smallScreen ? 1 : 0.5,
        editable: !valueRuleFixed && (userHasPriceUpdatePrevilage || userHasDiscountOnLineitemPrevillage || userHasAdditionOnLineitemPrevillage)
      })
    }
    setSelectedItemColumns(columnsCopy);
  }, [allowUomBasedQtyEntry, valueType, selectedItems])
  useEffect(() => {
    if (rowSelectionModel.length === 0) {
      setSelectedItems([])
      if (handleEmptyLineItemAdd) {
        handleEmptyLineItemAdd()
      }
      return;
    }
    // new insertion to selected items
    if (selectedItems.length === 0) {
      const selectedItemDetails = itemDetails?.filter((item: any) => rowSelectionModel?.includes(item?.article_info?.code))
      setSelectedItems(
        selectedItemDetails?.map((item: any) => {
          const substitutes = item?.article_info?.replacement
          let itemSubs: any[] = []
          if (Array.isArray(substitutes) && substitutes?.length > 0) {
            itemSubs = substitutes?.map((sub: any) => ({
              code: sub?.code,
              name: sub?.name,
              id: randomId(),
            }))
          }
          const set = item?.article_info?.package
          let setBaseItems: SetBaseItem[] = [];
          let setVariantItems: SetVariant[] = []
          if (Array.isArray(set?.package_item) && set?.package_item?.length > 0) {
            setBaseItems = set?.package_item?.map((pItem: any) => ({
              code: pItem?.code,
              name: pItem?.name,
              quantity: pItem?.quantity,
            }))
          }
          if (Array.isArray(set?.variation) && set?.variation?.length > 0) {
            setVariantItems = set?.variation?.map((v: any) => (
              {
                id: v?.id,
                description: v?.description,
                items: v?.items?.map((vItem: any) => ({
                  id: randomId(),
                  code: vItem?.code,
                  name: vItem?.name,
                  uom: vItem?.uomDescription,
                  quantity: vItem?.quantity
                }))
              }
            ))
          }
          const images = item?.article_info?.attachment
          let itemImages: string[] = []
          if (Array.isArray(images) && images?.length > 0) {
            itemImages = images?.map((sub: any) => sub?.url)
          }
          const articleType = item?.article_info?.gslType
          const defaultUomDetail = {
            description: item?.article_info?.description,
            value: item?.article_info?.uom,
            conversionFactor: 1,
            isDefault: true,
          }
          const conversionUomsDetail = item?.conversion_definition?.map((conv: any) => (
            {
              description: conv?.description,
              value: conv?.fromUOM,
              conversionFactor: conv?.toQty,
              isDefault: conv?.remark === 'default'
            }
          )) || []
          const itemUoms = [...conversionUomsDetail, { ...defaultUomDetail, isDefault: !conversionUomsDetail.some((uom: any) => uom.isDefault) }]
          let itemSerialDetail: SerialData[] | undefined = undefined
          if (Array.isArray(item?.serial_definition) && item?.serial_definition?.length > 0) {
            itemSerialDetail = item?.serial_definition?.map((serial: any) => {
              return {
                id: randomId(),
                serialNumber: '',
                serialDefCode: serial?.code,
                description: serial?.description,
              }
            })
          }
          return {
            ArticleCode: item?.article_info?.code,
            ArticleName: item?.article_info?.name,
            qty: 1,
            basePrice: item?.article_info?.priceValue || 0,
            defaultPriceValue: item?.article_info?.priceValue || 0,
            uomCode: itemUoms.find((uom: any) => uom.isDefault)?.value,
            uomDesc: itemUoms.find((uom: any) => uom.isDefault)?.description,
            taxTypeCode: item?.article_info?.tax?.at(0)?.taxCode,
            taxTypeDesc: item?.article_info?.tax?.at(0)?.taxDescription,
            taxTypeValue: item?.article_info?.tax?.at(0)?.taxAmount,
            preferenceDesc: item?.article_info?.prefdescription,
            articleType,
            itemSubs,
            setInfo: {
              baseItems: setBaseItems,
              variantItems: setVariantItems,
            },
            itemImages,
            uoms: itemUoms,
            serialData: itemSerialDetail
          }
        }))
      if (addLineItemWithValues) {
        const values = selectedItemDetails?.map((selectedItem: any) => {
          const calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(selectedItem?.article_info?.priceValue || 0) / (1 + selectedItem?.article_info?.tax?.at(0)?.taxAmount / 100)) : Number(selectedItem?.article_info?.priceValue || 0)
          const taxAmount = valueType === 'NotApplicable' ? 0 :
            valueIsTaxInclusive ?
              (Number(selectedItem?.article_info?.priceValue || 0)) / (1 + (selectedItem?.article_info?.tax?.at(0)?.taxAmount / 100)) * (selectedItem?.article_info?.tax?.at(0)?.taxAmount / 100)
              :
              (selectedItem?.article_info?.tax?.at(0)?.taxAmount / 100) * (Number(selectedItem?.article_info?.priceValue || 0))
          const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(selectedItem?.article_info?.priceValue)) / (1 + (selectedItem?.article_info?.tax?.at(0)?.taxAmount / 100)) : (Number(selectedItem?.article_info?.priceValue))
          const substitutes = selectedItem?.article_info?.replacement
          let itemSubs: any[] = []
          if (Array.isArray(substitutes) && substitutes?.length > 0) {
            itemSubs = substitutes?.map((sub: any) => ({
              code: sub?.code,
              name: sub?.name,
              id: randomId(),
            }))
          }
          const set = selectedItem?.article_info?.package
          let setBaseItems: SetBaseItem[] = [];
          let setVariantItems: SetVariant[] = []
          if (Array.isArray(set?.package_item) && set?.package_item?.length > 0) {
            setBaseItems = set?.package_item?.map((pItem: any) => ({
              code: pItem?.code,
              name: pItem?.name,
              quantity: pItem?.quantity,
            }))
          }
          if (Array.isArray(set?.variation) && set?.variation?.length > 0) {
            setVariantItems = set?.variation?.map((v: any) => (
              {
                id: v?.id,
                description: v?.description,
                items: v?.items?.map((vItem: any) => ({
                  id: randomId(),
                  code: vItem?.code,
                  name: vItem?.name,
                  uom: vItem?.uomDescription,
                  quantity: vItem?.quantity
                }))
              }
            ))
          }
          const articleType = selectedItem?.article_info?.gslType
          const defaultUomDetail = {
            description: selectedItem?.article_info?.description,
            value: selectedItem?.article_info?.uom,
            conversionFactor: 1,
            isDefault: true,
          }
          const conversionUomsDetail = selectedItem?.conversion_definition?.map((conv: any) => (
            {
              description: conv?.description,
              value: conv?.fromUOM,
              conversionFactor: conv?.toQty,
              isDefault: conv?.remark === 'default'
            }
          )) || []
          const itemUoms = [...conversionUomsDetail, { ...defaultUomDetail, isDefault: !conversionUomsDetail.some((uom: any) => uom.isDefault) }]
          return {
            unitAmnt: selectedItem?.article_info?.priceValue || 0,
            defaultPrice: selectedItem?.article_info?.priceValue,
            itemCategory: selectedItem?.article_info?.prefdescription,
            itemCode: selectedItem?.article_info?.code,
            uomCode: itemUoms.find((uom: any) => uom.isDefault)?.value,
            uomDesc: itemUoms.find((uom: any) => uom.isDefault)?.description,
            taxableAmount: totalAmount,
            taxAmount: taxAmount,
            totalAmount: totalAmount,
            taxValue: selectedItem?.article_info?.tax?.at(0)?.taxAmount,
            taxId: selectedItem?.article_info?.tax?.at(0)?.taxCode,
            unitPrice: calculatedUnitPrice,
            defaultUomCode: itemUoms.find((uom: any) => uom.isDefault)?.value,
            description: selectedItem?.article_info?.name,
            itemSubs: itemSubs,
            setInfo: {
              baseItems: setBaseItems,
              variantItems: setVariantItems,
            },
            articleType,
          }
        })
        addLineItemWithValues(values, false)
      }
      return;
    }
    // remove items from selected items
    if (selectedItems.length > rowSelectionModel.length) {
      setSelectedItems(selectedItems.filter((selected) => rowSelectionModel.includes(selected?.ArticleCode)))
      const itemsToRemove = selectedItems.filter((selected) => !rowSelectionModel.includes(selected?.ArticleCode))
      const itemCodes = itemsToRemove.map((item: any) => item?.ArticleCode)
      if (handleLineItemsRemove && existingLineItems) {
        const lineItemsToRemove = existingLineItems?.filter((lItem) => itemCodes.includes(lItem?.itemCode))
        const ids = lineItemsToRemove?.map((lItem: any) => lItem?.id)
        handleLineItemsRemove(ids)
      }
      return;
    }
    // add new items to selected items
    const selectedItemCodes = selectedItems.map((selected: any) => selected?.ArticleCode)
    const newIds = rowSelectionModel.filter((id: any) => !selectedItemCodes.includes(id)) // fiter items that are not selected already
    const newItemDetails = itemDetails?.filter((item: any) => newIds?.includes(item?.article_info?.code))?.map((item: any) => {
      const substitutes = item?.article_info?.replacement
      let itemSubs: any[] = []
      if (Array.isArray(substitutes) && substitutes?.length > 0) {
        itemSubs = substitutes?.map((sub: any) => ({
          code: sub?.code,
          name: sub?.name,
          id: randomId(),
        }))
      }
      const set = item?.article_info?.package
      let setBaseItems: SetBaseItem[] = [];
      let setVariantItems: SetVariant[] = []
      if (Array.isArray(set?.package_item) && set?.package_item?.length > 0) {
        setBaseItems = set?.package_item?.map((pItem: any) => ({
          code: pItem?.code,
          name: pItem?.name,
          quantity: pItem?.quantity,
        }))
      }
      if (Array.isArray(set?.variation) && set?.variation?.length > 0) {
        setVariantItems = set?.variation?.map((v: any) => (
          {
            id: v?.id,
            description: v?.description,
            items: v?.items?.map((vItem: any) => ({
              id: randomId(),
              code: vItem?.code,
              name: vItem?.name,
              uom: vItem?.uomDescription,
              quantity: vItem?.quantity
            }))
          }
        ))
      }
      const images = item?.article_info?.attachment
      let itemImages: string[] = []
      if (Array.isArray(images) && images?.length > 0) {
        itemImages = images?.map((sub: any) => sub?.url)
      }
      const articleType = item?.article_info?.gslType
      const defaultUomDetail = {
        description: item?.article_info?.description,
        value: item?.article_info?.uom,
        conversionFactor: 1,
        isDefault: true,
      }
      const conversionUomsDetail = item?.conversion_definition?.map((conv: any) => (
        {
          description: conv?.description,
          value: conv?.fromUOM,
          conversionFactor: conv?.toQty,
          isDefault: conv?.remark === 'default'
        }
      )) || []
      const itemUoms = [...conversionUomsDetail, { ...defaultUomDetail, isDefault: !conversionUomsDetail.some((uom: any) => uom.isDefault) }]
      let itemSerialDetail: SerialData[] | undefined = undefined
      if (Array.isArray(item?.serial_definition) && item?.serial_definition?.length > 0) {
        itemSerialDetail = item?.serial_definition?.map((serial: any) => {
          return {
            id: randomId(),
            serialNumber: '',
            serialDefCode: serial?.code,
            description: serial?.description,
          }
        })
      }
      return {
        ArticleCode: item?.article_info?.code,
        ArticleName: item?.article_info?.name,
        qty: 1,
        basePrice: item?.article_info?.priceValue,
        defaultPriceValue: item?.article_info?.priceValue,
        uomCode: itemUoms.find((uom: any) => uom.isDefault)?.value,
        uomDesc: itemUoms.find((uom: any) => uom.isDefault)?.description,
        taxTypeCode: item?.article_info?.tax?.at(0)?.taxCode,
        taxTypeDesc: item?.article_info?.tax?.at(0)?.taxDescription,
        taxTypeValue: item?.article_info?.tax?.at(0)?.taxAmount,
        preferenceDesc: item?.article_info?.prefdescription,
        articleType,
        itemSubs,
        setInfo: {
          baseItems: setBaseItems,
          variantItems: setVariantItems,
        },
        itemImages,
        uoms: itemUoms,
        serialData: itemSerialDetail
      }
    })
    if (placeLastSelectedItemAtTheTop) {
      setSelectedItems(prev => [...newItemDetails, ...prev])
    }
    else {
      setSelectedItems([...selectedItems, ...newItemDetails])
    }
    if (addLineItemWithValues && newItemDetails?.length > 0) {
      const values = newItemDetails?.map((itemDetail: any) => {
        const calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(itemDetail?.defaultPriceValue || 0) / (1 + itemDetail?.taxTypeValue / 100)) : Number(itemDetail?.defaultPriceValue || 0)
        const taxAmount = valueType === 'NotApplicable' ? 0 :
          valueIsTaxInclusive ?
            (Number(itemDetail?.defaultPriceValue || 0)) / (1 + (itemDetail?.taxTypeValue / 100)) * (itemDetail?.taxTypeValue / 100)
            :
            (itemDetail?.taxTypeValue / 100) * (Number(itemDetail?.defaultPriceValue || 0))
        const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(itemDetail?.defaultPriceValue || 0)) / (1 + (itemDetail?.taxTypeValue / 100)) : (Number(itemDetail?.defaultPriceValue || 0))
        return {
          unitAmnt: itemDetail?.defaultPriceValue,
          defaultPrice: itemDetail?.defaultPriceValue,
          itemCategory: itemDetail?.preferenceDesc,
          itemCode: itemDetail?.ArticleCode,
          uomCode: itemDetail?.uomCode,
          uomDesc: itemDetail?.uomDesc,
          taxableAmount: totalAmount,
          taxAmount: taxAmount,
          totalAmount: totalAmount,
          taxValue: itemDetail?.taxTypeValue,
          taxId: itemDetail?.taxTypeCode,
          unitPrice: calculatedUnitPrice,
          defaultUomCode: itemDetail?.uomCode,
          description: itemDetail?.ArticleName,
          itemSubs: itemDetail?.itemSubs,
          setInfo: itemDetail?.setInfo,
          articleType: itemDetail?.articleType,
        }
      })
      addLineItemWithValues(values, true)
    }
  }, [rowSelectionModel])
  useEffect(() => {
    if (clearItems) {
      setSelectedItems([]);
      setRowSelectionModel([]);
      setCategory(null);
      setCategoryInputValue('')
      setShowSelectedItemsOnSmScreen(false);
    }
  }, [clearItems])
  // useEffect(() => {
  //   if (enableSerialNumber && viewMode === 'inPage') {
  //     const serialColumn: GridColDef = {
  //       field: 'serialData',
  //       headerName: 'Serial #',
  //       flex: 1,
  //       valueGetter: (value: any) => {
  //         const serialData = Array.isArray(value) && value?.length > 0 ? value?.map((data: any) => data?.serialNumber) : []
  //         return serialData.join(', ')
  //       }
  //     }
  //     const columnsCopy = [...initialSelectedItemsColumns]
  //     columnsCopy.splice(-1, 0, serialColumn)
  //     setSelectedItemColumns(columnsCopy)
  //   }
  // }, [enableSerialNumber, viewMode])
  useEffect(() => {
    if (enableSerialNumber && viewMode === 'inPage') {
      const someItemsHasSerialDetail = existingLineItems?.some((item) => item?.serialData && item?.serialData?.length > 0)
      const selectedItemsCopy = [...selectedItems]
      if (someItemsHasSerialDetail) {
        const itemsWithSerialDetail = existingLineItems?.filter((item) => item?.serialData && item?.serialData?.length > 0)
        itemsWithSerialDetail?.forEach((exItem) => {
          const itemCode = exItem.itemCode
          const selectedItem = selectedItemsCopy?.find((sItem) => sItem.ArticleCode === itemCode)
          const selectedItemIndex = selectedItemsCopy?.findIndex((sItem) => sItem.ArticleCode === itemCode)
          if (selectedItem) {
            selectedItemsCopy.splice(selectedItemIndex, 1, {
              ...selectedItem,
              serialData: exItem.serialData
            })
          }

        })
      }
      setSelectedItems(selectedItemsCopy)
    }
  }, [existingLineItems, viewMode, enableSerialNumber])
  useEffect(() => {
    if (enableWarrantyDate && viewMode === 'inPage') {
      const someItemsHasWarantyEndDate = existingLineItems?.some((item) => item?.warrantyEndDate)
      const selectedItemsCopy = [...selectedItems]
      if (someItemsHasWarantyEndDate) {
        const itemsWithWarantyEndDate = existingLineItems?.filter((item) => item?.warrantyEndDate)
        itemsWithWarantyEndDate?.forEach((exItem) => {
          const itemCode = exItem.itemCode
          const selectedItem = selectedItemsCopy?.find((sItem) => sItem.ArticleCode === itemCode)
          const selectedItemIndex = selectedItemsCopy?.findIndex((sItem) => sItem.ArticleCode === itemCode)
          if (selectedItem) {
            selectedItemsCopy.splice(selectedItemIndex, 1, {
              ...selectedItem,
              warrantyEndDate: exItem?.warrantyEndDate
            })
          }

        })
      }
      setSelectedItems(selectedItemsCopy)
    }
  }, [existingLineItems, viewMode, enableWarrantyDate])
  return (
    <>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {
          viewMode === 'modal' && (
            <>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: '#f9f9fb',
                  p: .5,
                }}
              >
                <Typography>
                  Add items in bulk
                </Typography>
                <IconButton
                  onClick={handleClose}
                >
                  <CloseIcon color="error" />
                </IconButton>

              </Box>
              <Divider />
            </>
          )
        }

        {
          smallScreen ? (
            <>
              {
                !showSelectedItemsOnSmScreen ? (
                  <Stack spacing={1}>
                    <Box
                      sx={{
                        p: 1,
                      }}
                    >
                      <Stack spacing={1}>
                        <Autocomplete
                          options={
                            categories ?
                              constructCategory(
                                categories?.filter((obj: any, index: any, self: any) =>
                                  index === self.findIndex((t: any) => t.description === obj.description))
                              )?.sort((a: any, b: any) => -b.parentDesc.localeCompare(a.parentDesc))
                              :
                              []
                          }
                          groupBy={(option) => option?.parentDesc}
                          renderGroup={(params) => (
                            <div key={params.key} style={{ marginLeft: '8px' }}>
                              <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                              <ul style={{ paddingLeft: '20px', margin: 0, listStyle: 'none' }}>{params.children}</ul>
                            </div>
                          )}
                          value={category}
                          onChange={handleCategoryChange}
                          inputValue={categoryInputValue}
                          onInputChange={handleCategoryInputValueChange}
                          renderInput={(params) => <TextField {...params} label="Category" />}
                          getOptionLabel={(option: any) => option?.description}
                          isOptionEqualToValue={(option, value) => option.id === value.id}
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

                        <Box
                          sx={{
                            height: 400
                          }}
                        >
                          <StyledDataGrid
                            density='compact'
                            disableColumnFilter
                            disableColumnSelector
                            disableDensitySelector
                            loading={isFetching}
                            columns={columns}
                            rows={itemDetails ? itemDetails : []}
                            getRowId={(row) => row.article_info?.code}
                            rowSelectionModel={rowSelectionModel}
                            onRowSelectionModelChange={(newRowSelectionModel) => {
                              setRowSelectionModel(newRowSelectionModel);
                            }}
                            // onRowDoubleClick={(params)=>{
                            //   console.log(params)
                            // }}
                            keepNonExistentRowsSelected
                            rowSelection
                            checkboxSelection
                            // disableRowSelectionOnClick
                            slotProps={{
                              toolbar: {
                                showQuickFilter: true,
                                printOptions: { disableToolbarButton: true },
                                csvOptions: { disableToolbarButton: true },
                              }
                            }}
                            slots={{ toolbar: GridToolbar }}
                          />
                        </Box>
                        {
                          selectedItems?.length > 0 && (
                            <Button
                              size='small'
                              variant='contained'
                              onClick={() => setShowSelectedItemsOnSmScreen(true)}
                              sx={{
                                alignSelf: 'center'
                              }}
                              endIcon={<DoneAll />}
                            >
                              Done
                            </Button>
                          )
                        }
                      </Stack>
                    </Box>
                  </Stack>
                )
                  :
                  (
                    <AnimatePresence>
                      <motion.div
                        initial={{ opacity: 0, x: 300 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 300 }}
                        transition={{
                          type: "spring",
                          stiffness: 300,
                          damping: 30
                        }}
                        style={{ width: '100%' }}
                      >
                        <Stack
                          spacing={1}
                          sx={{ p: 1, }}
                        >
                          <Box
                            sx={{
                              backgroundColor: '#f1efef',
                              p: 1,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}
                          >
                            <Typography variant="body2">
                              Selected Items
                            </Typography>
                            {selectedItems.length > 0 && (
                              <Stack direction='row' spacing={1} alignItems='center'>
                                <IconButton size='small' onClick={() => setShowSelectedItemsOnSmScreen(false)}>
                                  <ArrowBack fontSize='small' color='primary' />
                                </IconButton>
                                <Button
                                  size="small"
                                  variant="outlined"
                                  color="error"
                                  onClick={handleClearAll}
                                  startIcon={<DeleteIcon fontSize='small' />}
                                >
                                  Clear All
                                </Button>
                              </Stack>
                            )}
                          </Box>
                          <Box
                            sx={{
                              backgroundColor: '#f8f9f9',
                              // height:400,
                            }}
                          >
                            <Stack spacing={1}>
                              {selectedItems.map((item, index) => {
                                const showAmountField = selectedItemsColumns.some((column) => column.field === 'defaultPriceValue')
                                const showUomField = selectedItemsColumns.some((column) => column.field === 'uomDesc')
                                const showQtyField = selectedItemsColumns.some((column) => column.field === 'qty')
                                const amountEditable = !valueRuleFixed && Boolean(userHasPriceUpdatePrevilage || userHasDiscountOnLineitemPrevillage || userHasAdditionOnLineitemPrevillage)
                                const uomEditable = Boolean(enableUomConversion && (item.uoms?.length || 0) > 1)
                                return (
                                  <Box
                                    key={item.ArticleCode}
                                    sx={{
                                      border: '1px solid #e5e5e4',
                                      borderRadius: 1,
                                      p: 1,
                                      backgroundColor: 'white',
                                    }}
                                  >
                                    <Stack spacing={1}>
                                      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
                                        <Stack direction="row" alignItems="flex-start" spacing={1} sx={{ flex: 1, minWidth: 0 }}>
                                          <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{ mt: 0.25, minWidth: 16, fontWeight: 600 }}
                                          >
                                            {index + 1}.
                                          </Typography>
                                          <Typography variant="body2" fontWeight="bold" sx={{ flex: 1, whiteSpace: 'normal', wordBreak: 'break-word' }}>
                                            {item.ArticleName}
                                          </Typography>
                                        </Stack>
                                        <Stack direction="row" alignItems="center" flexShrink={0}>
                                          {getSelectedItemActions(item).map((action) => (
                                            <IconButton
                                              key={action.key}
                                              size="small"
                                              onClick={action.onClick}
                                              aria-label={action.label}
                                            >
                                              {action.icon}
                                            </IconButton>
                                          ))}
                                        </Stack>
                                      </Stack>
                                      {showUomField && (
                                        uomEditable ? (
                                          <TextField
                                            select
                                            size="small"
                                            label="UOM"
                                            fullWidth
                                            value={item.uomDesc || ''}
                                            onChange={(e) => {
                                              handleProcessRowUpdate({ ...item, uomDesc: e.target.value }, item)
                                            }}
                                          >
                                            {item.uoms?.map((uom) => (
                                              <MenuItem key={uom.value} value={uom.description}>
                                                {uom.description}
                                              </MenuItem>
                                            ))}
                                          </TextField>
                                        ) : (
                                          <Stack direction="row" alignItems="center" spacing={0.5}>
                                            <Typography variant="caption" color="text.secondary">UOM</Typography>
                                            <Typography variant="body2">{item.uomDesc}</Typography>
                                          </Stack>
                                        )
                                      )}
                                      {showAmountField && (
                                        <TextField
                                          size="small"
                                          label="Amount"
                                          type="number"
                                          fullWidth
                                          defaultValue={item.defaultPriceValue}
                                          key={`${item.ArticleCode}-amount-${item.defaultPriceValue}`}
                                          onBlur={(e) => {
                                            const nextValue = Number(e.target.value)
                                            if (Number(item.defaultPriceValue) === nextValue) {
                                              return
                                            }
                                            const updated = handleProcessRowUpdate({ ...item, defaultPriceValue: nextValue }, item)
                                            if (Number(updated?.defaultPriceValue) !== nextValue) {
                                              e.target.value = String(item.defaultPriceValue ?? '')
                                            }
                                          }}
                                          InputProps={{
                                            readOnly: !amountEditable,
                                          }}
                                        />
                                      )}
                                      {showQtyField && (
                                        allowUomBasedQtyEntry ? (
                                          renderUomBasedQty(item)
                                        ) : (
                                          <TextField
                                            size="small"
                                            label="Qty"
                                            type="number"
                                            fullWidth
                                            defaultValue={item.qty}
                                            key={`${item.ArticleCode}-qty-${item.qty}`}
                                            onBlur={(e) => {
                                              const nextValue = Number(e.target.value)
                                              if (Number(item.qty) === nextValue) {
                                                return
                                              }
                                              handleProcessRowUpdate({ ...item, qty: nextValue }, item)
                                            }}
                                          />
                                        )
                                      )}
                                    </Stack>
                                  </Box>
                                )
                              })}
                            </Stack>
                          </Box>
                        </Stack>
                      </motion.div>
                    </AnimatePresence>
                  )
              }
            </>
          ) :
            (
              <Grid container spacing={1}>
                {/* item list grid */}
                <Grid item xs={12} sm={4}>
                  <Box
                    sx={{
                      // backgroundColor:'#f1efef',
                      p: 1,
                      height: 'calc(98vh - 100px)',
                      // overflowY:'auto',
                    }}
                  >
                    <Stack spacing={1}>
                      <Autocomplete
                        options={
                          categories ?
                            constructCategory(
                              categories?.filter((obj: any, index: any, self: any) =>
                                index === self.findIndex((t: any) => t.description === obj.description))
                            )?.sort((a: any, b: any) => -b.parentDesc.localeCompare(a.parentDesc))
                            :
                            []
                        }
                        groupBy={(option) => option?.parentDesc}
                        renderGroup={(params) => (
                          <div key={params.key} style={{ marginLeft: '8px' }}>
                            <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                            <ul style={{ paddingLeft: '20px', margin: 0, listStyle: 'none' }}>{params.children}</ul>
                          </div>
                        )}
                        value={category}
                        onChange={handleCategoryChange}
                        inputValue={categoryInputValue}
                        onInputChange={handleCategoryInputValueChange}
                        renderInput={(params) => <TextField {...params} label="Category" />}
                        getOptionLabel={(option: any) => option?.description}
                        isOptionEqualToValue={(option, value) => option.id === value.id}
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

                      <Box
                        sx={{
                          height: 'calc(98vh - 160px)'
                        }}
                      >
                        <StyledDataGrid
                          density='compact'
                          disableColumnFilter
                          disableColumnSelector
                          disableDensitySelector
                          loading={isFetching}
                          columns={columns}
                          rows={itemDetails ? itemDetails : []}
                          getRowId={(row) => row.article_info?.code}
                          rowSelectionModel={rowSelectionModel}
                          onRowSelectionModelChange={(newRowSelectionModel) => {
                            setRowSelectionModel(newRowSelectionModel);
                          }}
                          // onRowDoubleClick={(params)=>{
                          //   console.log(params)
                          // }}
                          keepNonExistentRowsSelected
                          rowSelection
                          checkboxSelection
                          // disableRowSelectionOnClick
                          slotProps={{
                            toolbar: {
                              showQuickFilter: true,
                              printOptions: { disableToolbarButton: true },
                              csvOptions: { disableToolbarButton: true },
                            }
                          }}
                          slots={{ toolbar: GridToolbar }}
                        />
                      </Box>
                    </Stack>
                  </Box>
                </Grid>
                {/* selected items grid */}
                <Grid item xs={12} sm={8}>
                  <Stack
                    spacing={1}
                    sx={{ p: 1, }}
                  >
                    <Box
                      sx={{
                        backgroundColor: '#f1efef',
                        p: 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Typography>
                        Selected Items
                      </Typography>
                      {selectedItems.length > 0 && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={handleClearAll}
                          startIcon={<DeleteIcon />}
                        >
                          Clear All
                        </Button>
                      )}
                    </Box>
                    <Box
                      sx={{
                        backgroundColor: '#f8f9f9',
                        height: 'calc(98vh - 100px)',
                        p: 1,
                      }}
                    >

                      <StyledDataGrid
                        density={allowUomBasedQtyEntry ? 'comfortable' : 'compact'}
                        disableColumnFilter
                        disableColumnSelector
                        disableDensitySelector
                        columns={selectedItemsColumns}
                        rows={selectedItems ? selectedItems : []}
                        getRowId={(row) => row.ArticleCode}
                        disableRowSelectionOnClick
                        editMode="row"
                        processRowUpdate={handleProcessRowUpdate}
                        rowHeight={52}
                      />

                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            )
        }

      </Box>
      {
        viewMode === 'modal' && (
          <TrapFocus open disableAutoFocus disableEnforceFocus>
            <Fade appear={false} in={true}>
              <Paper
                role="dialog"
                aria-modal="false"
                aria-label="Cookie banner"
                square
                variant="outlined"
                tabIndex={-1}
                sx={{
                  position: 'fixed',
                  bottom: 0,
                  left: 100,
                  right: 0,
                  m: 0,
                  p: 2,
                  borderWidth: 0,
                  borderTopWidth: 1,
                  height: 60,
                  width: '85%'
                }}
              >
                <Stack
                >

                  <Stack
                    gap={2}
                    direction="row"
                    sx={{
                      flexShrink: 0,
                      alignSelf: 'flex-end',
                    }}
                  >
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => {
                        onContinueClick();
                        handleClose();
                      }}
                    >
                      Continue
                    </Button>
                    <Button
                      sx={{
                        color: 'black'
                      }}
                      variant="text"
                      size="small"
                      onClick={handleClose}
                    >
                      Cancel
                    </Button>
                  </Stack>
                </Stack>
              </Paper>
            </Fade>
          </TrapFocus>
        )
      }
      {
        viewMode !== 'modal' && (
          <Dialog
            open={openSubstituteItems}
            onClose={() => setOpenSubstituteItems(false)}
            PaperProps={{
              sx: {
                width: 600,
                borderRadius: 1,
              }
            }}
            fullScreen={smallScreen}
          >
            <LineItemSubstitutes
              onClose={handleCloseSubstituteSelector}
              substituteData={selectedLineitemSubstitute}
              lineitemId={selectedSubstituteLineitem}
              handleSubstituteSelection={setRowItemDetail!}
              documentDef={documentDef}
              existingQty={existingLineItems?.find((row) => row.id === selectedSubstituteLineitem)?.Qty as string}
              enableUomConversion={enableUomConversion ? enableUomConversion : false}
              valueIsTaxInclusive={valueIsTaxInclusive}
              valueType={valueType}
              updateSelectedItem={updateSelectedItem}
              selectedItemCode={selectedSubstituteItemCode}
            />
          </Dialog>
        )
      }
      {
        viewMode !== 'modal' && selectedSetVariants && handleSetVariantItemSelection && (
          <Dialog
            open={openSetVariationItems}
            onClose={() => setOpenSetVariationItems(false)}
            PaperProps={{
              sx: {
                width: 600,
                borderRadius: 1,
              }
            }}
            fullScreen={smallScreen}
          >
            <SetVariantSelector
              onClose={handleCloseSetVaritionSelector}
              variantData={selectedLineItemVariants}
              providedSelectedVariants={selectedSetVariants.find((sV) => sV.lineItemId === selectedSetLineitem)?.variantData || []}
              lineItemId={selectedSetLineitem}
              handleSetVariantItemSelection={handleSetVariantItemSelection}
              showVariantsGroupsInTabs
              variantsAreMutualyExclusive
            />
          </Dialog>
        )
      }
      <ImagePreview
        open={openImage}
        onClose={() => setOpenImage(false)}
        images={selectedImage}
        itemName={selectedItemName}
        itemCode={selectedItemCode}
      />
    </>
  )
}
