/* eslint-disable no-empty */
/* eslint-disable no-mixed-spaces-and-tabs */
import { useTheme } from '@mui/material/styles';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import { Autocomplete, Typography, createFilterOptions, IconButton, Tooltip, Fade, Divider, Skeleton, CircularProgress, Modal, ButtonGroup, Menu, MenuItem, Drawer, Popover, List, ListItem, ListItemButton, InputBase, ListItemText, ListItemIcon, Checkbox, FormControlLabel, FormControl, Select, SelectChangeEvent, DialogContent, DialogContentText, Dialog, DialogTitle, DialogActions, useMediaQuery, Collapse, Chip, LinearProgress } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined'
import CloseIcon from '@mui/icons-material/Close'
import * as React from 'react'
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
//imported for table 
import TextField from '@mui/material/TextField';
import saveConsignee from '../../api/consignees/saveConsignee';
import DeliveryDetailsModal, { StoreAssignment } from '../../components/DeliveryDetailsModal';
// import { useReactToPrint } from 'react-to-print'
import InitializeDocument from '../../api/document/initializeDocument'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useParams, useNavigate, useBlocker, useLocation, useSearchParams } from 'react-router-dom';
import saveV from '../../api/document/saveDocument'
import Draggable from 'react-draggable';
import dayjs, { Dayjs } from 'dayjs';
import removeDuplicates from '../../Utils/removeDuplicates';
import { PaperProps } from '@mui/material/Paper'
import CustomAlert from '../../components/common/alert';
import Alert from '@mui/material/Alert'
import { sampleDocuments } from '../../Utils/sampleDocuments';
import getDocumentToUpdateInfo from '../../api/document/getDocumentInfoBycode';
import updateDocument from '../../api/document/updateDocumentByCode';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import {
  randomId,
} from '@mui/x-data-grid-generator';
import getDocumentReference from '../../api/document/getDocumentReference';
import { DrawerHeader, drawerStateContext, drawerWidth } from '../root';
import { BranchContext } from '../../components/context/branchContext';
import { styled } from '@mui/material/styles';
import StoreIcon from '@mui/icons-material/Store';
import { FadingBalls } from 'react-cssfx-loading';
import BulkItems from './bulkItems';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ItemsFromReferenced from './reference/ItemsFromReferenced';
import type { unstable_BlockerFunction as BlockerFunction } from 'react-router-dom';
import TaxEnums from '../../Utils/taxEnums';
import BatchPredictionIcon from '@mui/icons-material/BatchPrediction';
import BatchControl from './batchControl';
import DocumentPreview from '../../components/V/preview/documentPreview';
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import getLookups from '../../api/common/getLookups';
import HelpIcon from '@mui/icons-material/HelpOutlineOutlined';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import ConsigneeForm from '../consignee/consigneeForm';
import getLineItemReferenceHistory from '../../api/document/getLineItemReferenceHistory';
import getItemDetailForDocument from '../../api/Warehouse/item/getItemDetailForDocument';
import utc from 'dayjs/plugin/utc'
import getArticleInfo from '../../api/Warehouse/item/getItemInfo';
import DocumentPreview3 from '../../components/V/preview/documentPreview3';
import UploadIcon from '@mui/icons-material/Upload';
import { useDropzone } from 'react-dropzone';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import DeleteIcon from '@mui/icons-material/Delete'
import formatFileSize from '../../Utils/formatFileSize';
import uploadAttachment from '../../api/common/uploadAttachment';
import { Add, ArrowBack, CalendarMonth, AccessTime, CameraAlt, Close, GroupWork, KeyboardArrowDown, LocalShipping, PriceCheckOutlined, Remove, SwapVerticalCircle, Mode, FormatLineSpacingOutlined, FormatListBulletedSharp, PlaylistAddCheck, PlaylistAdd } from '@mui/icons-material';
import processReceipt from '../../api/document/processReceipt';
import verifyPaymentAmount from '../../api/document/verifyPaymentAmount';
import toast, { Toaster } from 'react-hot-toast';
import { BOA_RECEIPT_URL, CBE_RECEIPT_URL, SIINQEE_RECEIPT_URL, TELE_BIRR_RECEIPT_URL } from '../../Utils/const/receiptUrls';
import taxes from '../../Utils/taxes';
import ImagePreview from '../../components/image/imagePreview';
import SetVariantSelector from './setVariantSelector';
import groupByVariationDescription from '../../Utils/groupSeLineitemVariations';
import LineItemSubstitutes from './lineItemSubstitutes';
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import getRemainingTime from '../../Utils/getRemainingTime';
import splitLineItemsBySerial from '../../Utils/splitLineitemsBySerialData';
import UomBasedQty from './uomBasedQty';
import { formatNumber } from '../../Utils/formatNumber';
import getQtySumByUom from '../../Utils/getQtySumByUom';
import DateExtn, { createDateExtnValue, createEmptyDateExtnValue, DateExtnValue, findExistingDateExtension, getEmptyDateExtnValues } from './DateExtn';
import getConsigneeInfo from '../../api/consignees/getConsigneeInfo';
import LineitemFormulationForm from './LineitemFormulationForm';
import { useVirtualizer } from '@tanstack/react-virtual';
dayjs.extend(utc)

const VirtualizedListbox = React.forwardRef<HTMLUListElement, React.HTMLAttributes<HTMLElement>>(
  function VirtualizedListbox(props, ref) {
    const { children, ...other } = props;
    const itemData = React.useMemo(() => React.Children.toArray(children), [children]);
    const parentRef = React.useRef<HTMLUListElement | null>(null);

    const setRefs = React.useCallback(
      (node: HTMLUListElement | null) => {
        parentRef.current = node;
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLUListElement | null>).current = node;
        }
      },
      [ref]
    );

    const rowVirtualizer = useVirtualizer({
      count: itemData.length,
      getScrollElement: () => parentRef.current,
      estimateSize: () => 40,
      overscan: 8,
    });

    return (
      <ul ref={setRefs} {...other}>
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative',
          }}
        >
          {rowVirtualizer.getVirtualItems().map((virtualRow) => {
            const item = itemData[virtualRow.index];
            return (
              <div
                key={String(virtualRow.key)}
                data-index={virtualRow.index}
                ref={rowVirtualizer.measureElement}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: '100%',
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                {item}
              </div>
            );
          })}
        </div>
      </ul>
    );
  }
);

interface ConsigneeOptionItemProps {
  optionProps: React.HTMLAttributes<HTMLLIElement>;
  option: any;
  inputValue: string;
  highlightColor: string;
}

const ConsigneeOptionItem = React.memo(function ConsigneeOptionItem({
  optionProps,
  option,
  inputValue,
  highlightColor,
}: ConsigneeOptionItemProps) {
  const name = option?.name ?? '';
  const idNumber = option?.idNumber ?? '';
  const nameMatches = match(name, inputValue, { insideWords: true });
  const nameParts = parse(name, nameMatches);
  const idNumberMatches = match(idNumber, inputValue, { insideWords: true });
  const idNumberParts = parse(idNumber, idNumberMatches);

  return (
    <Box component='li' sx={{ display: 'flex' }} {...optionProps}>
      <Box sx={{ flexGrow: 1 }}>
        <div>
          {nameParts.map((part: any, index: number) => (
            <span
              key={index}
              style={{
                fontWeight: part.highlight ? 700 : 400,
                color: part.highlight ? highlightColor : 'inherit',
              }}
            >
              {part.text.toLowerCase()}
            </span>
          ))}
        </div>
      </Box>
      <Box>
        <div>
          {idNumberParts.map((part: any, index: number) => (
            <span
              key={index}
              style={{
                fontWeight: part.highlight ? 700 : 400,
                color: part.highlight ? highlightColor : 'inherit',
              }}
            >
              {part.text}
            </span>
          ))}
        </div>
      </Box>
    </Box>
  );
});
export interface SerialData {
  id: string,
  remark?: string,
  selectedBatchBalance?: number,
  serialDefCode: string,
  serialNumber: string,
  expairyDate?: Dayjs,
  productionDate?: Dayjs
  description?: string,
}
export interface SetVariant {
  id: number;
  description: string;
  items: {
    id: number;
    code: string;
    name: string;
    uom: string;
    quantity: number;
  }[];
}[]
export interface SetBaseItem {
  code: string,
  name: string,
  quantity: number
}
export interface LineitemSet {
  baseItems: SetBaseItem[],
  variantItems: SetVariant[],
}
export interface Substitutes {
  code: string,
  name: string,
  id: string,
}
export interface ISelectedVariants {
  lineItemId: string
  variantData: {
    groupId: string,
    groupDescription: string,
    itemCode: string,
    itemName: string,
    quantity: number
  }[]
}
export interface IUomQty {
  uomCode: string,
  uomDesc: string,
  quantity: number
}
export interface IFormulationItems {
  code: string,
  article: string,
  articleName: string,
  quantity: number
  unitCost?: number
  totalCost?: number
  uom: string,
  uomDescription: string
  isBaseProduct?: boolean,
  consumptions: IFormulationItems[]
}
export interface IProductFormulation {
  code: string,
  description: string,
  portion?: number,
  plant?: number,
  mixTime?: number
  totalCost?: number,
  consumptions: IFormulationItems[]
}
export interface ROW {
  id: string
  description: string,
  Qty: string,
  maxQty?: number,
  defaultPrice?: string,
  referencedLineitem?: string;
  referencedDocumentCode?: string;
  unitAmnt: string
  placeHolder?: string,
  itemCategory?: string,
  itemCode: string,
  uomCode?: string,
  uomDesc?: string,
  taxId: string,
  taxAmount?: number
  taxableAmount?: number,
  totalAmount?: number,
  taxValue: number,
  balanceOnSourceStore?: number,
  imageUrl?: { url: string, key: string }[],
  serialData?: SerialData[],
  unitPrice?: number,
  defaultUomCode: string,
  conversionUomCodes: string[],
  conversionFactor?: number,
  uoms?: { description: string, value: string, conversionFactor: 1 }[]
  qtyToEdit?: number,
  referringLineitemCode?: string,
  taxDescription?: string
  source?: 'reference' | 'bulk' | 'fromItems' | 'newRow',
  lineitemCodeToEdit?: string,
  articleType?: number
  setInfo?: LineitemSet
  itemSubs?: Substitutes[]
  discountedAmnt?: number  // amount subtracted from the original unit price
  addedAmnt?: number       // amount added to the original unit price
  warrantyEndDate?: string,
  uomQty?: IUomQty[],
  baseReferenceQty?: number,
  isMeterReading?: boolean,
  previousReading?: number | string,
  previousReadingDate?: string,
  currentReading?: number | string,
  serialDefs?: any[],
  productBaseFormulation?: IProductFormulation,
  adjustedFormulationItems?: IFormulationItems[],
}
export interface BatchRow {
  id: string;
  serialDefCode: string;
  isMandatory: boolean;
  description: string;
  serialNumber: string;
  remark?: string;
  productionDate?: string;
  expairyDate?: string;
}
export interface ItemStockBalanceDetail {
  article: string
  currentBalance: number,
  articleName: string,
  storeCode: string,
  conversion?: { uomCode: string, balance: number }[]
}
export const TableTextField = styled(TextField)(({ theme }) => ({
  '& .MuiInput-underline:after': {
    borderBottomColor: '#B2BAC2',
  },
  '& .MuiInputBase-input': {
    fontSize: 14
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: 'white',
    },
    '&:hover fieldset': {
      borderColor: theme.palette.primary.main,
    },
    '&.Mui-focused fieldset': {
      borderColor: theme.palette.primary.main,
      borderWidth: 'thin',
    },
  },
}));

export const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    color: theme.palette.common.black,
    padding: 7,
    fontSize: '.8rem',
    border: '1px solid #C6C6C6',
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
    border: '1px solid #C6C6C6',
  },

}));
function calculateAmounts(lineItems: ROW[], discountedAmount: number, calculateWithholding?: boolean, totalRoundingDigit?: number, setDiscountAmountToTotal?: boolean) {
  // filter rows with items selected
  let withHoldAmnt = 0
  const rowWithItems = lineItems?.filter((row) => row?.itemCode)
  let subTotal = rowWithItems?.reduce((acc: number, cv: any) => {
    return acc + Number(cv?.totalAmount)
  }, 0)
  let taxAmnt = lineItems?.filter((row) => row?.itemCode)?.reduce((acc: number, cv: any) => {
    return acc + Number(cv?.taxAmount)
  }, 0)
  let taxValue = 0
  const taxValueList = lineItems?.filter((row) => row?.itemCode)
  const firstEl = taxValueList?.at(0)
  if (firstEl) {
    taxValue = firstEl?.taxValue
  }
  const totalQuantity = lineItems?.filter((row) => row?.itemCode)?.reduce((acc: number, cv: any) => {
    return acc + Number(cv?.Qty)
  }, 0)
  let total = 0
  let discountedSubTotal = 0;
  if (discountedAmount && discountedAmount > 0 && discountedAmount < (subTotal + taxAmnt)) {
    if (setDiscountAmountToTotal) {
      // for endurance only
      total = discountedAmount
      discountedSubTotal = discountedAmount / (1 + (taxValue / 100))
      taxAmnt = discountedSubTotal * (taxValue / 100)
    }
    else {
      total = (subTotal + taxAmnt) - discountedAmount
      taxAmnt = total * (taxValue / 100)
      subTotal = total - taxAmnt
    }
  }
  else {
    total = subTotal + taxAmnt
  }
  const subTotalForWithHolding = discountedSubTotal > 0 ? discountedSubTotal : subTotal
  if (subTotalForWithHolding >= 20000 && calculateWithholding) {
    if (withHoldAmnt > 0 && !calculateWithholding) {
      withHoldAmnt = 0
    }
    else {
      withHoldAmnt = (3 / 100) * subTotalForWithHolding
    }
  }
  return {
    subTotal,
    taxAmnt,
    total: totalRoundingDigit ? Number(total.toFixed(totalRoundingDigit)) : total,
    totalQuantity,
    withHoldAmnt,
    discountedSubTotal,
  }
}
export const StyledTableRow = styled(TableRow)(({ theme }) => ({

  '&:last-child td, &:last-child th': {
  },
}));
export function groupByTaxId(
  items: {
    taxId: number,
    totalAmount: number,
    taxAmount: number,
  }[]
): { taxType: number, taxableAmount: number, taxAmount: number }[] {
  const taxTransactionInfo: { taxType: number, taxableAmount: number, taxAmount: number }[] = []
  items?.forEach((item) => {
    const existingIndex = taxTransactionInfo?.findIndex((info) => info?.taxType === Number(item?.taxId))
    const existingData = taxTransactionInfo?.find((info) => info?.taxType === Number(item?.taxId))
    if (existingIndex !== -1 && existingData) {
      taxTransactionInfo?.splice(existingIndex, 1, { ...existingData, taxableAmount: item?.totalAmount as number + existingData?.taxableAmount, taxAmount: item?.taxAmount as number + existingData?.taxAmount })
      return;
    }
    taxTransactionInfo.push({
      taxType: Number(item?.taxId),
      taxableAmount: item?.totalAmount as number,
      taxAmount: item?.taxAmount as number
    })
  })
  return taxTransactionInfo
}
function checkMandatorySerialFields(serials: any[]) {
  let mandatoriesAreFilled = false
  serials.forEach((s: any) => {
    if (s.serialNumber) {
      mandatoriesAreFilled = true
    }
    return
  })
  return mandatoriesAreFilled
}
/**
 * Filters an array of objects to keep only unique items based on a specified ID.
 * When duplicates are found, it keeps the item that appeared LAST in the array.
 * * @param items The array of objects to filter.
 * @returns A new array containing only unique items.
 */
function filterDuplicateArticleGslRequirments<T extends { gslType: number | string }>(
  items: T[] = []
): T[] {
  // 1. Create a Map to store the unique items (key: item ID, value: item object)
  const uniqueMap = new Map<number | string, T>();

  // 2. Iterate over the array. Each item's ID is used as the key.
  // The last item encountered with a specific ID will overwrite previous ones.
  for (const item of items) {
    uniqueMap.set(item.gslType, item);
  }

  // 3. Convert the Map values (the unique objects) back into an array.
  return Array.from(uniqueMap.values());
}
export function PaperComponent(props: PaperProps) {
  return (
    <Draggable
      handle="#draggable-modal"
      cancel={'[class*="MuiDialogContent-root"]'}
    >
      <Paper {...props} />
    </Draggable>
  );
}
interface DocumentProps {
  mode: 'EDIT' | 'CREATE' | 'REFERENCE' | 'CLONE'
  providedDocumentCode?: string;
  providedDocumentId?: string;
  onClose?: (clearSelected?: boolean) => void;
  customProvidedDiscount?: number;  // for reference documents from document browser,
  providedDocumentTitle?: string;
  hideLineitems?: boolean;
  customSuccessCallback?: () => void;
  isQuickEdit?: boolean;
  dialogDisplay?: boolean,
  internalRefDocument?: string,
  internalRefDocumentDef?: string,
}
interface serialData {
  code: string,
  serialDef?: string
  serialNumber: string;
  remark?: string;
  isMandantory?: boolean;
}
export type LINEITEM = {
  id: string,
  lnCode?: string,
  dCode?: string,
  code: string
  name: string
  unitPrice: number
  Qty: number
  total: number
  taxAmount: number,
  uom: string,
  taxType: number
  serial?: serialData[]
}
export interface PaymentRow {
  id: string,
  method: string;
  amount: string;
  referenceNumber?: string;
  remark?: string,
  description: string
  value?: string;
  isVerified?: boolean;
  receiptUrl?: string;

}
export const documentExpirationValueFactorList = [
  {
    value: 'day',
    description: 'Day'
  },
  {
    value: 'week',
    description: 'Week'
  },
  {
    value: 'month',
    description: 'Month'
  },
  {
    value: 'year',
    description: 'Year'
  }
]
export default function MainDocumentForm(props: DocumentProps) {
  const { mode, providedDocumentCode, providedDocumentId, onClose, customProvidedDiscount, providedDocumentTitle, hideLineitems = false, customSuccessCallback, isQuickEdit, dialogDisplay, internalRefDocument, internalRefDocumentDef } = props
  const loggedinUserCode = localStorage.getItem('code')
  const personCode = localStorage.getItem('personCode')
  const { docTitle, code } = useParams()
  const query = useReactRouterQuery()
  const title = providedDocumentTitle ? providedDocumentTitle : docTitle
  const [period, setPeriod] = React.useState('')
  const queryClient = useQueryClient()
  const dId: any = providedDocumentId ? providedDocumentId : sampleDocuments?.find((sample: any) => sample.name === title!.replace(/-/g, ' '))?.voucherDef
  const documentCode = providedDocumentCode ? providedDocumentCode : code
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name: string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const { data: documentInfo, isLoading: documentInfoLoading, isSuccess: documentInfoSuccess } = useQuery({
    queryKey: ['document_info_for_update', documentCode, mode, providedDocumentCode],
    queryFn: () => getDocumentToUpdateInfo(providedDocumentCode ? providedDocumentCode.split(',')?.at(0) || '' : documentCode as string),
    enabled: !!documentCode && mode !== 'CREATE'
  },
  )
  const { activeBranch } = React.useContext(BranchContext)
  const { open: navDrawerOpened } = React.useContext(drawerStateContext)
  const theme = useTheme();
  const date = dayjs()
  const [notificationSnackbarOpen, setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity, setNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleNotificationSnackbarClose = () => {
    setNotificationSnackbarOpen(false)
  }
  const [attachmentNotificationSnackbarOpen, setAttachmentNotificationSnackbarOpen] = React.useState(false)
  const [attachmentNotificationSeverity, setAttachmentNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleAttachmentNotificationSnackbarClose = () => {
    setAttachmentNotificationSnackbarOpen(false)
  }
  // to filter by tin number for suppliers and by code for articles
  const consigneeFilterOptions = createFilterOptions<{
    inputValue?: string,
    name: string,
    idNumber?: string,
    code?: string,
  }>({
    stringify: (option) => `${option.name || ''} ${option.code || ''} ${option.idNumber || ''}`
  });
  const articleFilterOptions = createFilterOptions({
    stringify: (option: any) => option.ArticleName + option.ArticleCode
  });
  const { data: documentSettings, error, isFetching: documentSettingFetching, isError, isSuccess: documentSettingSuccess } = useQuery({
    queryKey: ['document_settings_for_initialization', dId, activeBranch],
    queryFn: () => InitializeDocument({
      voucherDef: String(dId),
      loggedInUserCode: loggedinUserCode as string,
      branch: activeBranch,
      stateDesc: mode === 'EDIT' ? isQuickEdit ? 'QUICK EDIT' : 'EDITED' : 'PREPARED'
    }),
    enabled: Boolean(activeBranch)
  })
  const firstConsigneeOptions = React.useMemo(() => {
    const list = documentSettings?.first_consignee?.consignee;
    if (!Array.isArray(list) || list.length === 0) return [];
    const seen = new Set<string>();
    const result: any[] = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!seen.has(item.name)) {
        seen.add(item.name);
        result.push(item);
      }
    }
    return result;
  }, [documentSettings?.first_consignee?.consignee]);
  const { data: documentReferences } = useQuery({
    queryKey: ['document_references', dId],
    queryFn: () => getDocumentReference(String(dId)),
  })
  const [useCurrentUserAsConsignee, setUseCurrentUserAsConsignee] = React.useState(false);
  const [userHasPriceUpdatePrevilage, setUserHasPriceUpdaePrevilage] = React.useState(false);
  const [userHasDiscountOnLineitemPrevillage, setUserHasDiscountOnLineitemPrevillage] = React.useState(false);
  const [userHasAdditionOnLineitemPrevillage, setUserHasAdditionOnLineitemPrevillage] = React.useState(false);
  // document settings   
  const enableSourceStore = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Source Store')?.currentValue === 'True'
  const enableDestinationStore = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Destination Store')?.currentValue === 'True'
  const isStoreMoving = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Is Store Moving Voucher')?.currentValue === 'True'
  const mandatorySourceStore = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Mandatory Source Store')?.currentValue === 'True'
  const useFlexibleDate = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Use Flexible Date')?.currentValue === 'True'
  // const taxPriority = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Tax Priority')?.currentValue
  // const voucherTaxType = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Voucher Tax Type')?.currentValue
  const valueIsTaxInclusive = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
  // const valueIsTaxInclusive =  true
  const mandatoryDestinationStore = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Mandatory Destination Store')?.currentValue === 'True'
  const useOnlyAvailableArticle = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Use Only Available Article')?.currentValue === 'True'
  const enableNewConsignee = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable New Consignee Maintenance')?.currentValue === 'True'
  const enableNewItem = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable New Article Maintenance')?.currentValue === 'True'
  // const allowLineItemDuplication = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Allow LineItem Duplication')?.currentValue === 'True'
  const valueType = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Value Type')?.currentValue
  const valueRule = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Value Rule')?.currentValue
  const enableSerialNumber = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Serial Number Or LifeSpan')?.currentValue === 'True'
  const serialInputType = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Serial Input Type')?.currentValue //NewInsert or Selection
  const defaulPaymentOption = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Default payment Option')?.currentValue
  const enablePaymentOption = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Payment Option')?.currentValue === 'True'
  const enableUomConversion = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Qty Conversion')?.currentValue === 'True'
  const stockBalanceViewOption = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Stock Balance View Option')?.currentValue
  const fixedDirectItemSelection = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Fixed Direct Article Selection')?.currentValue === 'True'
  const useAutomaticLifeSpan = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Use Automatic Life span')?.currentValue === 'True'
  const referredQtyRule = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Referred Quantity Rule')?.currentValue // Fixed or Flexible
  const referredPriceRule = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Referred Price Rule')
  const printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly' = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Print Values')?.currentValue
  const enableLineitemExtenssion = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable LineItem Extension')?.currentValue === 'True'
  const enableFlexibleTax = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Flexible Tax')?.currentValue === 'True'
  const enableAttachment = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Attachment')?.currentValue === 'True'
  const paperSize = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Paper Size').currentValue as string
  const enableCreditAccount = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Credit Account').currentValue === 'True'
  const enableDocumentDateExpiry = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Barcode Scanning').currentValue === 'True'
  const enableItemReservation = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Cart').currentValue === 'True'
  const flexibleReferredConsignee = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Flexible Referred Consignee').currentValue === 'True'
  const enableItemAdditionInBulk = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Currency').currentValue === 'True'
  const defaultBulkView = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Denomination')?.currentValue === 'True'
  const ignoreReferenceValueData = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Synchronization').currentValue === 'True'
  const enableFlexibleTaxOnReference = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Smart Synchronization').currentValue === 'True'
  const enableCompletionDate = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable LineItem Note').currentValue === 'True'
  const enableShipmentDetail = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Allow Account Merge').currentValue === 'True'
  const enableItemSubstitution = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Interface').currentValue === 'True'
  const spreadSetItemsOnReference = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Protect Bottom Margin').currentValue === 'True'
  const setVariantSelectionMandatory = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Label Printing').currentValue === 'True'
  const applyDiscountOnUnitPrice = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Apply Discount on unit price').currentValue === 'True'
  const applyAdditionOnUnitPrice = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Use Flexible Additional Charge').currentValue === 'True'
  const showOnlyGrandTotal = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Consignee Extension Mapping').currentValue === 'True'
  const enforcePriceUpdateCheck = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Print Remote Distribution').currentValue === 'True';
  const spreadLineitemsBasedOnSerialData = true;
  const enableWarrantyDate = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Print Seasonal message')?.currentValue === 'True'
  const showCodeColumnOnBulkSelection = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Consignee OrganizationUnit')?.currentValue === 'True'
  const roundDigitUnitPrice = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Round Digit Unit Price')?.currentValue
  const roundDigitTotalAmount = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Round Digit Total')?.currentValue
  const allowUomBasedQtyEntry = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Allow Multiple UOM Quantity Entry')?.currentValue === 'True'
  const hideVatColumn = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Sync Void Document')?.currentValue === 'True'
  const defValueToMatchWithQty = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'QTY_TO_DEF')
  const restrictConsigneeSelectionByPermission = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Default Additional Charge Check')?.currentValue === 'True'
  const disableQtyReductionOnReference = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Print Barcode on Document')?.currentValue === 'True'
  const useSourceDocumentDateOnReference = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Enable Mobile Transaction')?.currentValue === 'True'
  const userHasNotConsigneeSlectionPermission = documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'YOURS ONLY')
  const maxNoOfLineitem = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Max Line Item')
  const setDiscountedAmountToTotal = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Set Discounted Amount to Total')?.currentValue === 'True'
  const variantsAreMutualyExclusive = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Set Variant Groups Are Mutually Exclusive')?.currentValue === 'True'
  const showVariantsGroupsInTabs = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Show Variant Groups In Tabs')?.currentValue === 'True'
  const associatedProductsMandatory = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Associated Product Is Mandatory')?.currentValue === 'True'
  const disableDiscountCalculation = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Disable Discount Calculation')?.currentValue === 'True'
  const defaultDocumentUom = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'DEFAULT_UOM')?.currentValue
  const setDefaultPriceValueSilently = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Set Default Price Value Silently')?.currentValue === 'True'
  const enableSets = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Enable Sets On Transactions')?.currentValue === 'True'
  const placeLastSelectedItemAtTheTop = documentSettings?.configuration?.find((conf: any) => conf?.attribute == 'Place The Last Selected Item At The Top')?.currentValue === 'True'
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'test.4loopes.com',
    'localhost',
    "endurance.4loop.tech",
    'endurance.technotrendset.net',
  ].includes(window.location.hostname);

  const { data: paymentMethods, } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: () => getLookups('Payment Methods', 'CoMP000000188'),
    enabled: enablePaymentOption && (mode !== "CREATE" ? (documentInfoSuccess && documentSettingSuccess) : documentSettingSuccess)
  })
  const { data: dateExtns, } = useQuery({
    queryKey: ['dateExtns'],
    queryFn: () => getLookups('Document Date Extension', 'CoMP000000188'),
    enabled: enableDocumentDateExpiry || enablePaymentOption || enableCompletionDate,
  })
  const [paymentDate, setPaymentDate] = React.useState(dayjs())
  const [defaultPaymentMethod, setDefaultPaymentMethod] = React.useState<any>(null)
  const [paymentRows, setPaymentRows] = React.useState<PaymentRow[]>([
    {
      id: randomId(),
      method: defaultPaymentMethod?.code || '',
      amount: '0',
      referenceNumber: '',
      remark: '',
      description: defaultPaymentMethod?.description || '',
      value: '',
    }
  ])
  const [attachmentFiles, setAttachmentFiles] = React.useState<File[]>([])
  const [imageModalOpen, setImageModalOpen] = React.useState(false);
  const [verificationImage, setVerificationImage] = React.useState<string>('');
  const [receiptModalOpen, setReceiptModalOpen] = React.useState(false);
  const [receiptUrl, setReceiptUrl] = React.useState<string>('');
  const [iframeError, setIframeError] = React.useState(false);
  const ocrFileUploadRef = React.useRef<HTMLInputElement | null>(null);
  const [currentOcrRowId, setCurrentOcrRowId] = React.useState<string | null>(null);
  const [ocrPreviewImage, setOcrPreviewImage] = React.useState<string | null>(null);
  const [ocrPreviewOpen, setOcrPreviewOpen] = React.useState(false);
  const [selectedOcrFile, setSelectedOcrFile] = React.useState<File | null>(null);
  const [currentOcrProvider, setCurrentOcrProvider] = React.useState<string>('CBE');
  const openAttachments = (acceptedImages: any) => {
    const newFiles = acceptedImages.map((file: any, index: number) => file);
    setAttachmentFiles((prevFiles: any) => [...prevFiles, ...newFiles]);
  };
  // remove selected images
  const removeAttachmentFile = (index: number) => {
    const remainingAttachments = attachmentFiles?.filter((file, i) => index !== i)
    setAttachmentFiles(remainingAttachments);
    if (remainingAttachments.length === 0) {
      handleAttachmentClose();
    }
  }
  const onDrop = (acceptedFiles: any) => {
    openAttachments(acceptedFiles);
  };
  //image dropzone initialization
  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".gif", ".jpeg", ".jpg", ".svg", '.pdf'],
    },
  })
  const [attachmentAnchorEl, setAttachmentAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const handleAttachmentClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAttachmentAnchorEl(event.currentTarget);
  };

  const handleAttachmentClose = () => {
    setAttachmentAnchorEl(null);
  };

  const openAttachmentList = Boolean(attachmentAnchorEl);
  const attachmentId = openAttachmentList ? 'attachment-popover' : undefined;
  const onlyOnePaymentRowLeft = paymentRows?.length === 1
  const handlePaymentRowRemove = (id: string) => {
    if (onlyOnePaymentRowLeft) {
      return;
    }
    setPaymentRows(paymentRows.filter((row: any) => row.id !== id))
  }
  const handlePaymentRowAdd = () => {
    setSelectedPaymentMethod(null)
    setPaymentMethodInputValue('')
    setPaymentRows([...paymentRows, {
      id: randomId(),
      method: '',
      amount: '0',
      referenceNumber: '',
      remark: '',
      description: '',
      value: '',
    }])
    // setValue(null)
  }
  const handlePaymentRowChange = (rowId: string, name: string, value: string) => {
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = { ...rowToUpdate, [name]: value }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setPaymentRows(rowsCopy)
    }
  }
  const setPaymentRowDetail = (rowId: string, ...rowDetails: { [key: string]: any }[]) => {
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = rowsCopy?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = rowsCopy?.find((row) => row?.id === rowId)
    let updatedRow: any = rowToUpdate
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      for (const detail of rowDetails) {
        updatedRow = { ...updatedRow, [detail.name]: detail.value }
      }
    }
    rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
    setPaymentRows(rowsCopy)
  }
  const resetPaymentRow = (rowId: string,) => {
    setSelectedPaymentMethod(null);
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = { ...rowToUpdate, method: '', amount: '0', referenceNumber: '', remark: '', description: '' }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setPaymentRows(rowsCopy)
    }
  }
  const [showPreview, setShowPreview] = React.useState(false)
  // change handler functions and states  bellow
  const handleGoBack = () => {
    if (onClose) {
      onClose(false)
      return
    }
    //const path = `/document/${title?.replace(/\s/g, '-')}/view${documentViewState}`
    // navigate(`/document/${documentDetail.name.replace(/\s/g, '-')}/view?dateCriteria=atdo&fromDate=${issueDate}&toDate=${issueDate}&detailOpen=true&selectedDocument=${documentCode}&type=${documentDetail?.isLineitem ? 'L' : 'NL'}`)
    //navigate(path)
    const doc = sampleDocuments.find((sampleDoc: any) => sampleDoc?.voucherDef === dId as string)
    const documentType = doc?.isLineitem ? 'L' : 'NL'
    const documentDateCriteria = doc?.documentFilterCriteria?.toLowerCase()
    if (location?.state?.navigateBackUrl) {
      navigate(location?.state?.navigateBackUrl);
      return;
    }
    navigate(`/document/${title?.replace(/\s/g, '-')}/view?dateCriteria=${documentDateCriteria || 'showall'}&type=${documentType || 'L'}`)
  }
  const [consignee, setConsignee] = React.useState<any>(null)
  const [openNewConsigneeFromAutoComp, setOpenNewConsigneeFromAutoComp] = React.useState(false)
  const [dialogValue, setDialogValue] = React.useState<{
    name: string;
    idNumber: string;
    address: {
      preference: string;
      value: string;
      description: string;
    }[]
  }>({
    name: '',
    idNumber: '',
    address: [],
  });
  const handleClose = () => {
    setDialogValue({
      name: '',
      idNumber: '',
      address: [],
    });
    setOpenNewConsigneeFromAutoComp(false);
  };
  const handleCustomerDialogValueAddressChange = ({ preference, value }: { preference: string; value: string }) => {
    const dialogValueCopy = { ...dialogValue }
    const addressIndex = dialogValue?.address?.findIndex((add: any) => add?.preference === preference)
    if (addressIndex !== -1) {
      dialogValueCopy.address[addressIndex].value = value
    }
    setDialogValue(dialogValueCopy)
  }
  const { data: customerInfo, isLoading: customerInfoLoading } = useQuery(({
    queryKey: ['customer_info', activeBranch, openNewConsigneeFromAutoComp],
    queryFn: () => getConsigneeInfo(6, activeBranch),
    enabled: Boolean(activeBranch) && openNewConsigneeFromAutoComp
  }))
  React.useEffect(() => {
    if (Array.isArray(customerInfo?.address_map) && customerInfo?.address_map?.length > 0) {
      const addressList = customerInfo?.address_map.map((address: any) => ({
        description: address?.description,
        preference: address?.prefrrence,
        value: ''
      }))
      setDialogValue(prev => ({ ...prev, address: addressList }))
    }
  }, [customerInfo])
  const customerMutation = useMutation({
    mutationFn: saveConsignee,
    onSuccess: (data) => {
      const customer = data?.data
      if (customer) {
        setConsignee(
          {
            "code": customer?.code,
            "gslType": 6,
            "name": customer?.tradeName,
            "IsActive": true,
            "childPrefCode": customer?.preference,
            "idNumber": customer?.identification?.idNumber,
            "IdentficationType": "",
            "objectStateDefinition": "OSD000000021",
            "objectStateDefnDesc": "Active",
            // "Address": Array.isArray(customer?.address) && customer?.address?.length > 0 ? customer?.address?.find((ad: any) => ad?.preference === 'PREFE000000442')?.value : '',
            "Address": '',
            "creditLimit": null,
            "creditDueDate": null
          }
        )
      }
      handleClose();
    },
    onError: (error: any) => {
      toast.error(error?.message);
    }
  })
  const addCustomer = () => {
    if (customerMutation.isPending) {
      return;
    }
    const customerData: any = {
      tradeName: dialogValue?.name,
      brandName: dialogValue?.name,
      businessType: 'LKUP000000121',
      type: 6,
      preference: 'PREFE000001057',
      isActive: true,
      remark: '',
      organizationUnit: activeBranch,
      tax: 1,
      activitiyDefinition: 'AD-000000009',
      orgUnitDef: activeBranch,
      objectStateDefinition: ['OSD000000021'],
      user: localStorage.getItem('code'),
      identification: { idNumber: dialogValue?.idNumber },
    }
    const validAddresses = dialogValue?.address?.filter((add) => add?.value !== '')
    if (validAddresses?.length > 0) {
      customerData.address = validAddresses?.map((ad) => ({
        preference: ad?.preference,
        value: ad?.value,
      }));
    }
    customerMutation.mutate(customerData)
  }
  const [secondConsignee, setSecondConsignee] = React.useState<any>(null)
  const [consigneeInputValue, setConsigneeInptValue] = React.useState('')
  const [secondConsigneeInputValue, setSecondConsigneeInptValue] = React.useState('')
  const [thirdConsignee, setThirdConsignee] = React.useState<any>(null)
  const [fourthConsignee, setFourthConsignee] = React.useState<any>(null)
  const [thirdConsigneeInputValue, setThirdConsigneeInputValue] = React.useState<any>(null)
  const [fourthConsigneeInputVlaue, setFourthConsigneeInputValue] = React.useState<any>(null)
  const [item, setItem] = React.useState<any>(null)
  const [itemInputValue, setItemInputValue] = React.useState('')
  const [terms, setTerms] = React.useState<{ [key: string]: any } | any>()
  const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const name = e.target.name;
    setTerms({
      ...terms,
      [name]: value,
    })
  }
  const [documentNote, setDocumentNote] = React.useState('')
  const [sourceStore, setSourceStore] = React.useState<any>(null)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = React.useState<any>(null)
  const [paymentMethodInputValue, setPaymentMethodInputValue] = React.useState('')
  const [sourceStoreInputValue, setSourceStoreInputValue] = React.useState('')
  const handleSourceStoreChange = (e: any, newValue: any) => {
    setSourceStore(newValue)
  }
  const [destinationStore, setDestinationStore] = React.useState<any>(null)
  const [destinationStoreInputValue, setDestinationStoreInputValue] = React.useState('')
  const handleDestinationStoreChange = (e: any, newValue: any) => {
    setDestinationStore(newValue)
  }
  const [voucherExtenssions, setVoucherExtenssions] = React.useState<{ [key: string]: any | null } | any>(null)
  const handleVoucherExtenssionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const name = e.target.name;
    setVoucherExtenssions({
      ...voucherExtenssions,
      [name]: value
    })
  }
  const [openNewConsigneeModal, setOPenNewConsigneeModal] = React.useState<{
    status: boolean,
    consigneeType: number | null
  }>({
    status: false,
    consigneeType: null
  })
  const [issueDate, setIssueDate] = React.useState<Dayjs | null>(date)
  const [dateExtnValues, setDateExtnValues] = React.useState<Record<string, DateExtnValue>>(
    getEmptyDateExtnValues(documentSettings?.document_date_extension_definitions)
  )
  const handleDateExtnChange = (value: DateExtnValue) => {
    setDateExtnValues((prev) => ({
      ...prev,
      [value.extnCode]: value,
    }))
  }
  const [internalReferenceDoc, setInternalReferenceDoc] = React.useState(internalRefDocument || '');
  const [dueDate, setDueDate] = React.useState<Dayjs | null>(date.add(30, 'day'))
  const [requriedCompletionDate, setRequiredCompletionDate] = React.useState<Dayjs | null>(null);
  const [documentExpirationTimeValue, setDocumentExpirationTimeValue] = React.useState('3')
  const [documentExpirationTimeFactor, setDocumentExpirationTimeFactor] = React.useState<'day' | 'week' | 'month' | 'year'>('day')
  const [reserveItemsInStore, setReserveItemsInstore] = React.useState(false)
  const [openBatchControl, setOpenBatchControl] = React.useState(false)
  const [lineItemRowId, setLineItemRowId] = React.useState('')
  const [lineitemRowFormulationDetail, setLineitemRowForFormulationDetail] = React.useState<{
    id: string;
    formulationItems: IFormulationItems[],
    adjustedFormulationItems?: IFormulationItems[]
  } | null>(null)
  const [openFormulatonConfig, setOpenFormulationConfig] = React.useState(false);
  const [itemCodeForBatch, setItemCodeForBatch] = React.useState('')
  const [itemNameForBatch, setItemNameForBatch] = React.useState('')
  const [itemLifeSpanForBatch, setItemLifeSpanForBatch] = React.useState<any>()
  const [serialSelectionAnchorEl, setSerialSelectionAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const [openSetVariationItems, setOpenSetVariationItems] = React.useState(false)
  const [selectedSetLineitem, setSelectedSetLineitem] = React.useState('');
  const [openSubstituteItems, setOpenSubstituteItems] = React.useState(false)
  const [selectedSubstituteLineitem, setSelectedSubstituteLineitem] = React.useState('')
  const [selectedLineItemVariants, setSelectedLineItemVariants] = React.useState<SetVariant[]>([])
  const [selectedLineitemSubstitute, setSelectedLineitemSubstitute] = React.useState<Substitutes[]>([])
  const handleCloseSetVaritionSelector = () => {
    setOpenSetVariationItems(false)
    setSelectedSetLineitem('')
    setSelectedLineItemVariants([])
  }
  const handleCloseSubstituteSelector = () => {
    setOpenSubstituteItems(false)
    setSelectedSubstituteLineitem('')
    setSelectedLineitemSubstitute([])
  }
  const [selectedSetVariants, setSelectedSetVariants] = React.useState<ISelectedVariants[]>([])
  console.log('selectedSetVariants', selectedSetVariants)
  const handleSetVariantItemSelection = (lineItemId: string, variantData: { groupId: string, groupDescription: string, itemCode: string, itemName: string, quantity: number, price?: number, totalCost?: number }[]) => {
    if (associatedProductsMandatory && variantData.length > 0) {
      const computedUnitAmnt = variantData.reduce(
        (sum, item) => sum + (Number(item.price) || 0) + (Number(item.totalCost) || 0),
        0
      );
      setLineItemRows((prevRows) =>
        prevRows.map((row) => {
          if (row.id !== lineItemId) return row;
          const unitAmnt = computedUnitAmnt.toFixed(Number(roundDigitUnitPrice || 5));
          const quantity = Number(row?.Qty) || 0;
          const taxVal = row?.taxValue || 0;
          const calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(unitAmnt) / (1 + taxVal / 100)) : Number(unitAmnt);
          const taxAmount = valueType === 'NotApplicable' ? 0 :
            valueIsTaxInclusive ?
              (quantity * Number(unitAmnt)) / (1 + (taxVal / 100)) * (taxVal / 100)
              :
              (taxVal / 100) * (quantity * Number(unitAmnt));
          const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (quantity * Number(unitAmnt)) / (1 + (taxVal / 100)) : (quantity * Number(unitAmnt));
          return {
            ...row,
            unitAmnt,
            unitPrice: calculatedUnitPrice,
            taxAmount: parseFloat(taxAmount.toFixed(3)),
            totalAmount: parseFloat(totalAmount.toFixed(3)),
          };
        })
      );
    }
    const existingSetVariantItems = selectedSetVariants.find((selectedVariants) => selectedVariants.lineItemId === lineItemId)
    if (existingSetVariantItems) {
      const existingGroupIndex = selectedSetVariants.findIndex((selectedVariants) => selectedVariants.lineItemId === lineItemId);
      const copy = [...selectedSetVariants]
      copy.splice(existingGroupIndex, 1, { lineItemId, variantData })
      setSelectedSetVariants(copy);
      return;
    }
    setSelectedSetVariants([...selectedSetVariants, { lineItemId, variantData }])
  }
  const [batchRows, setBatchRows] = React.useState<{ lineItemRowId: string, serialDefData: BatchRow[] }[]>([])
  const handleOpenBatchControl = (rowId: string, itemCode: string, itemName: string, sDefData?: any, lifeSpanData?: any) => {
    setLineItemRowId(rowId)
    setItemCodeForBatch(itemCode)
    setItemNameForBatch(itemName)
    setItemLifeSpanForBatch(lifeSpanData)
    if (sDefData) {
      const itemAlreadyHasBatchInfo = batchRows?.findIndex(row => row.lineItemRowId === rowId)
      const existingBatchInfo = batchRows?.find(row => row.lineItemRowId === rowId)
      if (itemAlreadyHasBatchInfo !== -1 && Boolean(existingBatchInfo?.serialDefData)) {

      }
      else {
        setBatchRows(
          [
            ...batchRows,
            {
              lineItemRowId: rowId,
              serialDefData: sDefData?.map((serialData: any) => (
                {
                  id: randomId(),
                  serialDefCode: serialData?.code,
                  isMandatory: serialData?.isMandantory,
                  description: serialData?.description,
                  serialNumber: '',
                  remark: '',
                }
              ))
            }
          ]
        )
      }
    }
    setOpenBatchControl(true)
  }

  const openSerialSelection = Boolean(serialSelectionAnchorEl);
  const serialSelectionId = openSerialSelection ? 'selection-popover' : undefined;
  const closeBatchControl = () => {
    setItemCodeForBatch('')
    setItemNameForBatch('')
    setOpenBatchControl(false)
  }
  const handleClearSerialData = (lineItemId: string) => {
    const batchCopy = [...batchRows]
    const itemIndexToClear = batchCopy?.findIndex((row) => row?.lineItemRowId === lineItemId)
    const lineItemCopy = [...lineItemRows]
    const lineitemToUpdate = lineItemCopy?.find((row) => row.id === lineItemId)
    const lineItemIndex = lineItemRows?.findIndex((row) => row.id === lineItemId)
    // clear serial information
    if (itemIndexToClear !== -1) {
      batchCopy.splice(itemIndexToClear, 1)
    }
    // set serial info of lineitem to null 
    if (lineItemIndex !== -1 && lineitemToUpdate) {
      lineitemToUpdate.serialData = undefined
      lineItemCopy.splice(lineItemIndex, 1, lineitemToUpdate)
    }
    setBatchRows(batchCopy)
    setLineItemRows(lineItemCopy)
  }
  const handleBatchRowChange = (lineitemRowId: string, batchRowId: string, name: string, value: string) => {
    const rowsCopy = [...batchRows]
    const rowIndexToUpdate = batchRows?.findIndex((row) => row?.lineItemRowId === lineitemRowId)
    const rowToUpdate = batchRows?.find((row) => row?.lineItemRowId === lineitemRowId)
    const rowsSerialData = rowToUpdate?.serialDefData
    let batchRowIndex = -1
    let batchRowToUpdate: any = null
    if (Array.isArray(rowsSerialData) && rowsSerialData?.length > 0) {
      batchRowIndex = rowsSerialData?.findIndex((row) => row?.id === batchRowId)
      batchRowToUpdate = rowsSerialData?.find((row) => row?.id === batchRowId)

    }
    let updatedBatchRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      if (batchRowIndex !== -1 && batchRowToUpdate) {
        updatedBatchRow = { ...batchRowToUpdate, [name]: value }
        rowsSerialData?.splice(batchRowIndex, 1, updatedBatchRow)
      }
      rowsCopy?.splice(rowIndexToUpdate, 1, { lineItemRowId: lineitemRowId, serialDefData: rowsSerialData! })
      setBatchRows(rowsCopy)
    }
  }

  const handleAddBatchRow = (lineitemRowId: string) => {
    setBatchRows((prev) => {
      return prev.map((row) => {
        if (row.lineItemRowId === lineitemRowId) {
          // Find unique definitions in existing data to duplicate them
          const uniqueDefs = Array.from(
            new Map(row.serialDefData.map((d) => [d.serialDefCode, d])).values()
          );
          const newRows = uniqueDefs.map((d) => ({
            id: randomId(),
            serialDefCode: d.serialDefCode,
            isMandatory: d.isMandatory,
            description: d.description,
            serialNumber: '',
            remark: '',
            productionDate: '',
            expairyDate: '',
          }));
          return {
            ...row,
            serialDefData: [...row.serialDefData, ...newRows],
          };
        }
        return row;
      });
    });
  };

  const handleRemoveBatchRow = (lineitemRowId: string, batchRowId: string) => {
    setBatchRows((prev) => {
      return prev.map((row) => {
        if (row.lineItemRowId === lineitemRowId) {
          return {
            ...row,
            serialDefData: row.serialDefData.filter((r) => r.id !== batchRowId),
          };
        }
        return row;
      });
    });
  };

  const handleAddSerialInformation = (serialInfo: any) => {
    const { lineItemRowId, serialDefData } = serialInfo
    const stateCopy = [...lineItemRows]
    const lineItem = lineItemRows?.find((row) => row.id === lineItemRowId)
    const lineItemIndex = lineItemRows?.findIndex((row) => row.id === lineItemRowId)
    if (lineItemIndex !== -1 && lineItem) {
      lineItem.serialData = serialDefData
      stateCopy.splice(lineItemIndex, 1, lineItem)
    }
    setLineItemRows(stateCopy)
  }

  const [referedDocumentDef, setReferedDocumentDef] = React.useState('')
  const [referredDocuments, setReferredDocuments] = React.useState<string[]>([])
  const documentName = title?.replace(/-/g, ' ')
  const doucmentTitle = mode === 'CREATE' ? `Add New | ${documentName}` : mode === 'REFERENCE' ? `Reference | ${documentCode}` : `Edit | ${documentCode}`
  React.useEffect(() => {
    document.title = doucmentTitle
  }, [doucmentTitle])
  const navigate = useNavigate();
  const location = useLocation();
  const isPostApproval = query.get('isPostApproval') === 'true' || location?.state?.isPostApproval
  const [documentViewState, setDocumentViewState] = React.useState('')
  const initialRowState: ROW[] = [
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
      uomQty: [],
      source: 'newRow',
    }
  ]
  const [lineItemRows, setLineItemRows] = React.useState<ROW[]>(initialRowState)
  console.log('lineitems', lineItemRows)
  const [deletedLineitems, setDeletedLineitems] = React.useState<string[]>([])
  // Delivery details modal statef
  const [openWarantyDateModal, setOpenWarantyDateModal] = React.useState(false)
  const [lineitemIdForWarantyEndDate, setLineitemIdForWarantyEndDate] = React.useState('');
  const [WarantyEndDate, setWarantEndDate] = React.useState<Dayjs | null>(null)
  const [warrantyDurationText, setWarrantyDurationText] = React.useState('');

  const parseWarrantyDuration = (text: string): Dayjs | null => {
    if (!text || !text.trim()) return null;

    const clean = text.toLowerCase().trim();
    let date = dayjs();
    let matched = false;

    const regex = /(\d+(?:\.\d+)?)\s*(year|yr|y|month|mon|mo|m|week|wk|w|day|d)s?/g;
    let match;
    while ((match = regex.exec(clean)) !== null) {
      matched = true;
      const value = parseFloat(match[1]);
      const unit = match[2];

      if (unit.startsWith('y')) {
        date = date.add(value, 'year');
      } else if (unit.startsWith('m') && !unit.startsWith('d')) {
        date = date.add(value, 'month');
      } else if (unit.startsWith('w')) {
        date = date.add(value, 'week');
      } else if (unit.startsWith('d')) {
        date = date.add(value, 'day');
      }
    }

    if (!matched && /^\d+(?:\.\d+)?$/.test(clean)) {
      const value = parseFloat(clean);
      date = date.add(value, 'year');
      matched = true;
    }

    return matched ? date : null;
  };

  const getRelativeDiffString = (targetDate: Dayjs | null) => {
    if (!targetDate) return '';
    const now = dayjs();
    const diffYears = targetDate.diff(now, 'year');
    const tempDate = now.add(diffYears, 'year');
    const diffMonths = targetDate.diff(tempDate, 'month');
    const tempDate2 = tempDate.add(diffMonths, 'month');
    const diffDays = targetDate.diff(tempDate2, 'day');

    const parts = [];
    if (diffYears > 0) parts.push(`${diffYears} year${diffYears > 1 ? 's' : ''}`);
    if (diffMonths > 0) parts.push(`${diffMonths} month${diffMonths > 1 ? 's' : ''}`);
    if (diffDays > 0) parts.push(`${diffDays} day${diffDays > 1 ? 's' : ''}`);

    if (parts.length === 0) return 'today';
    return parts.join(', ');
  };

  const handleWarantyModalOpen = (id: string, warantyEndDate?: string) => {
    if (warantyEndDate) {
      const parsedDate = dayjs(warantyEndDate);
      setWarantEndDate(parsedDate);

      const now = dayjs();
      const diffYears = parsedDate.diff(now, 'year');
      const tempDate = now.add(diffYears, 'year');
      const diffMonths = parsedDate.diff(tempDate, 'month');

      let initialText = '';
      if (diffYears > 0 && diffMonths === 0) {
        initialText = `${diffYears} year${diffYears > 1 ? 's' : ''}`;
      } else if (diffMonths > 0 && diffYears === 0) {
        initialText = `${diffMonths} month${diffMonths > 1 ? 's' : ''}`;
      } else if (diffYears > 0 && diffMonths > 0) {
        initialText = `${diffYears} year${diffYears > 1 ? 's' : ''} and ${diffMonths} month${diffMonths > 1 ? 's' : ''}`;
      }
      setWarrantyDurationText(initialText);
    } else {
      setWarantEndDate(null);
      setWarrantyDurationText('');
    }
    setOpenWarantyDateModal(true)
    setLineitemIdForWarantyEndDate(id)
  }

  const handleWarantyModalClsoe = () => {
    setOpenWarantyDateModal(false)
    setLineitemIdForWarantyEndDate('')
    setWarantEndDate(null);
    setWarrantyDurationText('');
  }

  const handleAddWarantyEndDateToLineitem = () => {
    const lineitemDetail = lineItemRows.find((lt) => lt?.id === lineitemIdForWarantyEndDate)
    const lineitemDetailIndex = lineItemRows.findIndex((lt) => lt?.id === lineitemIdForWarantyEndDate)
    if (lineitemDetail && WarantyEndDate) {
      const copy = [...lineItemRows]
      const updatedLineitem = { ...lineitemDetail, warrantyEndDate: dayjs(WarantyEndDate).format('YYYY-MM-DD') }
      copy.splice(lineitemDetailIndex, 1, updatedLineitem)
      setLineItemRows(copy)
      handleWarantyModalClsoe();
    }
  }

  const handleClearWarantyEndDate = (id: string) => {
    const lineitemDetail = lineItemRows.find((lt) => lt?.id === id)
    const lineitemDetailIndex = lineItemRows.findIndex((lt) => lt?.id === id)
    if (lineitemDetail) {
      const copy = [...lineItemRows]
      const updatedLineitem = { ...lineitemDetail }
      delete updatedLineitem.warrantyEndDate
      copy.splice(lineitemDetailIndex, 1, updatedLineitem)
      setLineItemRows(copy)
    }
  }
  const [deliveryDetailsOpen, setDeliveryDetailsOpen] = React.useState(false);
  const [shippingType, setShippingType] = React.useState<'from' | 'to'>('from');
  const [storeAssignments, setStoreAssignments] = React.useState<StoreAssignment[]>([]);
  // Delivery details modal handlers
  const handleDeliveryDetailsOpen = () => {
    // Initialize shipping type based on document settings if available, otherwise default to source
    // setShippingType(enableSourceStore ? 'source' : 'destination');
    setDeliveryDetailsOpen(true);
  };

  const handleDeliveryDetailsClose = () => {
    setDeliveryDetailsOpen(false);
  };

  const handleDeliveryDetailsSave = (newAssignments: StoreAssignment[], newShippingType: 'from' | 'to') => {
    setStoreAssignments(newAssignments);
    setShippingType(newShippingType);
    setDeliveryDetailsOpen(false); // Close modal on save
  };
  const itemsAreFromReference = lineItemRows?.some((item) => item?.referencedLineitem)
  const referencedLineItems = lineItemRows?.filter((lt) => (lt?.referencedDocumentCode && lt?.referencedLineitem && (mode === 'EDIT' || mode === 'REFERENCE'))) || []  // this are items in the main line
  //  which are refered from other documents
  const referencedDocumentCodes = mode === 'REFERENCE' ? documentCode : Array.from(new Set(referencedLineItems?.map((lt) => lt?.referencedDocumentCode)))?.at(0)
  const emptyRowsExist = lineItemRows?.some((item) => !item?.itemCode) // check if there are empty rows in line item table
  // const itemsInRowWithoutRefered = lineItemRows?.
  // filter((row)=>(Boolean(row?.itemCode) && !row?.referencedLineitem))?.
  // map((row)=>({item:row?.itemCode,id:row?.id})) || []
  const itemsInRowWithoutRefered = lineItemRows?.
    filter((row) => (Boolean(row?.itemCode) && (reserveItemsInStore ? true : row?.source !== 'newRow')))?.
    map((row) => ({ item: row?.itemCode, id: row?.id })) || []
  const { data: rferedLineItemDetails, isRefetching: referedLineitemsLoading, isSuccess: referenceLineitemsSuccess } = useQuery({
    queryKey: ['lineitem_history2', referencedDocumentCodes, activeBranch],
    queryFn: () => getLineItemReferenceHistory(referencedDocumentCodes as string, `${dId!}`, mode === 'EDIT' ? true : undefined, activeBranch),
    enabled: Boolean(referencedDocumentCodes) && Boolean(activeBranch) && !isQuickEdit
  })
  const getReferedLineitemDetail = (code: string) => {
    const lineitem = lineItemRows?.find((item) => item.referencedLineitem === code)
    return lineitem
    // lineItemRows?.find((item)=>item.referencedLineitem === code)?.Qty
  }

  const getBalanceOnSourceStore = (itemCode: string, uom?: string, qty?: number) => {
    if (lineItemStockDetails?.length === 0) {
      return;
    }
    let stockBalance;
    let currentQty = 0
    const balances = lineItemStockDetails
    const itemBalance = balances?.find((balance) => balance?.article === itemCode)
    if (itemBalance) {
      if (mode === 'EDIT' && qty && documentInfo?.voucher_data?.isIssued && isStoreMoving) {
        currentQty = qty
      }
      if (uom) {
        if (Array.isArray(itemBalance?.conversion) && itemBalance?.conversion?.length > 0) {
          const converted = itemBalance?.conversion?.find((conv) => conv?.uomCode === uom)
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
    }
    return stockBalance
  }

  const onlyOneItemLeft = lineItemRows?.length === 1
  const onReference = lineItemRows?.some((item) => item?.referencedLineitem)
  const handleLineItemRemove = (id: string, removeAll: boolean) => {
    const lineitemDetail = lineItemRows.find((lineitem) => lineitem.id === id)
    const removedLineitem = mode === 'EDIT' ? lineitemDetail?.lineitemCodeToEdit : undefined
    if (removedLineitem) {
      setDeletedLineitems([...deletedLineitems, removedLineitem])
    }
    if (onlyOneItemLeft && !removeAll) {
      return;
    }
    setItem(null);
    const stringfiedStoredReferedItems = localStorage.getItem('referedItems')
    if (stringfiedStoredReferedItems) {
      const stored = JSON.parse(stringfiedStoredReferedItems)
      const filtered = stored?.filter((s: any) => s?.id !== id)
      if (filtered?.length > 0) {
        localStorage.setItem('referedItems', JSON.stringify(filtered))
      }
    }
    handleClearSerialData(id)
    setLineItemRows(lineItemRows.filter((row: any) => row.id !== id))
  }
  const handleRemoveLineItems = (ids: string[]) => {
    const newItems = lineItemRows.filter((lItem) => !ids.includes(lItem?.id))
    setLineItemRows(newItems)
  }
  const handleLineItemAdd = () => {
    // Precompute new row id to open and scroll to it after insertion
    const newId = randomId();

    setItem(null)
    setItemInputValue('')
    // Add the new row using functional update
    setLineItemRows(prev => ([
      ...prev,
      {
        id: newId,
        description: '',
        Qty: allowUomBasedQtyEntry ? '0' : '1',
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
        source: 'newRow'
      }
    ]))

    // On small screens: close existing panels and open the new one
    if (smallScreen) {
      setExpandedLineRows(() => {
        const next: Record<string, boolean> = {};
        for (const row of lineItemRows) {
          next[row.id] = false; // close all existing
        }
        next[newId] = true; // open the new row
        return next;
      })
    }
  }
  const addLineItemWithValues = (
    values: {
      unitAmnt: string,
      defaultPrice?: string,
      itemCategory: string,
      itemCode: string,
      uomCode: string,
      uomDesc: string,
      taxableAmount: number,
      taxAmount: number,
      totalAmount: number,
      taxValue: number,
      taxId: string,
      unitPrice: number,
      defaultUomCode: string,
      description: string,
      itemSubs?: Substitutes[],
      setInfo?: LineitemSet,
      articleType?: number,
      uomQty?: IUomQty[]
    }[],
    appendExisting?: boolean
  ) => {
    const existing = appendExisting ? lineItemRows : []
    setLineItemRows(
      existing.concat(
        values.map((v) => (
          {
            id: randomId(),
            description: v?.description,
            Qty: allowUomBasedQtyEntry ? '0' : '1',
            unitAmnt: v.unitAmnt,
            defaultPrice: v?.defaultPrice,
            placeHolder: 'click to select an item',
            itemCategory: v?.itemCategory,
            itemCode: v?.itemCode,
            uomCode: v?.uomCode,
            uomDesc: v?.uomDesc,
            taxableAmount: v?.taxableAmount,
            taxAmount: v?.taxAmount,
            totalAmount: v?.totalAmount,
            taxValue: v?.taxValue,
            taxId: v?.taxId,
            balanceOnSourceStore: 0,
            imageUrl: [],
            unitPrice: v?.unitPrice,
            defaultUomCode: v?.defaultUomCode,
            conversionUomCodes: [],
            itemSubs: v?.itemSubs,
            setInfo: v?.setInfo,
            articleType: v?.articleType,
            source: 'newRow',
            uomQty: v?.uomQty,
          }
        ))
      )
    )
  }
  const handleAddItemsFromReference = (referedDocumentDef: string, itemsFromReferenced: any[], selectedVariantsData?: ISelectedVariants[]) => {
    if (itemsFromReferenced?.length === 0) {
      setLineItemRows(initialRowState)
      return;
    }
    if (selectedVariantsData && selectedVariantsData?.length > 0) {
      setSelectedSetVariants(selectedVariantsData)
    }
    const consigneeFromReference = itemsFromReferenced[0]?.consignee
    if (consigneeFromReference) {
      const consigneeDetail = documentSettings?.first_consignee?.consignee?.find((cons: any) => cons?.code === consigneeFromReference);
      if (consigneeDetail && !consignee) {
        setConsignee(consigneeDetail)
      }
    }
    const items = itemsFromReferenced?.map((item: any) => {
      const taxValue = TaxEnums[item?.taxId as 1 || 2 || 3 | 4]
      const taxDescription = taxes.find((tax) => String(tax.id) === item?.taxId)?.description
      return {
        ...item,
        source: 'reference',
        defaultPrice: item?.unitAmnt,
        taxDescription: taxDescription || '',
        placeHolder: 'click to select an item',
        unitAmnt: item?.unitAmnt,
        // unitPrice: valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(item?.unitAmnt) / (1 + taxValue / 100)) : Number(item?.unitAmnt),
        unitPrice: valueType === 'NotApplicable' && !setDefaultPriceValueSilently ? 0 : Number(item?.unitPrice),
        // taxableAmount:0,
        taxAmount: valueType === 'NotApplicable' && !setDefaultPriceValueSilently ? 0 :
          // valueIsTaxInclusive ?
          // (Number(item?.Qty) * Number(item?.unitAmnt)) / (1 + (taxValue! / 100)) * (taxValue! / 100) :
          (taxValue! / 100) * (Number(item?.Qty) * Number(item?.unitPrice)),
        // totalAmount: valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(item?.Qty) * Number(item?.unitAmnt)) / (1 + (taxValue! / 100)) : (Number(item?.Qty) * Number(item?.unitAmnt)),
        totalAmount: valueType === 'NotApplicable' && !setDefaultPriceValueSilently ? 0 : (Number(item?.Qty) * Number(item?.unitPrice)),
        taxValue,
        baseReferenceQty: Number(item?.Qty),
        serialDefs: item?.serialDefs || [],
      }
    })
    setLineItemRows(items)
    setReferedDocumentDef(referedDocumentDef)
    if (itemsFromReferenced?.some((refItems: any) => refItems?.serialDefs?.length > 0)) {
      const referenceBatchRows = itemsFromReferenced?.map((lineitem: any) => {
        return (
          {
            lineItemRowId: lineitem?.id,
            serialDefData: lineitem?.serialDefs?.map((s: any) => (
              {
                id: randomId(),
                serialDefCode: s?.code,
                isMandatory: s?.isMandantory,
                description: s?.description,
                serialNumber: lineitem?.serialData?.find((sn: any) => sn?.serialDefCode === s?.description)?.serialNumber || '',
                remark: s?.remark || '',
                productionDate: s?.productionDate,
                expairyDate: s?.expairyDate,
              }
            ))
          }
        )
      }
      )
      setBatchRows(referenceBatchRows)
    }
  }
  const [showUnitPrice, setShowUnitPrice] = React.useState({
    id: 'all',
    status: true,
  });
  const [discountanchorEl, setDiscountAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const handleDicountdingClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setDiscountAnchorEl(event.currentTarget);
  };
  const handleDiscountClose = () => {
    setDiscountAnchorEl(null);
  };

  const discountOpen = Boolean(discountanchorEl);
  const discountPopoverId = discountOpen ? 'discount-popover' : undefined;
  const discountTypes = ['%', 'Amount']
  const [selectedDiscountType, setSelectedDiscountType] = React.useState('Amount')
  const [transactionLevelDiscount, setTransactionLevelDiscount] = React.useState('0')
  const handleTransactionLevelDiscountChange = (value: string) => {
    setTransactionLevelDiscount(value)
  }
  const handleDiscountTypeChange = (discountType: string) => {
    setSelectedDiscountType(discountType)
    setTransactionLevelDiscount('0')
  }
  const { smallScreen, mediumScreen } = useSmallScreen();
  const [expandedPaymentRows, setExpandedPaymentRows] = React.useState<Record<string, boolean>>({});
  const togglePaymentRow = (id: string) => {
    setExpandedPaymentRows(prev => ({ ...prev, [id]: !prev[id] }))
  }
  const [expandedLineRows, setExpandedLineRows] = React.useState<Record<string, boolean>>({});
  const [openImagePreview, setOpenImagePreview] = React.useState(false)
  const [selectedRowToPreview, setSelectedRowToPreview] = React.useState<ROW | null>(null)
  const toggleLineRow = (id: string) => {
    setExpandedLineRows(prev => ({ ...prev, [id]: !prev[id] }))
  }
  const handleImagePreview = (row: ROW) => {
    setSelectedRowToPreview(row)
    setOpenImagePreview(true)
  }
  const handleCloseImagePreview = () => {
    setOpenImagePreview(false)
    setSelectedRowToPreview(null)
  }
  const [enableWithHolding, setEnableWithHolding] = React.useState(false)
  const unitAmountRef = React.useRef<HTMLInputElement | null>(null)
  const { subTotal, taxAmnt, total, totalQuantity, withHoldAmnt, discountedSubTotal } = calculateAmounts(lineItemRows, Number(transactionLevelDiscount), enableWithHolding, Number(roundDigitTotalAmount || 5), setDiscountedAmountToTotal);
  const mergedUOmQty = lineItemRows.flatMap((lineitem) => lineitem.uomQty || [])
  const qtySumByUom = getQtySumByUom(mergedUOmQty as IUomQty[])
  // Unit Amount Adjustment (applies to each line item's unitAmnt)
  const unitAdjTypes = ['Amount', '%']
  const [selectedUnitAdjType, setSelectedUnitAdjType] = React.useState<'Amount' | '%'>('%')
  const [unitAmountToAdd, setUnitAmountToAdd] = React.useState('0')
  const [adjustmentMode, setAdjustmentMode] = React.useState<'Addition' | 'Subtraction'>('Addition')
  React.useEffect(() => {
    if (applyDiscountOnUnitPrice && !applyAdditionOnUnitPrice) {
      setAdjustmentMode('Subtraction')
    } else if (applyAdditionOnUnitPrice && !applyDiscountOnUnitPrice) {
      setAdjustmentMode('Addition')
    } else if (applyDiscountOnUnitPrice && applyAdditionOnUnitPrice && !userHasPriceUpdatePrevilage) {
      if (userHasDiscountOnLineitemPrevillage && !userHasAdditionOnLineitemPrevillage) {
        setAdjustmentMode('Subtraction')
      } else if (userHasAdditionOnLineitemPrevillage && !userHasDiscountOnLineitemPrevillage) {
        setAdjustmentMode('Addition')
      }
    }
    // if both are true, keep current state (user chooses)
  }, [applyDiscountOnUnitPrice, applyAdditionOnUnitPrice, userHasDiscountOnLineitemPrevillage, userHasAdditionOnLineitemPrevillage, userHasPriceUpdatePrevilage])
  const [unitAdjBackup, setUnitAdjBackup] = React.useState<any[] | null>(null)
  const [unitAdjSignal, setUnitAdjSignal] = React.useState(0)
  const [unitAdjClearSignal, setUnitAdjClearSignal] = React.useState(0)
  const [unitAdjAnchorEl, setUnitAdjAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const unitAdjOpen = Boolean(unitAdjAnchorEl);
  const unitAdjPopoverId = unitAdjOpen ? 'unitadj-popover' : undefined;
  const handleUnitAdjClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setUnitAdjAnchorEl(event.currentTarget);
  };
  const handleUnitAdjClose = () => {
    setUnitAdjAnchorEl(null);
  };

  const handleApplyUnitAmountAdjustment = () => {
    if (!Array.isArray(lineItemRows) || lineItemRows.length === 0) {
      return;
    }
    // Block conflicting adjustments: discount and addition cannot coexist
    const hasDiscount = lineItemRows.some((row) => row?.itemCode && row?.discountedAmnt)
    const hasAddition = lineItemRows.some((row) => row?.itemCode && row?.addedAmnt)
    if (adjustmentMode === 'Addition' && hasDiscount) {
      toast.error('Cannot apply addition while a discount is already applied. Clear the discount first.')
      return;
    }
    if (adjustmentMode === 'Subtraction' && hasAddition) {
      toast.error('Cannot apply discount while an addition is already applied. Clear the addition first.')
      return;
    }
    // Block if any row's unit price differs from its default price
    const hasPriceMismatch = lineItemRows.some((row) => row?.itemCode && row?.defaultPrice != null && Number(row?.unitAmnt) !== Number(row?.defaultPrice))
    if (hasPriceMismatch) {
      toast.error('Cannot apply adjustment: some items have a custom unit price different from the default. Reset prices first.')
      return;
    }

    if (enforcePriceUpdateCheck && adjustmentMode === 'Addition' && !userHasAdditionOnLineitemPrevillage && !userHasPriceUpdatePrevilage) {
      toast.error('You do not have permission to apply addition to price')
      return
    }
    if (enforcePriceUpdateCheck && adjustmentMode === 'Subtraction' && !userHasDiscountOnLineitemPrevillage && !userHasPriceUpdatePrevilage) {
      toast.error('You do not have permission to apply discount to price')
      return
    }
    // keep a snapshot to allow clearing
    setUnitAdjBackup(lineItemRows)
    const addValue = Number(unitAmountToAdd) || 0
    const updated = lineItemRows.map((row) => {
      if (!row?.itemCode) {
        return row
      }
      // Always use the displayed unit amount as the base for adjustments
      const baseUnitAmnt = Number(row?.unitAmnt) || 0
      const delta = selectedUnitAdjType === 'Amount' ? addValue : (baseUnitAmnt * (addValue / 100))
      // const newUnitAmntNum = baseUnitAmnt + delta
      const newUnitAmntNum = adjustmentMode === 'Addition' ? (baseUnitAmnt + delta) : (baseUnitAmnt - delta)
      const qtyNum = Number(row?.Qty) || 0
      const taxVal = Number(row?.taxValue) || 0
      const calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(newUnitAmntNum) / (1 + taxVal / 100)) : Number(newUnitAmntNum)
      const taxAmount = valueType === 'NotApplicable' ? 0 :
        valueIsTaxInclusive ?
          (qtyNum * Number(newUnitAmntNum)) / (1 + (taxVal / 100)) * (taxVal / 100)
          :
          (taxVal / 100) * (qtyNum * Number(newUnitAmntNum))
      const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (qtyNum * Number(newUnitAmntNum)) / (1 + (taxVal / 100)) : (qtyNum * Number(newUnitAmntNum))
      const discountedAmnt = adjustmentMode === 'Subtraction' ? parseFloat(delta.toFixed(3)) : undefined
      const addedAmnt = adjustmentMode === 'Addition' ? parseFloat(delta.toFixed(3)) : undefined
      return {
        ...row,
        unitAmnt: String(newUnitAmntNum),
        unitPrice: calculatedUnitPrice,
        taxAmount: parseFloat(Number(taxAmount).toFixed(3)),
        totalAmount: parseFloat(Number(totalAmount).toFixed(3)),
        taxableAmount: parseFloat(Number(totalAmount).toFixed(3)),
        discountedAmnt,
        addedAmnt,
      }
    })
    setLineItemRows(updated)
    // signal bulk view grid to update its price column
    if (defaultBulkView && mode === 'CREATE') {
      setUnitAdjSignal(prev => prev + 1)
    }
  }

  const handleClearUnitAmountAdjustment = () => {
    if (Array.isArray(unitAdjBackup)) {
      setLineItemRows(unitAdjBackup)
    }
    setUnitAdjBackup(null)
    setUnitAmountToAdd('0')
    // signal bulk view grid to reset its price column
    if (defaultBulkView && mode === 'CREATE') {
      setUnitAdjClearSignal(prev => prev + 1)
    }
  }
  const handleRowChange = (rowId: string, name: string, value: string) => {
    let calculatedUnitPrice = 0;
    let taxAmount = 0;
    let totalAmount = 0;
    let quantity = '1';
    let unitAmnt = '0';
    const rowsCopy = [...lineItemRows]
    const rowIndexToUpdate = lineItemRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = lineItemRows?.find((row) => row?.id === rowId) as ROW
    if (name === 'unitAmnt') {
      const newValue = Number(value)
      const basePrice = Number(rowToUpdate?.defaultPrice) || 0

      if (enforcePriceUpdateCheck && !userHasPriceUpdatePrevilage) {
        if (newValue > basePrice && !userHasAdditionOnLineitemPrevillage) {
          toast.error('You do not have permission to increase price')
          return
        }
        if (newValue < basePrice && !userHasDiscountOnLineitemPrevillage && enforcePriceUpdateCheck) {
          toast.error('You do not have permission to decrease price')
          return
        }
      }

      unitAmnt = Number(value).toFixed(Number(roundDigitUnitPrice || 5))
      quantity = rowToUpdate?.Qty as string
    }
    if (name == 'Qty') {
      unitAmnt = rowToUpdate?.unitAmnt as string
      quantity = value
    }
    //  if(name === 'unitAmnt' || name=='Qty'){
    calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(unitAmnt) / (1 + rowToUpdate?.taxValue / 100)) : Number(unitAmnt)
    taxAmount = valueType === 'NotApplicable' ? 0 :
      valueIsTaxInclusive ?
        (Number(quantity) * Number(unitAmnt)) / (1 + (rowToUpdate?.taxValue / 100)) * (rowToUpdate?.taxValue / 100)
        :
        (rowToUpdate?.taxValue / 100) * (Number(quantity) * Number(unitAmnt))
    totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(quantity) * Number(unitAmnt)) / (1 + (rowToUpdate?.taxValue / 100)) : (Number(quantity) * Number(unitAmnt))
    // }
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = { ...rowToUpdate, [name]: value, unitPrice: calculatedUnitPrice, taxAmount: parseFloat(taxAmount.toFixed(3)), totalAmount: parseFloat(totalAmount.toFixed(3)) }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setLineItemRows(rowsCopy)
    }
  }
  const setRowItemDetail = (rowId: string, ...rowDetails: { [key: string]: any }[]) => {
    const rowsCopy = [...lineItemRows]
    const rowIndexToUpdate = rowsCopy?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = rowsCopy?.find((row) => row?.id === rowId)
    let updatedRow: any = rowToUpdate
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      for (const detail of rowDetails) {
        updatedRow = { ...updatedRow, [detail.name]: detail.value }
      }
    }
    rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
    setLineItemRows(rowsCopy)
  }
  const handleUomBasedQtyEntry = (detail: { uom: string, qty: number, rowId: string, uomDesc: string }) => {
    const selectedItem = lineItemRows.find((item) => item.id === detail.rowId)
    if (selectedItem) {
      const uomQtyDetail = selectedItem?.uomQty || []
      const existingUOmQty = uomQtyDetail.find((uomQtyDetailItem) => uomQtyDetailItem.uomCode === detail.uom)
      if (existingUOmQty) {
        const existingUomQtyIndex = uomQtyDetail.findIndex((uomQtyDetailItem) => uomQtyDetailItem.uomCode === detail.uom)
        uomQtyDetail.splice(existingUomQtyIndex, 1, { ...existingUOmQty, quantity: detail.qty })
      }
      else {
        uomQtyDetail.push({ uomCode: detail.uom, quantity: detail.qty, uomDesc: detail?.uomDesc })
      }
      setRowItemDetail(detail.rowId, { name: 'uomQty', value: uomQtyDetail })
    }
  }
  const handleMeterReadingChange = (rowId: string, field: 'previousReading' | 'currentReading', value: string) => {
    const rowsCopy = [...lineItemRows]
    const rowIndexToUpdate = lineItemRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = lineItemRows?.find((row) => row?.id === rowId) as ROW
    if (rowIndexToUpdate === -1 || !rowToUpdate) return

    const sanitizedValue = value.replace(/[^0-9.]/g, '')

    const prevReadingStr = field === 'previousReading'
      ? sanitizedValue
      : (rowToUpdate.previousReading !== undefined && rowToUpdate.previousReading !== null ? String(rowToUpdate.previousReading) : '')
    const currReadingStr = field === 'currentReading'
      ? sanitizedValue
      : (rowToUpdate.currentReading !== undefined && rowToUpdate.currentReading !== null ? String(rowToUpdate.currentReading) : '')

    let quantity = ''
    if (prevReadingStr !== '' && currReadingStr !== '') {
      const prevNum = Number(prevReadingStr)
      const currNum = Number(currReadingStr)
      if (!isNaN(prevNum) && !isNaN(currNum)) {
        const diff = currNum - prevNum
        quantity = String(parseFloat(diff.toFixed(4)))
      }
    }

    const unitAmnt = rowToUpdate?.unitAmnt || '0'
    const qtyNumber = Number(quantity) || 0

    const calculatedUnitPrice = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(unitAmnt) / (1 + (rowToUpdate?.taxValue || 0) / 100)) : Number(unitAmnt)
    const taxAmount = valueType === 'NotApplicable' ? 0 :
      valueIsTaxInclusive ?
        (qtyNumber * Number(unitAmnt)) / (1 + ((rowToUpdate?.taxValue || 0) / 100)) * ((rowToUpdate?.taxValue || 0) / 100)
        :
        ((rowToUpdate?.taxValue || 0) / 100) * (qtyNumber * Number(unitAmnt))
    const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (qtyNumber * Number(unitAmnt)) / (1 + ((rowToUpdate?.taxValue || 0) / 100)) : (qtyNumber * Number(unitAmnt))

    const updatedRow: ROW = {
      ...rowToUpdate,
      [field]: sanitizedValue === '' ? undefined : sanitizedValue,
      Qty: quantity,
      unitPrice: calculatedUnitPrice,
      taxAmount: parseFloat(taxAmount.toFixed(3)),
      totalAmount: parseFloat(totalAmount.toFixed(3)),
    }

    rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
    setLineItemRows(rowsCopy)
  }
  const resetRow = (rowId: string,) => {
    console.log('are we here', rowId)
    console.log('if we are', selectedSetLineitem)
    const rowsCopy = [...lineItemRows]
    const rowIndexToUpdate = lineItemRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = lineItemRows?.find((row) => row?.id === rowId)
    setSelectedSetVariants(selectedSetVariants.filter((ssv) => ssv.lineItemId !== rowId))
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
        imageUrl: [],
        taxId: '0',
        taxValue: 0,
        taxableAmount: 0,
        taxDescription: '',
        balanceOnSourceStore: 0,
        setInfo: [],
        itemSubs: [],
        articleType: undefined,
        uomQty: [],
        uoms: [],
        isMeterReading: false,
        previousReading: undefined,
        currentReading: undefined,
        previousReadingDate: undefined,
        ProductFormulation: undefined,
        adjustedFormulationItems: undefined,
      }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setLineItemRows(rowsCopy)
    }
  }
  // get details for mulitiple items
  const itemDetailQueryKeys = ['multiple_item_details', sourceStore, item, useOnlyAvailableArticle, itemsInRowWithoutRefered, activeBranch]
  // if (enableUomConversion && consignee) {
  //   itemDetailQueryKeys.push(consignee)
  // }
  const { data: multipleItemDetails, isLoading: multipleItemDetailsLoading } = useQuery({
    queryKey: itemDetailQueryKeys,
    queryFn: () => getItemDetailForDocument({
      itemCodes: item ? item?.ArticleCode : (mode === 'EDIT' ? (lineItemRows?.map((item) => item?.itemCode)?.join(',')) : itemsInRowWithoutRefered?.map(item => item?.item)?.join(',')),
      documentDef: dId,
      store: (sourceStore && (useOnlyAvailableArticle || stockBalanceViewOption !== 'NotApplicable')) ? sourceStore?.store : false,
      // consignee: (enableUomConversion && consignee) ? consignee?.code : undefined,
      branch: isEmbaskuDomain ? undefined : activeBranch,
    }),
    enabled: Boolean(item) || ((mode === 'EDIT' || mode === 'REFERENCE') ? ((enableSets || enableSerialNumber || useOnlyAvailableArticle || allowUomBasedQtyEntry) && (mode === 'REFERENCE' ? referenceLineitemsSuccess : true) && lineItemRows?.every(item => Boolean(item?.itemCode))) : (itemsAreFromReference && !ignoreReferenceValueData && referredQtyRule !== 'Exceed') ? false : (valueType !== 'NotApplicable' || enableUomConversion || enableSerialNumber) && (itemsInRowWithoutRefered?.length > 0))
  })
  const [lineItemStockDetails, setlineItemStockDetails] = React.useState<ItemStockBalanceDetail[]>([])
  // const { data: stockBalances, isLoading: stockBalanceLoading } = useQuery({
  //   queryKey: ['stock_balances', sourceStore, lineItemRows],
  //   queryFn: () => getStockBalanceReport({
  //     article: lineItemRows?.map(item => item?.itemCode)?.join(','),
  //     store: (sourceStore && (useOnlyAvailableArticle || stockBalanceViewOption !== 'NotApplicable')) ? sourceStore?.store : false,
  //     includeValue: false,
  //     date: date.format('YYYY-MM-DD'),
  //   }),
  //   enabled: mode === 'EDIT' && useOnlyAvailableArticle && lineItemRows.every(item => Boolean(item?.itemCode) && Boolean(item?.lineitemCodeToEdit))
  // })
  const { data: itemInfo, isFetching: itemInfoLoading } = useQuery({
    queryKey: ['item', activeBranch],
    queryFn: () => getArticleInfo(activeBranch, 1),
    enabled: Boolean(activeBranch) && enableFlexibleTax
  })
  // load detail of the document that's saved if automatic document preveiew is on 
  const [documentToPreview, setDocumentToPreview] = React.useState('')
  const handleDocumentPreviewClose = () => {
    setDocumentToPreview('');
    removePrams('detailOpen');
    removePrams('selectedDocument')
    removePrams('type')
    if (mode !== 'CREATE') {
      handleGoBack();
    }
  }
  React.useEffect(() => {
    if (Array.isArray(multipleItemDetails) && multipleItemDetails?.length > 0) {
      let stockDetails: ItemStockBalanceDetail[] = []
      multipleItemDetails.forEach((iDetail: any) => {
        const stockBalance = iDetail?.stock_balance || []
        if (stockBalance?.length > 0) {
          const balance = stockBalance[0]
          const articleExists = lineItemStockDetails.find((detail) => detail?.article === balance?.article)
          if (!articleExists) {
            stockDetails.push({
              article: balance?.article,
              articleName: balance?.articleName,
              storeCode: balance?.storeCode,
              currentBalance: balance?.currentBalance,
              conversion: balance?.conversion ? balance?.coversion?.map((c: any) => ({
                uomCode: c?.uomCode,
                balance: c?.balance,
              })) : undefined
            })
          }
        }
      })
      setlineItemStockDetails(pre => [...pre, ...stockDetails])
      if (multipleItemDetails?.length === 1) {
        const code = multipleItemDetails?.at(0)?.article_info?.code
        const articleType = multipleItemDetails?.at(0)?.article_info?.gslType
        const set = multipleItemDetails?.at(0)?.article_info?.package
        const isMeterReading = multipleItemDetails?.at(0)?.article_info?.isMeterReading
        const previousReading = multipleItemDetails?.at(0)?.article_info?.previousReading
        const previousReadingDate = multipleItemDetails?.at(0)?.article_info?.previousReadingDate
        const formulation = multipleItemDetails?.at(0)?.mixDesign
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
        const substitutes = multipleItemDetails?.at(0)?.article_info?.replacement
        let itemSubs: any[] = []
        if (Array.isArray(substitutes) && substitutes?.length > 0) {
          itemSubs = substitutes?.map((sub: any) => ({
            code: sub?.code,
            name: sub?.name,
            id: randomId(),
          }))
        }
        const lineitemId = lineItemRows?.filter(item => item?.itemCode === code)?.at(-1)?.id as string   // if items exist with the same code choose the last one
        const existingLineItemDetail = lineItemRows?.find((lineitem) => lineitem.id === lineitemId) as ROW
        const itemDetail = multipleItemDetails?.at(0)
        if (!existingLineItemDetail || !itemDetail) {
          return;
        }
        const defaultItemUomCode = itemDetail?.article_info?.uom || ''
        const defaultItemUomDescription = itemDetail?.article_info?.description
        const defaultUomDetail = {
          description: defaultItemUomDescription,
          value: defaultItemUomCode,
          conversionFactor: 1,
        }
        const conversionUomsDetail = itemDetail?.conversion_definition?.map((conv: any) => (
          {
            description: conv?.description,
            value: conv?.fromUOM,
            conversionFactor: conv?.toQty,
          }
        ))
        const itemUoms = [...conversionUomsDetail, defaultUomDetail]
        const conversionUomCodes1 = itemDetail?.conversion_definition?.map((conversion: any) => conversion.fromUOM) || []
        const defaultUOMFromConversion = itemDetail?.conversion_definition?.find((conversion: any) => defaultDocumentUom ? conversion?.fromUOM === defaultDocumentUom : conversion.remark === 'default')
        const conversionUomCodes = enableUomConversion ? [...conversionUomCodes1, defaultItemUomCode] : []
        // const defaultUomCode = enableUomConversion ? defaultUOMFromConversion ? defaultUOMFromConversion?.fromUOM : defaultItemUomCode
        const defaultUomCode = enableUomConversion ? defaultUOMFromConversion ? defaultUOMFromConversion?.fromUOM : defaultItemUomCode : defaultItemUomCode
        const defaultUomDescription = enableUomConversion ? defaultUOMFromConversion ? defaultUOMFromConversion?.description : defaultItemUomDescription : defaultItemUomDescription
        const { unitAmnt: existinUnitAmnt, unitPrice: existingUnitPrice, taxAmount: existingTaxAmount, totalAmount: existingTotalAmount, taxId: existingTaxId, taxValue: existingTaxValue, taxDescription: existingTaxDescription, Qty: existingQty, uomCode: existingUomCode } = existingLineItemDetail
        const conversionFactor = (enableUomConversion && defaultUOMFromConversion && defaultUOMFromConversion?.toQty) ? defaultUOMFromConversion?.toQty : 1
        const itemValue = ((itemDetail?.article_info?.priceValue || 0) * conversionFactor) || 0
        const itemTaxValue = Number(itemDetail?.article_info?.tax?.at(0)?.taxAmount)
        const itemTaxDescription = itemDetail?.article_info?.tax?.at(0)?.taxDescription
        const itemTaxId = itemDetail?.article_info?.tax?.at(0)?.taxCode
        const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + itemTaxValue / 100)) || 0 : Number(itemValue) || 0
        const calculatedQty = isMeterReading
          ? ((existingLineItemDetail?.currentReading !== undefined && previousReading !== undefined)
            ? String(parseFloat((Number(existingLineItemDetail.currentReading) - Number(previousReading)).toFixed(4)))
            : '')
          : existingQty;
        const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? ((Number(itemValue)) / (1 + (itemTaxValue! / 100))) * Number(calculatedQty || 0) : Number(itemValue) * Number(calculatedQty || 0)
        const taxAmount = valueType === 'NotApplicable' ? 0 :
          valueIsTaxInclusive ?
            ((Number(itemValue)) / (1 + (itemTaxValue / 100)) * (itemTaxValue / 100)) * Number(calculatedQty || 0)
            :
            ((itemTaxValue / 100) * (Number(itemValue))) * Number(calculatedQty || 0)
        const itemImage = itemDetail?.article_info?.attachment?.map((attachment: any) => ({ url: attachment.url, key: attachment.key }))

        setRowItemDetail(
          lineitemId,
          { name: 'Qty', value: calculatedQty },
          { name: 'unitAmnt', value: (existinUnitAmnt && Number(existinUnitAmnt) > 0) ? Number(existinUnitAmnt).toFixed(Number(roundDigitUnitPrice || 5)) : Number(itemValue).toFixed(Number(roundDigitUnitPrice || 5)) },
          { name: 'unitPrice', value: (existingUnitPrice && Number(existingUnitPrice) > 0) ? Number(existingUnitPrice).toFixed(Number(roundDigitUnitPrice || 5)) : Number(calculatedUnitPrice).toFixed(Number(roundDigitUnitPrice || 5)) },
          { name: 'totalAmount', value: (existingTotalAmount && Number(existingTotalAmount) > 0) ? existingTotalAmount : totalAmount },
          { name: 'taxAmount', value: (existingTaxAmount && Number(existingTaxAmount) > 0) ? existingTaxAmount : taxAmount },
          { name: 'imageUrl', value: itemImage ? itemImage : [] },
          { name: 'defaultUomCode', value: defaultUomCode },
          { name: 'conversionUomCodes', value: conversionUomCodes ? conversionUomCodes : [] },
          { name: 'uomDesc', value: defaultUomDescription },
          { name: 'uomCode', value: (mode !== 'CREATE') && existingUomCode ? existingUomCode : defaultUomCode },
          { name: 'taxId', value: (existingTaxId && Number(existingTaxId) > 0) ? existingTaxId : itemTaxId },
          { name: 'taxDescription', value: existingTaxDescription ? existingTaxDescription : itemTaxDescription },
          { name: 'taxValue', value: existingTaxValue > 0 ? existingTaxValue : itemTaxValue },
          { name: 'conversionFactor', value: conversionFactor },
          { name: 'uoms', value: itemUoms },
          { name: 'articleType', value: articleType },
          { name: 'defaultPrice', value: Number(itemDetail?.article_info?.priceValue || 0).toFixed(Number(roundDigitUnitPrice || 5)) },
          { name: 'setInfo', value: { baseItems: setBaseItems, variantItems: setVariantItems } },
          { name: 'itemSubs', value: itemSubs },
          { name: 'isMeterReading', value: isMeterReading },
          { name: 'previousReading', value: previousReading },
          { name: 'previousReadingDate', value: previousReadingDate },
          { name: 'productBaseFormulation', value: formulation }
        )
        return;
      }
      // construt one big array and set it to lineitem rows 
      const lineItemDetail: any = []
      lineItemRows?.forEach((i) => {
        const { itemCode, id } = i
        const existingLineItemDetail = lineItemRows?.find((lineitem) => lineitem.id === id)
        const itemDetail = multipleItemDetails?.find((detail: any) => detail?.article_info?.code === itemCode)
        if (!existingLineItemDetail || !itemDetail) {
          return;
        }
        const { unitAmnt: existinUnitAmnt, unitPrice: existingUnitPrice, taxAmount: existingTaxAmount, totalAmount: existingTotalAmount, taxId: existingTaxId, taxValue: existingTaxValue, taxDescription: existingTaxDescription, Qty: existingQty, uomCode: existingUomCode } = existingLineItemDetail
        const conversionFactor = (enableUomConversion && itemDetail?.conversion_definition?.at(0)?.toQty) ? itemDetail?.conversion_definition?.at(0)?.toQty : 1
        const itemValue = ((itemDetail?.article_info?.priceValue || 0) * conversionFactor) || 0
        const itemTaxValue = Number(itemDetail?.article_info?.tax?.at(0)?.taxAmount)
        const itemTaxDescription = itemDetail?.article_info?.tax?.at(0)?.taxDescription
        const itemTaxId = itemDetail?.article_info?.tax?.at(0)?.taxCode
        const articleType = itemDetail?.article_info?.gslType
        const set = itemDetail?.article_info?.package
        let setBaseItems: SetBaseItem[] = [];
        let setVariantItems: SetVariant[] = []
        const formulation = itemDetail?.mixDesign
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
        const substitutes = itemDetail?.article_info?.replacement
        let itemSubs: any[] = []
        if (Array.isArray(substitutes) && substitutes?.length > 0) {
          itemSubs = substitutes?.map((sub: any) => ({
            code: sub?.code,
            name: sub?.name,
            id: randomId(),
          }))
        }
        const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + itemTaxValue / 100)) || 0 : Number(itemValue) || 0
        const isMeterReading = itemDetail?.article_info?.isMeterReading
        const previousReading = itemDetail?.article_info?.previousReading
        const previousReadingDate = itemDetail?.article_info?.previousReadingDate
        const calculatedQty = isMeterReading
          ? ((existingLineItemDetail?.currentReading !== undefined && previousReading !== undefined)
            ? String(parseFloat((Number(existingLineItemDetail.currentReading) - Number(previousReading)).toFixed(4)))
            : '')
          : existingQty;
        const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? ((Number(itemValue)) / (1 + (itemTaxValue / 100))) * Number(calculatedQty || 0) : Number(itemValue) * Number(calculatedQty || 0)
        const taxAmount = valueType === 'NotApplicable' ? 0 :
          valueIsTaxInclusive ?
            ((Number(itemValue)) / (1 + (itemTaxValue / 100)) * (itemTaxValue / 100)) * Number(calculatedQty || 0)
            :
            ((itemTaxValue / 100) * (Number(itemValue))) * Number(calculatedQty || 0)
        const itemImage = itemDetail?.article_info?.attachment?.map((image: any) => ({ url: image?.url, key: image?.key }))
        const defaultItemUomCode = itemDetail?.article_info?.uom || ''
        const defaultItemUomDescription = itemDetail?.article_info?.description
        const conversionUomCodes1 = itemDetail?.conversion_definition?.map((conversion: any) => conversion.fromUOM) || []
        const conversionUomCodes = enableUomConversion ? [...conversionUomCodes1, defaultItemUomCode] : []
        const defaultUomCode = enableUomConversion ? conversionUomCodes?.at(0) || '' : defaultItemUomCode
        const defaultUomDescription = enableUomConversion && itemDetail?.conversion_definition?.at(0)?.description ? itemDetail?.conversion_definition?.at(0)?.description : defaultItemUomDescription
        const defaultUomDetail = {
          description: defaultItemUomDescription,
          value: defaultItemUomCode,
          conversionFactor: 1,
        }
        const conversionUomsDetail = itemDetail?.conversion_definition?.map((conv: any) => (
          {
            description: conv?.description,
            value: conv?.fromUOM,
            conversionFactor: conv?.toQty,
          }
        ))
        const itemUoms = [...conversionUomsDetail, defaultUomDetail]
        if (mode === 'EDIT') {
          lineItemDetail.push({
            ...existingLineItemDetail,
            imageUrl: itemImage ? itemImage : [],
            defaultUomCode: existingUomCode ? existingUomCode : defaultUomCode,
            conversionUomCodes: conversionUomCodes ? conversionUomCodes : [],
            uomDesc: defaultUomDescription,
            uomCode: defaultUomCode,
            uoms: itemUoms,
            defaultPrice: Number(itemDetail?.article_info?.priceValue || 0).toFixed(Number(roundDigitUnitPrice || 5)),
            articleType,
            isMeterReading: existingLineItemDetail?.isMeterReading !== undefined ? existingLineItemDetail.isMeterReading : isMeterReading,
            previousReading: existingLineItemDetail?.previousReading !== undefined ? existingLineItemDetail.previousReading : previousReading,
            previousReadingDate: existingLineItemDetail?.previousReadingDate !== undefined ? existingLineItemDetail.previousReadingDate : previousReadingDate,
            currentReading: existingLineItemDetail?.currentReading,
          })
          return
        }
        lineItemDetail.push({
          ...existingLineItemDetail,
          Qty: calculatedQty,
          // unitAmnt:Number(existingLineItemDetail?.unitAmnt)>0 ? existingLineItemDetail?.unitAmnt :itemValue,
          // unitPrice:Number(existingLineItemDetail?.unitPrice) > 0 ? existingLineItemDetail.unitPrice : calculatedUnitPrice,
          // totalAmount:Number(existingLineItemDetail?.totalAmount) > 0 ? existingLineItemDetail.totalAmount : totalAmount,
          // taxAmount:Number(existingLineItemDetail?.taxAmount) > 0 ? existingLineItemDetail?.taxAmount  : taxAmount,
          unitAmnt: Number(existinUnitAmnt) > 0 ? Number(existinUnitAmnt).toFixed(Number(roundDigitUnitPrice || 5)) : Number(itemValue).toFixed(Number(roundDigitUnitPrice || 5)),
          unitPrice: (Number(existingUnitPrice) > 0) ? Number(existingUnitPrice).toFixed(Number(roundDigitUnitPrice || 5)) : Number(calculatedUnitPrice).toFixed(Number(roundDigitUnitPrice || 5)),
          totalAmount: isMeterReading && !calculatedQty ? 0 : ((existingTotalAmount && Number(existingTotalAmount) > 0) ? existingTotalAmount : totalAmount),
          taxAmount: isMeterReading && !calculatedQty ? 0 : ((existingTaxAmount && Number(existingTaxAmount) > 0) ? existingTaxAmount : taxAmount),
          imageUrl: itemImage ? itemImage : [],
          defaultUomCode: defaultUomCode,
          conversionUomCodes: conversionUomCodes ? conversionUomCodes : [],
          uomDesc: defaultUomDescription,
          uomCode: (mode !== 'CREATE') && existingUomCode ? existingUomCode : defaultUomCode,
          taxId: (existingTaxId && Number(existingTaxId) > 0) ? existingTaxId : itemTaxId,
          taxDescription: existingTaxDescription ? existingTaxDescription : itemTaxDescription,
          taxValue: existingTaxValue > 0 ? existingTaxValue : itemTaxValue,
          conversionFactor: conversionFactor,
          uoms: itemUoms,
          defaultPrice: Number(itemDetail?.article_info?.priceValue || 0).toFixed(Number(roundDigitUnitPrice || 5)),
          articleType,
          setInfo: { baseItems: setBaseItems, variantItems: setVariantItems },
          itemSubs: itemSubs,
          isMeterReading,
          previousReading: existingLineItemDetail?.previousReading !== undefined ? existingLineItemDetail.previousReading : previousReading,
          previousReadingDate: existingLineItemDetail?.previousReadingDate !== undefined ? existingLineItemDetail.previousReadingDate : previousReadingDate,
          currentReading: existingLineItemDetail?.currentReading,
          productBaseFormulation: formulation,
        })
      })
      const lineItemDetailIds = lineItemDetail?.map((detail: any) => detail?.id)
      const unaffectedLineitems = lineItemRows.filter((row) => !lineItemDetailIds.includes(row.id))
      setLineItemRows(lineItemDetail?.concat(unaffectedLineitems))
    }
  }, [multipleItemDetails])
  React.useEffect(() => {
    if (!isQuickEdit) {
      if (paymentRows?.length === 1) {
        const stateCopy = [...paymentRows]
        const firstEl = stateCopy[0]
        const updatedRow = { ...firstEl, amount: (total - withHoldAmnt).toFixed(3) }
        stateCopy.splice(0, 1, updatedRow)
        setPaymentRows(stateCopy)
      }
    }
  }, [total, withHoldAmnt, isQuickEdit])
  const getDetailOfItem = (itemCode: string) => {
    if (multipleItemDetailsLoading) {
      return;
    }
    const itemDetail = multipleItemDetails?.find((detail: any) => detail?.article_info?.code === itemCode)
    return itemDetail
  }
  const [validationErrors, setValidationErros] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [clearBulkItems, setClearBulkItems] = React.useState(false)
  const [zeroPriceError, setZeroPriceError] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [invalidUomError, setInvalidUomError] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [insuffcientBalanceError, setInsuffcientBalanceError] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [zeroQtyError, setZeroQtyError] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [paymentvalidationErros, setPaymentValidationErrors] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [extenssionValidationErros, setExtenssionValidationErrors] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [termValidationErros, setTermValidationErrors] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [showValidationErrors, setShowValidationErrors] = React.useState(false)
  const [setVariationNotSelectedError, setSetVariationNotSelectedError] = React.useState<{ setLineitemId: string, errorDescription: string }[]>([]);
  const errorBoxRef = React.useRef<HTMLDivElement | null>(null)
  const handleValidationErrors = (...errors: typeof validationErrors) => {
    for (const err of errors) {
      const errorAlreadyExists = validationErrors.findIndex((error) => error.name === err.name)
      if (errorAlreadyExists !== -1) {
        return;
      }
      setValidationErros([...validationErrors, err])
    }
  }

  const clearDocumentFields = () => {
    setItem(null)
    setLineItemRows(initialRowState)
    setClearBulkItems(true);
    setPaymentRows([
      {
        id: randomId(),
        method: defaultPaymentMethod?.code || '',
        amount: '0',
        referenceNumber: '',
        remark: '',
        description: defaultPaymentMethod?.description || '',
      }
    ])
    setDeletedLineitems([]);
    setBatchRows([])
    setValidationErros([])
    setDocumentNote('')
    setVoucherExtenssions((prev: any) => {
      const emptyExt: any = {}
      for (const key in prev) {
        emptyExt[key] = ""
      }
      return emptyExt
    })
    setTerms(
      documentSettings?.voucher_term?.reduce((acc: any, cv: any) => ({
        ...acc, [cv?.code]: cv?.defaultValue
      }), {})
    )
    setConsignee(null)
    setSecondConsignee(null)
    setThirdConsignee(null)
    setFourthConsignee(null)
    setShowValidationErrors(false)
    setAttachmentFiles([]);
    setReserveItemsInstore(false);
    setTransactionLevelDiscount('0');
    setEnableWithHolding(false)
    setDateExtnValues(getEmptyDateExtnValues(documentSettings?.document_date_extension_definitions))
  }
  const attachmentMutation = useMutation({
    mutationFn: uploadAttachment,
    mutationKey: ['upload_attachment'],
    onSuccess: () => {
      setAttachmentNotficationSeverity('success');
      setClearBulkItems(true);
      setSelectedUnitAdjType("%");
      setUnitAmountToAdd('0')
    },
    onError: () => {
      setAttachmentNotficationSeverity('error');
      setAttachmentFiles([])
    },
    onSettled: () => {
      setAttachmentNotificationSnackbarOpen(true)
    },
  })
  const handleAttachmentUpload = (documentCode: string) => {
    const formData = new FormData()
    formData.append('code', documentCode)
    attachmentFiles?.forEach((file) => {
      formData.append('image', file)
    })
    if (attachmentFiles?.length > 0 && documentCode) {
      attachmentMutation.mutateAsync(formData)
    }
  }
  const addDocumentMutation = useMutation({
    //networkMode:'always',
    mutationFn: mode === 'EDIT' ? updateDocument : saveV,
    onSuccess: (data) => {
      const documentCode = data?.data?.data?.voucher_data?.code
      if (attachmentFiles?.length > 0 && documentCode) {
        handleAttachmentUpload(documentCode)
      }
      clearDocumentFields()
      setNotficationSeverity('success')
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'document_list'
      })
      if (mode === 'REFERENCE') {
        queryClient.invalidateQueries({
          predicate: (query) =>
            query.queryKey[0] === 'lineitem_history2' && query.queryKey[1] === documentCode
        })
      }
      localStorage.removeItem('referedItems')
      setSelectedUnitAdjType("%");
      setUnitAmountToAdd('0');
      if (enableAttachment) {
        setDocumentToPreview(documentCode)
        addSearchParam('detailOpen', `${true}`)
        addSearchParam('type', `L`)
        if (providedDocumentId) {
          addSearchParam('selectedDocument', documentCode)
        }
      }
      if (customSuccessCallback) {
        customSuccessCallback()
        return;
      }
      if (mode !== 'CREATE' && !enableAttachment) {
        const documentDef = data?.data?.data?.voucher_data?.voucherDefinition
        const documentDetail = sampleDocuments?.find((sample: any) => sample?.voucherDef == documentDef)
        if (location?.state?.navigateBackUrl) {
          navigate(location?.state?.navigateBackUrl);
          return;
        }
        navigate(`/document/${documentDetail.name.replace(/\s/g, '-')}/view${documentViewState}`)
      }
      if (onClose) {
        onClose(true);
      }
    },
    onError: () => {
      setNotficationSeverity('error')
    },
    onSettled: () => {
      setNotificationSnackbarOpen(true)
    }
  })

  const verifyPaymentMutation = useMutation({
    mutationFn: verifyPaymentAmount,
    onSuccess: (response) => {
      // Convert the image buffer to a data URL
      const imageBuffer = response.data?.receiptImage;
      const blob = new Blob([imageBuffer], { type: 'image/png' });
      const imageUrl = URL.createObjectURL(blob);
      setVerificationImage(imageUrl);
      setImageModalOpen(true);
      toast.success('Payment verification successful');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to verify payment');
    }
  });

  const ocrMutation = useMutation({
    mutationFn: processReceipt,
    onSuccess: (response) => {
      const { amount, reference } = response.data;
      if (currentOcrRowId) {
        setPaymentRowDetail(currentOcrRowId,
          { name: 'amount', value: amount },
          { name: 'referenceNumber', value: reference }
        );
        // Only add the image to attachments on success
        if (selectedOcrFile) {
          setAttachmentFiles((prevFiles) => [...prevFiles, selectedOcrFile]);
          setSelectedOcrFile(null);
        }
        toast.success('Receipt processed successfully');
      }
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to process receipt');
    }
  });

  const handleOcrUpload = (rowId: string, provider?: string) => {
    setCurrentOcrRowId(rowId);
    if (provider) {
      setCurrentOcrProvider(provider);
    }
    if (ocrFileUploadRef.current) {
      ocrFileUploadRef.current.click();
    }
  };

  const onOcrFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && currentOcrRowId) {
      const imageUrl = URL.createObjectURL(file);
      setOcrPreviewImage(imageUrl);
      setOcrPreviewOpen(true);
      setSelectedOcrFile(file);
    }
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleConfirmOcr = () => {
    if (selectedOcrFile && currentOcrRowId) {
      const formData = new FormData();
      formData.append('file', selectedOcrFile);
      formData.append('provider', currentOcrProvider);
      ocrMutation.mutate(formData);
      setOcrPreviewOpen(false);
    }
  };

  const handleExtractFromReceipt = async () => {
    if (!receiptUrl || !currentOcrRowId) return;
    try {
      const response = await fetch(receiptUrl);
      const blob = await response.blob();
      const formData = new FormData();
      formData.append('file', blob, 'receipt');
      formData.append('provider', currentOcrProvider);
      ocrMutation.mutate(formData);
    } catch {
      toast.error('Failed to extract content from receipt');
    }
  };

  const [openBulkItem, setOpenBulkItem] = React.useState(false)
  const [openReference, setOpenReference] = React.useState(false)
  const [addRowAnchorEl, setAddRowAnchorEl] = React.useState<null | HTMLElement>(null);
  const [changesWereMade, setChangesWereMade] = React.useState(false)
  const shouldBlock = React.useCallback<BlockerFunction>(
    ({ currentLocation, nextLocation }) =>
      changesWereMade && currentLocation.pathname !== nextLocation.pathname,
    [changesWereMade]
  );
  const blocker = useBlocker(shouldBlock);
  const openAddRowMenu = Boolean(addRowAnchorEl);
  const handleAddRowMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAddRowAnchorEl(event.currentTarget);
  };
  const handleAddRowMenuClose = () => {
    setAddRowAnchorEl(null);
  };
  const handleAddItemsInbulk = (items: {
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
  }[]) => {
    const lineItemDetail: any = []
    items?.forEach((i) => {
      const { code, name, qty, uom, uomDesc, tax, taxDesc, price, taxValue, category } = i
      const calculatedUnitPrice = valueIsTaxInclusive ? (Number(price) / (1 + taxValue / 100)) || 0 : Number(price) || 0
      const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(price)) / (1 + (taxValue / 100)) : Number(price)
      const taxAmount = valueType === 'NotApplicable' ? 0 :
        valueIsTaxInclusive ?
          (Number(price)) / (1 + (taxValue / 100)) * (taxValue / 100)
          :
          (taxValue / 100) * (Number(price))
      // const itemImage = []
      const defaultItemUomCode = uom || ''
      const defaultItemUomDescription = uomDesc
      // const conversionUomCodes1  = itemDetail?.conversion_definition?.map((conversion:any)=>conversion.fromUOM)||[]
      // const conversionUomCodes = enableUomConversion ? [...conversionUomCodes1,defaultItemUomCode] : []
      const conversionUomCodes: any[] = []
      // const defaultUomCode = enableUomConversion ? conversionUomCodes?.at(0) || '' : defaultItemUomCode
      const defaultUomCode = defaultItemUomCode
      const defaultUomDescription = defaultItemUomDescription
      lineItemDetail.push({
        id: randomId(),
        source: 'bulk',
        description: name,
        Qty: qty,
        qtyToEdit: qty,
        itemCategory: category,
        itemCode: code,
        balanceOnSourceStore: 0,
        unitAmnt: price,
        unitPrice: calculatedUnitPrice,
        totalAmount: qty * totalAmount,
        taxAmount: qty * taxAmount,
        imageUrl: [],
        defaultUomCode: defaultUomCode,
        conversionUomCodes: conversionUomCodes ? conversionUomCodes : [],
        uomDesc: defaultUomDescription,
        uomCode: defaultUomCode,
        // uomCode: defaultItemUomCode,
        taxId: tax,
        taxDescription: taxDesc,
        taxValue,
      })
    })
    setLineItemRows([...lineItemRows.filter((row) => row.itemCode)].concat(lineItemDetail))
  }
  //construct extenssion data from form
  const createExtenssionObject = (extenssionDescriptonData: any) => {
    const extenssionValues = []
    for (let i = 0; i < extenssionDescriptonData?.length; i++) {
      const extD = extenssionDescriptonData[i]
      if (!voucherExtenssions[extD]) {
        break;
      }
      extenssionValues.push({
        voucherExtension: extD,
        number: voucherExtenssions[extD],
      })
    }
    return extenssionValues
  }

  // construct term data
  const createTermsObject = (termsDescriptionData: any) => {
    const termValues = []
    for (let i = 0; i < termsDescriptionData?.length; i++) {
      const termData = termsDescriptionData[i]
      if (!terms[termData]) {
        break;
      }
      termValues.push({
        term: termData,
        value: terms[termData],
        voucher: mode !== 'EDIT' ? documentSettings?.voucher_code : documentInfo?.voucher_data?.code,
      })
    }
    return termValues
  }
  const createLineitemShippingData = (lineitemId: string) => {
    const lineItemShippingInfo = storeAssignments.find((sAss) => sAss.lineItemId === lineitemId && sAss.assignments.length > 0);
    if (lineItemShippingInfo) {
      return lineItemShippingInfo.assignments.map((ass) => ({ quantity: ass.quantity, branch: ass.storeCode, type: shippingType, id: ass.dbId || null }))
    }
    return []
  }
  const createLineitemSetDetail = (lineItemId: string) => {
    const lineItemQty = lineItemRows.find((row) => row.id === lineItemId)?.Qty
    const lineItemSetDetail = lineItemRows.find((row) => row.id === lineItemId)?.setInfo
    let baseItems: any[] = []
    const setLineItemVariants = selectedSetVariants.find((sV) => sV?.lineItemId === lineItemId);
    let variantItems: any[] = []
    if (lineItemSetDetail?.baseItems) {
      baseItems = lineItemSetDetail?.baseItems.map((item) => {
        return {
          code: item?.code,
          is_base_item: true,
          quantity: item?.quantity * Number(lineItemQty),
          variation_description: '',
        }
      })
    }
    if (setLineItemVariants && Array.isArray(setLineItemVariants?.variantData) && setLineItemVariants?.variantData?.length > 0) {
      variantItems = setLineItemVariants?.variantData?.map((variant) => {
        return {
          code: variant?.itemCode,
          is_base_item: false,
          quantity: variant?.quantity * Number(lineItemQty),
          variation_description: variant?.groupDescription,
        }
      })
    }
    return [...baseItems, ...variantItems]
  }
  const handleVSave = async () => {
    if (addDocumentMutation.isPending || attachmentMutation.isPending) {
      return
    }
    setItem(null)
    let referencedDocuments: any[] = []
    const otherConsignee: any[] = []
    if (secondConsignee) {
      otherConsignee.push(
        {
          requiredGSL: secondConsignee?.requiredGsl,
          consignee: secondConsignee?.code
        }
      )
    }
    if (thirdConsignee) {
      otherConsignee.push(
        {
          requiredGSL: thirdConsignee?.requiredGsl,
          consignee: thirdConsignee?.code
        }
      )
    }
    if (fourthConsignee) {
      otherConsignee.push(
        {
          requiredGSL: thirdConsignee?.requiredGsl,
          consignee: thirdConsignee?.code
        }
      )
    }
    if (itemsAreFromReference) {
      const uniqueSet = new Set(lineItemRows?.filter((item) => item?.referencedDocumentCode)?.map((item) => item?.referencedDocumentCode))
      referencedDocuments = Array.from(uniqueSet)
    }
    if (!itemsAreFromReference) {
      setReferedDocumentDef('');
    }
    const dateExtension: {
      type: string,
      date: string,
      dateExtensionDefinition: number | null,
      selection_value?: string | null,
      selection_value_type?: string | null,
    }[] = []
    if (documentExpirationTimeFactor && documentExpirationTimeValue && enableDocumentDateExpiry) {
      const dateValue = dayjs().add(Number(documentExpirationTimeValue), documentExpirationTimeFactor)
      dateExtension.push({
        type: dateExtns?.find((extn: any) => extn?.description === 'Valid Untill')?.code,
        date: dateValue.format('YYYY-MM-DD HH:mm:ss.SSS'),
        dateExtensionDefinition: null,
      })
    }
    if (enablePaymentOption && paymentDate) {
      dateExtension.push({
        type: dateExtns?.find((extn: any) => extn?.description === 'Payment Date')?.code,
        date: paymentDate.format('YYYY-MM-DD HH:mm:ss.SSS'),
        dateExtensionDefinition: null,
      })
    }
    if (enableCompletionDate && requriedCompletionDate) {
      dateExtension.push({
        type: dateExtns?.find((extn: any) => extn?.description === 'Required Completion Date')?.code,
        date: requriedCompletionDate.format('YYYY-MM-DD HH:mm:ss.SSS'),
        dateExtensionDefinition: null,
      })
    }
    Object.values(dateExtnValues).forEach((extnValue) => {
      if (extnValue?.extnCode && !dateExtension.some((item) => item.type === extnValue.extnCode)) {
        const enteredWithSelectionType = Boolean(extnValue.factorValue && extnValue.selectionType?.description)
        const useQtyAsDateFactorValue = defValueToMatchWithQty?.currentValue && Number(extnValue.extnCode) === Number(defValueToMatchWithQty?.currentValue) ? true : false
        const qtyDateFactorValue = useQtyAsDateFactorValue ? String(lineItemRows[0]?.Qty) : enteredWithSelectionType ? extnValue.factorValue : null
        dateExtension.push({
          type: extnValue.extnCode,
          date: extnValue.date || '',
          dateExtensionDefinition: Number(extnValue?.extnCode),
          selection_value: qtyDateFactorValue,
          selection_value_type: enteredWithSelectionType ? extnValue.selectionType?.description : null,
        })
      }
    })
    const termsDescription = terms ? Object?.keys(terms!) : null
    const extenssionDescription = voucherExtenssions ? Object?.keys(voucherExtenssions!) : null
    let taxTransactionData = groupByTaxId(
      lineItemRows?.map((row) => (
        {
          taxId: Number(row?.taxId),
          taxAmount: Number(row?.taxAmount,),
          totalAmount: Number(row?.totalAmount)
        }
      ))
    )
    if (discountedSubTotal > 0) {
      taxTransactionData = [
        {
          taxType: Number(lineItemRows?.at(0)?.taxId),
          taxAmount: taxAmnt,
          taxableAmount: discountedSubTotal
        }
      ]
    }
    const withHoldingTax = {
      taxType: 6,
      taxAmount: withHoldAmnt,
      taxableAmount: discountedSubTotal > 0 ? discountedSubTotal : subTotal
    }
    if (enableWithHolding && withHoldAmnt > 0) {
      taxTransactionData = [...taxTransactionData, withHoldingTax]
    }
    const lineItemSubTotal = lineItemRows?.filter((row) => row?.itemCode)?.reduce((acc: number, cv: any) => {
      return acc + Number(cv?.totalAmount)
    }, 0)
    let lineItemTaxAmnt = lineItemRows?.filter((row) => row?.itemCode)?.reduce((acc: number, cv: any) => {
      return acc + Number(cv?.taxAmount)
    }, 0)
    const lineItemTotal = lineItemSubTotal + lineItemTaxAmnt
    const computedIssueDate = (mode !== 'EDIT' && dayjs(issueDate).isSame(dayjs(), 'day')) ? dayjs() : dayjs(issueDate);
    const lineItemsForApi = spreadLineitemsBasedOnSerialData ? splitLineItemsBySerial(lineItemRows) : lineItemRows
    const vData: any = {
      branch: activeBranch,
      voucher_data: {
        code: mode !== 'EDIT' ? documentSettings?.voucher_code : documentCode,
        referredVoucherDefn: location.state?.referredVoucherDefn ? location?.state?.referredVoucherDefn : (internalRefDocumentDef ? internalRefDocumentDef : referedDocumentDef ? referedDocumentDef : null),
        referencedDocumentCode: location?.state?.referencedDocumentCode ? location?.state?.referencedDocumentCode?.split(',') : (internalRefDocument && !(referencedDocuments?.length > 0 || referredDocuments.length > 0)) ? [internalRefDocument] : referencedDocuments?.length > 0 ? internalRefDocument ? [...referencedDocuments, internalRefDocument] : referencedDocuments : referredDocuments.length > 0 ? internalRefDocument ? [...referredDocuments, internalRefDocument] : referredDocuments : null,
        voucherDefinition: Number(dId),
        consignee: consignee?.code,
        IssuedDate: computedIssueDate.format('YYYY-MM-DD HH:mm:ss.SSS'),
        dueDate: enableCreditAccount ? dayjs(dueDate).format('YYYY-MM-DD') : null,
        year: computedIssueDate.get('year'),
        month: computedIssueDate.get('month') + 1,
        date: computedIssueDate.get('date'),
        IsIssued: documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'PREPARED')?.hasIssuingEffect ? 'True' : "False",
        IsVoid: 'False',
        grandTotal: total,
        period: null,
        remark: '',
        type: (paymentRows?.length > 0 && Boolean(paymentRows[0]?.method)) ? paymentRows[0]?.method : 'LKUP000000853',
        latestObj: mode === 'EDIT' ? location?.state?.isPostApproval || isPostApproval ? "OSD000000100" : isQuickEdit ? 'OSD000000112' : "OSD000000051" : "OSD000000043",
      },
      dateExtension: dateExtension?.length > 0 ? dateExtension.map((dx) => ({
        date: dx.date,
        dateExtensionDefinition: dx.dateExtensionDefinition,
        ...(dx.selection_value && dx.selection_value_type ? {
          selection_value: dx.selection_value,
          selection_value_type: dx.selection_value_type,
        } : {}),
      })) : null,
      line_item_data: lineItemsForApi.map(row => (
        {
          article: row.itemCode,
          code: mode === 'EDIT' ? row?.lineitemCodeToEdit : null,
          unitAmt: row?.unitPrice ? Number(Number(row?.unitPrice)?.toFixed(Number(roundDigitUnitPrice) || 5)) : 0,
          quantity: Array.isArray(row?.uomQty) && row?.uomQty.filter((uq) => uq.quantity > 0).length > 0 ? row?.uomQty.map((uq) => ({ quantity: uq.quantity, uom: uq.uomCode })) : row.Qty,
          UOM: row.uomCode,
          totalAmount: row?.totalAmount ? Number(row?.totalAmount?.toFixed(Number(roundDigitUnitPrice) || 5)) : 0,
          taxableAmount: row?.totalAmount ? Number(row?.totalAmount?.toFixed(Number(roundDigitUnitPrice) || 5)) : 0,
          taxAmount: row?.taxAmount ? Number(row?.taxAmount?.toFixed(Number(roundDigitUnitPrice) || 5)) : 0,
          calculatedCost: 0,
          tax: row.taxId,
          referringLineitemCode: row?.referringLineitemCode ? row?.referringLineitemCode : null,
          serial_data: (row?.serialData || row?.warrantyEndDate) ?
            row?.serialData ?
              row.serialData?.map((s: any) => (
                {
                  serialDefinition: s.serialDefCode,
                  number: s.serialNumber,
                  remark: s.remark,
                  warrantyEndDate: row?.warrantyEndDate ? row?.warrantyEndDate : '',
                  warrantyType: 'toCustomer'
                }
              ))
              :
              row?.warrantyEndDate ? [
                {
                  serialDefinition: 'forwaranty',
                  number: 'forwaranty',
                  remark: '',
                  warrantyEndDate: row?.warrantyEndDate ? row?.warrantyEndDate : '',
                  warrantyType: 'toCustomer'
                }
              ] : null : null,
          referencedLineitemCode: row?.referencedLineitem ? row?.referencedLineitem : null,
          referencedDocumentCode: row?.referencedDocumentCode ? row?.referencedDocumentCode : null,
          life_span: row?.serialData?.find((sd: any) => sd?.description === 'LKUP000000718') ? {
            prodDate: row?.serialData?.find((sd: any) => sd?.description === 'LKUP000000718')?.productionDate,
            expiryDate: row?.serialData?.find((sd: any) => sd?.description === 'LKUP000000718')?.expairyDate,
          } : null,
          shipping_info: enableShipmentDetail ?
            storeAssignments.length > 0 ?
              createLineitemShippingData(row?.id)
              :
              [
                {
                  quantity: row.Qty,
                  branch: activeBranch,
                  type: shippingType,
                  id: null,
                }
              ]
            : null,
          package_detail: ((row?.setInfo) && (row?.setInfo?.baseItems?.length > 0 || row?.setInfo?.variantItems?.length > 0) || associatedProductsMandatory) ? createLineitemSetDetail(row?.id) : null,
          lineitem_value_factor: !disableDiscountCalculation && valueType !== 'NotApplicable' && row?.defaultPrice && (Number(row?.unitAmnt) !== Number(row?.defaultPrice)) ? {
            amount: Math.abs(Number(row?.unitAmnt) - Number(row?.defaultPrice)).toFixed(roundDigitUnitPrice || 5),
            isDiscount: (Number(row?.unitAmnt) < Number(row?.defaultPrice)),
            basePrice: row?.defaultPrice,
            isUnitAdjustment: Boolean(row?.addedAmnt) || Boolean(row?.discountedAmnt),
          } : null,
          previousReading: row?.previousReading,
          currentReading: row?.currentReading,
          remark: enableLineitemExtenssion ? row?.description : '',
          mixDesign: row?.productBaseFormulation ? {
            portion: row?.productBaseFormulation.portion,
            mixTime: row?.productBaseFormulation.mixTime,
            totalCost: row?.productBaseFormulation?.totalCost,
            consumptions: row?.adjustedFormulationItems ? row?.adjustedFormulationItems : row?.productBaseFormulation?.consumptions,
          } : null
        }
      )),
      activity_data: {
        orgUnitDef: activeBranch,
        device: null,
        user: localStorage.getItem('code'),
        activitiyDefinition: mode === 'EDIT' ?
          location?.state?.isPostApproval || isPostApproval ?
            documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'Post Approval Edit')?.activityDefinition :
            isQuickEdit ? documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'Quick Edit')?.activityDefinition : documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'EDITED')?.activityDefinition :
          documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'PREPARED')?.activityDefinition
      },
      deleted_line_items: mode === 'EDIT' && deletedLineitems.length > 0 ? deletedLineitems : undefined,
      voucher_value_data: {
        discount: disableDiscountCalculation ? 0 : lineItemRows.some((lt) => lt?.discountedAmnt) ? lineItemRows.reduce((acc, cv) => (acc + (cv?.discountedAmnt || 0)), 0) : Number(lineItemTotal.toFixed(roundDigitTotalAmount || 5)) - total,
        subTotal: subTotal,
        additionalCharge: unitAmountToAdd ? Number(unitAmountToAdd) : 0,
        remark: unitAmountToAdd ? selectedUnitAdjType : null,
      },
      tax_transaction_data: taxTransactionData,
      store_taransaction_data: {
        source: sourceStore && enableSourceStore ? sourceStore?.store : null,
        destination: destinationStore && enableDestinationStore ? destinationStore?.store : null,
        hasEffet: reserveItemsInStore ? 'True' : (isStoreMoving ? "True" : "False"),
      },
      // advancePayment:
      voucher_extension_transaction_data: extenssionDescription ? createExtenssionObject(extenssionDescription) : [],
      voucher_term: termsDescription ? createTermsObject(termsDescription) : []
    }
    if (documentNote) (
      vData.voucher_note_data = { note: documentNote }
    )
    if (enablePaymentOption) {
      vData.advancePayment = paymentRows.map((paymentRow) => (
        {
          paymentMethod: paymentRow.method,
          amount: Number(paymentRow.amount),
          depositRef: paymentRow.referenceNumber ? paymentRow?.referenceNumber?.toUpperCase() : '',
          remark: paymentRow.remark,
        }
      ))
    }
    if (period) {
      vData.period = period
    }
    if (otherConsignee?.length > 0) {
      vData.otherConsignee = otherConsignee
    }
    if (mode === 'CREATE') {
      vData.iscinema = 'False'
      vData.objectType = "CoMP000000129"
    }
    if (
      validationErrors.length > 0 ||
      paymentvalidationErros?.length > 0 ||
      extenssionValidationErros?.length > 0 ||
      termValidationErros?.length > 0 ||
      zeroPriceError?.length > 0 ||
      invalidUomError?.length > 0 ||
      insuffcientBalanceError?.length > 0 ||
      zeroQtyError?.length > 0 ||
      setVariationNotSelectedError?.length > 0
    ) {
      setShowValidationErrors(true)
      errorBoxRef.current?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    if (mode === 'EDIT') {
      setChangesWereMade(false)
    }
    addDocumentMutation.mutate(vData)
    // console.log('vdata', vData)
  }
  React.useEffect(() => {
    localStorage.removeItem('referedItems')
  }, [])
  React.useEffect(() => {
    if (clearBulkItems) {
      setClearBulkItems(false)
    }
  }, [clearBulkItems])
  React.useEffect(() => {
    const itemsInLocalStorage = localStorage.getItem('referedItems')
    let itemsInLocalStorageParsed
    if (itemsInLocalStorage) {
      itemsInLocalStorageParsed = JSON.parse(itemsInLocalStorage)
    }
    if (Array.isArray(itemsInLocalStorageParsed) && itemsInLocalStorageParsed?.length > 0 && lineItemRows?.map((lt) => lt?.referencedLineitem)?.length < 1) {
      return;
    }
    if (Array.isArray(rferedLineItemDetails) && rferedLineItemDetails?.length > 0) {
      const referedLineItems = rferedLineItemDetails  // extract the data field only
      const referedLineitemCodes = lineItemRows?.map((lt) => lt?.referencedLineitem) // refered line item codes in the main lineitem table
      // filter line items that exists only on the main line item array
      const filteredReferedItems = referedLineItems?.filter((lt: any) => referedLineitemCodes?.includes(lt?.code))
      // reset the quanitity value 
      const referedAndSelectedLIneitems = filteredReferedItems?.map((lt: any) => {
        const refLineItem = (getReferedLineitemDetail(lt?.code) || {}) as ROW
        const { Qty, unitAmnt, referringLineitemCode, totalAmount, taxAmount, taxableAmount, unitPrice } = refLineItem
        return {
          ...lt,
          Qty: Qty,
          qtyDue: Number(lt?.qtyDue) + Number(Qty),
          unitAmt: unitAmnt,
          referringLineitemCode: referringLineitemCode,
          totalAmount,
          taxAmount,
          taxableAmount,
          unitPrice,
        }
      })
      // match the id of main line items and selected line items in the reference area
      const idMatchedItems = referedAndSelectedLIneitems?.map((filtered: any) => {
        const baseLineItem = lineItemRows?.find((lt) => lt?.referencedLineitem === filtered?.code)
        return (
          {
            ...filtered,
            id: baseLineItem?.id
          }
        )
      })
      localStorage.setItem('referedItems', JSON.stringify(idMatchedItems))
    }
  }, [rferedLineItemDetails, lineItemRows])
  React.useEffect(() => {
    if (Array.isArray(rferedLineItemDetails) && rferedLineItemDetails?.length > 0 && documentSettingSuccess && !documentSettingFetching) {
      if (mode === 'REFERENCE') {
        const referedItemsSubtotal = rferedLineItemDetails?.filter((s: any) => s?.has_access)?.reduce((acc: any, cv: any) => acc + cv?.totalAmount, 0)
        const referedItemsTaxAmount = rferedLineItemDetails?.filter((s: any) => s?.has_access)?.reduce((acc: any, cv: any) => acc + cv?.taxAmount, 0)
        if (customProvidedDiscount) {
          setTransactionLevelDiscount(setDiscountedAmountToTotal ? (referedItemsSubtotal + referedItemsTaxAmount - customProvidedDiscount).toFixed(3) : customProvidedDiscount?.toFixed(3))
        }
        const providedSelectedVariants = rferedLineItemDetails?.filter((s: any) => s?.has_access)?.map((ltData: any) => (
          {
            lineItemId: ltData?.code,
            variantData: ltData?.package?.filter((s: any) => !s?.is_base_item)?.map((vItem: any) => ({
              groupId: `${vItem?.id}`,
              groupDescription: vItem?.variation_description,
              itemCode: vItem?.code,
              itemName: vItem?.name,
              quantity: vItem?.quantity / ltData?.quantity
            }))
          }
        ))
        if (providedSelectedVariants?.length > 0) {
          setSelectedSetVariants(providedSelectedVariants)
        }
        const referenceLineitems = rferedLineItemDetails?.filter((s: any) => s?.has_access && (spreadSetItemsOnReference ? !s?.package : true))?.map((selected: any) => {
          const set = selected?.package;
          let setBaseItems: SetBaseItem[] = [];
          let setVariantItems: SetVariant[] = []
          if (Array.isArray(set) && set?.length > 0) {
            setBaseItems = set?.filter((set: any) => set?.is_base_item)?.map((pItem: any) => ({
              code: pItem?.code,
              name: pItem?.name,
              quantity: pItem?.quantity / selected?.quantity,
            }))
          }
          if (Array.isArray(set) && set?.length > 0) {
            setVariantItems = groupByVariationDescription(set?.filter((s: any) => !s?.is_base_item).map((vItem: any) => ({ ...vItem, quantity: vItem?.quantity / selected?.quantity, })))
          }
          const referenceLineitemUomQty = selected?.lineitemConversions?.map((ltConv: any) => (
            {
              uomCode: ltConv?.uom,
              uomDesc: ltConv?.uomDescription || ltConv?.uom,
              quantity: ltConv?.quantity
            }
          ))
          const taxValue = TaxEnums[selected?.tax as 1 || 2 || 3 | 4]
          return {
            id: spreadSetItemsOnReference ? randomId() : selected?.code || randomId(),
            Qty: selected?.dueShippingQuantity ?? selected?.qtyDue,
            description: selected?.name,
            // unitAmnt: Number(selected?.unitAmt) * (1 + taxValue / 100),
            // unitPrice: Number(selected?.unitAmt),
            unitAmnt: valueIsTaxInclusive ? Number(((selected?.unitAmt) * (1 + taxValue / 100))).toFixed(Number(roundDigitUnitPrice || 5)) : Number(selected?.unitAmt).toFixed(Number(roundDigitUnitPrice || 5)),
            unitPrice: Number(selected?.unitAmt).toFixed(Number(roundDigitUnitPrice || 5)),
            itemCategory: selected?.category,
            itemCode: selected?.article,
            uomCode: selected?.uomCode,
            uomDesc: selected?.uom,
            referencedLineitem: selected?.code,
            referencedDocumentCode: selected?.voucher,
            taxId: `${selected?.tax}`,
            imageUrl: selected?.url ? selected?.url : '',
            maxQty: referredQtyRule === 'Exceed' ? undefined : selected?.dueShippingQuantity ?? selected?.qtyDue,
            itemSubs: selected?.replacements?.map((rep: any) => ({ code: rep?.code, name: rep?.name })),
            setInfo: spreadSetItemsOnReference ? undefined : { baseItems: setBaseItems, variantItems: setVariantItems },
            serialData: (Array.isArray(selected?.serials) && selected?.serials?.length > 0) ?
              selected?.serials?.map((s: any) => (
                {
                  id: randomId(),
                  serialDefCode: s?.lookupCode,
                  isMandatory: s?.isMandantory,
                  description: s?.lookupDescription,
                  serialNumber: s?.number,
                  remark: s?.serialRemark || ''
                }
              ))
              :
              null,
            uomQty: referenceLineitemUomQty,
            serialDefs: selected?.serial_definition || [],
          }
        }
        )
        handleAddItemsFromReference(
          documentInfo?.voucher_data?.voucherDefinition as string,
          referenceLineitems,
        )
      }
    }
  }, [rferedLineItemDetails, mode, documentCode, documentInfo, documentSettingFetching, documentSettingSuccess, referredQtyRule])

  React.useEffect(() => {
    if (Number(transactionLevelDiscount) > 0 && setDiscountedAmountToTotal) {
      const lineItemTotal = lineItemRows.reduce((acc, cv) => acc + cv?.totalAmount!, 0)
      if (lineItemTotal !== total) {
        setTransactionLevelDiscount('0')
      }
    }
  }, [lineItemRows])
  // Optimized validation logic with useMemo and useCallback
  // Improvements: 
  // - Fixed typos (zeroPircedItemIndex -> zeroPricedItemIndex, insuffcient -> insufficient)
  // - Extracted validation logic into reusable callback
  // - Used useMemo to prevent unnecessary recalculations
  // - Consolidated error state management
  // - Added proper dependency array to prevent stale closures
  const validateLineItems = React.useCallback(() => {
    if (!lineItemRows?.length) return null;
    const validItems = lineItemRows.filter(row => row?.itemCode);
    return {
      invalidItemName: lineItemRows.some(row => !row?.itemCode),
      zeroPricedItems: validItems.some(row => Number(row.unitPrice) === 0) && valueType !== 'NotApplicable',
      zeroQtyItems: validItems.some(row => Number(row.Qty) <= 0 && (Array.isArray(row?.uomQty) && row?.uomQty?.reduce((acc: number, cv) => acc + cv.quantity, 0) <= 0)),
      invalidUom: validItems.some(row => !row?.uomCode),
      insufficientBalances: validItems.some(row =>
        Number(row?.Qty) > Number(getBalanceOnSourceStore(row?.itemCode, row?.uomCode, Number(row?.qtyToEdit)))
      ),
      insufficientBatchBalances: serialInputType === 'Selection' && validItems.some(row =>
        Array.isArray(row?.serialData) &&
        Number(row?.Qty) > row?.serialData?.reduce((acc: number, cv: SerialData) => acc + (cv?.selectedBatchBalance ?? 0), 0)
      )
    };
  }, [lineItemRows, valueType, serialInputType, getBalanceOnSourceStore, sourceStore]);
  const validationResults = React.useMemo(() => validateLineItems(), [validateLineItems, lineItemRows]);
  // Consolidated error state
  const [lineItemErrors, setLineItemErrors] = React.useState({
    invalidItemName: false,
    zeroPricedItems: false,
    zeroQtyItems: false,
    invalidUom: false,
    insufficientBalance: false
  });
  React.useEffect(() => {
    if (!validationResults) return;
    const {
      invalidItemName,
      zeroPricedItems,
      zeroQtyItems,
      invalidUom,
      insufficientBalances,
      insufficientBatchBalances
    } = validationResults;

    const newErrors = {
      invalidItemName: !!invalidItemName,
      zeroPricedItems: !!zeroPricedItems,
      zeroQtyItems: !!zeroQtyItems,
      invalidUom: !!invalidUom,
      insufficientBalance: !!(insufficientBalances || insufficientBatchBalances) && useOnlyAvailableArticle
    };
    // Only update if errors have changed
    if (JSON.stringify(newErrors) !== JSON.stringify(lineItemErrors)) {
      setLineItemErrors(newErrors);

      // Update individual error states for backward compatibility
      // if (newErrors.invalidItemName) {
      //   handleValidationErrors({ name: 'invalidItemName', errorDescription: 'Enter a valid item Description' });
      // }
      // else {
      //   const currentErrorStateCopy = [...validationErrors];
      //   const invalidItemErrorIndex = validationErrors.findIndex((error) => error.name === 'invalidItemName');
      //   if (invalidItemErrorIndex !== -1) {
      //     currentErrorStateCopy.splice(invalidItemErrorIndex, 1);
      //     setValidationErros(currentErrorStateCopy);
      //   }
      // }
      if (newErrors.insufficientBalance) {
        setInsuffcientBalanceError([{ name: 'insuffcientBalance', errorDescription: 'Some Selected Items have Insufficient Balance in Store' }]);
      } else {
        setInsuffcientBalanceError([]);
      }

      if (newErrors.zeroPricedItems) {
        setZeroPriceError([{ name: 'zeroPricedItems', errorDescription: 'Some Selected Items have Zero for Price' }]);
      } else {
        setZeroPriceError([]);
      }

      if (newErrors.zeroQtyItems) {
        setZeroQtyError([{ name: 'zeroQtyItems', errorDescription: 'Some Selected Items have Invalid Quantity' }]);
      } else {
        setZeroQtyError([]);
      }

      if (newErrors.invalidUom) {
        setInvalidUomError([{ name: 'invalidUom', errorDescription: 'Enter a valid Unit of measurement' }]);
      } else {
        setInvalidUomError([]);
      }
    }
  }, [validationResults, lineItemRows, lineItemErrors, useOnlyAvailableArticle, validationErrors, handleValidationErrors, setValidationErros, setInsuffcientBalanceError, setZeroPriceError, setZeroQtyError, setInvalidUomError])
  React.useEffect(() => {
    if ((!sourceStore) && mandatorySourceStore && enableSourceStore) {
      handleValidationErrors({
        name: 'sourceStore',
        errorDescription: 'Source Store is mandatory'
      })
    }
    else {
      const currentEroorStateCopy = [...validationErrors]
      const sourceStoreErrorIndex = validationErrors.findIndex((error) => error.name === 'sourceStore')
      if (sourceStoreErrorIndex !== -1) {
        currentEroorStateCopy.splice(sourceStoreErrorIndex, 1)
        setValidationErros(currentEroorStateCopy)
      }
    }
  }, [sourceStore, enableSourceStore, mandatorySourceStore, validationErrors])
  React.useEffect(() => {
    if ((!destinationStore) && mandatoryDestinationStore && enableDestinationStore) {
      handleValidationErrors({
        name: 'destinationStore',
        errorDescription: 'Destination Store is mandatory'
      })
    }
    else {
      const currentEroorStateCopy = [...validationErrors]
      const destinationStoreErrorIndex = validationErrors.findIndex((error) => error.name === 'destinationStore')
      if (destinationStoreErrorIndex !== -1) {
        currentEroorStateCopy.splice(destinationStoreErrorIndex, 1)
        setValidationErros(currentEroorStateCopy)
      }
    }
  }, [destinationStore, documentSettings])
  React.useEffect(() => {
    const filledRows = lineItemRows?.filter((row) => Number(row.unitAmnt) > 0 || row?.itemCategory || Number(row.Qty) > 1)
    const changes = consignee || filledRows?.length > 0 || documentNote
    if (changes) {
      setChangesWereMade(true)
      return;
    }
    setChangesWereMade(false)
  }, [consignee, lineItemRows, documentNote])
  React.useEffect(() => {
    if (mode === 'CREATE') {
      setLineItemRows(initialRowState)
    }
    // const doumentBranch = documentInfo?.voucher_data?.branch
  }, [activeBranch])
  React.useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (changesWereMade) {
        const confirmationMessage = 'Are you sure you want to leave this page?';
        e.returnValue = confirmationMessage // for older browsers
        return confirmationMessage // for modern browsers
        // e.preventDefault()
      }
      else {
        localStorage.removeItem('referedItems')
      }
    }
    // if(changesWereMade){

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    }
    // }

  }, [changesWereMade])
  React.useEffect(() => {
    const termError: any = []
    if (terms) {
      for (let i = 0; i < documentSettings?.voucher_term?.length; i++) {
        const term = documentSettings?.voucher_term[i]
        if (term?.isMandatory) {
          if (!terms[`${term?.code}`]) {
            termError.push(
              {
                name: term?.code as string,
                errorDescription: `${term?.description} is Mandantory`
              }
            )
          }
          const errorCopy = [...termValidationErros]
          const termErrorIndex = errorCopy.findIndex((error: any) => error.name === `${term?.code}`)
          if (termErrorIndex !== -1) {
            errorCopy.splice(termErrorIndex, 1)
            setTermValidationErrors(errorCopy)
          }
        }
      }
    }
    setTermValidationErrors(termError)
  }, [terms, documentSettings])
  React.useEffect(() => {
    const extenssionError: any = []
    if (voucherExtenssions) {
      for (let i = 0; i < documentSettings?.vouher_extension_by_defn?.length; i++) {
        const extenssion = documentSettings?.vouher_extension_by_defn[i]
        if (extenssion?.IsMandatory) {
          if (!voucherExtenssions[`${extenssion?.code}`]) {
            extenssionError.push(
              {
                name: extenssion?.code as string,
                errorDescription: `${extenssion?.description} is Mandantory`
              }
            )
          }
          const errorCopy = [...extenssionValidationErros]
          const extErrorIndex = errorCopy.findIndex((error: any) => error.name === `${extenssion?.code}`)
          if (extErrorIndex !== -1) {
            errorCopy.splice(extErrorIndex, 1)
            setExtenssionValidationErrors(errorCopy)
          }
        }
      }
    }
    setExtenssionValidationErrors(extenssionError)
  }, [voucherExtenssions, documentSettings])
  React.useEffect(() => {
    const setLineitems = lineItemRows.filter((litem) => litem.articleType && litem.articleType === 3);
    const setLineitemsWithVariantDef = setLineitems.filter(setLineitem => setLineitem.setInfo && setLineitem?.setInfo?.variantItems?.length > 0)
    const selectedSetVariantsIds = selectedSetVariants?.map((ssv) => ssv.lineItemId)
    const setLineitemsWithNoSelectedVariants = setLineitemsWithVariantDef.filter((sliv) => !selectedSetVariantsIds.includes(sliv.id))
    const setLineitemsWithSelectedVariants = setLineitemsWithVariantDef.filter((sliv) => selectedSetVariantsIds.includes(sliv.id))
    const setLineitemsWithSelectedVariantsIds = setLineitemsWithSelectedVariants.map((sliv) => sliv.id)
    if (setLineitemsWithNoSelectedVariants.length > 0 && setVariantSelectionMandatory) {
      setSetVariationNotSelectedError(setLineitemsWithNoSelectedVariants.map((sliv) => {
        return {
          setLineitemId: sliv.id,
          errorDescription: `Variation items for ${sliv?.description} are not selected`
        }
      }))
    }
    if (setLineitemsWithSelectedVariants.length > 0) {
      setSetVariationNotSelectedError(prev => prev.filter((p) => !setLineitemsWithSelectedVariantsIds.includes(p.setLineitemId)))
    }
  }, [lineItemRows, selectedSetVariants])
  React.useEffect(() => {
    if (documentCode && mode !== 'CREATE') {
      const provIdedConsignee = documentSettings?.first_consignee?.consignee?.find((consignee: any) => consignee.code === documentInfo?.voucher_data?.consignee)
      const provIdedSecondConsignee = documentSettings?.second_consignee?.consignee?.find((consignee: any) => consignee.code === documentInfo?.voucher_data?.first_consignee?.code)
      const provIdedThirdConsignee = documentSettings?.third?.consignee?.find((consignee: any) => consignee.code === documentInfo?.voucher_data?.second_consignee?.code)
      const proVIdedSourceStoreCode = documentInfo?.store_taransaction_data?.source
      const provIdedDestinationStoreCode = documentInfo?.store_taransaction_data?.destination
      const prodIdedNote = documentInfo?.voucher_note_data?.note
      const prodIdedIssueDate = dayjs(documentInfo?.voucher_data?.IssuedDate)
      if (Array.isArray(documentInfo?.date_extension) && documentInfo?.date_extension?.length > 0) {
        const paymentDate = documentInfo?.date_extension?.find((de: any) => de?.description === 'Payment Date')
        if (paymentDate) {
          setPaymentDate(dayjs(paymentDate?.date))
        }
      }
      const providedPaymentMethodDetail = documentInfo?.payment_info
      const providedReferedDocumentDef = mode === 'REFERENCE' ? documentInfo?.voucher_data?.voucherDefinition : documentInfo?.referredVoucherDefn
      const providedReferredDocuments = Array.isArray(documentInfo?.referening) ? documentInfo?.referening?.map((refrring: any) => refrring?.code) : []
      const dateExtn = documentInfo?.date_extension
      const discount = documentInfo?.voucher_value_data?.discount
      const withHoldingTaxInfo = documentInfo?.tax_transaction_data?.find((txtd: any) => txtd?.taxType === 6)
      if (withHoldingTaxInfo) {
        setEnableWithHolding(true)
      }

      if (providedReferedDocumentDef) {
        setReferedDocumentDef(providedReferedDocumentDef)
      }
      if (providedReferredDocuments) {
        setReferredDocuments(providedReferredDocuments)
      }
      const providedPeriod = documentInfo?.period
      if (providedPeriod) {
        setPeriod(providedPeriod)
      }
      let providedExtenssions = null;
      if (mode === 'EDIT') {
        providedExtenssions = documentInfo?.voucher_extension_transaction_data?.reduce((acc: any, cv: any) => ({
          ...acc, [cv?.voucherExtension]: cv?.number
        }), {})
      }
      else {
        providedExtenssions = documentSettings?.vouher_extension_by_defn?.reduce((acc: any, cv: any) => ({
          ...acc, [cv?.code]: documentInfo?.voucher_extension_transaction_data?.find((extTnx: any) => extTnx?.name === cv?.description)?.number
        }), {})
      }
      const providedLineItems: ROW[] = documentInfo?.line_item_data?.map((ltData: any) => {
        const defaultUomCode = ltData?.conversion ? ltData?.conversion.defaultUom : ltData?.UOM
        const conversionUomCodes1 = Array.isArray(ltData?.conversion_definition) && ltData?.conversion_definition?.length > 0 ? ltData?.conversion_definition?.map((cd: any) => cd?.fromUOM) : []
        const conversionUomCodes = conversionUomCodes1?.length > 0 ? [...conversionUomCodes1, defaultUomCode] : [];
        const set = ltData?.package_info;
        let setBaseItems: SetBaseItem[] = [];
        let setVariantItems: SetVariant[] = []
        if (Array.isArray(set) && set?.length > 0) {
          setBaseItems = set?.filter((set: any) => set?.is_base_item)?.map((pItem: any) => ({
            code: pItem?.code,
            name: pItem?.name,
            quantity: pItem?.quantity / ltData?.quantity,
          }))
        }
        if (Array.isArray(set) && set?.length > 0) {
          setVariantItems = groupByVariationDescription(set?.filter((s: any) => !s?.is_base_item)).map((sv: any) => ({ ...sv, items: sv?.items?.map((svI: any) => ({ ...svI, quantity: svI?.quantity / ltData?.quantity })) }))
        }
        const providedLineitemUomQty = ltData?.lineitemConversions?.map((ltConv: any) => (
          {
            uomCode: ltConv?.uom,
            uomDesc: ltConv?.uomDescription,
            quantity: ltConv?.quantity
          }
        ))
        return (
          {
            id: ltData?.lineItemCode ? ltData?.lineItemCode : randomId(),
            lineitemCodeToEdit: ltData?.lineItemCode,
            description: ltData?.remark ? ltData?.remark : ltData?.articleName,
            Qty: `${ltData?.quantity}`,
            qtyToEdit: ltData?.quantity,
            unitAmnt: valueIsTaxInclusive ? Number(((ltData?.unitAmt) * (1 + TaxEnums[ltData?.tax as 1 || 2 || 3 || 4] / 100))).toFixed(Number(roundDigitUnitPrice || 5)) : Number(ltData?.unitAmt).toFixed(Number(roundDigitUnitPrice || 5)),
            unitPrice: Number(ltData?.unitAmt).toFixed(Number(roundDigitUnitPrice || 5)),
            placeHolder: 'click to select an item',
            itemCategory: ltData?.preferenceName,
            itemCode: ltData?.articleCode,
            uomCode: ltData?.UOM,
            uomDesc: ltData?.unit,
            taxableAmount: ltData?.taxableAmount,
            taxAmount: ltData?.taxAmount,
            totalAmount: ltData?.totalAmount,
            taxValue: TaxEnums[ltData?.tax as 1 | 2 | 3 | 4],
            taxId: `${ltData?.tax}`,
            taxDescription: ltData?.taxType,
            balanceOnSourceStore: 0,
            source: 'newRow',
            defaultPrice: Number(ltData?.lineitem_value_fatocr?.basePrice).toFixed(Number(roundDigitUnitPrice || 5)),
            maxQty: referredQtyRule === 'Exceed' ? undefined :
              (mode === 'EDIT' && typeof ltData?.referencedDocumentCode?.qtyDue === 'number') ?
                ((ltData?.referencedDocumentCode?.qtyDue ? ltData?.referencedDocumentCode?.qtyDue : 0) + Number(ltData?.quantity)) :
                undefined,
            imageUrl: Array.isArray(ltData?.images) && ltData?.images?.length > 0 ? ltData?.images?.at(0) : '',
            serialData: (ltData?.serial_definition && ltData?.serial_definition?.length > 0) ? ltData?.serial_definition?.map((s: any) => (
              {
                id: randomId(),
                serialDefCode: s?.code || s?.serialDefinition,
                isMandatory: s?.isMandantory,
                description: s?.description,
                serialNumber: s?.number,
                remark: s?.remark || '',
                productionDate: s?.prodDate,
                expairyDate: s?.expiryDate,
              }
            ))
              : null,
            articleType: ltData?.gslType,
            setInfo: { baseItems: setBaseItems, variantItems: setVariantItems },
            referencedDocumentCode: ltData?.referencedDocumentCode?.code ? ltData?.referencedDocumentCode?.code : undefined,
            referencedLineitem: ltData?.referencedDocumentCode?.referenced ? ltData?.referencedDocumentCode?.referenced : undefined,
            referringLineitemCode: ltData?.referencedDocumentCode?.lineItem ? ltData?.referencedDocumentCode?.lineItem : undefined,
            defaultUomCode,
            conversionUomCodes,
            itemSubs: Array.isArray(ltData?.replacement) && ltData?.replacement?.length > 0 ? ltData?.replacement?.map((r: any) => ({ code: r?.code, name: r?.name, id: randomId() })) : [],
            warrantyEndDate: Array.isArray(ltData?.serial_definition) && ltData?.serial_definition?.length > 0 && ltData?.serial_definition?.at(0)?.warrantyEndDate ? dayjs(ltData?.serial_definition?.at(0)?.warrantyEndDate).format('YYYY-MM-DD') : undefined,
            uomQty: providedLineitemUomQty,
            currentReading: ltData?.readingDetail?.current_reading,
            previousReading: ltData?.readingDetail?.previous_reading,
            previousReadingDate: ltData?.readingDetail?.reading_date,
            isMeterReading: ltData?.isMeterReading,
            adjustedFormulationItems: ltData?.mixDesign?.consumptions,
          }
        )
      })
      const providedSelectedVariants = documentInfo?.line_item_data?.map((ltData: any) => (
        {
          lineItemId: ltData?.lineItemCode,
          variantData: ltData?.package_info?.filter((s: any) => !s?.is_base_item)?.map((vItem: any) => ({
            groupId: `${vItem?.id}`,
            groupDescription: vItem?.variation_description,
            itemCode: vItem?.code,
            itemName: vItem?.name,
            quantity: vItem?.quantity / ltData?.quantity
          }))
        }
      ))
      if (providedSelectedVariants?.length > 0 && mode === 'EDIT') {
        setSelectedSetVariants(providedSelectedVariants);
      }
      const providedShipments = documentInfo?.line_item_data?.map((lineitem: any) => (
        {
          lineItemId: lineitem?.lineItemCode ? lineitem?.lineItemCode : randomId(),
          itemCode: lineitem?.articleCode,
          itemName: lineitem?.articleName,
          itemCategory: lineitem?.preferenceName,
          assignments: Array.isArray(lineitem?.shipped_from) && lineitem?.shipped_from?.length > 0 ? lineitem?.shipped_from?.map((shipment: any) => ({
            id: randomId(),
            storeCode: shipment?.code,
            storeName: shipment?.place,
            quantity: shipment?.quantity,
            dbId: shipment?.id
          })) : [],
        }
      ))
      if (enableShipmentDetail && Array.isArray(providedShipments) && providedShipments?.length > 0 && providedShipments.some((ship: any) => ship?.assignments?.length > 0)) {
        setStoreAssignments(providedShipments);
      }
      if (Array.isArray(providedLineItems) && providedLineItems?.length > 0 && (mode === 'EDIT' || mode === 'CLONE')) {
        const lineitemsWithValidSerialNumber = providedLineItems.filter((pl: any) => pl?.serialData && pl?.serialData?.length > 0)
        if (lineitemsWithValidSerialNumber?.length > 0) {
          setBatchRows(
            lineitemsWithValidSerialNumber?.map((lineitem: any) => (
              {
                lineItemRowId: lineitem?.id,
                serialDefData: lineitem?.serialData?.map((s: any) => (
                  {
                    id: randomId(),
                    serialDefCode: s?.serialDefCode,
                    isMandatory: s?.isMandatory,
                    description: s?.description,
                    serialNumber: s?.serialNumber,
                    remark: s?.remark || '',
                    productionDate: s?.productionDate,
                    expairyDate: s?.expairyDate,
                  }
                ))
              }
            ))
          )
        }
      }
      if (Array.isArray(providedPaymentMethodDetail) && providedPaymentMethodDetail?.length > 0) {
        setPaymentRows(providedPaymentMethodDetail?.map((paymentDetail: any) => ({
          id: randomId(),
          method: paymentDetail?.paymentMethod || '',
          amount: paymentDetail?.amount,
          referenceNumber: paymentDetail?.depositRef ? paymentDetail?.depositRef : '',
          description: paymentDetail?.description,
          value: paymentDetail?.value || '',
          remark: '',
        })))
      }
      const totalTaxAmount = providedLineItems?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0)
      const subTotal = providedLineItems?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0)

      if (discount > 0 && !customProvidedDiscount) {
        setTransactionLevelDiscount(setDiscountedAmountToTotal ? (subTotal + totalTaxAmount - discount).toFixed(3) : discount?.toFixed(3))
      }
      if (mode === 'EDIT' || mode === 'CLONE' || (mode === 'REFERENCE' && useSourceDocumentDateOnReference)) {
        setIssueDate(prodIdedIssueDate)
      }
      if (Array.isArray(documentSettings?.vouher_extension_by_defn) && documentSettings?.vouher_extension_by_defn?.length > 0) {
        setVoucherExtenssions(providedExtenssions)
      }
      if (Array.isArray(documentInfo?.voucher_term) && documentInfo?.voucher_term?.length > 0 && Array.isArray(documentSettings?.voucher_term) && documentSettings?.voucher_term?.length > 0) {
        setTerms(
          documentInfo?.voucher_term?.reduce((acc: any, cv: any) => ({
            ...acc, [cv?.term]: cv?.value
          }), {})
        )
      }
      if (prodIdedNote) {
        setDocumentNote(prodIdedNote)
      }
      if (Array.isArray(dateExtn) && dateExtn?.length > 0) {
        const providedDocumentExpiryDate = dateExtn?.find((dExtn: any) => dExtn?.description === 'Valid Untill')
        if (providedDocumentExpiryDate) {
          const remainingTime = getRemainingTime(new Date(providedDocumentExpiryDate?.date).toISOString(), new Date(documentInfo?.voucher_data?.IssuedDate).toISOString())
          setDocumentExpirationTimeFactor(remainingTime?.factor)
          setDocumentExpirationTimeValue(remainingTime?.value.toString())
        }
      }
      if (provIdedConsignee) {
        setConsignee(provIdedConsignee)
      }
      if (proVIdedSourceStoreCode) {
        const sourceStoreList = documentSettings?.source_store
        if (Array.isArray(sourceStoreList)) {
          const srcStore = sourceStoreList?.find((ss: any) => ss?.store === proVIdedSourceStoreCode)
          setSourceStore(srcStore)
        }
      }
      if (provIdedDestinationStoreCode) {
        const destinationStoreList = documentSettings?.destination_store
        if (Array.isArray(destinationStoreList)) {
          const destStore = destinationStoreList?.find((ds: any) => ds?.store === provIdedDestinationStoreCode)
          setDestinationStore(destStore)
        }
      }
      if (provIdedSecondConsignee) {
        setSecondConsignee({ ...provIdedSecondConsignee, requiredGsl: documentSettings?.second_consignee?.requiredGslCode })
      }
      if (provIdedThirdConsignee) {
        setThirdConsignee({ ...provIdedThirdConsignee, requiredGsl: documentSettings?.thired_consignee?.requiredGslCode })
      }
      if (Array.isArray(providedLineItems) && providedLineItems?.length > 0 && (mode === 'EDIT' || mode === 'CLONE')) {
        setLineItemRows(providedLineItems);
      }
      return;
    }
    setVoucherExtenssions(
      documentSettings?.vouher_extension_by_defn?.reduce((acc: any, cv: any) => ({
        ...acc, [cv?.code]: (cv?.ExDataType === 'Combo' && cv?.description === 'Shipped from') ? cv?.combo?.find((c: any) => c?.value === activeBranch)?.description || "" : ""
      }), {})
    )
    if (Array.isArray(documentSettings?.voucher_term) && documentSettings?.voucher_term?.length > 0 && (!Array.isArray(documentInfo?.voucher_term) || documentInfo?.voucher_term?.length === 0)) {
      setTerms(
        documentSettings?.voucher_term?.reduce((acc: any, cv: any) => ({
          ...acc, [cv?.code]: cv?.defaultValue
        }), {})
      )
    }
  }, [documentCode, documentInfo, documentSettings, mode, referredQtyRule])
  React.useEffect(() => {
    const definitions = documentSettings?.document_date_extension_definitions
    if (!Array.isArray(definitions) || definitions.length === 0) {
      return
    }
    if (mode !== 'CREATE' && !documentInfo) {
      setDateExtnValues(getEmptyDateExtnValues(definitions))
      return
    }
    const existingExtns = Array.isArray(documentInfo?.date_extension) ? documentInfo.date_extension : []
    const nextValues: Record<string, DateExtnValue> = {}
    definitions.forEach((extn: any) => {
      if (!extn?.definition_id) {
        return
      }
      const key = String(extn.definition_id)
      const existing = mode !== 'CREATE' ? findExistingDateExtension(existingExtns, extn) : null
      nextValues[key] = existing
        ? createDateExtnValue(
          { ...extn, code: key, name: extn?.name },
          existing?.date,
          existing ? { selection_value: existing?.selection_value, selection_value_type: existing?.selection_value_type } : null,
        )
        : createEmptyDateExtnValue(extn)
    })
    setDateExtnValues(nextValues)
  }, [documentCode, documentInfo, documentSettings, mode])
  React.useEffect(() => {
    // if (mode === 'CREATE') {
    const defaultSourceStore = documentSettings?.source_store?.find((ss: any) => ss?.isDefault)
    const defaultDestinationStore = documentSettings?.destination_store?.find((ds: any) => ds?.isDefault)
    if (defaultSourceStore && (enableSourceStore || (enableItemReservation && reserveItemsInStore)) && dId !== 121) {
      if (mode === 'CREATE' ? true : !sourceStore) {
        setSourceStore(defaultSourceStore)
      }
    }
    else {
      setSourceStore(null);
    }
    if (defaultDestinationStore && (enableDestinationStore || (enableItemReservation && reserveItemsInStore)) && dId !== 121) {
      if (mode === 'CREATE' ? true : !destinationStore) {
        setDestinationStore(defaultDestinationStore)
      }
    }
    else {
      setDestinationStore(null);
    }
    // }
  }, [documentSettings, reserveItemsInStore, mode])
  // React.useEffect(()=>{
  //   const amountPaid = paymentRows?.reduce((acc:number,cv:any)=>acc + Number(cv.amount),0) 
  //   const amountIsDifferent = parseFloat(Number(amountPaid).toFixed(3)) !== parseFloat(Number(total-withHoldAmnt).toFixed(3))
  //     if(amountIsDifferent && enablePaymentOption){
  //       setPaymentValidationErrors(
  //         [{
  //         name:'amountIsDifferent',
  //         errorDescription:'Sum of amounts in Payment Options Can not be Above or Bellow The total amount'
  //       }]
  //     )
  //     }
  //     else {
  //       const currentEroorStateCopy = [...paymentvalidationErros]
  //       const advanceErrorIndex = paymentvalidationErros.findIndex((error)=>error.name === 'amountIsDifferent')
  //       if(advanceErrorIndex !== -1){
  //       currentEroorStateCopy.splice(advanceErrorIndex,1)
  //       setPaymentValidationErrors(currentEroorStateCopy)
  //       }
  //     }
  // },[paymentRows,total,withHoldAmnt])
  React.useEffect(() => {
    if (documentSettings?.role_activity_privillage) {
      const priceUpatePrevilage = documentSettings?.role_activity_privillage?.find((privillage: any) => privillage?.ADdescription === 'UPDATE FIXED PRICE')
      const discountOnLineitemPrevilage = documentSettings?.role_activity_privillage?.find((privillage: any) => privillage?.ADdescription === 'Discount On Lineitem')
      const additionOnLineitemPrevilage = documentSettings?.role_activity_privillage?.find((privillage: any) => privillage?.ADdescription === 'Addition On Lineitem')
      setUserHasPriceUpdaePrevilage(!!priceUpatePrevilage)
      setUserHasDiscountOnLineitemPrevillage(!!discountOnLineitemPrevilage)
      setUserHasAdditionOnLineitemPrevillage(!!additionOnLineitemPrevilage)
    } else {
      setUserHasPriceUpdaePrevilage(false)
      setUserHasDiscountOnLineitemPrevillage(false)
      setUserHasAdditionOnLineitemPrevillage(false)
    }
  }, [documentSettings])
  React.useEffect(() => {
    if (location?.state?.items) {
      setLineItemRows(location?.state?.items?.map((item: any) => ({
        id: randomId(),
        source: 'fromItems',
        description: item?.ArticleName,
        Qty: item?.Qty || 1,
        unitAmnt: 0,
        itemCategory: item?.preferenceDesc,
        itemCode: item?.ArticleCode,
        uomCode: item?.uomCode,
        uomDesc: item?.uomDesc,
        taxableAmount: 0,
        taxAmount: 0,
        totalAmount: 0,
        taxValue: item?.taxTypeValue,
        taxId: item?.taxTypeCode,
        balanceOnSourceStore: 0,
        imageUrl: '',
      })))
    }
    if (location?.state?.documentViewState) {
      setDocumentViewState(location?.state?.documentViewState)
    }
  }, [location])
  React.useEffect(() => {
    if (location?.state?.consignee && mode === 'CREATE') {
      const consignee = documentSettings?.first_consignee?.consignee?.find((consignee: any) => consignee.code === location?.state?.consignee)
      setConsignee(consignee)
    }
    if (location?.state?.destinationStore && mode === 'CREATE') {
      const destinationStore = documentSettings?.destination_store?.find((store: any) => store.store === location?.state?.destinationStore)
      setDestinationStore(destinationStore)
    }
  }, [location, documentSettings, mode])
  React.useEffect(() => {
    if (restrictConsigneeSelectionByPermission && userHasNotConsigneeSlectionPermission) {
      const person = localStorage.getItem('personCode');
      const consigneeType = documentSettings?.first_consignee?.gslType
      if (person && consigneeType === 14) {
        const personDetail = documentSettings?.first_consignee?.consignee?.find((consignee: any) => consignee.code === person)
        setConsignee(personDetail)
      }
    }
  }, [restrictConsigneeSelectionByPermission, userHasNotConsigneeSlectionPermission, documentSettings])
  // open serial Drawer if serial is mandatory for the selected item
  React.useEffect(() => {
    if (Array.isArray(multipleItemDetails) && multipleItemDetails?.length > 0 && Boolean(item)) {
      const itemDetail = multipleItemDetails?.find((detail: any) => detail?.article_info?.code === item?.ArticleCode)
      if (itemDetail) {
        const mandatorySerialExists = itemDetail?.serial_definition?.some((serial: any) => serial?.isMandantory)
        if (mandatorySerialExists && enableSerialNumber) {
          handleOpenBatchControl(
            item?.rowId,
            itemDetail?.article_info?.code,
            itemDetail?.article_info?.name,
            itemDetail?.serial_definition,
            itemDetail?.life_time
          )
          return
        }
        const setItemVariants = itemDetail?.article_info?.package?.variation
        const gslType = itemDetail?.article_info?.gslType
        if ((associatedProductsMandatory && gslType === 3) || (Array.isArray(setItemVariants) && setItemVariants?.length > 0)) {
          const modifiedVariants = setItemVariants.map((variant: any) => ({
            ...variant,
            items: variant?.items.map((varItem: any) => ({
              id: randomId(),
              code: varItem?.code,
              name: varItem?.name,
              quantity: varItem?.quantity,
              uom: varItem?.uomDescription
            }))
          }))
          setSelectedLineItemVariants(modifiedVariants)
          setOpenSetVariationItems(true)
          setSelectedSetLineitem(item?.rowId)
        }
      }
    }
  }, [item, multipleItemDetails, associatedProductsMandatory])
  React.useEffect(() => {
    const providedPaymentMethodDetail = documentInfo?.payment_info
    if (Array.isArray(providedPaymentMethodDetail) && providedPaymentMethodDetail?.length > 0) {
      return;
    }
    if (Array.isArray(paymentMethods) && paymentMethods.length > 0) {
      const defaultPaymentMethod = paymentMethods?.find((method: any) => method?.isDefault) || paymentMethods[0]
      if (defaultPaymentMethod) {
        setSelectedPaymentMethod(defaultPaymentMethod)
        setDefaultPaymentMethod(defaultPaymentMethod)
        const paymentRowsWithAmountAndMethod = paymentRows.filter((pRow) => Number(pRow?.amount) > 0 && pRow?.method)
        if (paymentRowsWithAmountAndMethod.length === 0) {
          setPaymentRows([
            {
              id: randomId(),
              method: defaultPaymentMethod.code,
              amount: (total - withHoldAmnt).toFixed(3),
              referenceNumber: '',
              remark: '',
              description: defaultPaymentMethod?.description,
              value: defaultPaymentMethod?.value,
            }
          ])
        }
      }
    }
  }, [paymentMethods, documentInfo])
  React.useEffect(() => {
    if (useCurrentUserAsConsignee && Array.isArray(documentSettings?.first_consignee?.consignee) && documentSettings?.first_consignee?.consignee?.length > 0) {
      const personDetail = documentSettings?.first_consignee?.consignee?.find((person: any) => person?.code === personCode);
      if (personDetail) {
        setConsignee(personDetail)
      }
    }
  }, [useCurrentUserAsConsignee, documentSettings, personCode])
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        mx: 1,
      }}
    >
      {
        documentSettingFetching || documentInfoLoading || referedLineitemsLoading ? (
          <Box
            sx={{
              alignSelf: 'center',
              mt: 1,
            }}
          >
            <FadingBalls color='black' />
          </Box>
        ) :
          (
            <>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: `calc(100vh - ${dialogDisplay ? '80px' : smallScreen ? '205px' : '140px'})`,
                  overflowY: 'auto',
                  gap: 1,

                }}
              >
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 1,
                }}>
                  <Typography>
                    {
                      mode === 'EDIT' ? `Edit ${documentName}` :
                        `New ${documentName}`
                    }
                  </Typography>
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    spacing={1}
                  >
                    <IconButton
                      onClick={handleGoBack}
                    >
                      <CloseIcon color='error' />
                    </IconButton>
                  </Stack>
                </Box>
                {
                  error ? (
                    <>
                      <Divider />
                      <Box
                        sx={{ alignSelf: 'center', mt: 1 }}
                      >
                        <Alert severity="error">
                          {error?.toString()}
                        </Alert>
                      </Box>
                    </>
                  ) :
                    (
                      <>
                        <div
                          ref={errorBoxRef}
                        >
                          {
                            Boolean(
                              validationErrors.length > 0 ||
                              paymentvalidationErros?.length > 0 ||
                              extenssionValidationErros?.length > 0 ||
                              termValidationErros?.length > 0 ||
                              zeroPriceError?.length > 0 ||
                              invalidUomError?.length > 0 ||
                              insuffcientBalanceError?.length > 0 ||
                              zeroQtyError?.length > 0 ||
                              setVariationNotSelectedError?.length > 0
                            )
                            && showValidationErrors && (
                              <>
                                <Divider />
                                <Box
                                  sx={{
                                    p: 1,
                                    pl: 2,
                                    background: '#feedee',
                                    borderRadius: '8px',
                                    m: 1,
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    justifyContent: 'space-between'
                                  }}
                                >
                                  <Stack spacing={.5}>
                                    <>
                                      {
                                        validationErrors?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        paymentvalidationErros?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        extenssionValidationErros?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        termValidationErros?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        zeroPriceError?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        invalidUomError?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        insuffcientBalanceError?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        zeroQtyError?.map((validationError) => (
                                          <Typography key={validationError.name} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                      {
                                        setVariationNotSelectedError?.map((validationError) => (
                                          <Typography key={validationError.setLineitemId} variant='body2'>
                                            <strong>&bull;</strong>  {validationError.errorDescription}
                                          </Typography>
                                        ))
                                      }
                                    </>
                                  </Stack>
                                  <IconButton
                                    onClick={() => {
                                      setShowValidationErrors(false)
                                    }}
                                  >
                                    <CloseIcon fontSize='small' color='error' />
                                  </IconButton>
                                </Box>
                              </>
                            )
                          }
                        </div>

                        {/* <Stack
          spacing={1}
        > */}
                        <Grid
                          container
                          spacing={1}
                          sx={{
                            p: 2,
                            backgroundColor: '#f9f9fb',
                          }}
                        >
                          <Grid item xs={12} sm={7.5}>
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 1,
                              }}
                            >
                              {
                                documentSettings?.first_consignee && (
                                  <Stack spacing={.5}>
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      {
                                        documentSettings?.first_consignee?.gslName
                                        // con.label
                                      }
                                    </Typography>
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 1
                                      }}
                                    >
                                      <Stack
                                        sx={{ width: '100%' }}
                                      //  spacing={1}
                                      >
                                        <Autocomplete
                                          fullWidth
                                          options={firstConsigneeOptions}
                                          ListboxComponent={VirtualizedListbox}
                                          renderInput={(params) => <TextField {...params} />
                                          }
                                          value={consignee}
                                          disabled={(Array.isArray(documentReferences) && documentReferences?.length > 0 && fixedDirectItemSelection) ? (!flexibleReferredConsignee || (consignee && mode === 'REFERENCE')) : restrictConsigneeSelectionByPermission && userHasNotConsigneeSlectionPermission ? true : false}
                                          // filterOptions = {consigneeFilterOptions}
                                          filterOptions={(options, params) => {
                                            const filtered = consigneeFilterOptions(options, params);
                                            if (params.inputValue !== '' && documentSettings?.first_consignee?.gslType === 6) {
                                              filtered.push({
                                                inputValue: params.inputValue,
                                                name: `Add "${params.inputValue}"`,
                                              });
                                            }
                                            return filtered;
                                          }}
                                          onChange={(event, newValue) => {
                                            if (typeof newValue === 'string' && documentSettings?.first_consignee?.gslType === 6) {
                                              // timeout to avoid instant validation of the dialog's form.
                                              setTimeout(() => {
                                                setOpenNewConsigneeFromAutoComp(true);
                                                setDialogValue({
                                                  name: newValue,
                                                  idNumber: '',
                                                  address: [],
                                                });
                                              });
                                            } else if (newValue && newValue.inputValue && documentSettings?.first_consignee?.gslType === 6) {
                                              setOpenNewConsigneeFromAutoComp(true);
                                              setDialogValue({
                                                name: newValue.inputValue,
                                                idNumber: '',
                                                address: [],
                                              });
                                            } else {
                                              setConsignee(newValue);
                                            }
                                          }}
                                          inputValue={documentSettings?.first_consignee?.gslType === 6 ? undefined : consigneeInputValue}
                                          onInputChange={documentSettings?.first_consignee?.gslType === 6 ? undefined : (e: any, newValue: any) => setConsigneeInptValue(newValue)}
                                          // getOptionLabel={(option:any)=> `${option?.name}`}
                                          getOptionLabel={(option) => {
                                            // for example value selected with enter, right from the input
                                            if (typeof option === 'string' && documentSettings?.first_consignee?.gslType === 6) {
                                              return option;
                                            }
                                            if (option.inputValue && documentSettings?.first_consignee?.gslType === 6) {
                                              return option.inputValue;
                                            }
                                            return option.name;
                                          }}
                                          selectOnFocus
                                          clearOnBlur
                                          handleHomeEndKeys
                                          freeSolo={documentSettings?.first_consignee?.gslType === 6}
                                          renderOption={(props, option, { inputValue }) => {
                                            const { key, ...optionProps } = props;
                                            return (
                                              <ConsigneeOptionItem
                                                key={key}
                                                optionProps={optionProps}
                                                option={option}
                                                inputValue={inputValue}
                                                highlightColor={theme.palette.primary.main}
                                              />
                                            );
                                          }}
                                        // renderOption={(props, option) => {
                                        //   const { key, ...optionProps } = props;
                                        //   return (
                                        //     <li key={key} {...optionProps}>
                                        //       {option.name}
                                        //     </li>
                                        //   );
                                        // }}
                                        />
                                        <Box sx={{ p: 1 }}>
                                          {
                                            (consignee?.code || consignee?.idNumber) && (
                                              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0, sm: 1 }} alignItems={{ xs: 'flex-start', sm: 'center' }}>
                                                {
                                                  consignee?.code && (
                                                    <Button variant='text' size='small' color='inherit'>
                                                      Code: <span style={{ color: '#1C8BEC' }}>{consignee?.code}</span>
                                                    </Button>
                                                  )
                                                }
                                                {
                                                  consignee?.idNumber && (
                                                    <Typography variant='body2'>
                                                      TIN: <span style={{ color: '#1C8BEC' }}>{consignee?.idNumber}</span>
                                                    </Typography>
                                                  )
                                                }
                                              </Stack>
                                            )
                                          }
                                          {
                                            consignee?.Address && (
                                              <Typography variant='body2'>
                                                Phone Number: <span style={{ color: '#1C8BEC' }}>{consignee?.Address}</span>
                                              </Typography>
                                            )
                                          }
                                        </Box>

                                      </Stack>

                                      {
                                        enableNewConsignee && (
                                          <IconButton
                                            onClick={() => setOPenNewConsigneeModal({
                                              status: true,
                                              consigneeType: documentSettings?.first_consignee?.gslType
                                            })}
                                          >
                                            <AddIcon color="primary" />
                                          </IconButton>
                                        )
                                      }
                                      {/* {
                   documentSettings?.first_consignee?.gslType === 14 && (
                    <Stack
                      direction={'row'}
                      alignItems={'center'}

                    >
                      <Typography variant='body2'>
                        Use Current User ?
                      </Typography>
                      <Checkbox
                        checked={useCurrentUserAsConsignee}
                        onChange={handleUseConsigneeAsCurrentUserChange}
                      />
                    </Stack>
                   )
                  
                 } */}
                                    </Box>
                                  </Stack>
                                )
                              }
                              {
                                documentSettings?.second_consignee && (
                                  <Stack spacing={.5}>
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      {
                                        documentSettings?.second_consignee?.gslName
                                        // con.label
                                      }
                                    </Typography>
                                    <Box
                                      sx={{
                                        display: 'flex', alignItems: 'flex-start', gap: 1
                                      }}
                                    >

                                      <Stack
                                        sx={{ width: '100%' }}
                                        spacing={1}
                                      >
                                        <Autocomplete
                                          fullWidth
                                          options={
                                            documentSettings?.second_consignee ? documentSettings?.second_consignee?.consignee?.filter((obj: any, index: any, self: any) =>
                                              index === self.findIndex((t: any) => t.name === obj.name))?.map((secondCon: any) => ({ ...secondCon, requiredGsl: documentSettings?.second_consignee?.requiredGslCode })) : []
                                          }
                                          renderInput={(params) => <TextField {...params} />
                                          }
                                          value={secondConsignee}
                                          // filterOptions = {consigneeFilterOptions}
                                          onChange={(e, newValue) => {
                                            setSecondConsignee(newValue)
                                          }}
                                          isOptionEqualToValue={(option, value) => option?.code === value?.code}
                                          inputValue={secondConsigneeInputValue}
                                          onInputChange={(e: any, newValue: any) => setSecondConsigneeInptValue(newValue)}
                                          getOptionLabel={(option: any) => `${option?.name}`}
                                          renderOption={(props, option, { inputValue }) => {
                                            const nameMatches = match(option.name, inputValue, { insideWords: true });
                                            const nameParts = parse(option.name, nameMatches);
                                            const idNumberMatches = match(option.idNumber ? option.idNumber : '', inputValue, { insideWords: true });
                                            const idNumberParts = parse(option.idNumber, idNumberMatches);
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
                                                    {idNumberParts.map((part: any, index: number) => (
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
                                        <Box sx={{ p: 1 }}>
                                          {
                                            secondConsignee?.idNumber && (
                                              <Typography variant='body2'>
                                                TIN: <span style={{ color: '#1C8BEC' }}>{secondConsignee?.idNumber}</span>
                                              </Typography>
                                            )
                                          }
                                          {
                                            secondConsignee?.Address && (
                                              <Typography variant='body2'>
                                                Phone Number: <span style={{ color: '#1C8BEC' }}>{secondConsignee?.Address}</span>
                                              </Typography>
                                            )
                                          }
                                        </Box>

                                      </Stack>
                                      {
                                        enableNewConsignee && (
                                          <IconButton
                                            onClick={() => setOPenNewConsigneeModal({
                                              status: true,
                                              consigneeType: documentSettings?.second_consignee?.gslType
                                            })}
                                          >
                                            <AddIcon color="primary" />
                                          </IconButton>
                                        )
                                      }
                                    </Box>
                                  </Stack>
                                )
                              }
                              {
                                documentSettings?.thired_consignee && (
                                  <Stack spacing={.5}>
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      {
                                        documentSettings?.thired_consignee?.gslName
                                        // con.label
                                      }
                                    </Typography>
                                    <Box
                                      sx={{
                                        display: 'flex', alignItems: 'flex-start', gap: 1
                                      }}
                                    >

                                      <Stack
                                        sx={{ width: '100%' }}
                                        spacing={1}
                                      >
                                        <Autocomplete
                                          fullWidth
                                          options={
                                            documentSettings?.thired_consignee ? documentSettings?.thired_consignee?.consignee?.filter((obj: any, index: any, self: any) =>
                                              index === self.findIndex((t: any) => t.name === obj.name)) : []
                                          }
                                          renderInput={(params) => <TextField {...params} />
                                          }
                                          value={thirdConsignee}
                                          // filterOptions = {consigneeFilterOptions}
                                          onChange={(e, newValue) => {
                                            setThirdConsignee({ ...newValue, requiredGsl: documentSettings?.thired_consignee?.requiredGslCode })
                                          }}
                                          isOptionEqualToValue={(option, value) => option?.code === value?.code}
                                          inputValue={thirdConsigneeInputValue}
                                          onInputChange={(e: any, newValue: any) => setThirdConsigneeInputValue(newValue)}
                                          getOptionLabel={(option: any) => `${option?.name}`}
                                          renderOption={(props, option, { inputValue }) => {
                                            const nameMatches = match(option.name, inputValue, { insideWords: true });
                                            const nameParts = parse(option.name, nameMatches);
                                            const idNumberMatches = match(option.idNumber ? option.idNumber : '', inputValue, { insideWords: true });
                                            const idNumberParts = parse(option.idNumber, idNumberMatches);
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
                                                    {idNumberParts.map((part: any, index: number) => (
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
                                        <Box sx={{ p: 1 }}>
                                          {
                                            thirdConsignee?.idNumber && (
                                              <Typography variant='body2'>
                                                TIN: <span style={{ color: '#1C8BEC' }}>{thirdConsignee?.idNumber}</span>
                                              </Typography>
                                            )
                                          }
                                          {
                                            thirdConsignee?.Address && (
                                              <Typography variant='body2'>
                                                Phone Number: <span style={{ color: '#1C8BEC' }}>{thirdConsignee?.Address}</span>
                                              </Typography>
                                            )
                                          }
                                        </Box>

                                      </Stack>
                                      {
                                        enableNewConsignee && (
                                          <IconButton
                                            onClick={() => setOPenNewConsigneeModal({
                                              status: true,
                                              consigneeType: documentSettings?.thired_consignee?.gslType
                                            })}
                                          >
                                            <AddIcon color="primary" />
                                          </IconButton>
                                        )
                                      }
                                    </Box>
                                  </Stack>
                                )
                              }
                              {
                                documentSettings?.fourth_consignee && (
                                  <Stack spacing={.5}>
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      {
                                        documentSettings?.fourth_consignee?.gslName
                                        // con.label
                                      }
                                    </Typography>
                                    <Box
                                      sx={{
                                        display: 'flex', alignItems: 'flex-start', gap: 1
                                      }}
                                    >

                                      <Stack
                                        sx={{ width: '100%' }}
                                        spacing={1}
                                      >
                                        <Autocomplete
                                          fullWidth
                                          options={
                                            documentSettings?.fourth_consignee ? documentSettings?.fourth_consignee?.consignee?.filter((obj: any, index: any, self: any) =>
                                              index === self.findIndex((t: any) => t.name === obj.name)) : []
                                          }
                                          renderInput={(params) => <TextField {...params} />
                                          }
                                          value={fourthConsignee}
                                          // filterOptions = {consigneeFilterOptions}
                                          onChange={(e, newValue) => {
                                            setFourthConsignee({ ...newValue, requiredGsl: documentSettings?.fourth_consignee?.requiredGslCode })
                                          }}
                                          inputValue={fourthConsigneeInputVlaue}
                                          onInputChange={(e: any, newValue: any) => setFourthConsigneeInputValue(newValue)}
                                          getOptionLabel={(option: any) => `${option?.name}`}
                                          renderOption={(props, option, { inputValue }) => {
                                            const nameMatches = match(option.name, inputValue, { insideWords: true });
                                            const nameParts = parse(option.name, nameMatches);
                                            const idNumberMatches = match(option.idNumber ? option.idNumber : '', inputValue, { insideWords: true });
                                            const idNumberParts = parse(option.idNumber, idNumberMatches);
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
                                                    {idNumberParts.map((part: any, index: number) => (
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
                                        <Box sx={{ p: 1 }}>
                                          {
                                            fourthConsignee?.idNumber && (
                                              <Typography variant='body2'>
                                                TIN: <span style={{ color: '#1C8BEC' }}>{fourthConsignee?.idNumber}</span>
                                              </Typography>
                                            )
                                          }
                                          {
                                            fourthConsignee?.Address && (
                                              <Typography variant='body2'>
                                                Phone Number: <span style={{ color: '#1C8BEC' }}>{fourthConsignee?.Address}</span>
                                              </Typography>
                                            )
                                          }
                                        </Box>

                                      </Stack>
                                      {
                                        enableNewConsignee && (
                                          <IconButton
                                            onClick={() => setOPenNewConsigneeModal({
                                              status: true,
                                              consigneeType: documentSettings?.fourth_consignee?.gslType
                                            })}
                                          >
                                            <AddIcon color="primary" />
                                          </IconButton>
                                        )
                                      }
                                    </Box>
                                  </Stack>
                                )
                              }
                              <Stack
                                spacing={.5}
                              >
                                <Typography variant="body2">
                                  Document Code
                                </Typography>
                                <TextField
                                  fullWidth
                                  defaultValue={mode === 'EDIT' ? documentCode : documentSettings?.voucher_code}
                                  InputProps={{
                                    readOnly: true,
                                  }}
                                />
                              </Stack>
                              {
                                internalRefDocument && (
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2">
                                      Ref. Document
                                    </Typography>
                                    <TextField
                                      fullWidth
                                      value={internalReferenceDoc}
                                      onChange={(e) => setInternalReferenceDoc(e.target.value)}
                                      InputProps={{
                                        readOnly: true,
                                      }}
                                    />
                                  </Stack>
                                )
                              }
                              <Stack
                                spacing={.5}
                              >
                                <Typography variant="body2">
                                  Date
                                </Typography>
                                <DatePicker
                                  sx={{ width: '100%' }}
                                  value={issueDate}
                                  onChange={(newValue) => setIssueDate(newValue)}
                                  disabled={!useFlexibleDate}
                                />
                              </Stack>
                              {
                                Array.isArray(documentSettings?.document_date_extension_definitions) && documentSettings?.document_date_extension_definitions?.length > 0 && (
                                  <Stack spacing={1}>
                                    {
                                      documentSettings?.document_date_extension_definitions?.filter((extn: any) => defValueToMatchWithQty?.currentValue ? Number(extn?.definition_id) !== Number(defValueToMatchWithQty?.currentValue) : true).map((extn: any) => (
                                        <DateExtn
                                          key={extn?.definition_id}
                                          extnCode={String(extn?.definition_id)}
                                          extnName={extn?.name}
                                          selectionTypes={extn?.selection_types}
                                          value={dateExtnValues[String(extn?.definition_id)]}
                                          onChange={handleDateExtnChange}
                                        />
                                      ))
                                    }
                                  </Stack>
                                )
                              }
                              {
                                enableCreditAccount && (
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2">
                                      Payment Due Date
                                    </Typography>
                                    <DatePicker
                                      sx={{ width: '100%' }}
                                      value={dueDate}
                                      onChange={(newValue) => setDueDate(newValue)}
                                    />
                                  </Stack>
                                )
                              }
                              {
                                enableCompletionDate && (
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2">
                                      Required Completion Date
                                    </Typography>
                                    <DatePicker
                                      sx={{ width: '100%' }}
                                      value={requriedCompletionDate}
                                      onChange={(newValue) => setRequiredCompletionDate(newValue)}
                                    />
                                  </Stack>
                                )
                              }
                              {
                                enableDocumentDateExpiry && (
                                  <Grid
                                    container
                                    spacing={1}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={6}
                                    >
                                      <Stack
                                        spacing={.5}
                                      >
                                        <Typography variant="body2">
                                          Document Expires After
                                        </Typography>
                                        <TextField
                                          value={documentExpirationTimeValue}
                                          onChange={(e) => {
                                            const { value } = e.target
                                            const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                            setDocumentExpirationTimeValue(sanitizedValue)
                                          }}
                                        />
                                      </Stack>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={6}
                                    >
                                      <Stack
                                        spacing={.5}
                                      >
                                        <Typography variant="body2">
                                          Time Factor
                                        </Typography>
                                        <FormControl fullWidth>
                                          <Select
                                            value={documentExpirationTimeFactor}
                                            onChange={(e: SelectChangeEvent) => setDocumentExpirationTimeFactor(e.target.value as 'day' | 'week' | 'month' | 'year')}
                                          >
                                            {
                                              documentExpirationValueFactorList?.map((factor) => (
                                                <MenuItem key={factor.value} value={factor?.value}>
                                                  {
                                                    factor.description
                                                  }
                                                </MenuItem>
                                              ))
                                            }
                                          </Select>
                                        </FormControl>
                                      </Stack>
                                    </Grid>
                                  </Grid>
                                )
                              }
                              {
                                (enableSourceStore || (enableItemReservation && reserveItemsInStore)) && (
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2">
                                      Source Store
                                    </Typography>
                                    <Autocomplete
                                      value={sourceStore}
                                      inputValue={sourceStoreInputValue}
                                      disableClearable={mandatorySourceStore}
                                      onInputChange={(e: any, newValue: any) => setSourceStoreInputValue(newValue)}
                                      onChange={handleSourceStoreChange}
                                      // popupIcon={null}
                                      options={documentSettings ? documentSettings?.source_store?.filter((ss: any) => ss?.store !== destinationStore?.store) : []}
                                      getOptionLabel={(option: any) => option?.remark}
                                      renderInput={(params) => <TextField {...params} size='small' />}
                                    />
                                  </Stack>
                                )
                              }
                              {
                                (enableDestinationStore || (enableItemReservation && reserveItemsInStore)) && (
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2">
                                      Destination Store
                                    </Typography>
                                    <Autocomplete
                                      value={destinationStore}
                                      inputValue={destinationStoreInputValue}
                                      disableClearable={mandatoryDestinationStore}
                                      onInputChange={(e: any, newValue: any) => setDestinationStoreInputValue(newValue)}
                                      onChange={handleDestinationStoreChange}
                                      options={documentSettings ? documentSettings?.destination_store?.filter((ds: any) => ds?.store !== sourceStore?.store) : []}
                                      // popupIcon={null}
                                      getOptionLabel={(option: any) => option?.remark}
                                      renderInput={(params) => <TextField {...params} size='small' />}
                                    />
                                  </Stack>
                                )
                              }
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={7}>

                          </Grid>
                        </Grid>
                        {
                          !hideLineitems && (
                            <Box>
                              <Paper
                                sx={{
                                  p: 1,
                                  borderRadius: 0,
                                  borderBottom: '1px solid #e5e5e4',
                                  borderTopRightRadius: '8px',
                                  borderTopLeftRadius: '8px'
                                }}
                              >
                                <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 0 } }}
                                >
                                  <Typography fontWeight={'bold'} variant="subtitle1">
                                    {
                                      smallScreen ? "Item List" : "Item Table"
                                    }
                                  </Typography>
                                  {
                                    ((applyAdditionOnUnitPrice && userHasAdditionOnLineitemPrevillage) || (applyDiscountOnUnitPrice && userHasDiscountOnLineitemPrevillage)) && (
                                      <Stack direction={'row'} alignItems={'center'} spacing={1}>
                                        <Paper component="form" sx={{ display: 'flex', alignItems: 'center', p: .2 }}>
                                          <Stack
                                            direction={'row'}
                                            alignItems={'center'}
                                          >
                                            <InputBase
                                              sx={{ ml: 1, flex: 1, minWidth: { xs: 100, sm: 140 } }}
                                              placeholder="Unit adjustment"
                                              inputProps={{ 'aria-label': 'unit amount adjustment' }}
                                              disabled={(lineItemRows?.filter((lt) => lt?.itemCode).length === 0)}
                                              onChange={(e) => {
                                                const value = e.target.value
                                                const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                                setUnitAmountToAdd(sanitizedValue)
                                              }}
                                              value={unitAmountToAdd}
                                            />
                                            <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
                                            <Tooltip title={adjustmentMode === 'Addition' ? 'Add to price' : 'Discount from price'}>
                                              <span>
                                                <IconButton
                                                  size='small'
                                                  onClick={() => setAdjustmentMode(prev => prev === 'Addition' ? 'Subtraction' : 'Addition')}
                                                  disabled={!(applyDiscountOnUnitPrice && applyAdditionOnUnitPrice && (userHasPriceUpdatePrevilage || (userHasAdditionOnLineitemPrevillage && userHasDiscountOnLineitemPrevillage))) || (lineItemRows?.filter((lt) => lt?.itemCode).length === 0)}
                                                >
                                                  {adjustmentMode === 'Addition' ? <Add fontSize='small' color='primary' /> : <Remove fontSize='small' color='error' />}
                                                </IconButton>
                                              </span>
                                            </Tooltip>
                                            <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
                                            <Stack direction={'row'} alignItems={'center'}>
                                              <Typography variant='body2'>
                                                {`${selectedUnitAdjType}`}
                                              </Typography>
                                              <IconButton
                                                size='small'
                                                sx={{ p: .5 }}
                                                aria-label="choose unit adjustment type"
                                                aria-describedby={unitAdjPopoverId}
                                                onClick={handleUnitAdjClick}
                                                disabled={(lineItemRows?.filter((lt) => lt?.itemCode).length === 0)}
                                              >
                                                <KeyboardArrowDown fontSize='small' />
                                              </IconButton>
                                              <Popover
                                                id={unitAdjPopoverId}
                                                open={unitAdjOpen}
                                                anchorEl={unitAdjAnchorEl}
                                                onClose={handleUnitAdjClose}
                                                anchorOrigin={{
                                                  vertical: 'bottom',
                                                  horizontal: 'left',
                                                }}
                                              >
                                                <List>
                                                  {
                                                    unitAdjTypes?.map((value) => (
                                                      <ListItem disablePadding key={value}>
                                                        <ListItemButton
                                                          selected={value === selectedUnitAdjType}
                                                          sx={{
                                                            '&.Mui-selected': {
                                                              color: 'white',
                                                              background: theme.palette.primary.main,
                                                              '&:hover': { color: 'white', background: theme.palette.primary.main }
                                                            },
                                                          }}
                                                          onClick={() => {
                                                            setSelectedUnitAdjType(value as 'Amount' | '%')
                                                            handleUnitAdjClose();
                                                          }}
                                                        >
                                                          {`${value}`}
                                                        </ListItemButton>
                                                      </ListItem>
                                                    ))
                                                  }
                                                </List>
                                              </Popover>
                                            </Stack>
                                          </Stack>
                                          <Divider sx={{ height: 28, m: 0.5 }} orientation="vertical" />
                                          <Stack direction={'row'} spacing={1} sx={{ ml: .5 }}>
                                            <Button size="small" variant="contained" disabled={(lineItemRows?.filter((lt) => lt?.itemCode).length === 0) || (Number(unitAmountToAdd) === 0) || (adjustmentMode === 'Addition' && lineItemRows.some((r) => r?.itemCode && r?.discountedAmnt)) || (adjustmentMode === 'Subtraction' && lineItemRows.some((r) => r?.itemCode && r?.addedAmnt)) || lineItemRows.some((r) => r?.itemCode && r?.defaultPrice != null && Number(r?.unitAmnt) !== Number(r?.defaultPrice))} onClick={(e) => { e.preventDefault(); handleApplyUnitAmountAdjustment(); }}>Apply</Button>
                                            <Button size="small" variant="outlined" color="secondary" disabled={!unitAdjBackup} onClick={(e) => { e.preventDefault(); handleClearUnitAmountAdjustment(); }}>Clear</Button>
                                          </Stack>
                                        </Paper>
                                      </Stack>
                                    )
                                  }
                                </Box>
                              </Paper>
                              <Box sx={{ backgroundColor: 'white', p: 1, display: 'flex', flexDirection: 'column' }}>
                                {
                                  (defaultBulkView && mode === 'CREATE' && !onReference) ? (
                                    <>
                                      {
                                        !fixedDirectItemSelection ? (
                                          <BulkItems
                                            setRowItemDetail={setRowItemDetail}
                                            viewMode='inPage'
                                            handleClose={() => setOpenBulkItem(false)}
                                            handleAddItemsInbulk={handleAddItemsInbulk}
                                            documentDef={dId}
                                            handleOpenBatchControl={handleOpenBatchControl}
                                            enableSerialNumber={enableSerialNumber}
                                            unitAdjType={selectedUnitAdjType}
                                            unitAdjValue={Number(unitAmountToAdd) || 0}
                                            unitAdjMode={adjustmentMode}
                                            unitAdjSignal={unitAdjSignal}
                                            unitAdjClearSignal={unitAdjClearSignal}
                                            enableUomConversion={enableUomConversion}
                                            placeLastSelectedItemAtTheTop={placeLastSelectedItemAtTheTop}
                                            handleEmptyLineItemAdd={() => setLineItemRows([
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
                                                source: 'newRow'
                                              }
                                            ])}
                                            existingLineItems={lineItemRows}
                                            addLineItemWithValues={addLineItemWithValues}
                                            valueIsTaxInclusive={valueIsTaxInclusive}
                                            valueType={valueType}
                                            handleLineItemsRemove={handleRemoveLineItems}
                                            clearItems={clearBulkItems}
                                            articleType={filterDuplicateArticleGslRequirments(documentSettings?.item_required_gsl)?.map((a) => `${a?.gslType}`).join(',')}
                                            handleSetVariantItemSelection={handleSetVariantItemSelection}
                                            selectedSetVariants={selectedSetVariants}
                                            enableItemSubstitution={enableItemSubstitution}
                                            valueRuleFixed={valueRule === 'Fixed' ? !(userHasPriceUpdatePrevilage || userHasDiscountOnLineitemPrevillage || userHasAdditionOnLineitemPrevillage) : false}
                                            userHasDiscountOnLineitemPrevillage={userHasDiscountOnLineitemPrevillage}
                                            userHasAdditionOnLineitemPrevillage={userHasAdditionOnLineitemPrevillage}
                                            userHasPriceUpdatePrevilage={userHasPriceUpdatePrevilage}
                                            enableWarrantyDate={enableWarrantyDate}
                                            handleWarantyModalOpen={handleWarantyModalOpen}
                                            showCodeColumn={showCodeColumnOnBulkSelection}
                                            allowUomBasedQtyEntry={allowUomBasedQtyEntry}
                                          />
                                        ) :
                                          (
                                            null
                                          )
                                      }
                                    </>
                                  ) :
                                    (
                                      mediumScreen ? (
                                        <Stack spacing={1}>
                                          {lineItemRows?.map((row) => (
                                            <Box
                                              key={row?.id}
                                              // ref={(el) => { rowRefs.current[row.id] = el; }}
                                              sx={{ border: '1px solid #e5e5e4', borderRadius: 1, p: 1, backgroundColor: 'white', scrollMarginTop: '80px' }}
                                            >
                                              <Stack spacing={1}>
                                                <Stack
                                                  direction={'row'}
                                                  alignItems={'center'}
                                                  justifyContent={'space-between'}
                                                  sx={{ cursor: 'pointer' }}
                                                  onClick={() => toggleLineRow(row.id)}
                                                >
                                                  <Stack direction={'row'} alignItems={'center'} spacing={1}>
                                                    {/* {Array.isArray(row?.imageUrl) && row.imageUrl.length > 0 && ( */}
                                                    <Box sx={{ width: 36 }}>
                                                      <img
                                                        width={'100%'}
                                                        src={row?.imageUrl?.at(0)?.url || ''}
                                                        style={{ objectFit: 'contain' }}
                                                        onError={(e) => { e.currentTarget.src = '/fallbackPic.svg' }}
                                                      />
                                                    </Box>
                                                    {/* )} */}
                                                    <Stack>
                                                      <Typography variant="body2" fontWeight={'bold'}>
                                                        {row?.description || 'Select Item'}
                                                      </Typography>
                                                      {(row?.itemCode || row?.itemCategory) && (
                                                        <Typography variant="caption" color={'text.secondary'}>
                                                          {row?.itemCode ? `Code - ${row?.itemCode}` : ''} {row?.itemCategory ? `  |  Category - ${row?.itemCategory}` : ''}
                                                        </Typography>
                                                      )}
                                                    </Stack>
                                                  </Stack>
                                                  <Stack direction={'row'} alignItems={'center'} spacing={.5}>
                                                    <Typography variant="body2">
                                                      {row?.Qty ? `${row?.Qty}` : ''}
                                                      {valueType !== 'NotApplicable' && row?.unitPrice ? ` x ${new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format(row?.unitPrice || 0)}` : ''}
                                                    </Typography>
                                                    {valueType !== 'NotApplicable' && (
                                                      <Typography variant="body2" fontWeight={'bold'}>
                                                        {new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format((row?.totalAmount as number || 0) + (row?.taxAmount || 0))}
                                                      </Typography>
                                                    )}
                                                    <KeyboardArrowDown
                                                      sx={{
                                                        transform: (expandedLineRows[row.id] !== false) ? 'rotate(180deg)' : 'rotate(0deg)',
                                                        transition: 'transform 150ms ease'
                                                      }}
                                                    />
                                                  </Stack>
                                                </Stack>
                                                <Collapse in={expandedLineRows[row.id] !== false} timeout="auto" unmountOnExit>
                                                  <Stack spacing={2} sx={{ backgroundColor: '#F7F7F7', p: 1 }}>
                                                    {/* Item details / selector */}
                                                    <Box>
                                                      {
                                                        row?.itemCode ? (
                                                          <Stack>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                            </Box>
                                                            <Stack spacing={1} direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                                                              <TextField
                                                                name={`description`}
                                                                sx={{ ml: '41px', mt: .5, flexGrow: 1 }}
                                                                InputProps={{ readOnly: !enableLineitemExtenssion }}
                                                                onChange={(e) => { handleRowChange(row.id, 'description', e.target.value) }}
                                                                value={row?.description}
                                                              />
                                                              <Stack
                                                                direction="row"
                                                                alignItems={'center'}
                                                                spacing={1}
                                                              >
                                                                {
                                                                  enableSerialNumber &&
                                                                  ((row?.serialDefs && row?.serialDefs?.length > 0) || (getDetailOfItem(row?.itemCode)?.serial_definition && getDetailOfItem(row?.itemCode)?.serial_definition?.length > 0))
                                                                  && (
                                                                    <Tooltip title="Manage Batch">
                                                                      <IconButton
                                                                        aria-describedby={serialSelectionId}
                                                                        onClick={() => {
                                                                          handleOpenBatchControl(
                                                                            row?.id, row?.itemCode,
                                                                            row?.description,
                                                                            row?.serialDefs && row?.serialDefs?.length > 0 ? row?.serialDefs : getDetailOfItem(row?.itemCode)?.serial_definition,
                                                                            getDetailOfItem(row?.itemCode)?.life_time)
                                                                        }}
                                                                        size='small'
                                                                      >
                                                                        <BatchPredictionIcon color='primary' fontSize='small' />
                                                                      </IconButton>
                                                                    </Tooltip>
                                                                  )}
                                                                {
                                                                  ((row?.setInfo && row?.setInfo?.variantItems?.length > 0) || associatedProductsMandatory) && (
                                                                    <Tooltip
                                                                      title="Choose Variation items for this set"
                                                                    >
                                                                      <IconButton
                                                                        aria-describedby={'set-variation-id'}
                                                                        size='small'
                                                                        onClick={() => {
                                                                          setOpenSetVariationItems(true)
                                                                          setSelectedSetLineitem(row?.id)
                                                                          if (row?.setInfo) {
                                                                            setSelectedLineItemVariants(row?.setInfo?.variantItems)
                                                                          }
                                                                        }}
                                                                      >
                                                                        <GroupWork color='primary' fontSize='small' />
                                                                      </IconButton>
                                                                    </Tooltip>
                                                                  )
                                                                }
                                                                {
                                                                  Array.isArray(row?.itemSubs) && row?.itemSubs?.length > 0 && enableItemSubstitution
                                                                  && (
                                                                    <Tooltip
                                                                      title="Choose items that could substitute this item"
                                                                    >
                                                                      <IconButton
                                                                        aria-describedby={'item-substitute-id'}
                                                                        size='small'
                                                                        onClick={() => {
                                                                          setOpenSubstituteItems(true)
                                                                          setSelectedSubstituteLineitem(row?.id)
                                                                          if (row?.itemSubs) {
                                                                            setSelectedLineitemSubstitute(row?.itemSubs)
                                                                          }
                                                                        }}
                                                                      >
                                                                        <SwapVerticalCircle color='primary' fontSize='small' />
                                                                      </IconButton>
                                                                    </Tooltip>
                                                                  )
                                                                }
                                                              </Stack>
                                                              {(!itemsAreFromReference || (itemsAreFromReference && onlyOneItemLeft)) && (
                                                                <IconButton onClick={() => { setItem(null); setItemInputValue(''); handleClearSerialData(row.id); resetRow(row.id); }} size='small'>
                                                                  <CloseIcon color='error' fontSize="small" />
                                                                </IconButton>
                                                              )}
                                                            </Stack>

                                                            {
                                                              selectedSetVariants?.find(selected => row?.id === selected.lineItemId) && (
                                                                <Stack>

                                                                  {
                                                                    selectedSetVariants?.find(selected => row?.id === selected.lineItemId)?.variantData?.map((setVar) => (
                                                                      <Typography sx={{ mt: 1, color: '#0D94CF' }} variant='body2' key={setVar.groupId}>
                                                                        {
                                                                          `${setVar?.groupDescription} - ${setVar?.itemName}`
                                                                        }
                                                                      </Typography>
                                                                    ))
                                                                  }
                                                                </Stack>
                                                              )
                                                            }
                                                            {
                                                              !selectedSetVariants?.find(selected => row?.id === selected.lineItemId) && row?.setInfo && row?.setInfo?.variantItems?.length > 0 && (
                                                                <Typography color={(theme) => theme.palette.warning.main} sx={{ mt: 1 }}>
                                                                  Warning! Variant item is not selected for this set
                                                                </Typography>
                                                              )
                                                            }
                                                            {
                                                              row.productBaseFormulation && (
                                                                <Tooltip title="Configure Formulation">
                                                                  <IconButton
                                                                    onClick={() => {
                                                                      setLineitemRowForFormulationDetail({
                                                                        id: row?.id,
                                                                        formulationItems: row?.productBaseFormulation?.consumptions as IFormulationItems[],
                                                                        adjustedFormulationItems: row?.adjustedFormulationItems
                                                                      })
                                                                      setOpenFormulationConfig(true)
                                                                    }}
                                                                  >
                                                                    <FormatListBulletedSharp />
                                                                  </IconButton>
                                                                </Tooltip>
                                                              )
                                                            }

                                                            {Array.isArray(row?.serialData) && row?.serialData?.length > 0 && (
                                                              <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                                                                <Typography sx={{ mt: 1, color: '#0D94CF' }} variant='body2'>
                                                                  {`Serial Number - ${row?.serialData?.map((s: any) => s?.serialNumber).join(',')}`}
                                                                </Typography>
                                                                {!row?.referencedLineitem && (
                                                                  <Tooltip title="clear serial data">
                                                                    <IconButton size='large' onClick={() => handleClearSerialData(row?.id)}>
                                                                      <CloseIcon fontSize='large' />
                                                                    </IconButton>
                                                                  </Tooltip>
                                                                )}
                                                              </Stack>
                                                            )}

                                                          </Stack>
                                                        ) : (
                                                          <Autocomplete
                                                            sx={{ mt: 1 }}
                                                            disabled={lineItemRows?.some((row => Boolean(row?.referencedLineitem) && referredQtyRule !== 'Exceed')) || fixedDirectItemSelection}
                                                            disableClearable
                                                            options={documentSettings ? removeDuplicates(documentSettings['article']) : []}
                                                            renderInput={(params) => <TextField {...params} placeholder={row?.placeHolder} />}
                                                            value={item?.rowId === row?.id ? item : null}
                                                            inputValue={itemInputValue}
                                                            onInputChange={(event, newInputValue) => { setItemInputValue(newInputValue); }}
                                                            isOptionEqualToValue={(option, value) => option?.ArticleCode === value?.ArticleCode}
                                                            filterOptions={articleFilterOptions}
                                                            popupIcon={null}
                                                            onChange={(e, newValue: any) => {
                                                              setItem({ ...newValue, rowId: row.id, source: 'fromAutoComplete' })
                                                              if (enableUomConversion) {
                                                                setRowItemDetail(
                                                                  row?.id,
                                                                  { name: 'description', value: newValue?.ArticleName },
                                                                  { name: 'itemCode', value: newValue?.ArticleCode },
                                                                  { name: 'itemCategory', value: newValue?.preferenceDesc },
                                                                  { name: 'taxValue', value: newValue?.TaxValue },
                                                                  { name: 'taxId', value: String(newValue?.tax) },
                                                                )
                                                                return;
                                                              }
                                                              setRowItemDetail(
                                                                row?.id,
                                                                { name: 'description', value: newValue?.ArticleName },
                                                                { name: 'itemCode', value: newValue?.ArticleCode },
                                                                { name: 'itemCategory', value: newValue?.preferenceDesc },
                                                                { name: 'taxValue', value: newValue?.TaxValue },
                                                                { name: 'taxId', value: String(newValue?.tax) },
                                                                { name: 'uomCode', value: String(newValue?.uom) },
                                                                { name: 'uomDesc', value: String(newValue?.Unit) },
                                                              )
                                                            }}
                                                            getOptionLabel={(option: any) => `${option.ArticleName}`}
                                                            renderOption={(props, option, { inputValue }) => {
                                                              const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                                                              const nameParts = parse(option.ArticleName, nameMatches);
                                                              const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                                                              const codeParts = parse(option.ArticleCode, codeMatches);
                                                              return (
                                                                <Box component='li' sx={{ display: 'flex' }} {...props} key={option?.ArticleCode}>
                                                                  <li style={{ flexGrow: 1 }}>
                                                                    <div>
                                                                      {nameParts.map((part: any, index: number) => (
                                                                        <span key={index} style={{ fontWeight: part.highlight ? 700 : 400, color: part.highlight ? theme.palette.primary.main : 'inherit' }}>
                                                                          {part.text.toLowerCase()}
                                                                        </span>
                                                                      ))}
                                                                    </div>
                                                                  </li>
                                                                  <li>
                                                                    <div>
                                                                      {codeParts.map((part: any, index: number) => (
                                                                        <span key={index} style={{ fontWeight: part.highlight ? 700 : 400, color: part.highlight ? theme.palette.primary.main : 'inherit' }}>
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
                                                      {
                                                        row?.itemCode && enableWarrantyDate && (
                                                          <Stack direction={'row'} alignItems={'center'} spacing={1}>
                                                            <Button
                                                              variant='text'
                                                              size='small'
                                                              color='primary'
                                                              sx={{ alignSelf: 'center', mt: 1, ml: 2 }}
                                                              onClick={() => {
                                                                handleWarantyModalOpen(row?.id, row?.warrantyEndDate ? row?.warrantyEndDate : undefined)
                                                              }}
                                                            >
                                                              {
                                                                row?.warrantyEndDate ? `waranty end date - ${row?.warrantyEndDate}` : 'Add waranty end Date'
                                                              }
                                                            </Button>
                                                            {
                                                              row?.warrantyEndDate && (
                                                                <Tooltip title="Clear selected waranty end date">
                                                                  <IconButton onClick={() => handleClearWarantyEndDate(row?.id)}>
                                                                    <Close />
                                                                  </IconButton>
                                                                </Tooltip>
                                                              )
                                                            }
                                                          </Stack>
                                                        )
                                                      }
                                                    </Box>

                                                    {/* Qty and stock info */}

                                                    {/* <Typography variant='caption' fontWeight={'bold'}>Qty</Typography> */}
                                                    {row?.isMeterReading ? (
                                                      <Stack spacing={1} sx={{ my: 0.5 }}>
                                                        <TextField
                                                          name={`previousReading_${row.id}`}
                                                          label="Previous Reading"
                                                          type="number"
                                                          size="small"
                                                          value={row?.previousReading ?? ''}
                                                          InputProps={{ readOnly: !row?.itemCode }}
                                                          InputLabelProps={{ shrink: true }}
                                                          onChange={(e) => {
                                                            handleMeterReadingChange(row.id, 'previousReading', e.target.value);
                                                          }}
                                                          inputProps={{ min: 0 }}
                                                          fullWidth
                                                        />
                                                        <TextField
                                                          name={`currentReading_${row.id}`}
                                                          label="Current Reading"
                                                          type="number"
                                                          size="small"
                                                          value={row?.currentReading ?? ''}
                                                          InputProps={{ readOnly: !row?.itemCode }}
                                                          InputLabelProps={{ shrink: true }}
                                                          onChange={(e) => {
                                                            handleMeterReadingChange(row.id, 'currentReading', e.target.value);
                                                          }}
                                                          inputProps={{ min: 0 }}
                                                          error={Boolean(row?.currentReading !== undefined && row?.currentReading !== '' && row?.previousReading !== undefined && row?.previousReading !== '' && Number(row?.currentReading) < Number(row?.previousReading))}
                                                          helperText={Boolean(row?.currentReading !== undefined && row?.currentReading !== '' && row?.previousReading !== undefined && row?.previousReading !== '' && Number(row?.currentReading) < Number(row?.previousReading)) ? 'Current reading is less than previous reading' : undefined}
                                                          fullWidth
                                                        />
                                                        <TextField
                                                          name={`Qty`}
                                                          label="Qty (Difference)"
                                                          value={row?.Qty ?? '0'}
                                                          size="small"
                                                          InputProps={{ readOnly: true }}
                                                          InputLabelProps={{ shrink: true }}
                                                          disabled
                                                          fullWidth
                                                        />
                                                      </Stack>
                                                    ) : (
                                                      allowUomBasedQtyEntry && ((mode === "EDIT" || mode === "REFERENCE") ? (row?.uomQty && row?.uomQty?.length > 0) || !row?.lineitemCodeToEdit : true) && row?.uoms && Array.isArray(row?.uoms) && row?.uoms?.length > 0 ? (
                                                        <Stack spacing={1} sx={{ py: .5, }}>
                                                          {
                                                            row.uoms.map((uom: any, index: number) => {
                                                              const existingUomQty = row?.uomQty?.find((uq) => uq.uomCode === uom?.value)
                                                              return (
                                                                <>
                                                                  <UomBasedQty
                                                                    key={uom?.value + index}
                                                                    uomCode={uom?.value}
                                                                    uomDesc={uom?.description}
                                                                    rowId={row.id}
                                                                    onQtyChange={handleUomBasedQtyEntry}
                                                                    initialQty={existingUomQty ? existingUomQty.quantity : undefined}
                                                                  />
                                                                  {
                                                                    index < (row?.uoms?.length as number - 1) &&
                                                                    <Divider orientation="vertical" flexItem />
                                                                  }
                                                                </>
                                                              )
                                                            })
                                                          }
                                                        </Stack>
                                                      ) :
                                                        (
                                                          <TextField
                                                            name={`Qty`}
                                                            label='Qty'
                                                            onChange={(e) => {
                                                              const value = e.target.value;
                                                              const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                                              if (sanitizedValue === '') {
                                                                handleRowChange(
                                                                  row.id,
                                                                  'Qty',
                                                                  ''
                                                                );
                                                                return;
                                                              }
                                                              handleRowChange(
                                                                row.id,
                                                                'Qty',
                                                                ((mode === 'REFERENCE' || (row?.referencedLineitem)) && disableQtyReductionOnReference && row?.baseReferenceQty && Number(sanitizedValue) < row?.baseReferenceQty)
                                                                  ? String(row?.Qty)
                                                                  : referredQtyRule === 'Exceed'
                                                                    ? sanitizedValue
                                                                    : !row?.maxQty
                                                                      ? sanitizedValue
                                                                      : Number(sanitizedValue) > row?.maxQty
                                                                        ? String(row?.maxQty)
                                                                        : sanitizedValue
                                                              );
                                                            }}
                                                            value={row?.Qty}
                                                            type="number"
                                                            InputProps={{ readOnly: !row?.itemCode }}
                                                            inputProps={{ max: referredQtyRule === 'Exceed' ? Number.MAX_SAFE_INTEGER : row.maxQty ? row.maxQty : undefined, min: (mode === 'REFERENCE' || row.referencedLineitem) && disableQtyReductionOnReference ? row?.baseReferenceQty : undefined }}
                                                          />
                                                        )
                                                    )}
                                                    {(multipleItemDetailsLoading && stockBalanceViewOption !== 'NotApplicable' && sourceStore) && (itemsAreFromReference ? true : (item?.rowId === row?.id))
                                                      ? <Skeleton variant='text' width={'100%'} animation="wave" />
                                                      : (
                                                        row?.uomDesc && (typeof getBalanceOnSourceStore(row?.itemCode as string, row?.uomCode, Number(row?.qtyToEdit)) === 'number') && stockBalanceViewOption !== 'NotApplicable' && (enableSourceStore || enableDestinationStore) ? (
                                                          <Stack direction={'row'} alignItems={'center'} spacing={1}>
                                                            <Typography sx={{ ml: 1, color: (Number(row?.Qty) > Number(getBalanceOnSourceStore(row?.itemCode as string, row?.uomCode, Number(row?.qtyToEdit))) && enableSourceStore) ? theme.palette.error.main : '' }} variant="caption">
                                                              {` Stock on Hand${row?.serialData?.some((serialData: any) => serialData?.selectedBatchBalance)
                                                                ? row?.serialData?.reduce((acc: any, cv: any) => acc + cv?.selectedBatchBalance, 0)
                                                                : `${getBalanceOnSourceStore(row?.itemCode as string, row?.uomCode, Number(row?.qtyToEdit))}`
                                                                }
                                                            ${row.uomDesc}`}
                                                            </Typography>
                                                            <Typography variant='caption' sx={{ ml: 1, display: 'flex', alignItems: 'center', gap: .5, color: theme.palette.primary.main }}>
                                                              <StoreIcon sx={{ fontSize: '1rem' }} fontSize='small' color='primary' />
                                                              <span>{enableSourceStore ? sourceStore?.remark : destinationStore?.remark}</span>
                                                            </Typography>
                                                          </Stack>
                                                        ) : null
                                                      )}


                                                    {/* UOM */}
                                                    {enableUomConversion && !allowUomBasedQtyEntry && (
                                                      <>
                                                        {!row?.uomDesc ? (
                                                          (multipleItemDetailsLoading && enableUomConversion && !allowUomBasedQtyEntry && item?.rowId === row?.id)
                                                            ? <Skeleton variant='text' width={'100%'} animation="wave" />
                                                            : (
                                                              <Autocomplete
                                                                defaultValue={row?.uoms?.find((uom) => uom?.value === row?.uomCode)}
                                                                disableClearable
                                                                onChange={(e, newValue: any) => {
                                                                  const itemValue = row?.defaultPrice ? (Number(row?.defaultPrice) * newValue?.conversionFactor) : row?.unitAmnt
                                                                  const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + row?.taxValue / 100)) || 0 : Number(itemValue) || 0
                                                                  const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? ((Number(itemValue)) / (1 + (row?.taxValue / 100))) * Number(row?.Qty) : Number(itemValue) * Number(row?.Qty)
                                                                  const taxAmount = valueType === 'NotApplicable' ? 0 :
                                                                    valueIsTaxInclusive ?
                                                                      ((Number(itemValue)) / (1 + (row?.taxValue / 100)) * (row?.taxValue / 100)) * Number(row?.Qty)
                                                                      :
                                                                      ((row?.taxValue / 100) * (Number(itemValue))) * Number(row?.Qty)
                                                                  setRowItemDetail(
                                                                    row?.id,
                                                                    { name: 'uomCode', value: newValue?.value },
                                                                    { name: 'uomDesc', value: newValue?.description },
                                                                    { name: 'conversionFactor', value: newValue?.conversionFactor },
                                                                    { name: 'unitAmnt', value: Number(itemValue).toFixed(Number(roundDigitUnitPrice || 5)) },
                                                                    { name: 'unitPrice', value: calculatedUnitPrice.toFixed(Number(roundDigitUnitPrice || 5)) },
                                                                    { name: 'totalAmount', value: totalAmount.toFixed(Number(roundDigitUnitPrice || 5)) },
                                                                    { name: 'taxAmount', value: taxAmount.toFixed(Number(roundDigitUnitPrice || 5)) },
                                                                  )
                                                                }}
                                                                disabled={(Boolean(row?.uomCode) && row.conversionUomCodes?.length === 0) || !row?.itemCode}
                                                                options={row?.uoms || []}
                                                                getOptionLabel={(option: any) => option?.description}
                                                                renderInput={(params) => <TextField {...params} placeholder='unit of measurement' label='UOM' />}
                                                                popupIcon={null}
                                                                renderOption={(props, option, { inputValue }) => {
                                                                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                                                  const descriptionParts = parse(option.description, descriptionMatches);
                                                                  return (
                                                                    <Box component='li' sx={{ display: "flex" }} {...props}>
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
                                                        ) : (
                                                          <Stack spacing={.5}>
                                                            <Typography variant='body2' sx={{ cursor: 'pointer' }}
                                                              onClick={() => {
                                                                if (itemsAreFromReference) { return; }
                                                                if (mode === 'EDIT') {
                                                                  if (row?.conversionUomCodes?.length === 0) {
                                                                    const item = documentSettings?.article?.find((a: any) => a?.ArticleCode === row?.itemCode)
                                                                    setItem({ ...item, rowId: row.id, source: 'uomOnEdit' })
                                                                  }
                                                                }
                                                                setRowItemDetail(row?.id, { name: 'uomDesc', value: '' })
                                                              }}
                                                            >
                                                              {`UOM - ${row.uomDesc}`}
                                                            </Typography>
                                                            {row?.conversionUomCodes?.length > 1 && (
                                                              <Typography variant='caption' sx={{ color: theme.palette.primary.main }}>
                                                                Other Units of measurments are available for selection
                                                              </Typography>
                                                            )}
                                                          </Stack>
                                                        )}
                                                      </>
                                                    )}

                                                    {/* Tax */}
                                                    {enableFlexibleTax && (
                                                      <>
                                                        {/* <Typography variant='caption' fontWeight={'bold'}>Tax</Typography> */}
                                                        {!row?.taxDescription ? (
                                                          (itemInfoLoading && enableFlexibleTax)
                                                            ? <Skeleton variant='text' width={'100%'} animation="wave" />
                                                            : (
                                                              <Autocomplete
                                                                loading={itemInfoLoading}
                                                                defaultValue={itemInfo?.tax_by_catagory?.find((tax: any) => tax?.code === row?.taxId)}
                                                                disableClearable
                                                                onChange={(e, newValue: any) => {
                                                                  const itemTaxValue = newValue?.amount
                                                                  const itemValue = Number(row?.unitAmnt)
                                                                  const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + itemTaxValue / 100)) || 0 : Number(itemValue) || 0
                                                                  const totalAmount = valueType === 'NotApplicable' ? 0 : calculatedUnitPrice * Number(row?.Qty)
                                                                  const taxAmount = valueType === 'NotApplicable' ? 0 : calculatedUnitPrice * (itemTaxValue / 100) * Number(row?.Qty)
                                                                  setRowItemDetail(
                                                                    row?.id,
                                                                    { name: 'taxValue', value: newValue?.amount },
                                                                    { name: 'taxDescription', value: newValue?.description },
                                                                    { name: 'taxId', value: newValue?.code },
                                                                    { name: 'unitPrice', value: calculatedUnitPrice },
                                                                    { name: 'totalAmount', value: totalAmount },
                                                                    { name: 'taxAmount', value: taxAmount },
                                                                  )
                                                                }}
                                                                options={itemInfo ? itemInfo?.tax_by_catagory : []}
                                                                getOptionLabel={(option: any) => option?.description}
                                                                renderInput={(params) => <TextField {...params} placeholder='Tax' label="Tax" />}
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
                                                        ) : (
                                                          <Typography variant='body2' sx={{ cursor: 'pointer' }} onClick={() => { if (itemsAreFromReference) { return; } setRowItemDetail(row?.id, { name: 'taxDescription', value: '' }) }}>
                                                            {`Tax - ${row.taxDescription}`}
                                                          </Typography>
                                                        )}
                                                      </>
                                                    )}

                                                    {/* Unit Amount (direct input on mobile) */}
                                                    {valueType !== 'NotApplicable' && (
                                                      <TextField
                                                        name={'unitAmnt'}
                                                        label="Unit Amt"
                                                        onChange={(e) => { handleRowChange(row.id, 'unitAmnt', e.target.value) }}
                                                        value={row?.unitAmnt}
                                                        type="number"
                                                        inputProps={{ min: 0 }}
                                                        InputProps={{ readOnly: (valueRule === 'Fixed' ? !(userHasPriceUpdatePrevilage || userHasDiscountOnLineitemPrevillage || userHasAdditionOnLineitemPrevillage) : false) || (itemsAreFromReference && referredPriceRule === 'Fixed') }}
                                                      />
                                                    )}
                                                    {/* Totals and Remove */}
                                                    <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                                                      {valueType !== 'NotApplicable' && (
                                                        <Typography variant="body2" fontWeight={'bold'}>
                                                          {
                                                            `Total - ${new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format((row?.totalAmount as number || 0) + (row?.taxAmount || 0))}`
                                                          }
                                                        </Typography>
                                                      )}
                                                      <Tooltip title={onlyOneItemLeft ? "" : "Remove"} arrow={false} placement="right-end">
                                                        <IconButton onClick={() => { handleLineItemRemove(row?.id, false) }} size='large'>
                                                          <DoDisturbOnOutlinedIcon color="error" fontSize="small" />
                                                        </IconButton>
                                                      </Tooltip>
                                                    </Stack>

                                                  </Stack>
                                                </Collapse>
                                              </Stack>
                                            </Box>
                                          ))}
                                        </Stack>
                                      ) : (
                                        <TableContainer>
                                          <Table size="small">
                                            <TableHead>
                                              <StyledTableRow>
                                                <StyledTableCell
                                                  sx={{ width: ((enableUomConversion && !allowUomBasedQtyEntry) || enableFlexibleTax || valueType !== 'NotApplicable') ? '25%' : '50%' }}
                                                >
                                                  Item Details
                                                </StyledTableCell>
                                                <StyledTableCell
                                                  sx={{ width: allowUomBasedQtyEntry ? '30%' : (lineItemRows?.some((row) => row?.isMeterReading) ? '18%' : '15%') }}
                                                >
                                                  Qty
                                                </StyledTableCell>
                                                {
                                                  enableUomConversion && !allowUomBasedQtyEntry && (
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
                                                      sx={{ width: '15%' }}
                                                    >
                                                      Tax
                                                    </StyledTableCell>
                                                  )
                                                }
                                                {
                                                  valueType !== 'NotApplicable' && (
                                                    <StyledTableCell
                                                      sx={{ width: '15%' }}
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
                                                          title={`The values being entered are ${valueIsTaxInclusive ? 'Including' : 'Excluding'} tax`}
                                                        >
                                                          <HelpIcon
                                                            fontSize='small'
                                                            sx={{ fontSize: '1rem' }}
                                                          />
                                                        </Tooltip>
                                                      </Stack>
                                                    </StyledTableCell>
                                                  )
                                                }
                                                {
                                                  valueType !== 'NotApplicable' && hideVatColumn && (
                                                    <StyledTableCell
                                                      sx={{ width: '25%' }}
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
                                                          Total Amt
                                                        </Typography>
                                                      </Stack>
                                                    </StyledTableCell>
                                                  )
                                                }

                                                {
                                                  valueType !== 'NotApplicable' && !hideVatColumn && (
                                                    <StyledTableCell
                                                      align="center"
                                                      sx={{ width: '10%' }}
                                                    >
                                                      Tax Amt
                                                    </StyledTableCell>
                                                  )
                                                }
                                                {
                                                  valueType !== 'NotApplicable' && !hideVatColumn && (
                                                    <StyledTableCell
                                                      align="right"
                                                      sx={{ width: '15%' }}
                                                    >
                                                      Total
                                                    </StyledTableCell>
                                                  )
                                                }
                                                <StyledTableCell />
                                              </StyledTableRow>
                                            </TableHead>
                                            <TableBody>
                                              {
                                                lineItemRows?.map((row) => (
                                                  <StyledTableRow key={row?.id}>
                                                    <StyledTableCell>
                                                      <>
                                                        {
                                                          row?.itemCode ?
                                                            (
                                                              <>
                                                                {
                                                                  getDetailOfItem(row?.itemCode)?.isLoading && !itemsAreFromReference ?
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
                                                                                width={'100%'}
                                                                                src={row?.imageUrl?.at(0)?.url || ''}
                                                                                style={{ objectFit: 'contain' }}
                                                                                onError={(e) => {
                                                                                  e.currentTarget.src = '/fallbackPic.svg'
                                                                                }}
                                                                                onClick={() => {
                                                                                  if (Array.isArray(row?.imageUrl) && row?.imageUrl.length > 0) {
                                                                                    handleImagePreview(row)

                                                                                  }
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
                                                                          {
                                                                            (!itemsAreFromReference || (itemsAreFromReference && onlyOneItemLeft)) && (
                                                                              <Tooltip title="Clear">
                                                                                <IconButton
                                                                                  onClick={() => {
                                                                                    setItem(null)
                                                                                    setItemInputValue('')
                                                                                    handleClearSerialData(row.id)
                                                                                    resetRow(row.id)
                                                                                  }}
                                                                                  size='small'
                                                                                >
                                                                                  <CloseIcon
                                                                                    color='error'
                                                                                    fontSize="small" />
                                                                                </IconButton>
                                                                              </Tooltip>
                                                                            )
                                                                          }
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

                                                                          <Stack direction={'row'} alignItems={'center'} spacing={1}>
                                                                            {
                                                                              // enableSerialNumber && (mode !== 'EDIT' ? (Array.isArray(getDetailOfItem(row?.itemCode)?.serial_definition) && getDetailOfItem(row?.itemCode)?.serial_definition?.length > 0) : row?.serialData && row?.serialData?.length > 0) 
                                                                              enableSerialNumber &&
                                                                              ((row?.serialDefs && row?.serialDefs?.length > 0) || (getDetailOfItem(row?.itemCode)?.serial_definition && getDetailOfItem(row?.itemCode)?.serial_definition?.length > 0))
                                                                              && (
                                                                                <Tooltip
                                                                                  title="Manage Batch"
                                                                                >
                                                                                  <IconButton
                                                                                    aria-describedby={serialSelectionId}
                                                                                    onClick={(e) => {
                                                                                      handleOpenBatchControl(
                                                                                        row?.id,
                                                                                        row?.itemCode,
                                                                                        row?.description,
                                                                                        row?.serialDefs && row?.serialDefs?.length > 0 ? row?.serialDefs : getDetailOfItem(row?.itemCode)?.serial_definition,
                                                                                        getDetailOfItem(row?.itemCode)?.life_time
                                                                                      )
                                                                                    }}
                                                                                    size='small'
                                                                                  >
                                                                                    <BatchPredictionIcon color='primary' fontSize='small' />
                                                                                  </IconButton>
                                                                                </Tooltip>
                                                                              )
                                                                            }
                                                                            {
                                                                              ((row?.setInfo && row?.setInfo?.variantItems?.length > 0) || associatedProductsMandatory) && (
                                                                                <Tooltip
                                                                                  title="Choose Variation items for this set"
                                                                                >
                                                                                  <IconButton
                                                                                    aria-describedby={'set-variation-id'}
                                                                                    size='small'
                                                                                    onClick={() => {
                                                                                      setOpenSetVariationItems(true)
                                                                                      setSelectedSetLineitem(row?.id)
                                                                                      if (row?.setInfo) {
                                                                                        setSelectedLineItemVariants(row?.setInfo?.variantItems)
                                                                                      }
                                                                                    }}
                                                                                  >
                                                                                    <GroupWork color='primary' fontSize='small' />
                                                                                  </IconButton>
                                                                                </Tooltip>
                                                                              )
                                                                            }
                                                                            {
                                                                              Array.isArray(row?.itemSubs) && row?.itemSubs?.length > 0 && enableItemSubstitution
                                                                              && (
                                                                                <Tooltip
                                                                                  title="Choose items that could substitute this item"
                                                                                >
                                                                                  <IconButton
                                                                                    aria-describedby={'item-substitute-id'}
                                                                                    size='small'
                                                                                    onClick={() => {
                                                                                      setOpenSubstituteItems(true)
                                                                                      setSelectedSubstituteLineitem(row?.id)
                                                                                      if (row?.itemSubs) {
                                                                                        setSelectedLineitemSubstitute(row?.itemSubs)
                                                                                      }
                                                                                    }}
                                                                                  >
                                                                                    <SwapVerticalCircle color='primary' fontSize='small' />
                                                                                  </IconButton>
                                                                                </Tooltip>
                                                                              )
                                                                            }
                                                                          </Stack>
                                                                        </Stack>
                                                                        {
                                                                          selectedSetVariants?.find(selected => row?.id === selected.lineItemId) && (
                                                                            <Stack>

                                                                              {
                                                                                selectedSetVariants?.find(selected => row?.id === selected.lineItemId)?.variantData?.map((setVar) => (
                                                                                  <Typography sx={{ mt: 1, color: '#0D94CF' }} variant='body2' key={setVar.groupId}>
                                                                                    {
                                                                                      `${setVar?.groupDescription} - ${setVar?.itemName}`
                                                                                    }
                                                                                  </Typography>
                                                                                ))
                                                                              }
                                                                            </Stack>
                                                                          )
                                                                        }
                                                                        {
                                                                          !selectedSetVariants?.find(selected => row?.id === selected.lineItemId) && row?.setInfo && row?.setInfo?.variantItems?.length > 0 && (
                                                                            <Typography color={(theme) => theme.palette.warning.main} sx={{ mt: 1 }}>
                                                                              Warning! Variant item is not selected for this set
                                                                            </Typography>
                                                                          )
                                                                        }
                                                                        {
                                                                          row.productBaseFormulation && (
                                                                            <Tooltip title="Configure Formulation" sx={{ alignSelf: 'flex-end', mt: .5 }}>
                                                                              <IconButton
                                                                                size='small'
                                                                                onClick={() => {
                                                                                  setLineitemRowForFormulationDetail({
                                                                                    id: row?.id,
                                                                                    formulationItems: row?.productBaseFormulation?.consumptions as IFormulationItems[],
                                                                                    adjustedFormulationItems: row?.adjustedFormulationItems

                                                                                  })
                                                                                  setOpenFormulationConfig(true)
                                                                                }}
                                                                                color={row?.adjustedFormulationItems ? 'primary' : 'inherit'}
                                                                              >
                                                                                {
                                                                                  row?.adjustedFormulationItems ? <PlaylistAddCheck /> : <PlaylistAdd />
                                                                                }
                                                                              </IconButton>
                                                                            </Tooltip>
                                                                          )
                                                                        }
                                                                        {
                                                                          Array.isArray(row?.serialData) && row?.serialData?.length > 0 && (
                                                                            <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                                                                              <Typography sx={{ mt: 1, color: '#0D94CF' }} variant='body2'>
                                                                                {
                                                                                  `Serial Number - ${row?.serialData?.map((s: any) => s?.serialNumber).join(',')}`
                                                                                }
                                                                              </Typography>

                                                                              {
                                                                                !row?.referencedLineitem
                                                                                &&
                                                                                (<Tooltip title="clear serial data">
                                                                                  <IconButton
                                                                                    size='small'
                                                                                    onClick={() => handleClearSerialData(row?.id)}
                                                                                  >
                                                                                    <CloseIcon fontSize='small' />
                                                                                  </IconButton>
                                                                                </Tooltip>)
                                                                              }
                                                                            </Stack>
                                                                          )
                                                                        }
                                                                      </Stack>
                                                                    )
                                                                }
                                                              </>
                                                            ) :
                                                            (
                                                              <Autocomplete
                                                                sx={{ mt: 1 }}
                                                                disabled={lineItemRows?.some((row => Boolean(row?.referencedLineitem) && referredQtyRule !== 'Exceed')) || fixedDirectItemSelection}
                                                                disableClearable
                                                                options={documentSettings ? removeDuplicates(documentSettings['article']) : []}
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
                                                                  setItem({ ...newValue, rowId: row.id, source: 'fromAutoComplete' })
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
                                                                    <Box component='li' sx={{ display: "flex" }} {...props} key={option?.ArticleCode}>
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
                                                        {
                                                          row?.itemCode && enableWarrantyDate && (
                                                            <Button
                                                              variant='text'
                                                              size='small'
                                                              color='primary'
                                                              sx={{ alignSelf: 'center', mt: 1, ml: 2 }}
                                                              onClick={() => {
                                                                handleWarantyModalOpen(row?.id, row?.warrantyEndDate ? row?.warrantyEndDate : undefined)
                                                              }}

                                                            >
                                                              {
                                                                row?.warrantyEndDate ? `waranty end date - ${row?.warrantyEndDate}` : 'Add waranty end Date'
                                                              }
                                                            </Button>
                                                          )
                                                        }
                                                      </>

                                                    </StyledTableCell>
                                                    <StyledTableCell >
                                                      {
                                                        allowUomBasedQtyEntry && ((mode === "EDIT" || mode === "REFERENCE") ? (row?.uomQty && row?.uomQty?.length > 0) || !row?.lineitemCodeToEdit : true) && row?.uoms && Array.isArray(row?.uoms) && row?.uoms?.length > 0 ? (
                                                          <Stack direction={'row'} alignItems={'center'} spacing={1} sx={{ py: .5, }}>
                                                            {
                                                              row.uoms.map((uom: any, index: number) => {
                                                                const existingUomQty = row?.uomQty?.find((uq) => uq.uomCode === uom?.value)
                                                                return (
                                                                  <>
                                                                    <UomBasedQty
                                                                      key={uom?.value + index}
                                                                      uomCode={uom?.value}
                                                                      uomDesc={uom?.description}
                                                                      rowId={row.id}
                                                                      onQtyChange={handleUomBasedQtyEntry}
                                                                      initialQty={existingUomQty ? existingUomQty.quantity : undefined}
                                                                    />
                                                                    {
                                                                      index < (row?.uoms?.length as number - 1) &&
                                                                      <Divider orientation="vertical" flexItem />
                                                                    }
                                                                  </>
                                                                )
                                                              })
                                                            }
                                                          </Stack>
                                                        ) : row?.isMeterReading ? (
                                                          <Box
                                                            sx={{
                                                              display: 'flex',
                                                              flexDirection: 'column',
                                                              gap: 0.75,
                                                              p: 1,
                                                              borderRadius: '8px',
                                                              backgroundColor: '#f8fafc',
                                                              border: '1px solid #e2e8f0',
                                                              minWidth: 140,
                                                            }}
                                                          >
                                                            {/* Previous Reading */}
                                                            <Box>
                                                              <Typography
                                                                variant="caption"
                                                                sx={{
                                                                  display: 'block',
                                                                  fontSize: 10,
                                                                  fontWeight: 600,
                                                                  textTransform: 'uppercase',
                                                                  letterSpacing: 0.5,
                                                                  color: '#64748b',
                                                                  mb: 0.25,
                                                                }}
                                                              >
                                                                Previous Reading
                                                              </Typography>
                                                              <InputBase
                                                                name={`previousReading_${row.id}`}
                                                                value={row?.previousReading ?? ''}
                                                                disabled={!row?.itemCode}
                                                                type="number"
                                                                placeholder="0"
                                                                onChange={(e) => handleMeterReadingChange(row.id, 'previousReading', e.target.value)}
                                                                inputProps={{ min: 0 }}
                                                                sx={{
                                                                  width: '100%',
                                                                  height: 30,
                                                                  px: 1,
                                                                  fontSize: 13,
                                                                  fontWeight: 500,
                                                                  backgroundColor: '#ffffff',
                                                                  borderRadius: '6px',
                                                                  border: '1px solid #cbd5e1',
                                                                  transition: 'all 0.15s ease',
                                                                  '&:hover': {
                                                                    borderColor: '#94a3b8',
                                                                  },
                                                                  '&.Mui-focused': {
                                                                    borderColor: theme.palette.primary.main,
                                                                    boxShadow: `0 0 0 2px ${theme.palette.primary.main}25`,
                                                                  },
                                                                  '&.Mui-disabled': {
                                                                    backgroundColor: '#f1f5f9',
                                                                    color: '#94a3b8',
                                                                  },
                                                                }}
                                                              />
                                                            </Box>

                                                            {/* Current Reading */}
                                                            <Box>
                                                              <Typography
                                                                variant="caption"
                                                                sx={{
                                                                  display: 'block',
                                                                  fontSize: 10,
                                                                  fontWeight: 600,
                                                                  textTransform: 'uppercase',
                                                                  letterSpacing: 0.5,
                                                                  color: '#64748b',
                                                                  mb: 0.25,
                                                                }}
                                                              >
                                                                Current Reading
                                                              </Typography>
                                                              <InputBase
                                                                name={`currentReading_${row.id}`}
                                                                value={row?.currentReading ?? ''}
                                                                disabled={!row?.itemCode}
                                                                type="number"
                                                                placeholder="0"
                                                                onChange={(e) => handleMeterReadingChange(row.id, 'currentReading', e.target.value)}
                                                                inputProps={{ min: 0 }}
                                                                sx={{
                                                                  width: '100%',
                                                                  height: 30,
                                                                  px: 1,
                                                                  fontSize: 13,
                                                                  fontWeight: 500,
                                                                  backgroundColor: '#ffffff',
                                                                  borderRadius: '6px',
                                                                  border: '1px solid',
                                                                  borderColor: (row?.currentReading !== undefined && row?.currentReading !== '' && row?.previousReading !== undefined && row?.previousReading !== '' && Number(row?.currentReading) < Number(row?.previousReading))
                                                                    ? 'error.main'
                                                                    : '#cbd5e1',
                                                                  transition: 'all 0.15s ease',
                                                                  '&:hover': {
                                                                    borderColor: (row?.currentReading !== undefined && row?.currentReading !== '' && row?.previousReading !== undefined && row?.previousReading !== '' && Number(row?.currentReading) < Number(row?.previousReading))
                                                                      ? 'error.main'
                                                                      : '#94a3b8',
                                                                  },
                                                                  '&.Mui-focused': {
                                                                    borderColor: (row?.currentReading !== undefined && row?.currentReading !== '' && row?.previousReading !== undefined && row?.previousReading !== '' && Number(row?.currentReading) < Number(row?.previousReading))
                                                                      ? 'error.main'
                                                                      : theme.palette.primary.main,
                                                                    boxShadow: (row?.currentReading !== undefined && row?.currentReading !== '' && row?.previousReading !== undefined && row?.previousReading !== '' && Number(row?.currentReading) < Number(row?.previousReading))
                                                                      ? '0 0 0 2px rgba(211, 47, 47, 0.2)'
                                                                      : `0 0 0 2px ${theme.palette.primary.main}25`,
                                                                  },
                                                                  '&.Mui-disabled': {
                                                                    backgroundColor: '#f1f5f9',
                                                                    color: '#94a3b8',
                                                                  },
                                                                }}
                                                              />
                                                            </Box>

                                                            {/* Difference Result Box */}
                                                            <Box
                                                              sx={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'space-between',
                                                                px: 1,
                                                                py: 0.5,
                                                                mt: 0.25,
                                                                borderRadius: '6px',
                                                                backgroundColor: Number(row?.Qty) > 0 ? `${theme.palette.primary.main}12` : '#ffffff',
                                                                border: '1px solid',
                                                                borderColor: Number(row?.Qty) > 0 ? `${theme.palette.primary.main}30` : '#e2e8f0',
                                                                transition: 'all 0.2s ease',
                                                              }}
                                                            >
                                                              <Typography sx={{ fontSize: 11, fontWeight: 600, color: 'text.secondary' }}>
                                                                Qty (Diff)
                                                              </Typography>
                                                              <Typography
                                                                sx={{
                                                                  fontSize: 13,
                                                                  fontWeight: 700,
                                                                  color: Number(row?.Qty) > 0 ? theme.palette.primary.main : 'text.primary',
                                                                }}
                                                              >
                                                                {row?.Qty || '0'}
                                                              </Typography>
                                                            </Box>

                                                            {/* Error warning if current < previous */}
                                                            {Boolean(row?.currentReading !== undefined && row?.currentReading !== '' && row?.previousReading !== undefined && row?.previousReading !== '' && Number(row?.currentReading) < Number(row?.previousReading)) && (
                                                              <Typography
                                                                variant="caption"
                                                                sx={{
                                                                  color: 'error.main',
                                                                  fontSize: 10,
                                                                  fontWeight: 600,
                                                                  textAlign: 'center',
                                                                  lineHeight: 1.2,
                                                                }}
                                                              >
                                                                Current &lt; Previous Reading
                                                              </Typography>
                                                            )}
                                                          </Box>
                                                        ) :
                                                          (
                                                            <TableTextField
                                                              name={`Qty`}
                                                              onChange={(e) => {
                                                                const value = e.target.value;
                                                                const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                                                // If the sanitized value is an empty string, allow clearing the field
                                                                if (sanitizedValue === '') {
                                                                  handleRowChange(
                                                                    row.id,
                                                                    'Qty',
                                                                    ''
                                                                  );
                                                                  return;
                                                                }
                                                                handleRowChange(
                                                                  row.id,
                                                                  'Qty',
                                                                  ((mode === 'REFERENCE' || (row?.referencedLineitem)) && disableQtyReductionOnReference && row?.baseReferenceQty && Number(sanitizedValue) < row?.baseReferenceQty)
                                                                    ? String(row?.Qty)
                                                                    : referredQtyRule === 'Exceed'
                                                                      ? sanitizedValue
                                                                      : !row?.maxQty
                                                                        ? sanitizedValue
                                                                        : Number(sanitizedValue) > row?.maxQty
                                                                          ? String(row?.maxQty)
                                                                          : sanitizedValue
                                                                );
                                                              }}
                                                              value={row?.Qty}
                                                              type="number"
                                                              InputProps={{
                                                                readOnly: !row?.itemCode,
                                                              }}
                                                              inputProps={{
                                                                max: referredQtyRule === 'Exceed'
                                                                  ? Number.MAX_SAFE_INTEGER
                                                                  : row.maxQty
                                                                    ? row.maxQty
                                                                    : undefined,
                                                                min: (mode === 'REFERENCE' || row?.referencedLineitem)
                                                                  && disableQtyReductionOnReference
                                                                  && row?.baseReferenceQty !== undefined
                                                                  ? row?.baseReferenceQty
                                                                  : undefined,
                                                                // inputMode: 'decimal',
                                                              }}
                                                            />

                                                          )
                                                      }
                                                      {
                                                        (multipleItemDetailsLoading && stockBalanceViewOption !== 'NotApplicable' && sourceStore) && (itemsAreFromReference ? true : (item?.rowId === row?.id))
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
                                                                        color: (Number(row?.Qty) > Number(getBalanceOnSourceStore(row?.itemCode as string, row?.uomCode, Number(row?.qtyToEdit))) && enableSourceStore) ? theme.palette.error.main : ''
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
                                                                    <Typography
                                                                      variant='caption'
                                                                      sx={{
                                                                        ml: 1,
                                                                        display: 'flex', alignItems: 'center', gap: .5,
                                                                        color: theme.palette.primary.main
                                                                      }}
                                                                    >
                                                                      <StoreIcon sx={{ fontSize: '1rem' }} fontSize='small' color='primary' />
                                                                      <span>
                                                                        {
                                                                          enableSourceStore ? sourceStore?.remark : destinationStore?.remark
                                                                        }
                                                                      </span>
                                                                    </Typography>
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
                                                      enableUomConversion && !allowUomBasedQtyEntry && (
                                                        <StyledTableCell>

                                                          <>
                                                            {
                                                              !row?.uomDesc
                                                                ?
                                                                (
                                                                  <>
                                                                    {
                                                                      (multipleItemDetailsLoading && enableUomConversion && !allowUomBasedQtyEntry && item?.rowId === row?.id) ? (
                                                                        <Skeleton variant='text' width={'100%'} animation="wave" />
                                                                      ) :
                                                                        (
                                                                          <Autocomplete
                                                                            defaultValue={row?.uoms?.find((uom) => uom?.value === row?.uomCode)}
                                                                            disableClearable
                                                                            onChange={(e, newValue: any) => {
                                                                              const itemValue = row?.defaultPrice ? (Number(row?.defaultPrice) * newValue?.conversionFactor) : row?.unitAmnt
                                                                              const calculatedUnitPrice = valueIsTaxInclusive ? (Number(itemValue) / (1 + row?.taxValue / 100)) || 0 : Number(itemValue) || 0
                                                                              const totalAmount = valueType === 'NotApplicable' ? 0 : valueIsTaxInclusive ? ((Number(itemValue)) / (1 + (row?.taxValue / 100))) * Number(row?.Qty) : Number(itemValue) * Number(row?.Qty)
                                                                              const taxAmount = valueType === 'NotApplicable' ? 0 :
                                                                                valueIsTaxInclusive ?
                                                                                  ((Number(itemValue)) / (1 + (row?.taxValue / 100)) * (row?.taxValue / 100)) * Number(row?.Qty)
                                                                                  :
                                                                                  ((row?.taxValue / 100) * (Number(itemValue))) * Number(row?.Qty)

                                                                              setRowItemDetail(
                                                                                row?.id,
                                                                                {
                                                                                  name: 'uomCode',
                                                                                  value: newValue?.value,
                                                                                },
                                                                                {
                                                                                  name: 'uomDesc',
                                                                                  value: newValue?.description,
                                                                                },
                                                                                {
                                                                                  name: 'conversionFactor',
                                                                                  value: newValue?.conversionFactor,
                                                                                },
                                                                                { name: 'unitAmnt', value: itemValue },
                                                                                { name: 'unitPrice', value: calculatedUnitPrice },
                                                                                { name: 'totalAmount', value: totalAmount },
                                                                                { name: 'taxAmount', value: taxAmount },
                                                                              )
                                                                            }}
                                                                            disabled={(Boolean(row?.uomCode) && row.conversionUomCodes?.length === 0) || !row?.itemCode}
                                                                            options={
                                                                              row?.uoms || []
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
                                                                        if (itemsAreFromReference) {
                                                                          return;
                                                                        }
                                                                        if (mode === 'EDIT') {
                                                                          if (row?.conversionUomCodes?.length === 0) {
                                                                            const item = documentSettings?.article?.find((a: any) => a?.ArticleCode === row?.itemCode)
                                                                            setItem({ ...item, rowId: row.id, source: 'uomOnEdit' })
                                                                          }
                                                                        }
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
                                                                            const totalAmount = valueType === 'NotApplicable' ? 0 : calculatedUnitPrice * Number(row?.Qty)
                                                                            const taxAmount = valueType === 'NotApplicable' ? 0 :
                                                                              calculatedUnitPrice * (itemTaxValue / 100) * Number(row?.Qty)
                                                                            // :
                                                                            // (itemTaxValue/100)*(Number(itemValue)) * Number(row?.Qty)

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
                                                                      if (itemsAreFromReference && !enableFlexibleTaxOnReference) {
                                                                        return;
                                                                      }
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
                                                            ((multipleItemDetailsLoading)) && (item?.rowId === row?.id || itemsInRowWithoutRefered?.length === 1) && !itemsAreFromReference && item?.source !== 'uomOnEdit'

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
                                                                      new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format((row?.unitPrice || 0))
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
                                                                      InputProps={{ readOnly: (valueRule === 'Fixed' ? !(userHasPriceUpdatePrevilage || userHasDiscountOnLineitemPrevillage || userHasAdditionOnLineitemPrevillage) : false) || (itemsAreFromReference && referredPriceRule === 'Fixed') }}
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
                                                      valueType !== 'NotApplicable' && hideVatColumn && (
                                                        <StyledTableCell align="left">
                                                          <Typography variant="body2">
                                                            {
                                                              formatNumber(Number(row?.Qty) * Number(row?.unitPrice))
                                                            }
                                                          </Typography>
                                                        </StyledTableCell>
                                                      )
                                                    }
                                                    {
                                                      valueType !== 'NotApplicable' && !hideVatColumn && (
                                                        <StyledTableCell align="left">
                                                          <Typography variant="body2">
                                                            {`
                                                            ${formatNumber(row?.taxAmount || 0)} / [${row?.taxValue}%]
                                                            `}
                                                          </Typography>
                                                        </StyledTableCell>
                                                      )
                                                    }
                                                    {
                                                      valueType !== 'NotApplicable' && !hideVatColumn && (
                                                        <StyledTableCell align="right">
                                                          <Typography
                                                            variant="body2"
                                                            fontWeight={'bold'}
                                                          >
                                                            {
                                                              new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 })
                                                                .format(row?.totalAmount as number + (row.taxAmount || 0))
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
                                                            handleLineItemRemove(row?.id, false)
                                                          }}
                                                        >
                                                          <DoDisturbOnOutlinedIcon sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                                                        </IconButton>
                                                      </Tooltip>
                                                    </StyledTableCell>
                                                  </StyledTableRow>
                                                ))
                                              }
                                            </TableBody>
                                          </Table>
                                        </TableContainer>
                                      )
                                    )
                                }
                                <Box
                                  sx={{
                                    display: 'flex',
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    alignItems: { xs: 'flex-start', sm: 'center' },
                                    justifyContent: 'space-between',
                                    gap: { xs: 1, sm: 0 },
                                    mt: 2,
                                    color: '#212529'
                                  }}
                                >

                                  <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                    sx={{ alignSelf: { sx: 'center', sm: 'flex-start' } }}
                                  >
                                    <ButtonGroup size='large' color='inherit'>
                                      <Button
                                        onClick={handleLineItemAdd}
                                        // disable button when items are being selected from reference , when setting is enforced to be reference only or if line item table has empty (not filled) rows
                                        disabled={
                                          (maxNoOfLineitem && Number(maxNoOfLineitem?.currentValue) === lineItemRows.length) ? true : referredQtyRule === 'Exceed' ? false : onReference || fixedDirectItemSelection || emptyRowsExist || (defaultBulkView && mode !== 'EDIT')
                                        }
                                        disableRipple
                                        sx={{
                                          backgroundColor: '#f9f9fb',
                                          color: '#212529',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: .5,
                                          '&:hover': {
                                            backgroundColor: '#f9f9fb',
                                            color: '#212529',
                                          }
                                        }}
                                      >
                                        <AddIcon color="primary" fontSize="small" />
                                        <Typography variant="body2">
                                          Add New Row
                                        </Typography>
                                      </Button>
                                      {
                                        (mode === 'CREATE' || !onReference || !defaultBulkView) && (
                                          <Button
                                            disableRipple
                                            id="addRowMenuOpen"
                                            aria-controls={openAddRowMenu ? 'item-row-menu' : undefined}
                                            aria-haspopup="true"
                                            aria-expanded={openAddRowMenu ? 'true' : undefined}
                                            onClick={handleAddRowMenuClick}
                                            sx={{
                                              backgroundColor: '#f9f9fb',
                                              color: '#212529',
                                              display: 'flex',
                                              alignItems: 'center',
                                              gap: .5,
                                              '&:hover': {
                                                backgroundColor: '#f9f9fb',
                                                color: '#212529',
                                              }
                                            }}
                                            size='small'
                                          >
                                            <ArrowDropDownIcon fontSize='small' />
                                          </Button>
                                        )
                                      }
                                    </ButtonGroup>
                                    {
                                      enableShipmentDetail && documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'Assign Shipment') && (
                                        <Button
                                          size="small"
                                          variant={storeAssignments.length > 0 ? "contained" : "text"}
                                          color={storeAssignments.length > 0 ? "success" : "primary"}
                                          endIcon={<LocalShipping fontSize="small" />}
                                          onClick={handleDeliveryDetailsOpen}
                                          disabled={lineItemRows.filter(row => row.itemCode).length === 0}
                                          sx={{
                                            position: 'relative',
                                            ...(storeAssignments.length > 0 && {
                                              '&::after': {
                                                content: '"✓"',
                                                position: 'absolute',
                                                top: -4,
                                                right: -4,
                                                backgroundColor: theme.palette.success.main,
                                                color: 'white',
                                                borderRadius: '50%',
                                                width: 18,
                                                height: 18,
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '12px',
                                                fontWeight: 'bold',
                                              }
                                            })
                                          }}
                                        >
                                          Shipment Details
                                        </Button>
                                      )
                                    }
                                  </Stack>
                                  {
                                    valueType !== 'NotApplicable' && (
                                      <Box
                                        sx={{
                                          backgroundColor: '#f9f9fb',
                                          p: 2,
                                          width: { xs: '100%', sm: '50%' },
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: 1,
                                          borderRadius: '8px',
                                        }}
                                      >
                                        {
                                          !showOnlyGrandTotal && (
                                            <>

                                              <Box
                                                sx={{
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'space-between'
                                                }}
                                              >
                                                <Typography variant="body2">
                                                  Total
                                                </Typography>
                                                <Typography fontWeight={'bold'}>
                                                  {
                                                    new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format(subTotal)
                                                  }
                                                </Typography>
                                              </Box>
                                              <>
                                                {
                                                  discountedSubTotal > 0 && (
                                                    <Box
                                                      sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between'
                                                      }}
                                                    >
                                                      <Typography variant="body2">
                                                        Sub Total After Discount
                                                      </Typography>
                                                      <Typography fontWeight={'bold'}>
                                                        {
                                                          new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format(discountedSubTotal)
                                                        }
                                                      </Typography>
                                                    </Box>
                                                  )
                                                }
                                              </>
                                              <Box
                                                sx={{
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'space-between'
                                                }}
                                              >
                                                <Typography variant="body2">
                                                  Tax
                                                </Typography>
                                                <Typography fontWeight={'bold'}>
                                                  {
                                                    new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format(taxAmnt)
                                                  }
                                                </Typography>
                                              </Box>
                                              <Box
                                                sx={{
                                                  display: 'flex',
                                                  alignItems: 'center',
                                                  justifyContent: 'space-between'
                                                }}
                                              >
                                                <Stack
                                                  spacing={1}
                                                  alignItems={'center'}
                                                  direction={'row'}
                                                >
                                                  <Typography variant="body2">
                                                    {
                                                      `Withholding [3%]`
                                                    }
                                                  </Typography>
                                                  <Checkbox value={enableWithHolding} onChange={(e) => setEnableWithHolding(e.target.checked)} />
                                                </Stack>
                                                <Typography fontWeight={'bold'}>
                                                  {
                                                    new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format(withHoldAmnt)
                                                  }
                                                </Typography>
                                              </Box>
                                              {
                                                !disableDiscountCalculation && (
                                                  <Box
                                                    sx={{
                                                      display: 'flex',
                                                      alignItems: 'center',
                                                      justifyContent: 'space-between',
                                                      gap: 1,
                                                    }}
                                                  >
                                                    <Stack
                                                      direction={'row'}
                                                      alignItems={'center'}
                                                      spacing={1}
                                                    >
                                                      <Typography variant="body2">
                                                        {
                                                          `Discount`
                                                        }
                                                      </Typography>
                                                      <Tooltip
                                                        title={'Discount will be applied to the total amount of the document 👇'}
                                                      >
                                                        <HelpIcon
                                                          fontSize='small'
                                                          sx={{
                                                            fontSize: '1rem'
                                                          }}
                                                        />
                                                      </Tooltip>
                                                    </Stack>
                                                    <Paper
                                                      component="form"
                                                      sx={{ display: 'flex', alignItems: 'center', p: .2, }}
                                                    >
                                                      <InputBase
                                                        sx={{ ml: 1, flex: 1 }}
                                                        placeholder="Discount"
                                                        inputProps={{ 'aria-label': 'discount amount', }}
                                                        disabled={disableDiscountCalculation || (lineItemRows?.filter((lt) => lt?.itemCode).length === 0) || (total === 0)}
                                                        onChange={(e) => {
                                                          const value = e.target.value
                                                          const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                                          handleTransactionLevelDiscountChange(sanitizedValue)
                                                        }}
                                                        value={transactionLevelDiscount}
                                                      />
                                                      {
                                                        Boolean(transactionLevelDiscount) && transactionLevelDiscount !== '0' && (
                                                          <IconButton size='small' onClick={() => handleTransactionLevelDiscountChange('0')}>
                                                            <Close fontSize='small' />
                                                          </IconButton>
                                                        )
                                                      }
                                                    </Paper>
                                                    <Typography fontWeight={'bold'}>
                                                      {
                                                        new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format((Number(selectedDiscountType === 'Amount' ? transactionLevelDiscount : (Number(transactionLevelDiscount) / 100) * total)))
                                                      }
                                                    </Typography>
                                                  </Box>
                                                )
                                              }
                                            </>
                                          )
                                        }
                                        <Divider />
                                        <Box
                                          sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between'
                                          }}
                                        >
                                          <Typography fontWeight={'bold'}>
                                            {`Total (ETB)`}
                                          </Typography>
                                          <Typography fontWeight={'bold'}>
                                            {
                                              new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format(total)
                                            }
                                          </Typography>
                                        </Box>
                                        <Divider />
                                        {/* <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
          <Typography fontWeight={'bold'}>
            {`Net Payment (ETB)`}
          </Typography>
          <Typography fontWeight={'bold'}>
            {
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(total - withHoldAmnt)
            }
          </Typography>
          </Box> */}
                                      </Box>
                                    )
                                  }
                                </Box>
                                {
                                  enableItemReservation && (
                                    <Box
                                      sx={{
                                        p: 1,
                                        backgroundColor: '#f8f9f9',
                                        alignSelf: 'flex-start',
                                      }}
                                    >
                                      <FormControlLabel control={<Checkbox checked={reserveItemsInStore} onChange={(e) => {
                                        setReserveItemsInstore(e.target.checked);
                                        setItem(null);
                                      }} />} label="Reserve Inventory for this document ?" />
                                    </Box>
                                  )
                                }
                              </Box>
                            </Box>
                          )
                        }
                        <Box>
                          {/* payment methods */}
                          {
                            enablePaymentOption && (
                              <Box>
                                <Stack>
                                  <Box
                                    sx={{
                                      p: 1,
                                      backgroundColor: 'white',
                                      borderTopRightRadius: '8px',
                                      borderTopLeftRadius: '8px',
                                      borderBottom: '1px solid #e5e5e4',
                                    }}
                                  >
                                    <Typography fontWeight={'bold'} variant="subtitle1">
                                      Payment Method
                                    </Typography>
                                  </Box>
                                  <Stack
                                    spacing={1}
                                    sx={{
                                      backgroundColor: 'white',
                                      p: 1,
                                    }}
                                  >
                                    <DatePicker
                                      label="Payment Date"
                                      sx={{
                                        width: 300,
                                      }}
                                      value={paymentDate}
                                      onChange={(newValue) => setPaymentDate(newValue as Dayjs)}
                                    />
                                    {smallScreen ? (
                                      <Stack spacing={1}>
                                        {paymentRows?.map((paymentRow) => (
                                          <Box
                                            key={paymentRow.id}
                                            sx={{
                                              border: '1px solid #e5e5e4',
                                              borderRadius: 1,
                                              p: 1,
                                              backgroundColor: 'white'
                                            }}
                                          >
                                            <Stack spacing={1}>
                                              <Stack
                                                direction={'row'}
                                                alignItems={'center'}
                                                justifyContent={'space-between'}
                                                onClick={() => togglePaymentRow(paymentRow.id)}
                                                sx={{ cursor: 'pointer' }}
                                              >
                                                <Stack>
                                                  <Typography variant="body2" fontWeight={'bold'}>
                                                    {paymentRow?.description || 'Select Method'}
                                                  </Typography>
                                                </Stack>
                                                <Stack direction={'row'} alignItems={'center'} spacing={.5}>
                                                  <Typography variant="body2">
                                                    {paymentRow?.amount || ''}
                                                  </Typography>
                                                  <KeyboardArrowDown
                                                    sx={{
                                                      transform: (expandedPaymentRows[paymentRow.id] !== false) ? 'rotate(180deg)' : 'rotate(0deg)',
                                                      transition: 'transform 150ms ease'
                                                    }}
                                                  />
                                                </Stack>
                                              </Stack>
                                              <Collapse in={expandedPaymentRows[paymentRow.id] !== false} timeout="auto" unmountOnExit>
                                                <Stack spacing={1} sx={{ mt: .5 }}>
                                                  <Stack spacing={.5}>
                                                    <Typography variant="caption">Payment Method</Typography>
                                                    {paymentRow?.method ? (
                                                      <Button
                                                        variant='text'
                                                        onClick={() => handlePaymentRowChange(paymentRow.id, 'method', '')}
                                                        sx={{ justifyContent: 'flex-start' }}
                                                      >
                                                        {paymentRow?.description}
                                                      </Button>
                                                    ) : (
                                                      <Stack direction={'row'} alignItems={'center'} spacing={.5}>
                                                        <Autocomplete
                                                          value={selectedPaymentMethod}
                                                          inputValue={paymentMethodInputValue}
                                                          onInputChange={(e: any, newValue: any) => setPaymentMethodInputValue(newValue)}
                                                          onChange={(event: any, value: any) => {
                                                            setSelectedPaymentMethod(value)
                                                            setPaymentRowDetail(paymentRow.id,
                                                              {
                                                                name: 'method',
                                                                value: value?.code,
                                                              },
                                                              {
                                                                name: 'description',
                                                                value: value?.description
                                                              },
                                                              {
                                                                name: 'value',
                                                                value: value?.value || ''
                                                              }
                                                            )
                                                          }}
                                                          options={paymentMethods || []}
                                                          getOptionLabel={(option: any) => option?.description}
                                                          renderInput={(params) => <TextField {...params} size='small' />}
                                                          sx={{ width: '100%' }}
                                                        />
                                                        <IconButton
                                                          size="small"
                                                          onClick={() => {
                                                            setPaymentRowDetail(paymentRow.id,
                                                              {
                                                                name: 'method',
                                                                value: selectedPaymentMethod?.code,
                                                              },
                                                              {
                                                                name: 'description',
                                                                value: selectedPaymentMethod?.description
                                                              },
                                                              {
                                                                name: 'value',
                                                                value: selectedPaymentMethod?.value || ''
                                                              }
                                                            )
                                                          }}
                                                        >
                                                          <ArrowBack color="primary" fontSize="small" />
                                                        </IconButton>
                                                      </Stack>
                                                    )}
                                                  </Stack>
                                                  <Stack spacing={.5}>
                                                    <Typography variant="caption">Amount</Typography>
                                                    <TableTextField
                                                      fullWidth
                                                      value={paymentRow.amount}
                                                      onChange={(e) => {
                                                        const value = e.target.value
                                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                                        handlePaymentRowChange(paymentRow.id, 'amount', sanitizedValue)
                                                      }}
                                                      name="amount"
                                                      placeholder='Amount'
                                                    />
                                                  </Stack>
                                                  <Stack spacing={.5}>
                                                    <Typography variant="caption">Reference</Typography>
                                                    <TableTextField
                                                      value={paymentRow.referenceNumber}
                                                      onChange={(e) => {
                                                        const value = e.target.value
                                                        const sanitizedValue = value.replace(/[^a-zA-Z0-9]/g, '');
                                                        handlePaymentRowChange(paymentRow.id, 'referenceNumber', sanitizedValue)
                                                      }}
                                                      disabled={paymentRow.method === 'LKUP000000508'}
                                                      fullWidth
                                                      placeholder="Reference Number"
                                                      name="referenceNumber"
                                                    />
                                                  </Stack>
                                                  <Stack spacing={.5}>
                                                    <Typography variant="caption">Remark</Typography>
                                                    <TableTextField
                                                      value={paymentRow.remark}
                                                      onChange={(e) => handlePaymentRowChange(paymentRow.id, 'remark', e.target.value)}
                                                      placeholder="Remark"
                                                      name="remark"
                                                    />
                                                  </Stack>
                                                  <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                                                    {Number(paymentRow?.amount) > 0 && (paymentRow?.description?.includes('CBE') || paymentRow?.description?.includes('Tele Birr') || paymentRow?.description?.includes('Sinqe')) && (
                                                      <Tooltip title={'Verify Amount'} arrow={false} placement="bottom">
                                                        <IconButton
                                                          onClick={() => {
                                                            if (paymentRow?.description?.includes('CBE')) {
                                                              const url = `${CBE_RECEIPT_URL}?id=${paymentRow?.referenceNumber?.toUpperCase()}${paymentRow?.value?.slice(-8) || ''}`;
                                                              fetch(url)
                                                                .then(response => {
                                                                  if (response.ok) {
                                                                    return response.blob();
                                                                  }
                                                                  throw new Error('Failed to fetch PDF');
                                                                })
                                                                .then(blob => {
                                                                  const pdfUrl = URL.createObjectURL(blob);
                                                                  setReceiptUrl(pdfUrl);
                                                                  setCurrentOcrRowId(paymentRow.id);
                                                                  setReceiptModalOpen(true);
                                                                })
                                                                .catch(error => {
                                                                  toast.error('Error fetching PDF:', error);
                                                                });
                                                            }
                                                            else if (paymentRow?.description?.includes('Sinqe')) {
                                                              const url = `${SIINQEE_RECEIPT_URL}${paymentRow?.referenceNumber?.toUpperCase()}`;
                                                              fetch(url)
                                                                .then(response => {
                                                                  if (response.ok) {
                                                                    return response.blob();
                                                                  }
                                                                  throw new Error('Failed to fetch PDF');
                                                                })
                                                                .then(blob => {
                                                                  const pdfUrl = URL.createObjectURL(blob);
                                                                  setReceiptUrl(pdfUrl);
                                                                  setCurrentOcrRowId(paymentRow.id);
                                                                  setReceiptModalOpen(true);
                                                                })
                                                                .catch(error => {
                                                                  toast.error('Error fetching PDF:', error);
                                                                });
                                                            }
                                                            else if (paymentRow?.description?.includes('Tele Birr')) {
                                                              const url = TELE_BIRR_RECEIPT_URL + paymentRow?.referenceNumber?.toUpperCase();
                                                              setReceiptUrl(url);
                                                              setCurrentOcrRowId(paymentRow.id);
                                                              setIframeError(false);
                                                              setReceiptModalOpen(true);
                                                            } else if (paymentRow?.description?.includes('BOA')) {
                                                              const url = `${BOA_RECEIPT_URL}?trx=${paymentRow?.referenceNumber?.toUpperCase()}${paymentRow?.value?.slice(-8) || ''}`;
                                                              setReceiptUrl(url);
                                                              setCurrentOcrRowId(paymentRow.id);
                                                              setIframeError(false);
                                                              setReceiptModalOpen(true);
                                                            }
                                                          }}
                                                          disabled={!paymentRow?.referenceNumber}
                                                        >
                                                          <PriceCheckOutlined color="primary" />
                                                        </IconButton>
                                                      </Tooltip>
                                                    )}
                                                    {(paymentRow?.description?.includes('CBE') || paymentRow?.description?.includes('Tele Birr')) && (
                                                      <Tooltip title={'Upload Receipt'} arrow={false} placement="bottom">
                                                        <IconButton
                                                          onClick={() => handleOcrUpload(paymentRow.id)}
                                                          disabled={ocrMutation.isPending}
                                                        >
                                                          {ocrMutation.isPending && currentOcrRowId === paymentRow.id ? <CircularProgress size={20} /> : <CameraAlt color="primary" />}
                                                        </IconButton>
                                                      </Tooltip>
                                                    )}
                                                    <Tooltip title={onlyOnePaymentRowLeft ? "" : "Remove"} arrow={false} placement="bottom">
                                                      <IconButton onClick={() => { handlePaymentRowRemove(paymentRow?.id) }}>
                                                        <DoDisturbOnOutlinedIcon color="error" fontSize="small" />
                                                      </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title={"Clear"} arrow={false} placement="bottom">
                                                      <IconButton onClick={() => { resetPaymentRow(paymentRow?.id) }}>
                                                        <HighlightOffOutlinedIcon color="error" fontSize="small" />
                                                      </IconButton>
                                                    </Tooltip>
                                                  </Stack>
                                                </Stack>
                                              </Collapse>
                                            </Stack>
                                          </Box>
                                        ))}
                                      </Stack>
                                    ) : (
                                      <TableContainer
                                        sx={{
                                          background: 'white'
                                        }}
                                      >
                                        <Table>
                                          <TableHead>
                                            <StyledTableRow>
                                              <StyledTableCell
                                                sx={{ width: '35%' }}
                                              >
                                                Payment Method
                                              </StyledTableCell>
                                              <StyledTableCell
                                                sx={{ width: '20%' }}
                                              >
                                                Amount
                                              </StyledTableCell>
                                              <StyledTableCell
                                                sx={{ width: '30%' }}
                                              >
                                                Reference
                                              </StyledTableCell>
                                              <StyledTableCell
                                                //  align="right"
                                                sx={{ width: '15%' }}
                                              >
                                                Remark
                                              </StyledTableCell>
                                            </StyledTableRow>
                                          </TableHead>
                                          <TableBody>
                                            {
                                              paymentRows?.map((paymentRow) => (
                                                <StyledTableRow key={paymentRow.id}>
                                                  <StyledTableCell>

                                                    {
                                                      paymentRow?.method ? (
                                                        <Button
                                                          variant='text'
                                                          onClick={() => handlePaymentRowChange(paymentRow.id, 'method', '')}
                                                        >
                                                          {
                                                            paymentRow?.description
                                                          }
                                                        </Button>
                                                      ) :
                                                        (
                                                          <Stack
                                                            direction={'row'}
                                                            alignItems={'center'}
                                                            spacing={.5}
                                                          >
                                                            <Autocomplete
                                                              value={selectedPaymentMethod}
                                                              inputValue={paymentMethodInputValue}
                                                              onInputChange={(e: any, newValue: any) => setPaymentMethodInputValue(newValue)}
                                                              onChange={(event: any, value: any) => {
                                                                setSelectedPaymentMethod(value)
                                                                setPaymentRowDetail(paymentRow.id,
                                                                  {
                                                                    name: 'method',
                                                                    value: value?.code,
                                                                  },
                                                                  {
                                                                    name: 'description',
                                                                    value: value?.description
                                                                  },
                                                                  {
                                                                    name: 'value',
                                                                    value: value?.value || ''
                                                                  }
                                                                )
                                                              }}
                                                              options={paymentMethods || []}
                                                              getOptionLabel={(option: any) => option?.description}
                                                              renderInput={(params) => <TextField {...params} size='small' />}
                                                              sx={{
                                                                width: '100%'
                                                              }}
                                                            />
                                                            <IconButton
                                                              size="small"
                                                              onClick={() => {
                                                                setPaymentRowDetail(paymentRow.id,
                                                                  {
                                                                    name: 'method',
                                                                    value: selectedPaymentMethod?.code,
                                                                  },
                                                                  {
                                                                    name: 'description',
                                                                    value: selectedPaymentMethod?.description
                                                                  },
                                                                  {
                                                                    name: 'value',
                                                                    value: selectedPaymentMethod?.value || ''
                                                                  }
                                                                )
                                                              }}
                                                            >
                                                              <ArrowBack color="primary" fontSize="small" />
                                                            </IconButton>
                                                          </Stack>
                                                        )
                                                    }
                                                  </StyledTableCell>
                                                  <StyledTableCell>
                                                    <TableTextField
                                                      fullWidth
                                                      value={paymentRow.amount}
                                                      onChange={(e) => {
                                                        const value = e.target.value
                                                        const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                                        handlePaymentRowChange(paymentRow.id, 'amount', sanitizedValue)
                                                      }}
                                                      name="amount"
                                                      placeholder='Amount'
                                                    />
                                                  </StyledTableCell>
                                                  <StyledTableCell>
                                                    <TableTextField
                                                      value={paymentRow.referenceNumber}
                                                      onChange={(e) => {
                                                        const value = e.target.value
                                                        const sanitizedValue = value.replace(/[^a-zA-Z0-9]/g, '');
                                                        handlePaymentRowChange(paymentRow.id, 'referenceNumber', sanitizedValue)
                                                      }}
                                                      disabled={paymentRow.method === 'LKUP000000508'}
                                                      fullWidth
                                                      placeholder="Reference Number"
                                                      name="referenceNumber"
                                                    />
                                                  </StyledTableCell>
                                                  <StyledTableCell>
                                                    <TableTextField
                                                      value={paymentRow.remark}
                                                      onChange={(e) => handlePaymentRowChange(paymentRow.id, 'remark', e.target.value)}
                                                      placeholder="Remark"
                                                      name="remark"
                                                    />
                                                  </StyledTableCell>
                                                  <TableCell>
                                                    <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                                                      {
                                                        Number(paymentRow?.amount) > 0 && (paymentRow?.description?.includes('CBE') || paymentRow?.description?.includes('Tele Birr') || paymentRow?.description?.includes('Sinqe')) && (
                                                          <Tooltip
                                                            title={'Verify Amount'}
                                                            arrow={false}
                                                            placement="bottom"
                                                          >
                                                            <IconButton
                                                              onClick={() => {
                                                                if (paymentRow?.description?.includes('CBE')) {
                                                                  const url = `${CBE_RECEIPT_URL}?id=${paymentRow?.referenceNumber?.toUpperCase()}${paymentRow?.value?.slice(-8) || ''}`;
                                                                  fetch(url)
                                                                    .then(response => {
                                                                      if (response.ok) {
                                                                        return response.blob();
                                                                      }
                                                                      throw new Error('Failed to fetch PDF');
                                                                    })
                                                                    .then(blob => {
                                                                      const pdfUrl = URL.createObjectURL(blob);
                                                                      setReceiptUrl(pdfUrl);
                                                                      setCurrentOcrRowId(paymentRow.id);
                                                                      setReceiptModalOpen(true);
                                                                    })
                                                                    .catch(error => {
                                                                      toast.error('Error fetching PDF:', error);
                                                                    });
                                                                }
                                                                else if (paymentRow?.description?.includes('Sinqe')) {
                                                                  const url = `${SIINQEE_RECEIPT_URL}${paymentRow?.referenceNumber?.toUpperCase()}`;
                                                                  fetch(url)
                                                                    .then(response => {
                                                                      if (response.ok) {
                                                                        console.log(response);
                                                                        return response.blob();
                                                                      }
                                                                      throw new Error('Failed to fetch PDF');
                                                                    })
                                                                    .then(blob => {
                                                                      const pdfUrl = URL.createObjectURL(blob);
                                                                      setReceiptUrl(pdfUrl);
                                                                      setCurrentOcrRowId(paymentRow.id);
                                                                      setReceiptModalOpen(true);
                                                                    })
                                                                    .catch(error => {
                                                                      toast.error('Error fetching PDF:', error);
                                                                    });
                                                                }
                                                                else if (paymentRow?.description?.includes('Tele Birr')) {
                                                                  const url = TELE_BIRR_RECEIPT_URL + paymentRow?.referenceNumber?.toUpperCase();
                                                                  setReceiptUrl(url);
                                                                  setCurrentOcrRowId(paymentRow.id);
                                                                  setIframeError(false);
                                                                  setReceiptModalOpen(true);
                                                                }
                                                                else if (paymentRow?.description?.includes('BOA')) {
                                                                  const url = `${BOA_RECEIPT_URL}?trx=${paymentRow?.referenceNumber?.toUpperCase()}${paymentRow?.value?.slice(-8) || ''}`;
                                                                  setReceiptUrl(url);
                                                                  setCurrentOcrRowId(paymentRow.id);
                                                                  setIframeError(false);
                                                                  setReceiptModalOpen(true);
                                                                }
                                                              }}
                                                              disabled={!paymentRow?.referenceNumber}
                                                            >
                                                              <PriceCheckOutlined color="primary" />
                                                            </IconButton>
                                                          </Tooltip>
                                                        )
                                                      }
                                                      {
                                                        (paymentRow?.description?.includes('CBE') || paymentRow?.description?.includes('Tele Birr')) && (
                                                          <Tooltip
                                                            title={'Upload Receipt'}
                                                            arrow={false}
                                                            placement="bottom"
                                                          >
                                                            <IconButton
                                                              onClick={() => {
                                                                const provider = paymentRow?.description?.includes('Tele Birr') ? 'Tele Birr' : 'CBE';
                                                                handleOcrUpload(paymentRow.id, provider);
                                                              }}
                                                              disabled={ocrMutation.isPending}
                                                            >
                                                              {ocrMutation.isPending && currentOcrRowId === paymentRow.id ? <CircularProgress size={20} /> : <CameraAlt color="primary" />}
                                                            </IconButton>
                                                          </Tooltip>
                                                        )
                                                      }
                                                      <Tooltip
                                                        title={onlyOnePaymentRowLeft ? "" : "Remove"}
                                                        arrow={false}
                                                        placement="bottom"
                                                      >
                                                        <IconButton
                                                          onClick={() => {
                                                            handlePaymentRowRemove(paymentRow?.id)
                                                          }}
                                                        >
                                                          <DoDisturbOnOutlinedIcon sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                                                        </IconButton>
                                                      </Tooltip>
                                                      <Tooltip
                                                        title={"Clear"}
                                                        arrow={false}
                                                        placement="bottom"
                                                      >
                                                        <IconButton
                                                          onClick={() => {
                                                            resetPaymentRow(paymentRow?.id)
                                                          }}
                                                        >
                                                          <HighlightOffOutlinedIcon sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                                                        </IconButton>
                                                      </Tooltip>
                                                    </Stack>
                                                  </TableCell>
                                                </StyledTableRow>
                                              ))
                                            }
                                          </TableBody>
                                        </Table>
                                      </TableContainer>
                                    )}

                                    <Stack
                                      direction={'row'}
                                      alignItems={'center'}
                                      justifyContent={'space-between'}
                                    >
                                      <Button
                                        size="small"
                                        disableRipple
                                        onClick={handlePaymentRowAdd}
                                        sx={{
                                          backgroundColor: '#f9f9fb',
                                          color: '#212529',
                                          display: 'flex',
                                          alignItems: 'center',
                                          gap: .5,
                                          alignSelf: 'flex-start',
                                          '&:hover': {
                                            backgroundColor: '#f9f9fb',
                                            color: '#212529',
                                          }
                                        }}
                                      >
                                        <AddIcon color="primary" fontSize="small" />
                                        <Typography variant="body2">
                                          Add
                                        </Typography>
                                      </Button>
                                      {
                                        paymentRows.filter((pRow) => Number(pRow.amount) > 0).length > 1 && (
                                          <Typography variant='body2'>
                                            {
                                              `Sum - ${paymentRows.reduce((acc, cv) => acc + Number(cv?.amount), 0).toFixed(3)}`
                                            }
                                          </Typography>
                                        )
                                      }
                                    </Stack>
                                  </Stack>
                                  <Divider />

                                </Stack>
                              </Box>
                            )
                          }
                        </Box>
                        {
                          Array.isArray(documentSettings?.voucher_term) && documentSettings?.voucher_term?.length > 0
                          && (
                            <Box>
                              <Box
                                sx={{
                                  p: 1,
                                  backgroundColor: 'white',
                                  borderTopRightRadius: '8px',
                                  borderTopLeftRadius: '8px',
                                  borderBottom: '1px solid #e5e5e4',
                                }}
                              >
                                <Typography fontWeight={'bold'} variant="subtitle1">
                                  Terms and Conditions
                                </Typography>
                              </Box>
                              <Box
                                sx={{
                                  p: 1,
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 1,
                                  background: 'white',
                                }}
                              >
                                <Grid container>
                                  <Grid item xs={12} sm={7}>
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: 2.5,
                                      }}
                                    >
                                      <>
                                        {
                                          documentSettings?.voucher_term?.map((term: any) => (
                                            <Grid item sm={12} key={term?.code}>
                                              <Stack spacing={.5}>
                                                <Stack
                                                  direction={'row'}
                                                  alignItems={'center'}
                                                  spacing={1}
                                                >
                                                  <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                    {
                                                      term?.description
                                                    }
                                                  </Typography>
                                                  {
                                                    term?.isMandatory && (
                                                      <Typography variant="body2" color={'red'}>
                                                        *
                                                      </Typography>
                                                    )
                                                  }
                                                </Stack>
                                                <TextField
                                                  multiline
                                                  rows={2}
                                                  value={terms ? terms[term?.code] : ''}
                                                  onChange={handleTermsChange}
                                                  name={term?.code}
                                                />
                                              </Stack>
                                            </Grid>
                                          ))
                                        }
                                      </>
                                    </Box>
                                  </Grid>
                                  <Grid item xs={12} sm={5}>
                                  </Grid>
                                </Grid>
                              </Box>
                            </Box>
                          )
                        }
                        <Box>
                          <Paper
                            sx={{
                              p: 1,
                              mb: 1,
                            }}
                          >
                            <Grid
                              container
                              spacing={1}
                              columnSpacing={4}
                              alignItems={'flex-start'}
                            >
                              <Grid item xs={12} sm={7}>
                                <Stack spacing={.5}>
                                  <Typography variant="body2">
                                    Document Note
                                  </Typography>
                                  <TextField
                                    multiline
                                    rows={2}
                                    fullWidth
                                    value={documentNote}
                                    onChange={(e) => setDocumentNote(e.target.value)}
                                    placeholder='Enter any note to be displayed in the document' />
                                </Stack>
                              </Grid>
                              <Grid item xs={12} sm={5}>
                                <Stack spacing={.5}>
                                  <Typography variant="body2">
                                    Attachment
                                  </Typography>
                                  <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                  >
                                    <div {...getRootProps({ className: 'dropzone' })}>
                                      <input {...getInputProps()} />
                                      <Stack>
                                        <Button
                                          variant='text'
                                          startIcon={<UploadIcon />}
                                          sx={{
                                            alignSelf: 'flex-start',
                                          }}
                                        >
                                          Upload File
                                        </Button>
                                        {
                                          mode === 'EDIT' && Array.isArray(documentInfo?.attachment) && documentInfo?.attachment?.length > 0 && (
                                            <Typography variant='caption' color={'primary'}>
                                              {
                                                `${documentInfo?.attachment?.length} File(s) is Previously uploaded`
                                              }
                                            </Typography>
                                          )
                                        }
                                      </Stack>
                                    </div>
                                    {
                                      attachmentFiles.length > 0 && (
                                        <>
                                          <Divider flexItem orientation='vertical' />
                                          <Button
                                            onClick={handleAttachmentClick}
                                            startIcon={<AttachFileIcon fontSize='small' color='inherit' />}
                                            size='small'
                                          >
                                            <Typography color={'white'}>
                                              {
                                                attachmentFiles?.length
                                              }
                                            </Typography>
                                          </Button>
                                          <Popover
                                            id={attachmentId}
                                            open={openAttachmentList}
                                            anchorEl={attachmentAnchorEl}
                                            onClose={handleAttachmentClose}
                                            anchorOrigin={{
                                              vertical: 'bottom',
                                              horizontal: 'left',
                                            }}
                                          >
                                            <Box
                                              sx={{
                                                p: 1,
                                                display: 'flex',
                                                flexDirection: "column",
                                                gap: 1,
                                                width: 400
                                              }}
                                            >
                                              {
                                                attachmentFiles?.map((file, index) => (
                                                  <Stack>
                                                    <Stack
                                                      direction={'row'}
                                                      alignItems={'center'}
                                                      justifyContent={'space-between'}
                                                    >
                                                      <Stack>
                                                        <Typography variant='body2'>
                                                          {
                                                            file?.name
                                                          }
                                                        </Typography>
                                                        <Typography variant='body2'>
                                                          {
                                                            formatFileSize(file?.size)
                                                          }
                                                        </Typography>
                                                      </Stack>
                                                      <IconButton
                                                        size='small'
                                                        onClick={() => {
                                                          removeAttachmentFile(index)
                                                        }}
                                                      >
                                                        <DeleteIcon fontSize='small' />
                                                      </IconButton>
                                                    </Stack>
                                                    <Divider />
                                                  </Stack>
                                                ))
                                              }
                                            </Box>
                                          </Popover>
                                        </>
                                      )
                                    }
                                  </Stack>
                                </Stack>
                              </Grid>
                            </Grid>
                          </Paper>
                          {
                            documentSettings?.vouher_extension_by_defn?.length > 0 && (
                              <>
                                <Paper
                                  sx={{
                                    p: 1,
                                    borderRadius: 0,
                                    borderBottom: '1px solid #e5e5e4',
                                    borderTopRightRadius: '8px',
                                    borderTopLeftRadius: '8px'
                                  }}
                                >
                                  <Typography fontWeight={'bold'} variant="subtitle1">
                                    Additional Information
                                  </Typography>
                                </Paper>
                                <Box
                                  sx={{
                                    p: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 1,
                                    background: 'white',
                                    mb: 1,
                                  }}
                                >
                                  <Grid container>
                                    <Grid item xs={12} sm={7}>
                                      <Box
                                        sx={{
                                          display: 'flex',
                                          flexDirection: 'column',
                                          gap: 2.5,
                                        }}
                                      >
                                        {
                                          documentSettings?.vouher_extension_by_defn?.map((ve: any) => {

                                            return (
                                              <React.Fragment
                                                key={ve?.code}
                                              >
                                                <Stack spacing={.5}>
                                                  <Stack
                                                    direction={'row'}
                                                    alignItems={'center'}
                                                    spacing={1}
                                                  >
                                                    <Typography variant="body2">
                                                      {ve.description}
                                                    </Typography>
                                                    {
                                                      ve?.IsMandatory && (
                                                        <Typography variant="body2" color={'red'}>
                                                          *
                                                        </Typography>
                                                      )
                                                    }
                                                  </Stack>

                                                  <Box>
                                                    {
                                                      ve.ExDataType === 'Date Time' && (
                                                        <input
                                                          key={ve.description}
                                                          id={ve.description}
                                                          style={{
                                                            borderRadius: 4,
                                                            position: 'relative',
                                                            backgroundColor: '#F3F6F9',
                                                            border: '1px solid',
                                                            borderColor: '#E0E3E7',
                                                            fontSize: 16,
                                                            padding: '10px 12px',
                                                            width: '100%'
                                                          }}
                                                          type='date'
                                                          name={ve.code}
                                                          //  onFocus={(e)=>e.target.type="date"}
                                                          //  onBlur={(e)=>e.target.type="text"}
                                                          onChange={handleVoucherExtenssionChange}
                                                          value={voucherExtenssions ? voucherExtenssions[`${ve.code}`] : null}
                                                        />
                                                      )
                                                    }
                                                    {
                                                      ve.ExDataType === 'String' && (
                                                        <TextField
                                                          fullWidth
                                                          id={ve.description}
                                                          onChange={handleVoucherExtenssionChange}
                                                          value={voucherExtenssions ? voucherExtenssions[`${ve.code}`] : ''}
                                                          key={ve.description}
                                                          name={ve.code}
                                                          inputProps={{ required: ve.IsMandatory }}
                                                        />
                                                      )
                                                    }
                                                    {
                                                      ve.ExDataType === 'Combo' && (
                                                        <TextField
                                                          name={ve?.code}
                                                          fullWidth
                                                          select
                                                          id={ve.description}
                                                          onChange={handleVoucherExtenssionChange}
                                                          value={voucherExtenssions ? voucherExtenssions[`${ve.code}`] : ''}
                                                        >
                                                          {
                                                            ve?.combo?.map((comboValues: any) => (
                                                              <MenuItem
                                                                value={comboValues?.description}
                                                                key={comboValues?.code}
                                                              >
                                                                {
                                                                  comboValues?.description
                                                                }
                                                              </MenuItem>
                                                            ))
                                                          }
                                                        </TextField>
                                                      )
                                                    }

                                                  </Box>
                                                </Stack>
                                              </React.Fragment>
                                            )
                                          }
                                          )
                                        }

                                      </Box>
                                    </Grid>
                                    <Grid item xs={12} sm={5}>

                                    </Grid>
                                  </Grid>
                                </Box>
                              </>
                            )
                          }
                        </Box>
                        {/* </Stack> */}
                      </>
                    )
                }
              </Box>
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
                      left: (smallScreen || mediumScreen || dialogDisplay) ? 2 : navDrawerOpened ? drawerWidth : `calc(${theme.spacing(7)} + 1px)`,
                      right: 0,
                      m: 0,
                      p: 2,
                      borderWidth: 0,
                      borderTopWidth: 1,
                      height: 80,
                    }}
                  >
                    <Stack
                      direction={{ xs: 'column', sm: 'row' }}
                      justifyContent="space-between"
                      gap={2}
                    >

                      <Stack
                        gap={2}
                        direction={{
                          xs: 'row-reverse',
                          sm: 'row',
                        }}
                        sx={{
                          flexShrink: 0,
                          alignSelf: { xs: 'flex-end', sm: 'center' },
                        }}
                      >
                        <Button
                          size="small" variant="contained"
                          onClick={handleVSave}
                          sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                          disabled={isError || referedLineitemsLoading || documentInfoLoading}
                        >
                          <Typography variant='body2'>
                            {
                              addDocumentMutation.isPending || attachmentMutation?.isPending ? 'Saving' : 'Save'
                            }
                          </Typography>
                          {
                            (addDocumentMutation.isPending || attachmentMutation?.isPending) && (<CircularProgress size={'1rem'} color='inherit' />)
                          }
                        </Button>
                        <Button
                          size="small" variant="contained"
                          onClick={() => setShowPreview(true)}
                          sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                          disabled={isError}
                        >
                          <Typography variant='body2'>
                            Preview
                          </Typography>

                        </Button>
                        <Button
                          sx={{
                            color: 'black'
                          }}
                          variant="text" size="small"
                          onClick={handleGoBack}
                        >
                          Cancel
                        </Button>
                      </Stack>
                      <Box
                        sx={{
                          flexShrink: 1,
                          alignSelf: { xs: 'flex-start', sm: 'center' },
                          display: 'flex',
                          flexDirection: { xs: 'row', sm: 'column' },
                          alignItems: { xs: 'center', sm: 'flex-start' },
                          gap: 1,
                        }}
                      >
                        {
                          valueType !== 'NotApplicable' && (
                            <Typography variant="body2" fontWeight="bold">Total Amount : {
                              `ETB ${new Intl.NumberFormat('en-Us', { maximumFractionDigits: roundDigitUnitPrice || 5 }).format(total)}`
                            }</Typography>
                          )
                        }
                        <Typography variant="caption">
                          Total Quantity :{
                            allowUomBasedQtyEntry && qtySumByUom?.length > 0 ? qtySumByUom.map((qs) => `${qs.quantity} ${qs.uomDesc}`).join(',') : totalQuantity
                          }
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Fade>
              </TrapFocus>
              {
                notificationSnackbarOpen && (
                  <CustomAlert
                    open={notificationSnackbarOpen}
                    handleSnackBarClose={handleNotificationSnackbarClose}
                    severity={notificationSeverity}
                    errorMessage={addDocumentMutation.error?.message as string}
                    successMessage={`${documentName} Saved Successfully`}
                  />
                )
              }
              {
                attachmentNotificationSnackbarOpen && (
                  <CustomAlert
                    open={attachmentNotificationSnackbarOpen}
                    handleSnackBarClose={handleAttachmentNotificationSnackbarClose}
                    severity={attachmentNotificationSeverity}
                    errorMessage={attachmentMutation.error?.message as string}
                    successMessage={`Attachment Added Successfully`}
                  />
                )
              }
            </>
          )
      }
      {
        <Modal
          open={openBulkItem}>
          <Box
            sx={{
              position: 'absolute',
              left: smallScreen ? 1 : 100,
              width: smallScreen ? '100%' : '85%',
              bgcolor: 'background.paper',
              p: 2,
            }}
          >
            <BulkItems
              valueType={valueType}
              valueIsTaxInclusive={valueIsTaxInclusive}
              viewMode='modal'
              handleClose={() => setOpenBulkItem(false)}
              handleAddItemsInbulk={handleAddItemsInbulk}
              documentDef={dId}
              articleType={filterDuplicateArticleGslRequirments(documentSettings?.item_required_gsl)?.map((a) => `${a?.gslType}`).join(',')}
              valueRuleFixed={valueRule === 'Fixed' ? !(userHasPriceUpdatePrevilage || userHasDiscountOnLineitemPrevillage || userHasAdditionOnLineitemPrevillage) : false}
              userHasDiscountOnLineitemPrevillage={userHasDiscountOnLineitemPrevillage}
              userHasAdditionOnLineitemPrevillage={userHasAdditionOnLineitemPrevillage}
              userHasPriceUpdatePrevilage={userHasPriceUpdatePrevilage}
              enableUomConversion={enableUomConversion}
              placeLastSelectedItemAtTheTop={placeLastSelectedItemAtTheTop}
            />
          </Box>
        </Modal>
      }
      {
        lineitemRowFormulationDetail && (
          <Dialog
            open={openFormulatonConfig}
            onClose={() => {
              setOpenFormulationConfig(false);
              setLineitemRowForFormulationDetail(null)
            }}
            PaperProps={{ sx: { maxWidth: { sm: 600, md: 840 } } }}
          >

            <DialogContent>
              <LineitemFormulationForm
                lineitemRowId={lineitemRowFormulationDetail?.id}
                setRowItemDetail={setRowItemDetail}
                formulationItems={lineitemRowFormulationDetail.adjustedFormulationItems ? lineitemRowFormulationDetail?.adjustedFormulationItems : lineitemRowFormulationDetail.formulationItems}
                onClose={() => {
                  setOpenFormulationConfig(false);
                  setLineitemRowForFormulationDetail(null)
                }}
              />
            </DialogContent>
          </Dialog>
        )
      }

      <Modal
        open={openReference}
        onClose={() => setOpenReference(false)}
      >
        {/* <DrawerHeader /> */}
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '100vw',
            height: '100vh',
            bgcolor: 'background.paper',
            boxShadow: 24,
            p: 2,
            overflowY: 'auto'
          }}
        >
          <ItemsFromReferenced
            handleAddItems={handleAddItemsFromReference}
            referingDocumentCode={dId!}
            handleClose={() => setOpenReference(false)}
            references={documentReferences}
            qtyRule={referredQtyRule}
            isEdit={mode === 'EDIT'}
            lineitems={mode === 'EDIT' ? lineItemRows : undefined}
            documentInEdit={documentCode}
            dId={dId}
            valueIsTaxInclusive={valueIsTaxInclusive}
          />
        </Box>
      </Modal>

      {
        <Menu
          id="basic-menu"
          anchorEl={addRowAnchorEl}
          open={openAddRowMenu}
          onClose={handleAddRowMenuClose}
          MenuListProps={{
            'aria-labelledby': 'addRowMenuOpen',
          }}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          PaperProps={{ sx: { p: .5 } }}
        >
          {
            !fixedDirectItemSelection && enableItemAdditionInBulk && mode !== 'REFERENCE' && (!defaultBulkView || mode === 'EDIT') && (
              <MenuItem
                sx={{
                  p: .7,
                  pr: 1, pl: 1,
                  '&:hover': {
                    background: theme.palette.primary.main,
                    color: 'white',
                  },
                }}
                onClick={() => {
                  setOpenBulkItem(true)
                  setItem(null);
                  handleAddRowMenuClose()
                }}>Add items in bulk</MenuItem>
            )
          }
          {
            (Array.isArray(documentReferences) && documentReferences?.length > 0 && mode !== 'REFERENCE') && (
              <MenuItem
                sx={{
                  p: .7,
                  pr: 1, pl: 1,
                  '&:hover': {
                    background: theme.palette.primary.main,
                    color: 'white',
                  },

                }}
                onClick={() => {
                  setOpenReference(true)
                  handleAddRowMenuClose()
                  setItem(null)
                }}>
                Add from Reference
              </MenuItem>
            )
          }
        </Menu>
      }
      {
        <Modal
          open={blocker.state === 'blocked'}
        >
          <Box
            sx={{
              position: 'absolute',
              left: mediumScreen ? 12 : 400,
              bgcolor: 'background.paper',
              p: 2,
              pl: 3,
              pr: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Typography>
              Leave this Page ?
            </Typography>

            <Typography variant='body2'>
              If you leave your unsaved changes will be discarded
            </Typography>
            <Divider />
            <Stack direction={'row'} spacing={1}>
              <Button
                size='small'
                onClick={() => {
                  if (blocker.state === 'blocked') {
                    blocker.reset();
                  }
                }}
              >
                Stay Here
              </Button>
              <Button
                size='small'
                sx={{
                  color: '#5E5D5D',
                  background: '#f5f5f5',
                  '&: hover': {
                    color: '#5E5D5D',
                    background: '#f5f5f5'
                  }
                }}
                onClick={() => {
                  if (blocker.state === 'blocked') {
                    localStorage.removeItem('referedItems')
                    clearDocumentFields();
                    blocker.proceed();
                  }
                }}
              >
                Leave and Discard Changes
              </Button>
            </Stack>
          </Box>
        </Modal>
      }
      {
        openBatchControl && (
          <Modal
            open={openBatchControl}
            onClose={closeBatchControl}
          >

            <Box sx={{
              width: smallScreen ? '100%' : 900,
              position: 'absolute' as 'absolute',
              mt: 2,
              top: '45%',
              left: '50%',
              height: 'calc(100vh - 120px)',
              transform: 'translate(-50%, -50%)',
              bgcolor: 'background.paper',
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
            }}>
              <BatchControl
                handleAddSerialInfo={handleAddSerialInformation}
                itemCode={itemCodeForBatch}
                itemName={itemNameForBatch}
                handleClose={closeBatchControl}
                lineItemRowId={lineItemRowId}
                batchRows={batchRows}
                handleBatchRowChange={handleBatchRowChange}
                handleAddBatchRow={handleAddBatchRow}
                handleRemoveBatchRow={handleRemoveBatchRow}
                serialInputMode={serialInputType}
                store={sourceStore?.store}
                lineItems={lineItemRows}
                lifeSpanData={itemLifeSpanForBatch}
                allowMultipleSelection={spreadLineitemsBasedOnSerialData}
              />
            </Box>
          </Modal>
        )
      }
      {
        <Drawer
          anchor="right"
          open={showPreview}
          onClose={() => setShowPreview(false)}
        >
          <DrawerHeader />
          <DocumentPreview
            providedDocumentCode={dId}
            // providedDocumentName={documentName}
            printValues={printValues}
            handlePreviewClose={() => {
              setShowPreview(false)
            }}
            consigneeInfo={{
              name: consignee?.name,
              tin: consignee?.idNumber,
              phone: consignee?.Address
            }}
            origin={'documentCreation'}
            localData={{
              voucher_data: {
                code: mode === 'CREATE' ? documentSettings?.voucher_code : documentCode,
                voucherDefinitionName: documentName,
                IssuedDate: issueDate?.toDate(),
                grandTotal: total ?? 0
              },
              store_taransaction_data: {
                sourceName: sourceStore ? sourceStore?.remark : null,
                destinationName: destinationStore ? destinationStore?.remark : null,
                source: sourceStore ? sourceStore?.store : null,
                destination: destinationStore ? destinationStore?.store : null,
              },
              line_item_data: lineItemRows?.map((lineitem) => ({
                lineItemCode: lineitem?.id,
                articleCode: lineitem?.itemCode,
                articleName: lineitem?.description,
                unit: lineitem?.uomDesc,
                unitAmt: valueType === 'NotApplicable' ? 0 :
                  valueIsTaxInclusive ?
                    Number(lineitem?.unitAmnt) / (1 + lineitem?.taxValue / 100)
                    :
                    Number(lineitem?.unitAmnt),
                quantity: lineitem?.Qty,

              })),
              voucher_value_data: {
                discount: selectedDiscountType === 'Amount' ? transactionLevelDiscount : (Number(transactionLevelDiscount) / 100) * total,
                subTotal: subTotal ?? 0,
                additionalCharge: 0
              },
              voucher_note_data: {
                note: documentNote
              }
            }}
          />
        </Drawer>
      }
      <Drawer
        open={openNewConsigneeModal.status}
        anchor="right"
        onClose={() => setOPenNewConsigneeModal({
          status: false,
          consigneeType: null
        })}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 500 },
          }
        }}
      >
        <DrawerHeader />
        {
          (openNewConsigneeModal?.consigneeType === 6 || openNewConsigneeModal?.consigneeType === 7) && (
            <ConsigneeForm
              closeForm={() => {
                setOPenNewConsigneeModal({
                  status: false,
                  consigneeType: null
                })
              }}
              documentId={dId}
              branch={activeBranch}
              type={openNewConsigneeModal?.consigneeType as 6 | 7}
              mode='CREATE'
              displayMode='DRAWER'
            />
          )
        }
      </Drawer>
      {
        openImagePreview && (
          <ImagePreview
            open={openImagePreview}
            itemName={selectedRowToPreview?.description as string}
            itemCode={selectedRowToPreview?.itemCode as string}
            images={selectedRowToPreview?.imageUrl?.map((image: any) => ({ src: image?.url as string })) ?? []}
            onClose={handleCloseImagePreview}
          />

        )
      }
      {
        documentToPreview && (
          <Drawer
            open={Boolean(documentToPreview)}
            anchor='right'
            onClose={handleDocumentPreviewClose}
          >
            <DrawerHeader />
            <Stack
              sx={{
                width: mediumScreen ? '100vw' : 800,
                minHeight: 'calc(100vh-56px)',

              }}
            >
              <DocumentPreview3
                handlePreviewClose={handleDocumentPreviewClose}
                origin='documentCreation'
                providedDocumentCode={documentToPreview}
                providedDocumentDef={dId}
                customEditHandler={
                  query.get('selectedDocument') && query.get('selectedDocument') !== documentToPreview ? undefined :
                    (data: any) => {
                      setDocumentToPreview('')
                      removePrams('detailOpen')
                      removePrams('selectedDocument')
                      removePrams('type')
                      if (mode === 'EDIT') {
                        const params = new URLSearchParams(window.location.search);
                        params.set('isPostApproval', String(data?.isPostApproval));
                        window.location.search = params.toString();
                      }
                      else {
                        const documentToNavigateTo = sampleDocuments.find((sample: any) => sample?.voucherDef === String(dId))
                        navigate(`/document/${title}/${documentToPreview}/edit`, { state: { documentViewState: `?dateCriteria=${documentToNavigateTo?.documentFilterCriteria}&type=L`, isPostApproval: data?.isPostApproval } })
                      }
                    }
                }
                type='L'
              />
            </Stack>
          </Drawer>
        )
      }

      <Modal
        open={imageModalOpen}
        onClose={() => {
          setImageModalOpen(false);
          if (verificationImage) {
            URL.revokeObjectURL(verificationImage);
            setVerificationImage('');
          }
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'auto',
            maxWidth: '90vw',
            maxHeight: '90vh',
            bgcolor: 'background.paper',
            border: '2px solid #000',
            boxShadow: 24,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" width="100%" mb={2}>
            <Typography variant="h6">Payment Verification</Typography>
            <IconButton
              onClick={() => {
                setImageModalOpen(false);
                if (verificationImage) {
                  URL.revokeObjectURL(verificationImage);
                  setVerificationImage('');
                }
              }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>
          {verificationImage && (
            <img
              src={verificationImage}
              alt="Payment Verification"
              style={{
                maxWidth: '100%',
                maxHeight: '70vh',
                objectFit: 'contain'
              }}
            />
          )}
        </Box>
      </Modal>
      <Modal
        open={receiptModalOpen}
        onClose={() => {
          setReceiptModalOpen(false);
          if (receiptUrl && receiptUrl.startsWith('blob:')) {
            URL.revokeObjectURL(receiptUrl);
          }
          setReceiptUrl('');
          setIframeError(false);
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '90vw',
            height: '90vh',
            bgcolor: 'background.paper',
            border: '2px solid #000',
            boxShadow: 24,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Payment Receipt</Typography>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Button
                variant="contained"
                size="small"
                onClick={handleExtractFromReceipt}
                disabled={ocrMutation.isPending}
                startIcon={ocrMutation.isPending ? <CircularProgress size={14} color="inherit" /> : undefined}
              >
                Extract Amount
              </Button>
              <IconButton
                onClick={() => {
                  setReceiptModalOpen(false);
                  setReceiptUrl('');
                }}
              >
                <CloseIcon />
              </IconButton>
            </Stack>
          </Stack>
          {receiptUrl && (
            <Box sx={{ flex: 1, border: '1px solid #ccc' }}>
              <iframe
                src={receiptUrl}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none'
                }}
                title="Payment Receipt"
                onError={() => {
                  console.error('Failed to load receipt in iframe');
                  setIframeError(true);
                }}
                onLoad={() => {
                  console.log('Receipt loaded successfully');
                }}
              />
              <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', borderTop: '1px solid #ccc', gap: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => window.open(receiptUrl, '_blank')}
                >
                  Open in New Tab
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setReceiptModalOpen(false);
                    setReceiptUrl('');
                  }}
                >
                  Close
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Modal>
      {/* OCR Image Preview Modal */}
      <Modal
        open={ocrPreviewOpen}
        onClose={() => {
          setOcrPreviewOpen(false);
          if (ocrPreviewImage) {
            URL.revokeObjectURL(ocrPreviewImage);
          }
          setOcrPreviewImage(null);
          setSelectedOcrFile(null);
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'auto',
            maxWidth: '90vw',
            maxHeight: '90vh',
            bgcolor: 'background.paper',
            border: '2px solid #000',
            boxShadow: 24,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" width="100%" mb={2}>
            <Typography variant="h6">Receipt Preview</Typography>
            <IconButton
              onClick={() => {
                setOcrPreviewOpen(false);
                if (ocrPreviewImage) {
                  URL.revokeObjectURL(ocrPreviewImage);
                }
                setOcrPreviewImage(null);
                setSelectedOcrFile(null);
              }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>
          {ocrPreviewImage && selectedOcrFile && (
            <Box sx={{ width: '100%', height: '60vh', mb: 2 }}>
              {selectedOcrFile.type.startsWith('image/') ? (
                <img
                  src={ocrPreviewImage}
                  alt="OCR Preview"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    objectFit: 'contain',
                    display: 'block',
                    margin: '0 auto'
                  }}
                />
              ) : selectedOcrFile.type === 'application/pdf' ? (
                <iframe
                  src={ocrPreviewImage}
                  title="OCR PDF Preview"
                  width="100%"
                  height="100%"
                  style={{ border: 'none' }}
                />
              ) : (
                <Typography color="error">Unsupported file type for preview</Typography>
              )}
            </Box>
          )}
          <Stack direction="row" spacing={2} width="100%" justifyContent="center">
            <Button
              variant="contained"
              onClick={handleConfirmOcr}
              disabled={ocrMutation.isPending}
            >
              Confirm and Process
            </Button>
            <Button
              variant="outlined"
              onClick={() => {
                setOcrPreviewOpen(false);
                if (ocrPreviewImage) {
                  URL.revokeObjectURL(ocrPreviewImage);
                }
                setOcrPreviewImage(null);
                setSelectedOcrFile(null);
              }}
            >
              Cancel
            </Button>
          </Stack>
        </Box>
      </Modal>

      <input
        type="file"
        ref={ocrFileUploadRef}
        style={{ display: 'none' }}
        accept="image/*,application/pdf"
        capture="environment"
        onChange={onOcrFileChange}
      />
      <Dialog
        open={openNewConsigneeFromAutoComp}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: { xs: 1, sm: 2 },
          },
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            addCustomer();
          }}
        >
          <DialogTitle sx={{ fontWeight: 600, fontSize: { xs: '1.1rem', sm: '1.25rem' }, pb: 1 }}>
            Add New Customer
          </DialogTitle>
          {
            customerInfoLoading && (
              <LinearProgress variant="query" aria-label='customer_info_loading' />
            )
          }
          <DialogContent dividers sx={{ borderBottom: 'none', py: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  autoFocus
                  fullWidth
                  id="name"
                  value={dialogValue.name}
                  onChange={(event) =>
                    setDialogValue({
                      ...dialogValue,
                      name: event.target.value,
                    })
                  }
                  label="Name"
                  type="text"
                  variant="outlined"
                  size="small"
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="idNumber"
                  value={dialogValue.idNumber}
                  onChange={(event) =>
                    setDialogValue({
                      ...dialogValue,
                      idNumber: event.target.value,
                    })
                  }
                  label="TIN Number"
                  variant="outlined"
                  size="small"
                />
              </Grid>
              {dialogValue?.address?.map((addr: any) => (
                <Grid item xs={12} sm={6} key={addr?.preference}>
                  <TextField
                    fullWidth
                    id={addr?.preference}
                    value={addr?.value}
                    onChange={(event) =>
                      handleCustomerDialogValueAddressChange({
                        preference: addr?.preference,
                        value: event.target.value,
                      })
                    }
                    label={addr?.description}
                    variant="outlined"
                    size="small"
                  />
                </Grid>
              ))}
            </Grid>
          </DialogContent>
          <DialogActions sx={{ pt: 2, px: 3, pb: 1 }}>
            <Button
              variant="outlined"
              color="inherit"
              onClick={handleClose}
              disabled={customerMutation.isPending}
              sx={{ borderRadius: 2, textTransform: 'none', px: 2.5 }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              type="submit"
              disabled={customerMutation.isPending}
              sx={{ borderRadius: 2, textTransform: 'none', px: 3, fontWeight: 600 }}
            >
              {customerMutation.isPending ? 'Adding...' : 'Add Customer'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
      <Dialog open={openWarantyDateModal} onClose={handleWarantyModalClsoe} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <CalendarMonth color="primary" />
          Warranty End Date
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 1.5 }}>
          <Box>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
              Enter warranty duration in numbers or words (e.g. <strong>2 years</strong>, <strong>6 months</strong>, <strong>1 year 3 months</strong>). We will calculate the expiration date automatically.
            </Typography>
            <TextField
              autoFocus
              margin="dense"
              label="Warranty Duration"
              placeholder="e.g., 1 year and 6 months"
              fullWidth
              value={warrantyDurationText}
              onChange={(e) => {
                const text = e.target.value;
                setWarrantyDurationText(text);
                const parsed = parseWarrantyDuration(text);
                if (parsed) {
                  setWarantEndDate(parsed);
                } else if (!text) {
                  setWarantEndDate(null);
                }
              }}
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <IconButton size="small" edge="start" sx={{ mr: 0.5, pointerEvents: 'none' }}>
                    <AccessTime color="action" />
                  </IconButton>
                ),
              }}
            />
          </Box>

          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontWeight: 'bold' }}>
              QUICK PRESETS
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {[
                { label: '6 Months', value: '6 months' },
                { label: '1 Year', value: '1 year' },
                { label: '2 Years', value: '2 years' },
                { label: '3 Years', value: '3 years' },
                { label: '5 Years', value: '5 years' },
              ].map((preset) => (
                <Chip
                  key={preset.value}
                  label={preset.label}
                  onClick={() => {
                    setWarrantyDurationText(preset.value);
                    const parsed = parseWarrantyDuration(preset.value);
                    if (parsed) {
                      setWarantEndDate(parsed);
                    }
                  }}
                  variant={warrantyDurationText === preset.value ? 'filled' : 'outlined'}
                  color={warrantyDurationText === preset.value ? 'primary' : 'default'}
                  size="small"
                  sx={{ borderRadius: '16px', fontWeight: 500, cursor: 'pointer' }}
                />
              ))}
            </Box>
          </Box>

          {WarantyEndDate && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                border: '1px solid',
                borderColor: '#c8e6c9',
                background: 'linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%)',
                color: '#1b5e20',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                display: 'flex',
                flexDirection: 'column',
                gap: 0.5,
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Calculated Expiration Date
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
                {dayjs(WarantyEndDate).format('MMMM DD, YYYY')}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                ({getRelativeDiffString(WarantyEndDate)} from today)
              </Typography>
            </Box>
          )}

          <Divider sx={{ my: 0.5 }}>
            <Chip label="OR SELECT CALENDAR DATE" size="small" variant="outlined" sx={{ fontSize: '10px', fontWeight: 'bold' }} />
          </Divider>

          <Box>
            <DatePicker
              value={WarantyEndDate}
              onChange={(value) => {
                setWarantEndDate(value);
                if (value) {
                  const now = dayjs();
                  const diffYears = value.diff(now, 'year');
                  const tempDate = now.add(diffYears, 'year');
                  const diffMonths = value.diff(tempDate, 'month');

                  let txt = '';
                  if (diffYears > 0 && diffMonths === 0) {
                    txt = `${diffYears} year${diffYears > 1 ? 's' : ''}`;
                  } else if (diffMonths > 0 && diffYears === 0) {
                    txt = `${diffMonths} month${diffMonths > 1 ? 's' : ''}`;
                  } else if (diffYears > 0 && diffMonths > 0) {
                    txt = `${diffYears} year${diffYears > 1 ? 's' : ''} and ${diffMonths} month${diffMonths > 1 ? 's' : ''}`;
                  }
                  setWarrantyDurationText(txt);
                } else {
                  setWarrantyDurationText('');
                }
              }}
              slotProps={{ textField: { fullWidth: true, size: 'small' } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant='outlined' color='inherit' size='small' onClick={handleWarantyModalClsoe} sx={{ borderRadius: 1.5 }}>Cancel</Button>
          <Button variant='contained' size='small'
            onClick={handleAddWarantyEndDateToLineitem}
            disabled={!WarantyEndDate}
            sx={{ borderRadius: 1.5 }}
          >
            Done
          </Button>
        </DialogActions>
      </Dialog>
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
          variantData={(mode === 'EDIT' || mode === 'REFERENCE') ? undefined : selectedLineItemVariants}
          providedSelectedVariants={selectedSetVariants?.find((sV) => sV.lineItemId === selectedSetLineitem)?.variantData || []}
          lineItemId={selectedSetLineitem}
          handleSetVariantItemSelection={handleSetVariantItemSelection}
          itemCode={(associatedProductsMandatory || mode === 'EDIT' || mode === 'REFERENCE') ? lineItemRows.find((row) => row.id === selectedSetLineitem)?.itemCode : undefined}
          dId={dId}
          variantSelectionMandatory={setVariantSelectionMandatory}
          showVariantsGroupsInTabs={showVariantsGroupsInTabs}
          variantsAreMutualyExclusive={variantsAreMutualyExclusive}
          associatedProductsMandatory={associatedProductsMandatory}
        />
      </Dialog>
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
          handleSubstituteSelection={setRowItemDetail}
          documentDef={dId}
          existingQty={lineItemRows?.find((row) => row.id === selectedSubstituteLineitem)?.Qty as string}
          enableUomConversion={enableUomConversion}
          valueIsTaxInclusive={valueIsTaxInclusive}
          valueType={valueType}
        />
      </Dialog>
      {/* Delivery Details Modal */}
      <DeliveryDetailsModal
        open={deliveryDetailsOpen}
        onClose={handleDeliveryDetailsClose}
        items={lineItemRows.filter(row => row.itemCode).map(row => ({
          id: row.id,
          itemCode: row.itemCode!,
          description: row.description,
          quantity: Number(row.Qty) || 0,
          category: row.itemCategory
        }))}
        initialAssignments={storeAssignments}
        initialShippingType={shippingType}
        onSave={handleDeliveryDetailsSave}
        activeBranch={''}
      />
      <Toaster />
    </Box >
  )
}
