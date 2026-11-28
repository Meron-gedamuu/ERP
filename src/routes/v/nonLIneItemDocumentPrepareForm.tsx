import {
  Autocomplete, Box, Button, Checkbox, CircularProgress, Collapse, createFilterOptions, Divider, Drawer, Fade, FormControl, Grid, IconButton, MenuItem, Modal, Paper, Popover, Select, SelectChangeEvent, Snackbar, Stack, Tab, Tabs, TextField, Tooltip, Typography, useMediaQuery,
  useTheme
} from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined'
import CloseIcon from '@mui/icons-material/Close'
import * as React from 'react'
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
//imported for table 
// import { useReactToPrint } from 'react-to-print'
import InitializeDocument from '../../api/document/initializeDocument'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useParams, useNavigate, useBlocker, useSearchParams } from 'react-router-dom';
import saveV from '../../api/document/saveDocument'
import Draggable from 'react-draggable';
import dayjs, { Dayjs } from 'dayjs';
import { PaperProps } from '@mui/material/Paper'
import CustomAlert from '../../components/common/alert';
import Alert, { AlertProps } from '@mui/material/Alert'
import { sampleDocuments } from '../../Utils/sampleDocuments';
import getDocumentToUpdateInfo from '../../api/document/getDocumentInfoBycode';
import updateDocument from '../../api/document/updateDocumentByCode';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import FilterListIcon from '@mui/icons-material/FilterList';
import {
  randomId,
} from '@mui/x-data-grid-generator';
import getDocumentReference from '../../api/document/getDocumentReference';
import { DrawerHeader, drawerStateContext, drawerWidth } from '../root';
import { BranchContext } from '../../components/context/branchContext';
import { styled } from '@mui/material/styles';
import { FadingBalls } from 'react-cssfx-loading';
import type { unstable_BlockerFunction as BlockerFunction } from 'react-router-dom';
import getLookups from '../../api/common/getLookups';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import ConsigneeForm from '../consignee/consigneeForm';
import EmployeeForm from '../employee/employeeForm';
import utc from 'dayjs/plugin/utc'
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import { DataGridProps, gridClasses, GridColDef, GridRowId, GridRowModel, GridRowSelectionModel, GridValidRowModel, useGridApiRef } from '@mui/x-data-grid';
import { StyledDataGrid } from '../../components/common/styledDataGrid';
import { darken } from '@mui/material/styles';
import { documentExpirationValueFactorList, PaymentRow, StyledTableCell, StyledTableRow } from './documentPrepareForm';
import { useDropzone } from 'react-dropzone';
import { AttachFile, CameraAlt, Delete, KeyboardArrowDown, Remove, RemoveCircle, Upload } from '@mui/icons-material';
import formatFileSize from '../../Utils/formatFileSize';
import uploadAttachment from '../../api/common/uploadAttachment';
import getNonlineitemReferences from '../../api/document/getNonlineitemReferences';
import { useReactToPrint } from 'react-to-print';
import DocumentPreview3 from '../../components/V/preview/documentPreview3';
import processReceipt from '../../api/document/processReceipt';
import toast from 'react-hot-toast';
import { formatNumber } from '../../Utils/formatNumber';
dayjs.extend(utc)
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

const initialColumnState: GridColDef[] = [
  {
    field: 'code',
    headerName: 'Code',
    width: 150
  },
  {
    field: 'IssuedDate',
    headerName: 'Date',
    width: 150

  },
  {
    field: 'Name',
    headerName: 'Consignee',
    width: 150,
  },
  {
    field: 'userName',
    headerName: 'User',
    width: 150
  },
  {
    field: 'taxAmount',
    headerName: 'Tax Amount'
  },
  {
    field: 'grandTotal',
    headerName: 'Total Amount',
    type: 'number',
    valueFormatter: (value) => {
      return new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(value)
    }
  },
  // {
  //   field:'otherTaxAmt',
  //   headerName:'WH/Income Tax'
  // },
  // {
  //   field:'netAmnt',
  //   headerName:'Net Amnt'
  // },
  {
    field: 'amountDue',
    headerName: 'Amount Due',
    type: 'number',
    valueFormatter: (value) => {
      return new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(value)
    },
    flex: .5,
  },
  {
    field: 'payment',
    headerName: 'Payment',
    flex: 1,
    type: 'number',
    valueFormatter: (value) => {
      return value ? new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(value) : value
    },
    editable: true,
  },
]
const StyledDatePicker = styled(DatePicker)(({ theme }) => ({
  ".MuiInputBase-root": {
    fontSize: "0.8rem", // Smaller font size for input
    height: 35, // Adjust height of the input
  },
  ".MuiInputBase-input": {
    padding: "4px 8px", // Adjust padding inside the input
  },
  ".MuiFormLabel-root": {
    fontSize: "0.75rem", // Smaller label font size
  },
  ".MuiSvgIcon-root": {
    width: 16, // Smaller calendar icon width
    height: 16, // Smaller calendar icon height
  },
}));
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
const VisuallyHiddenInput = styled('input')({
  clipPath: 'inset(50%)',
  height: 1,
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: 1,
});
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
interface NonLineItemDocumentFormProps {
  mode: 'EDIT' | 'CREATE' | 'REFERENCE',
  providedDocumentId?: string,
  providedDocumentCode?: string,
  providedDocumentTitle?: string,
  onClose?: (clearSelected?: boolean) => void,
  customSuccessCallback?: () => void,
  dialogDisplay?: boolean,
  internalRefDocument?: string,
  internalRefDocumentDef?: string,
  isQuickEdit?: boolean,
}
export default function NonLineItemDocumentForm(props: NonLineItemDocumentFormProps) {
  const { mode, providedDocumentId, providedDocumentCode, providedDocumentTitle, onClose, customSuccessCallback, dialogDisplay, internalRefDocument, internalRefDocumentDef, isQuickEdit } = props
  const loggedinUserCode = localStorage.getItem('code')
  const { docTitle, code } = useParams()
  const { smallScreen } = useSmallScreen();
  const title = providedDocumentTitle ? providedDocumentTitle : docTitle
  const documentCode = providedDocumentCode ? providedDocumentCode : code
  const [period, setPeriod] = React.useState('')
  const queryClient = useQueryClient()
  const dId: any = providedDocumentId ? providedDocumentId : sampleDocuments?.find((sample: any) => sample.name === title!.replace(/-/g, ' '))?.voucherDef
  const { data: documentInfo, isLoading: documentInfoLoading, isSuccess: documentInfoSuccess } = useQuery({
    queryKey: ['document_info'],
    queryFn: () => getDocumentToUpdateInfo(providedDocumentCode ? providedDocumentCode.split(',')?.at(0) || '' : documentCode as string),
    enabled: !!documentCode
  },
  )
  const [columns, setColumns] = React.useState<GridColDef[]>(initialColumnState)
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const [selectedDocumentDetail, setSelectedDocumentDetail] = React.useState<{
    code: string,
    amount: number,
    dataSource: 'rowSelected' | 'cellUpdated'
  }[]>([])
  console.log(selectedDocumentDetail)
  const apiRef = useGridApiRef();
  // const apiRef = useGridApiRef();
  // const [hasUnsavedRows, setHasUnsavedRows] = React.useState(false);
  // const unsavedChangesRef = React.useRef<{
  //   unsavedRows: Record<GridRowId, GridValidRowModel>;
  //   rowsBeforeChange: Record<GridRowId, GridValidRowModel>;
  // }>({
  //   unsavedRows: {},
  //   rowsBeforeChange: {},
  // });

  const processRowUpdate = (newRow: GridRowModel, oldRow: GridRowModel) => {
    if (Number(newRow?.payment) > newRow?.amountDue) {
      throw {
        response: {
          data: {
            message: 'Payment amount can not exceed remaining amount'
          }
        }
      }
    }
    // Update the rows state with the new data
    const rowId = newRow.code;
    const detailAlreadyExists = selectedDocumentDetail?.find((docDetail) => docDetail?.code === rowId)
    if (detailAlreadyExists) {
      const index = selectedDocumentDetail?.findIndex((docDetail) => docDetail?.code === rowId)
      const copy = [...selectedDocumentDetail]
      copy.splice(index, 1, { ...detailAlreadyExists, amount: Number(newRow?.payment) })
      setSelectedDocumentDetail(copy);
      return newRow;
    }
    setSelectedDocumentDetail([...selectedDocumentDetail, {
      code: rowId as string,
      amount: Number(newRow?.payment),
      dataSource: 'cellUpdated'
    }])
    return newRow;
  };
  const [snackbar, setSnackbar] = React.useState<Pick<
    AlertProps,
    'children' | 'severity'
  > | null>(null);
  const handleCloseSnackbar = () => setSnackbar(null);
  const handleProcessRowUpdateError = (error: any) => {
    setSnackbar({ children: error.response.data.message, severity: 'error' });
  }
  const discardChanges = React.useCallback(() => {
    setSelectedDocumentDetail([])
    setRowSelectionModel([])
  }, []);

  const { activeBranch, companyDetail, userDetail } = React.useContext(BranchContext)
  const { open: navDrawerOpened } = React.useContext(drawerStateContext)
  const theme = useTheme();
  const { mediumScreen } = useSmallScreen();
  const date = dayjs()
  const [notificationSnackbarOpen, setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity, setNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleNotificationSnackbarClose = () => {
    setNotificationSnackbarOpen(false)
  }

  // to filter by tin number for suppliers and by code for articles
  const consigneeFilterOptions = createFilterOptions({
    stringify: (option: any) => option.name + option.idNumber
  });
  const { data: documentSettings, error, isFetching: documentSettingFetching, isError } = useQuery({
    queryKey: ['document_settings', dId, activeBranch],
    queryFn: () => InitializeDocument({ voucherDef: String(dId), loggedInUserCode: loggedinUserCode as string, branch: activeBranch }),
    enabled: Boolean(activeBranch)
  })
  const { data: documentReferences } = useQuery({
    queryKey: ['document_references', dId],
    queryFn: () => getDocumentReference(String(dId)),
  })
  const [referedDocumentDefn, setReferedDocumentDefn] = React.useState('')
  const handleReferedDocumentChange = (event: SelectChangeEvent) => {
    setReferedDocumentDefn(event.target.value as string);
  };
  const [referencedDocCode, setReferencedDocCode] = React.useState('')
  const [branchSelectionOff, setBranchSelectionOff] = React.useState(true)
  const [referenceDocBranch, setReferenceDocBranch] = React.useState<any | null>([])
  const [referenceDocBranchInputValue, setReferenceDocBranchInputValue] = React.useState('')
  const [referenceDocAnchorEl, setReferenceDocAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const handleReferenceDocFilterClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setReferenceDocAnchorEl(event.currentTarget);
  };

  const handleReferenceDocFilterClose = () => {
    setReferenceDocAnchorEl(null);
  };

  const openReferenceDocFilter = Boolean(referenceDocAnchorEl);
  const referenceDocFilterId = openReferenceDocFilter ? 'referenceDoc-filter' : undefined;
  // document settings   
  const enableSourceStore = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Source Store')?.currentValue === 'True'
  const enableDestinationStore = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Destination Store')?.currentValue === 'True'
  const useFlexibleDate = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Use Flexible Date')?.currentValue === 'True'
  // const taxPriority = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Tax Priority')?.currentValue
  // const voucherTaxType = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Voucher Tax Type')?.currentValue
  const valueIsTaxInclusive = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
  // const valueIsTaxInclusive =  true
  const enableNewConsignee = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable New Consignee Maintenance')?.currentValue === 'True'
  // const allowLineItemDuplication = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Allow LineItem Duplication')?.currentValue === 'True'
  const valueType = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Value Type')?.currentValue
  const valueRule = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Value Rule')?.currentValue
  const enablePaymentOption = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Payment Option')?.currentValue === 'True'
  const referredPriceRule = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Referred Price Rule')
  const printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly' = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Print Values')?.currentValue
  const enableFlexibleTax = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Flexible Tax')?.currentValue === 'True'
  const enableAttachment = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Attachment')?.currentValue === 'True'
  const paperSize = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Paper Size').currentValue as string
  const enableCreditAccount = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Credit Account').currentValue === 'True'
  const enableDocumentDateExpiry = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Enable Barcode Scanning').currentValue === 'True'
  const calculateTotalFromPaymentRowSums = documentSettings?.configuration.find((conf: any) => conf?.attribute == 'Print Catalogue Automatically')?.currentValue === 'True'
  const componentRef = React.useRef<null | HTMLElement>(null)
  const handlePrinting = useReactToPrint({
    content: () => componentRef.current,
    pageStyle: `@page { size: ${paperSize}; margin: 10mm; background: white }`,
  })
  // payment method initial data and field states 
  const { data: paymentMethods, } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: () => getLookups('Payment Methods', 'CoMP000000188'),
    enabled: enablePaymentOption && (mode === 'EDIT' ? documentInfoSuccess : true)
  })
  const { data: dateExtns, } = useQuery({
    queryKey: ['dateExtns'],
    queryFn: () => getLookups('Document Date Extension', 'CoMP000000188'),
    enabled: enableDocumentDateExpiry,
  })
  const [paymentDate, setPaymentDate] = React.useState(dayjs())
  const [selectedPaymentMethod, setSelectedPaymentMethod] = React.useState<any>(null)
  const [paymentMethodInputValue, setPaymentMethodInputValue] = React.useState('')
  const [paymentRows, setPaymentRows] = React.useState<PaymentRow[]>([
    {
      id: randomId(),
      method: '',
      amount: '0',
      referenceNumber: '',
      remark: '',
      description: '',
    }
  ])
  const [expandedPaymentRows, setExpandedPaymentRows] = React.useState<Record<string, boolean>>({});
  const togglePaymentRow = (id: string) => {
    setExpandedPaymentRows(prev => ({ ...prev, [id]: prev[id] !== false ? false : true }))
  }
  console.log('paymentRows', paymentRows)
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
    setSelectedPaymentMethod(null)
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = { ...rowToUpdate, method: '', amount: '0', referenceNumber: '', remark: '' }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setPaymentRows(rowsCopy)
    }
  }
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
  const [showPreview, setShowPreview] = React.useState(false)
  const [fromDate, setFromDate] = React.useState(dayjs())
  const [toDate, setToDate] = React.useState(dayjs())
  const [documentStates, setDocumentStates] = React.useState<any[]>([])
  const handleGoBack = () => {
    // const path = mode === 'CREATE' ? `/document/${title}/view?type=NL&dateCriteria=daily` : `/document/${title}/view?type=NL&dateCriteria=daily&detailOpen=${true}&selectedDocument=${documentCode}`
    if (onClose) {
      onClose(false)
      return
    }
    const doc = sampleDocuments.find((sampleDoc: any) => sampleDoc?.voucherDef === dId as string)
    const documentType = doc?.isLineitem ? 'L' : 'NL'
    const documentDateCriteria = doc?.documentFilterCriteria?.toLowerCase()
    navigate(`/document/${title?.replace(/\s/g, '-')}/view?dateCriteria=${documentDateCriteria || 'showall'}&type=${documentType || 'L'}`)
  }
  const [consignee, setConsignee] = React.useState<any>(null)
  const [secondConsignee, setSecondConsignee] = React.useState<any>(null)
  const [consigneeInputValue, setConsigneeInptValue] = React.useState('')
  const [secondConsigneeInputValue, setSecondConsigneeInptValue] = React.useState('')
  const [thirdConsignee, setThirdConsignee] = React.useState<any>(null)
  const [fourthConsignee, setFourthConsignee] = React.useState<any>(null)
  const [thirdConsigneeInputValue, setThirdConsigneeInputValue] = React.useState<any>(null)
  const [fourthConsigneeInputVlaue, setFourthConsigneeInputValue] = React.useState<any>(null)
  const handleConsigneeChange = (e: any, newValue: any) => {
    setConsignee(newValue)
  }
  const [terms, setTerms] = React.useState<{ [key: string]: any } | any>()
  const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const name = e.target.name;
    setTerms({
      ...terms,
      [name]: value
    })
  }
  const { data: documentsToRefer, refetch: refetchDocumentsToRefer, isFetching: documentsToReferLoading } = useQuery({
    queryKey: ['reference_document_list', referedDocumentDefn, mode, documentCode],
    queryFn: () => getNonlineitemReferences({
      voucherDefinition: referedDocumentDefn,
      relationalStates: documentStates?.map((s: any) => s?.state)?.join(','),
      startDate: (fromDate?.format('YYYY-MM-DD') !== 'Invalid Date' && mode !== 'REFERENCE') ? fromDate?.format('YYYY-MM-DD') : undefined,
      endDate: (toDate?.format('YYYY-MM-DD') !== 'Invalid Date' && mode !== 'REFERENCE') ? toDate?.format('YYYY-MM-DD') : undefined,
      // consignee:consignee?.code,
      branch: referenceDocBranch?.map((b: any) => b?.code)?.join(','),
      referringVoucherDefn: Number(dId),
      code: mode === 'REFERENCE' ? documentCode : referencedDocCode
    }),
    enabled: Boolean(referedDocumentDefn) && Boolean(referenceDocBranch),
    refetchOnWindowFocus: false,
  })
  const [documentNote, setDocumentNote] = React.useState('')
  const [attachmentFiles, setAttachmentFiles] = React.useState<File[]>([])
  const openAttachments = (acceptedImages: any) => {
    const newFiles = acceptedImages.map((file: any, index: number) => {
      return {
        file: file
      }
    });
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
  const [currentOcrRowId, setCurrentOcrRowId] = React.useState<string | null>(null);
  const [selectedOcrFile, setSelectedOcrFile] = React.useState<File | null>(null);
  const [currentOcrProvider, setCurrentOcrProvider] = React.useState<string>('CBE');
  const ocrFileUploadRef = React.useRef<HTMLInputElement | null>(null);
  const ocrMutation = useMutation({
    mutationFn: processReceipt,
    onSuccess: (response) => {
      const { amount, reference, } = response.data;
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
      const formData = new FormData();
      formData.append('file', file);
      formData.append('provider', currentOcrProvider);
      ocrMutation.mutate(formData);
      setSelectedOcrFile(file);
    }
    if (event.target) {
      event.target.value = '';
    }
  };
  const [sourceStore, setSourceStore] = React.useState<any>(null)
  const [destinationStore, setDestinationStore] = React.useState<any>(null)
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
  const [dueDate, setDueDate] = React.useState<Dayjs | null>(date.add(30, 'day'))
  const [documentExpirationTimeValue, setDocumentExpirationTimeValue] = React.useState('1')
  const [documentExpirationTimeFactor, setDocumentExpirationTimeFactor] = React.useState<'day' | 'week' | 'month' | 'year'>('week')
  const [amount, setAmount] = React.useState('0')
  // console.log(amount)
  const [providedNonLineitemReference, setProvidedNonLineitemReference] = React.useState<{ id: string, code: string, paidAmount: number, totalAmount: number, name: string, selected: boolean }[]>([])
  const [maxReferedAmount, setMaxReferedAmount] = React.useState(-1)
  const documentName = title?.replace(/-/g, ' ')
  const doucmentTitle = mode === 'CREATE' ? `Add New | ${documentName}` : `Edit | ${documentCode}`
  React.useEffect(() => {
    document.title = doucmentTitle
  }, [doucmentTitle])
  const navigate = useNavigate();
  // get details for mulitiple items
  // load detail of the document that's saved if automatic document preveiew is on 
  const [documentToPreview, setDocumentToPreview] = React.useState('')
  const [mandatoryConsigneeError, setMandatoryConsigneeError] = React.useState('')
  const [zeroAmountError, setZeroAmountError] = React.useState('')
  const [paymentvalidationErros, setPaymentValidationErrors] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [extenssionValidationErros, setExtenssionValidationErrors] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [termValidationErros, setTermValidationErrors] = React.useState<{ name: string, errorDescription: string }[]>([])
  const [showValidationErrors, setShowValidationErrors] = React.useState(false)
  const errorBoxRef = React.useRef<HTMLDivElement | null>(null)
  const clearDocumentFields = () => {
    setPaymentRows([
      {
        id: randomId(),
        method: '',
        amount: '0',
        referenceNumber: '',
        remark: '',
        description: '',
      }
    ])
    setMandatoryConsigneeError('')
    setZeroAmountError('');
    setDocumentNote('')
    setAmount('0')
    setSelectedDocumentDetail([])
    setRowSelectionModel([])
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
    // unsavedChangesRef.current = {
    //   unsavedRows: {},
    //   rowsBeforeChange: {},
    // };
    setConsignee(null)
    setSecondConsignee(null)
    setThirdConsignee(null)
    setFourthConsignee(null)
    setShowValidationErrors(false);
    setProvidedNonLineitemReference([]);
  }
  const [attachmentNotificationSnackbarOpen, setAttachmentNotificationSnackbarOpen] = React.useState(false)
  const [attachmentNotificationSeverity, setAttachmentNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleAttachmentNotificationSnackbarClose = () => {
    setAttachmentNotificationSnackbarOpen(false)
  }
  const attachmentMutation = useMutation({
    mutationFn: uploadAttachment,
    mutationKey: ['upload_attachment'],
    onSuccess: () => {
      setAttachmentNotficationSeverity('success')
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
  const mutation = useMutation({
    //networkMode:'always',
    mutationFn: mode === 'EDIT' ? updateDocument : saveV,
    onSuccess: (data) => {
      const documentCode = data?.data?.data?.voucher_data?.code
      handleAttachmentUpload(documentCode)
      clearDocumentFields()
      setNotficationSeverity('success')
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'reference_document_list'
      })
      if (mode === 'EDIT' && !enableAttachment) {
        navigate(-1)
      }
      if (enableAttachment) {
        setDocumentToPreview(documentCode)
        addSearchParam('type', `NL`)
        addSearchParam('detailOpen', `${true}`)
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
        const issueDate = dayjs(data?.data?.data?.voucher_data?.IssuedDate || date).format('YYYY-MM-DD')
        navigate(`/document/${documentDetail.name.replace(/\s/g, '-')}/view?dateCriteria=atdo&fromDate=${issueDate}&toDate=${issueDate}&detailOpen=true&selectedDocument=${documentCode}&type=${documentDetail?.isLineitem ? 'L' : 'NL'}`)
      }
      if (onClose) {
        onClose(true)
      }
    },
    onError: () => {
      setNotficationSeverity('error')
    },
    onSettled: () => {
      setNotificationSnackbarOpen(true)
    }
  })
  const [pdfUrl, setPdfUrl] = React.useState<string | null>(null); // for automatic print preview
  const mainContentRef = React.useRef<null | HTMLElement>(null)
  const footerRef = React.useRef<null | HTMLElement>(null)
  const [generatingPdf, setGeneratingPdf] = React.useState(false)
  const closeModal = () => {
    setPdfUrl(null);
    URL.revokeObjectURL(pdfUrl as string); // Clean up URL object
    // window.location.reload();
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
        voucher: mode === 'CREATE' ? documentSettings?.voucher_code : documentInfo?.voucher_data?.code,
      })
    }
    return termValues
  }

  const handleVSave = async () => {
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
    const dateExtension: {
      type: string,
      date: string,
    }[] = []
    if (documentExpirationTimeFactor && documentExpirationTimeValue && enableDocumentDateExpiry) {
      const dateValue = dayjs().add(Number(documentExpirationTimeValue), documentExpirationTimeFactor)
      dateExtension.push({
        type: dateExtns?.find((extn: any) => extn?.description === 'Valid Untill')?.code,
        date: dateValue.format('YYYY-MM-DD HH:mm:ss.SSS')
      })
    }
    if (enablePaymentOption && paymentDate) {
      dateExtension.push({
        type: dateExtns?.find((extn: any) => extn?.description === 'Payment Date')?.code,
        date: paymentDate.format('YYYY-MM-DD HH:mm:ss.SSS')
      })
    }
    const termsDescription = terms ? Object?.keys(terms!) : null
    const extenssionDescription = voucherExtenssions ? Object?.keys(voucherExtenssions!) : null
    let nonLineItemReference: { code: string, amount: number }[] = []
    if (selectedDocumentDetail.length > 0) {
      nonLineItemReference = selectedDocumentDetail.map((detail: any) => ({
        code: detail?.code,
        amount: detail?.amount,
      }))
    }

    if (mode === 'EDIT') {
      if (providedNonLineitemReference.length > 0) {
        const structuredNonLineItemReference = providedNonLineitemReference
          .filter(ref => ref.selected)
          .map((ref) => {
            return {
              code: ref?.code,
              amount: ref?.paidAmount,
            }
          })
        nonLineItemReference = nonLineItemReference.concat(structuredNonLineItemReference)
      }
    }
    const computedIssueDate = (mode !== 'EDIT' && dayjs(issueDate).isSame(dayjs(), 'day')) ? dayjs() : dayjs(issueDate);
    const vData: any = {
      branch: activeBranch,
      voucher_data: {
        code: mode === 'CREATE' ? documentSettings?.voucher_code : documentInfo?.voucher_data?.code,
        referredVoucherDefn: internalRefDocumentDef ? internalRefDocumentDef : referedDocumentDefn ? referedDocumentDefn : null,
        referencedDocumentCode: internalRefDocument ? [internalRefDocument] : nonLineItemReference?.length > 0 ? nonLineItemReference.map((ref) => ref?.code) : null,
        voucherDefinition: Number(dId),
        consignee: consignee?.code,
        IssuedDate: computedIssueDate.format('YYYY-MM-DD HH:mm:ss.SSS'),
        dueDate: enableCreditAccount ? dayjs(dueDate).format('YYYY-MM-DD') : null,
        year: computedIssueDate.get('year'),
        month: computedIssueDate.get('month') + 1,
        date: computedIssueDate.get('date'),
        IsIssued: documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'PREPARED')?.hasIssuingEffect ? 'True' : "False",
        IsVoid: 'False',
        // grandTotal:(mode !== 'REFERENCE' && nonLineItemReference?.length > 0) ? nonLineItemReference.reduce((acc:number,cv)=>cv?.amount + acc,0) : amount,
        grandTotal: amount,
        period: null,
        remark: '',
        type: 'LKUP000000853',
        latestObj: mode === 'EDIT' ? isQuickEdit ? 'OSD000000112' : "OSD000000051" : "OSD000000043",
      },
      line_item_data: [],
      activity_data: {
        orgUnitDef: activeBranch,
        device: null,
        user: localStorage.getItem('code'),
        activitiyDefinition: mode === 'EDIT' ?
          isQuickEdit ? documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'Quick Edit')?.activityDefinition : documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'EDITED')?.activityDefinition :
          documentSettings?.role_activity_privillage?.find((activity: any) => activity?.objectstate === 'PREPARED')?.activityDefinition
      },
      voucher_value_data: {
        discount: 0,
        subTotal: 0,
        additionalCharge: 0,
      },
      tax_transaction_data: [],
      // advancePayment:
      voucher_extension_transaction_data: extenssionDescription ? createExtenssionObject(extenssionDescription) : null,
      voucher_term: termsDescription ? createTermsObject(termsDescription) : null
    }

    vData.nonLineItemReference = nonLineItemReference
    if (documentNote) (
      vData.voucher_note_data = { note: documentNote }
    )
    if (enablePaymentOption) {
      vData.advancePayment = paymentRows.map((paymentRow) => (
        {
          paymentMethod: paymentRow.method,
          amount: Number(paymentRow.amount),
          depositRef: paymentRow.referenceNumber,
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
      mandatoryConsigneeError || zeroAmountError
      // paymentvalidationErros?.length > 0 || 
      // extenssionValidationErros?.length > 0 || 
      // termValidationErros?.length>0 
    ) {
      setShowValidationErrors(true)
      errorBoxRef.current?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    if (mutation.isPending) {
      return
    }
    if (mode === 'EDIT') {
      setChangesWereMade(false)
    }
    mutation.mutate(vData)
  }

  React.useEffect(() => {
    if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
      setReferenceDocBranch(userDetail?.organizationunitdefinition?.filter((b: any) => b?.code === activeBranch))
      if (userDetail?.organizationunitdefinition?.length > 1) {
        setBranchSelectionOff(false)
      }
    }
  }, [userDetail, activeBranch])

  React.useEffect(() => {
    const changes = consignee || documentNote
    if (changes) {
      setChangesWereMade(true)
      return;
    }
    setChangesWereMade(false)

  }, [consignee, documentNote])
  // React.useEffect(() => {
  //   if (consignee) {
  //     setMandatoryConsigneeError('');
  //   }
  //   else {
  //     setMandatoryConsigneeError('Consignee is Mandatory')
  //   }
  // }, [consignee])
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
    if (Boolean(documentCode) && (mode !== 'CREATE')) {
      const prodIdedConsignee = documentSettings?.first_consignee?.consignee?.find((consignee: any) => consignee.code === documentInfo?.voucher_data?.consignee)
      const provIdedSecondConsignee = documentSettings?.second_consignee?.consignee?.find((consignee: any) => consignee.code === documentInfo?.voucher_data?.first_consignee?.code)
      const provIdedThirdConsignee = documentSettings?.third?.consignee?.find((consignee: any) => consignee.code === documentInfo?.voucher_data?.second_consignee?.code)
      const proVIdedSourceStore = documentSettings?.source_store.find((ss: any) => ss?.store === documentInfo?.store_taransaction_data?.source)
      const provIdedDestinationStore = documentSettings?.destination_store.find((ds: any) => ds?.store === documentInfo?.store_taransaction_data?.destination)
      const prodIdedNote = documentInfo?.voucher_note_data?.note
      const prodIdedIssueDate = dayjs.utc(documentInfo?.voucher_data?.IssuedDate)
      const providedGrandTotal = documentInfo?.voucher_data?.grandTotal
      const providedPaymentMethodDetail = documentInfo?.payment_info
      const providedReferedDocumentCode = mode === 'REFERENCE' ? documentInfo?.voucher_data?.voucherDefinition : documentInfo?.referredVoucherDefn
      const providedNonLineitemReference = documentInfo?.nonlineitem_referece_info
      if (Array.isArray(providedNonLineitemReference) && providedNonLineitemReference?.length > 0 && mode === 'EDIT') {
        setProvidedNonLineitemReference(providedNonLineitemReference.map((prov: any) => ({ ...prov, id: randomId(), selected: true })))
      }
      if (providedReferedDocumentCode) {
        setReferedDocumentDefn(providedReferedDocumentCode)
      }
      const providedPeriod = documentInfo?.period
      if (providedPeriod) {
        setPeriod(providedPeriod)
      }
      const providedExtenssions = documentInfo?.voucher_extension_transaction_data?.reduce((acc: any, cv: any) => ({
        ...acc, [cv?.voucherExtension]: cv?.number
      }), {})
      if (Array.isArray(providedPaymentMethodDetail) && providedPaymentMethodDetail?.length > 0 && mode === 'EDIT') {
        setPaymentRows(providedPaymentMethodDetail?.map((paymentDetail: any) => ({
          id: randomId(),
          method: paymentDetail?.paymentMethod,
          amount: paymentDetail?.amount,
          referenceNumber: paymentDetail?.depositRef ? paymentDetail?.depositRef : '',
          remark: '',
          description: paymentDetail?.description,
        })))
      }
      setIssueDate(prodIdedIssueDate)
      if (providedGrandTotal && mode !== 'REFERENCE') {
        setAmount(providedGrandTotal)
      }
      setVoucherExtenssions(providedExtenssions)
      if (Array.isArray(documentInfo?.voucher_term) && documentInfo?.voucher_term?.length > 0 && Array.isArray(documentSettings?.voucher_term) && documentSettings?.voucher_term?.length > 0) {
        setTerms(
          documentInfo?.voucher_term?.reduce((acc: any, cv: any) => ({
            ...acc, [cv?.code]: cv?.value
          }), {})
        )
      }
      if (prodIdedNote) {
        setDocumentNote(prodIdedNote)
      }
      if (prodIdedConsignee) {
        setConsignee(prodIdedConsignee)
      }
      if (enableSourceStore && proVIdedSourceStore) {
        setSourceStore(proVIdedSourceStore)
      }
      if (enableDestinationStore && provIdedDestinationStore) {
        setDestinationStore(provIdedDestinationStore)
      }
      if (provIdedSecondConsignee) {
        setSecondConsignee({ ...provIdedSecondConsignee, requiredGsl: documentSettings?.second_consignee?.requiredGslCode })
      }
      if (provIdedThirdConsignee) {
        setThirdConsignee({ ...provIdedThirdConsignee, requiredGsl: documentSettings?.third_consignee?.requiredGslCode })
      }
      return;
    }
    setVoucherExtenssions(
      documentSettings?.vouher_extension_by_defn?.reduce((acc: any, cv: any) => ({
        ...acc, [cv?.code]: ""
      }), {})
    )
    if (Array.isArray(documentSettings?.voucher_term) && documentSettings?.voucher_term?.length > 0 && (!Array.isArray(documentInfo?.voucher_term) || documentInfo?.voucher_term?.length === 0)) {
      setTerms(
        documentSettings?.voucher_term?.reduce((acc: any, cv: any) => ({
          ...acc, [cv?.code]: cv?.defaultValue
        }), {})
      )
    }
    const defaultSourceStore = documentSettings?.source_store?.find((ss: any) => ss?.isDefault)
    const defaultDestinationStore = documentSettings?.destination_store?.find((ds: any) => ds?.isDefault)
    if (defaultSourceStore && enableSourceStore && dId !== 121) {
      setSourceStore(defaultSourceStore)
    }
    if (defaultDestinationStore && enableDestinationStore && dId !== 121) {
      setDestinationStore(defaultDestinationStore)
    }

  }, [documentCode, documentInfo, documentSettings, mode])
  React.useEffect(() => {
    if (mode === 'CREATE') {
      clearDocumentFields();
    }
  }, [dId])
  React.useEffect(() => {
    if (Array.isArray(documentReferences) && documentReferences?.length > 0) {
      setReferedDocumentDefn(documentReferences?.at(0)?.referenceObject)
    }
  }, [documentReferences])
  React.useEffect(() => {
    if (Array.isArray(documentReferences) && documentReferences?.length > 0) {
      if (referedDocumentDefn) {
        const referedDocumentDetail = documentReferences?.find((ref: any) => ref?.referenceObject === referedDocumentDefn)
        if (referedDocumentDetail) {
          setDocumentStates(referedDocumentDetail?.states)
        }
      }
    }
  }, [documentReferences, referedDocumentDefn])
  React.useEffect(() => {
    if (documentsToReferLoading) {
      discardChanges();
    }
  }, [documentsToReferLoading])
  React.useEffect(() => {
    if (!calculateTotalFromPaymentRowSums) {
      if (enablePaymentOption && mode === 'CREATE') {
        const stateCopy = [...paymentRows]
        const firstEl = stateCopy[0]
        const updatedRow = { ...firstEl, amount: String(amount) }
        stateCopy.splice(0, 1, updatedRow)
        setPaymentRows(stateCopy)
      }
      if (Number(amount) > 0) {
        setZeroAmountError('')
      }
      else {
        setZeroAmountError('Amount Can not be zero')
      }
    }
  }, [amount, mode, calculateTotalFromPaymentRowSums])
  React.useEffect(() => {
    if (calculateTotalFromPaymentRowSums) {
      const rowsWithValidAmount = paymentRows?.filter((row) => !Number.isNaN(Number(row?.amount)))
      const sumOfValidAmounts = rowsWithValidAmount?.reduce((acc: any, cv: any) => acc + Number(cv?.amount), 0)
      if (sumOfValidAmounts > 0) {
        setAmount(String(sumOfValidAmounts))
        setZeroAmountError('')
      } else {
        setZeroAmountError('Amount Can not be zero')
      }
    }
  }, [calculateTotalFromPaymentRowSums, paymentRows])
  React.useEffect(() => {
    if (Array.isArray(documentsToRefer) && documentsToRefer.length > 0) {
      if (rowSelectionModel.length === 0) {
        setSelectedDocumentDetail(selectedDocumentDetail.filter((docDetail) => !(docDetail.dataSource === 'rowSelected')))  // remove selected doc detials 
        const existingSelectedDocs = selectedDocumentDetail.filter((docDetail) => docDetail.dataSource === 'rowSelected')
        const existingSelectedDocCodes = existingSelectedDocs?.map((selected) => selected.code)
        if (existingSelectedDocs?.length > 0) {
          existingSelectedDocCodes.forEach((id) => {
            const removedDocument = documentsToRefer?.find((doc: any) => doc?.code === id)
            if (apiRef.current?.updateRows) {
              apiRef.current.updateRows([{ ...removedDocument, payment: null }])
            }
          })
        }
        return;
      }
      rowSelectionModel.forEach((id) => {
        const docDetail = documentsToRefer?.find((doc: any) => doc?.code === id)
        if (apiRef.current?.updateRows) {
          apiRef.current.updateRows([{ ...docDetail, payment: docDetail?.amountDue }])
        }
      })
      const rowSelectedDocumentDetails = selectedDocumentDetail.filter((selectedDoc) => selectedDoc?.dataSource === 'rowSelected')
      const rowSelecteDocumentCodes = rowSelectedDocumentDetails.map((selected) => selected?.code)
      const cellUpdatedDocumentCodes = selectedDocumentDetail.filter((selectedDoc) => selectedDoc?.dataSource === 'cellUpdated')?.map((selected) => selected?.code)
      const newIds = rowSelectionModel.filter((id: any) => !rowSelecteDocumentCodes.includes(id)) // fiter items that are not selected already
      const newDocDetails = documentsToRefer?.filter((doc: any) => newIds?.includes(doc?.code))?.map((doc: any) => ({ code: doc?.code, amount: doc?.amountDue, dataSource: 'rowSelected' }))
      const alreadyUpdatedIds = rowSelectionModel.filter((id: any) => cellUpdatedDocumentCodes.includes(id)) //filter ids that are selected and also their pyament value is updated already
      const removedIds = rowSelecteDocumentCodes?.filter((code) => !rowSelectionModel.includes(code))// filter documents that are removed from selection
      const filteredDocumentDetail = rowSelectedDocumentDetails?.filter((docDetail) => !removedIds.includes(docDetail?.code))  //construct new document detail removing unselected rows
      const findalData = [...filteredDocumentDetail, ...newDocDetails] as typeof selectedDocumentDetail
      if (alreadyUpdatedIds.length > 0) {
        alreadyUpdatedIds.forEach((id) => {
          const docDetail = documentsToRefer?.find((doc: any) => doc?.code === id)
          const index = findalData.findIndex((fData) => fData?.code === id)
          findalData.splice(index, 1, { code: id as string, amount: Number(docDetail?.amountDue), dataSource: 'rowSelected' })
        })
      }
      setSelectedDocumentDetail(findalData)
      if (removedIds.length > 0) {
        const removedDocuments = documentsToRefer?.filter((doc: any) => removedIds.includes(doc?.code))
        if (apiRef.current?.updateRows) {
          apiRef.current.updateRows(removedDocuments.map((removedDoc: any) => ({ ...removedDoc, payment: null })))
        }
      }
    }
  }, [rowSelectionModel, documentsToRefer])

  React.useEffect(() => {
    // if (mode !== 'REFERENCE') {
    const remainingAmountSum = selectedDocumentDetail?.reduce((acc: number, cv) => acc + cv.amount, 0);
    if (selectedDocumentDetail.length > 0) {
      if (mode === 'EDIT' && providedNonLineitemReference.length > 0) {
        const totalPaidAmount = providedNonLineitemReference
          ?.filter(ref => ref.selected)
          ?.reduce((acc: number, cv: any) => acc + (Number(cv.paidAmount) || 0), 0);
        setAmount((Number(remainingAmountSum) + Number(totalPaidAmount)).toFixed(3));
        return;
      }
      setAmount(remainingAmountSum?.toFixed(3));
    }
    else {
      if (providedNonLineitemReference.length > 0) {
        const totalPaidAmount = providedNonLineitemReference
          ?.filter(ref => ref.selected)
          ?.reduce((acc: number, cv: any) => acc + (Number(cv.paidAmount) || 0), 0);
        setAmount(totalPaidAmount?.toFixed(3))
        return;
      }
      // setAmount('0');
    }
  }, [selectedDocumentDetail, providedNonLineitemReference])
  React.useEffect(() => {
    if (mode === 'REFERENCE' && Array.isArray(documentsToRefer) && documentsToRefer.length > 0) {
      const amntSum = documentsToRefer?.reduce((acc: number, cv: any) => acc + cv.amountDue, 0)
      // setAmount(amntSum?.toFixed(3))
      setMaxReferedAmount(amntSum?.toFixed(3))
      setRowSelectionModel(documentsToRefer?.map((doc: any) => doc?.code))
      // if (providedDocumentCode && providedDocumentCode?.split(',').length > 0) {
      //   setProvidedNonLineitemReference(
      //     documentsToRefer.map((doc: any) => (
      //       {
      //         code: doc?.code,
      //         amount: doc?.amountDue,
      //       }
      //     ))
      //   )
      // }
    }
  }, [documentsToRefer, mode])
  React.useEffect(() => {
    const providedPaymentMethodDetail = documentInfo?.payment_info
    if (Array.isArray(providedPaymentMethodDetail) && providedPaymentMethodDetail?.length > 0) {
      return;
    }
    if (Array.isArray(paymentMethods) && paymentMethods.length > 0) {
      const defaultPaymentMethod = paymentMethods?.find((method: any) => method?.isDefault)
      if (defaultPaymentMethod) {
        setSelectedPaymentMethod(defaultPaymentMethod)
        setPaymentRows(
          [
            {
              id: randomId(),
              method: defaultPaymentMethod.code,
              amount: '0',
              referenceNumber: '',
              remark: '',
              description: defaultPaymentMethod?.description,
            }
          ]
        )
      }
    }
  }, [paymentMethods, documentInfo])
  const gridRows = React.useMemo(() => {
    return (documentsToRefer || []).map((row: any) => {
      const selectionDetail = selectedDocumentDetail.find((d) => d.code === row.code);
      return {
        ...row,
        payment: selectionDetail ? selectionDetail.amount : null
      }
    });
  }, [documentsToRefer, selectedDocumentDetail]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        mx: 1,
      }}
    >
      {
        (documentSettingFetching || documentInfoLoading || documentsToReferLoading) ? (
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
                  height: `calc(100vh - ${dialogDisplay ? '80px' : '140px'})`,
                  overflowY: 'auto',
                  gap: 1,

                }}
              >
                <Box sx={{
                  display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between',
                  px: 1,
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
                            (
                              mandatoryConsigneeError || zeroAmountError
                              // paymentvalidationErros?.length>0 || 
                              // extenssionValidationErros?.length>0 || 
                              // termValidationErros?.length>0 ||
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
                                    {/* <>
             {
              extenssionValidationErros?.map((validationError)=>(
                <Typography key={validationError.name} variant='body2'>
                <strong>&bull;</strong>  {validationError.errorDescription}
              </Typography>
              ))
            }
           </> */}
                                    {
                                      zeroAmountError && (
                                        <Typography variant='body2'>
                                          <strong>&bull;</strong>  {zeroAmountError}
                                        </Typography>
                                      )
                                    }
                                    {
                                      mandatoryConsigneeError && (
                                        <Typography variant='body2'>
                                          <strong>&bull;</strong>  {mandatoryConsigneeError}
                                        </Typography>
                                      )
                                    }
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
                        <Grid
                          container
                          spacing={1}
                          sx={{
                            p: 2,
                            backgroundColor: '#f9f9fb',
                          }}
                        >
                          <Grid item xs={12} sm={7}>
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
                                      >
                                        <Autocomplete
                                          fullWidth
                                          options={
                                            documentSettings?.first_consignee ? documentSettings?.first_consignee?.consignee?.filter((obj: any, index: any, self: any) =>
                                              index === self.findIndex((t: any) => t.name === obj.name)) : []
                                          }
                                          renderInput={(params) => <TextField {...params} />
                                          }
                                          value={consignee}
                                          filterOptions={consigneeFilterOptions}
                                          onChange={handleConsigneeChange}
                                          inputValue={consigneeInputValue}
                                          onInputChange={(e: any, newValue: any) => setConsigneeInptValue(newValue)}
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
                                            consignee?.idNumber && (
                                              <Typography variant='body2'>
                                                TIN: <span style={{ color: '#1C8BEC' }}>{consignee?.idNumber}</span>
                                              </Typography>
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
                                documentSettings?.third_consignee && (
                                  <Stack spacing={.5}>
                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                      {
                                        documentSettings?.third_consignee?.gslName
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
                                            documentSettings?.third_consignee ? documentSettings?.third_consignee?.consignee?.filter((obj: any, index: any, self: any) =>
                                              index === self.findIndex((t: any) => t.name === obj.name)) : []
                                          }
                                          renderInput={(params) => <TextField {...params} />
                                          }
                                          value={thirdConsignee}
                                          // filterOptions = {consigneeFilterOptions}
                                          onChange={(e, newValue) => {
                                            setThirdConsignee({ ...newValue, requiredGsl: documentSettings?.third_consignee?.requiredGslCode })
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
                                              consigneeType: documentSettings?.third_consignee?.gslType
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
                                  defaultValue={mode !== 'EDIT' ? documentSettings?.voucher_code : documentCode}
                                  InputProps={{
                                    readOnly: true,
                                  }}
                                />
                              </Stack>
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
                                internalRefDocument && (
                                  <Stack
                                    spacing={.5}
                                  >
                                    <Typography variant="body2">
                                      Internal Ref.
                                    </Typography>
                                    <TextField
                                      sx={{ width: '100%' }}
                                      defaultValue={internalRefDocument}
                                      InputProps={{
                                        readOnly: true,
                                      }}
                                    />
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
                                mode === 'EDIT' && providedNonLineitemReference?.length > 0 && !isQuickEdit && (
                                  <Stack
                                    spacing={.5}
                                    sx={{
                                      background: '#FCEBEB',
                                      p: 1
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <Typography variant="body2" fontWeight={600}>
                                        Previous Refs.
                                      </Typography>
                                      {providedNonLineitemReference.length > 0 && (
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                          <Checkbox
                                            size="small"
                                            checked={providedNonLineitemReference.every(r => r.selected)}
                                            indeterminate={providedNonLineitemReference.some(r => r.selected) && !providedNonLineitemReference.every(r => r.selected)}
                                            onChange={(e) => {
                                              const checked = e.target.checked;
                                              setProvidedNonLineitemReference(prev => prev.map(r => ({ ...r, selected: checked })));
                                            }}
                                            sx={{ p: 0.5 }}
                                          />
                                          <Typography variant="caption">Select All</Typography>
                                        </Box>
                                      )}
                                    </Box>
                                    {
                                      providedNonLineitemReference.map((ref, index) => (
                                        <Box
                                          key={ref.id}
                                          sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 2,
                                            backgroundColor: '#f8f9fa',
                                            p: 1.5,
                                            borderRadius: 1,
                                            border: '1px solid #dee2e6',
                                            mb: 1
                                          }}
                                        >
                                          <Checkbox
                                            checked={ref.selected}
                                            onChange={(e) => {
                                              const updatedRefs = [...providedNonLineitemReference];
                                              updatedRefs[index] = { ...ref, selected: e.target.checked };
                                              setProvidedNonLineitemReference(updatedRefs);
                                            }}
                                            sx={{ p: 0.5 }}
                                          />
                                          <Box sx={{ flexGrow: 1 }}>
                                            <Typography variant="body2" fontWeight={600} color={ref.selected ? "primary" : "text.disabled"}>
                                              {ref.name}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                              {ref.code}
                                            </Typography>
                                          </Box>
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <TextField
                                              size="small"
                                              label="Paid Amount"
                                              type="number"
                                              disabled={!ref.selected}
                                              value={ref.paidAmount}
                                              onChange={(e) => {
                                                const value = e.target.value;
                                                const sanitizedValue = Number(value.replace(/[^0-9.]/g, ''));
                                                if (sanitizedValue > ref.totalAmount) return;
                                                const updatedRefs = [...providedNonLineitemReference];
                                                updatedRefs[index] = { ...ref, paidAmount: sanitizedValue };
                                                setProvidedNonLineitemReference(updatedRefs);
                                              }}
                                              InputProps={{
                                                inputProps: { min: 0, max: ref.totalAmount },
                                                sx: { backgroundColor: ref.selected ? 'white' : '#f0f0f0' }
                                              }}
                                              sx={{ width: 130 }}
                                            />
                                            <Box sx={{ minWidth: 80 }}>
                                              <Typography variant="caption" color="text.secondary" display="block">
                                                Total
                                              </Typography>
                                              <Typography variant="body2" fontWeight={500} color={ref.selected ? "text.primary" : "text.disabled"}>
                                                {ref.totalAmount.toLocaleString()}
                                              </Typography>
                                            </Box>
                                          </Box>
                                        </Box>
                                      ))
                                    }
                                  </Stack>
                                )
                              }
                              <Stack
                                spacing={.5}
                              >
                                <Typography variant="body2">
                                  Amount <span style={{ color: 'red' }}>*</span>
                                </Typography>
                                <TextField
                                  value={amount}
                                  onChange={(e) => {
                                    const value = e.target.value;
                                    const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                    if (mode === 'REFERENCE' && maxReferedAmount !== -1 && Number(sanitizedValue) > maxReferedAmount) {
                                      return;
                                    }
                                    setAmount(sanitizedValue)
                                  }}
                                  InputProps={{
                                    readOnly: mode === 'REFERENCE' || rowSelectionModel.length > 0
                                  }}
                                  disabled={calculateTotalFromPaymentRowSums}
                                />
                              </Stack>
                            </Box>
                          </Grid>
                          <Grid item xs={12} sm={7}>

                          </Grid>
                        </Grid>
                        {
                          !isQuickEdit && Array.isArray(documentReferences) && documentReferences?.length > 0 && !internalRefDocument && (
                            <Box>
                              <Paper
                                sx={{
                                  p: 1,
                                  px: 2,
                                  borderRadius: 0,
                                  borderBottom: '1px solid #e5e5e4',
                                  borderTopRightRadius: '8px',
                                  borderTopLeftRadius: '8px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between'
                                }}
                              >
                                <Stack
                                  direction={'row'}
                                  alignItems={'center'}
                                  spacing={2}
                                >
                                  <Typography
                                    variant='subtitle1'
                                    fontWeight={'bold'}
                                  >
                                    References
                                  </Typography>
                                  <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                  >
                                    <Select
                                      sx={{
                                        width: 250,
                                        height: 40,
                                        fontSize: "0.8rem",
                                        ".MuiSelect-select": {
                                          padding: "4px 8px",
                                        },
                                      }}
                                      value={referedDocumentDefn}
                                      onChange={handleReferedDocumentChange}
                                      placeholder='Select Reference Document'
                                    >
                                      {
                                        documentReferences?.map((ref: any) => (
                                          <MenuItem key={ref?.code} value={ref?.referenceObject}>
                                            <Typography variant='body2'>
                                              {
                                                ref?.name
                                              }
                                            </Typography>
                                          </MenuItem>
                                        ))
                                      }
                                    </Select>
                                    {
                                      mode !== 'REFERENCE' && (
                                        <Button
                                          size='small'
                                          variant='text'
                                          startIcon={<FilterListIcon fontSize='small' />}
                                          onClick={handleReferenceDocFilterClick}
                                        >
                                          Filter
                                        </Button>
                                      )
                                    }
                                    <Popover
                                      id={referenceDocFilterId}
                                      open={openReferenceDocFilter}
                                      anchorEl={referenceDocAnchorEl}
                                      onClose={handleReferenceDocFilterClose}
                                      anchorOrigin={{
                                        vertical: 'bottom',
                                        horizontal: 'left',
                                      }}
                                    >
                                      <Stack
                                        spacing={1}
                                        sx={{
                                          p: 2
                                        }}
                                      >
                                        <Stack
                                          spacing={.5}
                                        >
                                          <Typography variant='caption'>
                                            Date Range
                                          </Typography>
                                          <Stack
                                            direction={'row'}
                                            alignItems={'center'}
                                            spacing={1}
                                          >
                                            <StyledDatePicker
                                              value={fromDate}
                                              onChange={(newValue) => setFromDate(newValue as Dayjs)}
                                            />
                                            <Typography>
                                              -
                                            </Typography>
                                            <StyledDatePicker
                                              value={toDate}
                                              onChange={(newValue) => setToDate(newValue as Dayjs)}
                                            />
                                          </Stack>
                                        </Stack>
                                        <Stack
                                          direction={'row'}
                                          alignItems={'center'}
                                          justifyContent={'space-between'}
                                          spacing={1}
                                        >
                                          <Stack
                                            spacing={.5}
                                          >
                                            <Typography variant='caption'>
                                              Branch
                                            </Typography>
                                            <Autocomplete
                                              multiple
                                              disabled={branchSelectionOff}
                                              value={referenceDocBranch}
                                              onChange={(event: any, newValue: any) => {
                                                setReferenceDocBranch(newValue);
                                              }}
                                              inputValue={referenceDocBranchInputValue}
                                              onInputChange={(event, newInputValue) => {
                                                setReferenceDocBranchInputValue(newInputValue);
                                              }}
                                              options={userDetail?.organizationunitdefinition ? userDetail?.organizationunitdefinition : []}
                                              getOptionLabel={(option: any) => option?.branchdesc}
                                              renderInput={(params) => <TextField {...params} size='small' />}
                                              renderOption={(props, option, { inputValue }) => {
                                                const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
                                                const descriptionParts = parse(option.branchdesc, descriptionMatches);
                                                return (
                                                  <Box component='li' sx={{ display: "flex" }} {...props} >
                                                    <li style={{ flexGrow: 1 }}>
                                                      <div>
                                                        {descriptionParts?.map((part: any, index: number) => (
                                                          <Typography
                                                            key={index}
                                                            style={{
                                                              fontWeight: part.highlight ? 700 : 400,
                                                              color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                            }}
                                                            variant='body2'
                                                          >
                                                            {part.text.toLowerCase()}
                                                          </Typography>
                                                        ))}
                                                      </div>
                                                    </li>
                                                  </Box>

                                                );
                                              }}
                                            />
                                          </Stack>
                                          <Stack
                                            spacing={.5}
                                          >
                                            <Typography variant='caption'>
                                              Code
                                            </Typography>
                                            <TextField
                                              placeholder='Search by document code'
                                              name='code'
                                              value={referencedDocCode}
                                              onChange={(e) => setReferencedDocCode(e.target.value)}
                                            />
                                          </Stack>
                                        </Stack>
                                        <Divider />
                                        <Stack
                                          direction={'row'}
                                          alignItems={'center'}
                                          spacing={1}
                                        >
                                          <Button
                                            size='small'
                                            onClick={() => {
                                              refetchDocumentsToRefer()
                                              handleReferenceDocFilterClose()
                                            }}
                                          >
                                            Apply Filter
                                          </Button>
                                          <Button
                                            size='small'
                                            variant='text'
                                            onClick={handleReferenceDocFilterClose}
                                          >
                                            Cancel
                                          </Button>
                                        </Stack>
                                      </Stack>
                                    </Popover>
                                  </Stack>
                                </Stack>
                                <Button
                                  size='small'
                                  variant='text'
                                  onClick={discardChanges}
                                >
                                  Clear Applied Amount
                                </Button>
                              </Paper>
                              <Box sx={{ backgroundColor: 'white', p: 1, height: 250, }}>
                                <StyledDataGrid
                                  density='compact'
                                  rows={gridRows}
                                  columns={columns}
                                  getRowId={(row) => row?.code}
                                  loading={documentsToReferLoading}
                                  hideFooter
                                  disableRowSelectionOnClick
                                  processRowUpdate={processRowUpdate}
                                  onProcessRowUpdateError={handleProcessRowUpdateError}
                                  isCellEditable={(params) => {
                                    return !rowSelectionModel.includes(params.id)
                                  }}
                                  rowSelectionModel={rowSelectionModel}
                                  onRowSelectionModelChange={(newRowSelectionModel) => {
                                    setRowSelectionModel(newRowSelectionModel);
                                  }}
                                  rowSelection
                                  checkboxSelection
                                  keepNonExistentRowsSelected
                                  apiRef={apiRef}
                                />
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
                                    {/* <DatePicker
                                      label="Payment Date"
                                      sx={{
                                        width: 300,
                                      }}
                                      value={paymentDate}
                                      onChange={(newValue) => setPaymentDate(newValue as Dayjs)}
                                    /> */}
                                    {smallScreen ? (
                                      <Stack spacing={1}>
                                        {paymentRows?.map((paymentRow) => (
                                          <Box
                                            key={paymentRow.id}
                                            sx={{
                                              border: '1px solid #e5e5e4',
                                              borderRadius: 1,
                                              p: 1.5,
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
                                                  <Typography variant="body2" fontWeight={'600'}>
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
                                                    <Typography variant="caption" color="text.secondary">Payment Method</Typography>
                                                    {paymentRow?.method ? (
                                                      <Button
                                                        variant='text'
                                                        onClick={() => handlePaymentRowChange(paymentRow.id, 'method', '')}
                                                        sx={{ justifyContent: 'flex-start', px: 0 }}
                                                      >
                                                        {paymentRow?.description}
                                                      </Button>
                                                    ) : (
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
                                                            }
                                                          )
                                                        }}
                                                        options={paymentMethods || []}
                                                        getOptionLabel={(option: any) => option?.description}
                                                        renderInput={(params) => <TextField {...params} size='small' placeholder="Select Payment Method" />}
                                                        sx={{
                                                          width: '100%'
                                                        }}
                                                      />
                                                    )}
                                                  </Stack>
                                                  <Stack spacing={.5}>
                                                    <Typography variant="caption" color="text.secondary">Amount</Typography>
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
                                                    <Typography variant="caption" color="text.secondary">Reference</Typography>
                                                    <TableTextField
                                                      value={paymentRow.referenceNumber}
                                                      onChange={(e) => handlePaymentRowChange(paymentRow.id, 'referenceNumber', e.target.value)}
                                                      disabled={paymentRow.method === 'LKUP000000508'}
                                                      fullWidth
                                                      placeholder="Reference Number"
                                                      name="referenceNumber"
                                                    />
                                                  </Stack>
                                                  <Stack spacing={.5}>
                                                    <Typography variant="caption" color="text.secondary">Remark</Typography>
                                                    <TableTextField
                                                      value={paymentRow.remark}
                                                      onChange={(e) => handlePaymentRowChange(paymentRow.id, 'remark', e.target.value)}
                                                      placeholder="Remark"
                                                      name="remark"
                                                    />
                                                  </Stack>
                                                  <Stack spacing={.5} direction={'row'} alignItems={'center'} sx={{ pt: 0.5 }}>
                                                    <Tooltip
                                                      title={onlyOnePaymentRowLeft ? "" : "Remove"}
                                                      arrow={false}
                                                      placement="bottom"
                                                    >
                                                      <span>
                                                        <IconButton
                                                          onClick={() => {
                                                            handlePaymentRowRemove(paymentRow?.id)
                                                          }}
                                                          disabled={onlyOnePaymentRowLeft}
                                                        >
                                                          <DoDisturbOnOutlinedIcon sx={{ fontSize: '1rem' }} color={onlyOnePaymentRowLeft ? "disabled" : "error"} fontSize="small" />
                                                        </IconButton>
                                                      </span>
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
                                                    <Tooltip
                                                      title={"Payment Row Attachment"}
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
                                                                }
                                                              )
                                                            }}
                                                            options={paymentMethods || []}
                                                            getOptionLabel={(option: any) => option?.description}
                                                            // isOptionEqualToValue={(option, value) => option.code === value.code}
                                                            renderInput={(params) => <TextField {...params} size='small' />}
                                                            sx={{
                                                              width: '100%'
                                                            }}
                                                          />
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
                                                      onChange={(e) => handlePaymentRowChange(paymentRow.id, 'referenceNumber', e.target.value)}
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
                                                      <Tooltip
                                                        title={onlyOnePaymentRowLeft ? "" : "Remove"}
                                                        arrow={false}
                                                        placement="right-end"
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
                                                        placement="right-end"
                                                      >
                                                        <IconButton
                                                          onClick={() => {
                                                            resetPaymentRow(paymentRow?.id)
                                                          }}
                                                        >
                                                          <HighlightOffOutlinedIcon sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                                                        </IconButton>
                                                      </Tooltip>
                                                      <Tooltip
                                                        title={"Payment Row Attachment"}
                                                        arrow={false}
                                                        placement="right-end"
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
                                                    </Stack>
                                                  </TableCell>
                                                </StyledTableRow>
                                              ))
                                            }
                                          </TableBody>
                                        </Table>
                                      </TableContainer>
                                    )}

                                    <Stack direction="row" alignItems="center" spacing={2}>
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
                              background: 'white'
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
                                              <Button
                                                variant='text'
                                                startIcon={<Upload />}
                                                sx={{
                                                  alignSelf: 'flex-start',
                                                }}
                                              >
                                                Upload File
                                              </Button>
                                            </div>
                                            {
                                              attachmentFiles.length > 0 && (
                                                <>
                                                  <Divider flexItem orientation='vertical' />
                                                  <Button
                                                    onClick={handleAttachmentClick}
                                                    startIcon={<AttachFile fontSize='small' color='inherit' />}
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
                                                                <Delete fontSize='small' />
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
                                </Box>
                              </Grid>
                              <Grid item xs={12} sm={5}>

                              </Grid>
                            </Grid>
                          </Box>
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
                      left: dialogDisplay ? 2 : navDrawerOpened ? drawerWidth : `calc(${theme.spacing(7)} + 1px)`,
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
                          disabled={isError}
                        >
                          <Typography variant='body2'>
                            {
                              (mutation.isPending || attachmentMutation.isPending) ? 'Saving' : 'Save'
                            }
                          </Typography>
                          {
                            (mutation.isPending || mutation.isPending || attachmentMutation.isPending) && (<CircularProgress size={'1rem'} color='inherit' />)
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
                      <Typography variant={smallScreen ? 'body2' : 'body1'}>
                        {
                          `Total: ${formatNumber(Number(amount || 0))}`
                        }
                      </Typography>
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
                    errorMessage={mutation.error?.message as string}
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
      <Drawer
        open={openNewConsigneeModal.status}
        anchor="right"
        onClose={() => setOPenNewConsigneeModal({
          status: false,
          consigneeType: null
        })}
      >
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
            />
          )
        }
        {
          openNewConsigneeModal?.consigneeType === 14 && (
            <EmployeeForm
              closeForm={() => {
                setOPenNewConsigneeModal({
                  status: false,
                  consigneeType: null
                })
              }}
              documentId={dId}
              doucumentSourceBranch={activeBranch}
              makeUser={false}
              mode={'CREATE'}
            />
          )
        }
      </Drawer>
      <input
        type="file"
        ref={ocrFileUploadRef}
        style={{ display: 'none' }}
        accept="image/*,application/pdf"
        capture="environment"
        onChange={onOcrFileChange}
      />
      {
        documentToPreview && (
          <Drawer
            open={Boolean(documentToPreview)}
            anchor='right'
            onClose={() => {
              setDocumentToPreview('')
              removePrams('type')
              removePrams('selectedDocument')
              removePrams('detailOpen')
              if (mode !== 'CREATE') {
                navigate(-1)
              }
            }}
          >
            <DrawerHeader />
            <Stack
              sx={{
                width: mediumScreen ? '100vw' : 800,
                minHeight: 'calc(100vh-56px)',

              }}
            >
              <DocumentPreview3
                handlePreviewClose={() => {
                  setDocumentToPreview('');
                  removePrams('detailOpen');
                  removePrams('selectedDocument');
                  removePrams('type');
                  if (mode !== 'CREATE') {
                    handleGoBack();
                  }
                }}
                origin='documentCreation'
                providedDocumentCode={documentToPreview}
                providedDocumentDef={dId}
                customEditHandler={() => {
                  setDocumentToPreview('')
                  removePrams('detailOpen')
                  removePrams('selectedDocument')
                  removePrams('type')
                  if (mode === 'EDIT') {
                    window.location.reload();
                  }
                  else {
                    const documentToNavigateTo = sampleDocuments.find((sample: any) => sample?.voucherDef === String(dId))
                    navigate(`/document/${title}/${documentToPreview}/editNL`, { state: { documentViewState: `?dateCriteria=${documentToNavigateTo?.documentFilterCriteria}&type=NL` } })
                  }
                }
                }
                type='NL'
              />
            </Stack>
          </Drawer>
        )
      }
      {!!snackbar && (
        <Snackbar
          open
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          onClose={handleCloseSnackbar}
          autoHideDuration={6000}
        >
          <Alert {...snackbar} onClose={handleCloseSnackbar} />
        </Snackbar>
      )}
    </Box>
  )
}
