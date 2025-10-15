import {Box,Divider,Button, Paper, Drawer, Tooltip, Menu, MenuItem, CircularProgress, Popover, Modal, ButtonGroup, TableContainer, Table, TableHead, TableBody, Autocomplete, TextField, TableCell} from '@mui/material'
import {Typography,Stack} from '@mui/material'
import React, {useEffect, useState } from 'react'
import {useTheme} from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import getDocumentInfoByCode from '../../../api/document/getDocumentInfoBycode';
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import dayjs, { Dayjs } from 'dayjs';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate, useParams } from 'react-router';
import useReactRouterQuery from '../../../Utils/hooks/useQuery';
import DocumentHistory from './documentHistory';
import { DrawerHeader, drawerWidth } from '../../../routes/root';
import {NavLink} from 'react-router-dom';
import { sampleDocuments } from '../../../Utils/sampleDocuments';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BranchContext } from '../../context/branchContext';
import useSmallScreen from '../../../Utils/hooks/useSmallScreen';
import getConfiguration from '../../../api/common/getConfigurationSetting';
import PreviewFooterComponent from './footerComponent';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Add, ArrowBack, AttachFile, Close, Delete, DeleteOutlineOutlined, DoDisturbOnOutlined, HighlightOffOutlined, PriceCheckOutlined, SwapHoriz, Upload } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import getDocumentReferenceInfo from '../../../api/document/getDocumentReferenceInfo';
import getLineItemReferenceHistory from '../../../api/document/getLineItemReferenceHistory';
import saveDocument from '../../../api/document/saveDocument';
import { groupByTaxId, PaymentRow, StyledTableCell, StyledTableRow, TableTextField } from '../../../routes/v/documentPrepareForm';
import CustomAlert from '../../common/alert';
import uploadAttachment from '../../../api/common/uploadAttachment';
import HideSourceIcon from '@mui/icons-material/HideSource';
import PreviewBody from './previewBody';
import SubstitutionArea, {SubsitutionRow } from './substitiutionArea';
import TaxEnums from '../../../Utils/taxEnums';
import { randomId } from '@mui/x-data-grid-generator';
import { useReactToPrint } from 'react-to-print';
import styled from '@emotion/styled';
import getDocumentPrivelages from '../../../api/document/getDocumentPrivielages';
import updateDocumentState from '../../../api/document/upateDocumentState';
import InitializeDocument from '../../../api/document/initializeDocument';
import { DatePicker } from '@mui/x-date-pickers';
import getLookups from '../../../api/common/getLookups';
import { CBE_RECEIPT_URL, TELE_BIRR_RECEIPT_URL } from '../../../Utils/const/receiptUrls';
import toast,{Toaster} from 'react-hot-toast'
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import Fade from '@mui/material/Fade';
import formatFileSize from '../../../Utils/formatFileSize';
const PrintContainer = styled.div`
  padding:8px;
  @media print {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
  }
`;

const Content = styled.div`
  position:relative;
  flex: 1; // Takes up the available vertical space
`;

const PrintFooter = styled.footer`
  @media print {
    display: block;
    margin-top: auto; // Pushes it to bottom of container
    padding: 1rem;
    text-align: center;
    // border-top: 1px solid #ccc;
    background: white;
  }
`;
export function PdfModal(props:{pdfUrl:string,onClose:()=>void}){
  const {pdfUrl,onClose} = props
  const theme = useTheme();
  const iframeRef = React.useRef<null|HTMLIFrameElement>(null);
  const handlePrint = () => {
   if(iframeRef){
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.print();  // Trigger the iframe's print dialog
    }
   }
  };
  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
    }}>
      <div style={{
        position: "relative",
        width: "80%",
        height: "80%",
        backgroundColor: "white",
        padding: "10px",
        borderRadius: "8px",
        display:'flex',
        flexDirection:'column',
        gap:'8px'
      }}>
      
      <div style={{ display: "flex", gap: "10px",alignSelf:'flex-end'}}>
    <button onClick={handlePrint} style={{
      padding: "5px 10px",
      cursor: "pointer",
      background:theme.palette.primary.main,
      color:'white',
      border:'none'
    }}>Print</button>
      <button onClick={onClose} style={{
          padding: "5px 10px",
          cursor: "pointer",
        }}>Close</button>    
      </div>  
        {pdfUrl && (
          <iframe
            ref={iframeRef}
            src={pdfUrl}
            width="100%"
            height="100%"
            title="PDF Viewer"
            style={{ border: "none" }}
          />
        )}
      </div>
    </div>
  )
}
interface previewProps {
  handlePreviewClose:()=>void,
  // onEdit?:(docmentTitle:string,documentCode:string,isEditable:boolean)=>void,
  // localData?:any;
  // activities?:any;
  // handleActivityUpdate?:(os:any,documentToUpdate?:string)=>void,
  providedDocumentDef?:string,
  providedDocumentCode?:string,
  origin:'binCard'|'documentCreation'|'documentBrowser'|'sales_report'|'reference'|'arDetail',
  activityUpdatePending?:boolean
}
 const DocumentPreview3 = (props:previewProps)=>{
    const {
      // onEdit,
      handlePreviewClose,
      origin,
      // localData,
      // activities,
      // handleActivityUpdate,
      providedDocumentDef,
      // activityUpdatePending, 
      providedDocumentCode
    } = props
    const theme = useTheme()
    const {title:documentTitle} = useParams()   
    const {mediumScreen} = useSmallScreen();
    const navigate = useNavigate()
    const query = useReactRouterQuery()
    const documentCode = providedDocumentCode ? providedDocumentCode : query.get('selectedDocument')!
    const [sourceStoreCode,setSourceStoreCode] = useState('')
    const [lineItems,setLineitems] = React.useState<SubsitutionRow[]>([])
    const dId = providedDocumentDef ? providedDocumentDef : sampleDocuments?.find((sample:any)=>sample.name === documentTitle!.replace(/-/g, ' '))?.voucherDef
    const {activeBranch,companyDetail} = React.useContext(BranchContext) 
    const [openDocumentHistory,setOpenDocumentHistory] = useState(false)
    const [documentDefTobeRefered,setDocumentDefTobeRefered] = useState<number|undefined>();
    const [saveOnFullModalClicked,setSaveOnFullModalCicked] = useState(false)
    const [userHasViewWorkFlow,setUserHasViewWorkflow] = React.useState(false)
    const queryClient = useQueryClient();
      const [instantNotificationSnackBarOpen,setInstantNotificationSnackbarOpen] = React.useState(false)
      const [instantNotificationSeverity,setInstantNotficationSeverity] = React.useState<'error'|'success'|undefined>()
      const handleInstantNotificationSnackbarClose = ()=>{
        setInstantNotificationSnackbarOpen(false)
      }
         const {data:activities} = useQuery({
          queryKey:['documentPrevilages',dId],
          queryFn:()=>getDocumentPrivelages({voucherDef:String(dId),loggedInUserCode:localStorage.getItem('code') as string})
         })
      
      const {data:configuration,isLoading:configurationLoading,isFetching:configurationFetching} = useQuery({
        queryKey:['configuration_settings',dId],
        queryFn:()=>getConfiguration({reference:String(dId)}),
        enabled:Boolean(activeBranch)
       })
     
  const printValues:'None'|'UnitAmountOnly'|'SubtotalOnly' = configuration?.find((conf:any)=>conf?.attribute === 'Print Values')?.currentValue
  const  valueIsTaxInclusive = configuration?.find((conf:any)=>conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
  const valueType = configuration?.find((conf:any)=>conf?.attribute == 'Value Type')?.currentValue
  const enableFlexibleTax = configuration?.find((conf:any)=>conf?.attribute == 'Enable Flexible Tax')?.currentValue === 'True'
  const enableUomConversion = configuration?.find((conf:any)=>conf?.attribute == 'Enable Qty Conversion')?.currentValue === 'True'
  const enableLineitemExtenssion = configuration?.find((conf:any)=>conf?.attribute == 'Enable LineItem Extension')?.currentValue === 'True'
  const stockBalanceViewOption = configuration?.find((conf:any)=>conf?.attribute == 'Stock Balance View Option')?.currentValue
  const valueRule = configuration?.find((conf:any)=>conf?.attribute == 'Value Rule')?.currentValue
  const paperSize :string = configuration?.find((conf:any)=>conf?.attribute === 'Paper Size')?.currentValue
  const enablePaymentOption = configuration?.find((conf:any)=>conf?.attribute == 'Enable Payment Option')?.currentValue === 'True'
  const enableDirectReferencing = configuration?.find((conf:any)=>conf?.attribute == 'Print Journal')?.currentValue === 'True'
  const hideVatColumn = configuration?.find((conf:any)=>conf?.attribute == 'Sync Void Document')?.currentValue === 'True'
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
      setNotificationSnackbarOpen(false)
    }
     const [referenceError,setReferenceError] = React.useState({
        error:false,
        errorMessage:'Test Error',
      })

    const {data:documentAttachmentInfo,isFetching} = useQuery({
      queryKey:['document_info',documentCode,dId],
      queryFn:()=>getDocumentInfoByCode(documentCode),
      enabled:Boolean(documentCode)
    })
    const {data:documentReferenceInfo,isFetching:documentReferenceInfoLoading} = useQuery({
      queryKey:['reference_info',documentCode,dId],
      queryFn:()=>getDocumentReferenceInfo(documentCode),
      enabled:Boolean(documentCode) && enableDirectReferencing
    })
    const [directReferenceEligiableDocuments,setDirectReferenceEligiableDocuments] = React.useState<{
      name:string,
      documentDef:number,
      isLineitem:boolean,
      isFullAllowed:boolean,
    }[]>([])
    const {data:referenceLineItemDetails,isFetching:lineItemDetailLoading,refetch:getLineItemDetail,isSuccess,isError:lineitemsLoadError} = useQuery({
      queryKey:['lineitem_history',documentCode],
      queryFn:()=>getLineItemReferenceHistory(documentCode as string,`${documentDefTobeRefered}`),
      enabled:false,
      staleTime:0,
    })
    
    const addDocumentMutation = useMutation({
      //networkMode:'always',
      mutationFn:saveDocument ,
      onSuccess:()=> {
        setInstantNotficationSeverity('success')
        setShowSubstitutionModal(false)
        handleSpecialModalClose();
        queryClient.invalidateQueries({
          predicate:(query)=>
            query.queryKey[0] === 'reference_info' && query.queryKey[1] === documentCode
        })
        queryClient.invalidateQueries({
          predicate:(query)=>
            query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
        })
      }, 
      onError:()=>{
        setInstantNotficationSeverity('error')
      },
      onSettled:()=>{
        setInstantNotificationSnackbarOpen(true)
        setDocumentDefTobeRefered(undefined)
        setSaveOnFullModalCicked(false);
      }
    })
     const stateUpdateMutation = useMutation({
        mutationFn:updateDocumentState,
        onSuccess:()=>{
          setNotficationSeverity('success')
          queryClient.invalidateQueries({
            predicate:(query)=>(
              query.queryKey[0] === 'document_list'
            )
          })
          queryClient.invalidateQueries({
            predicate:(query)=>(
              query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
            )
          })
          queryClient.invalidateQueries({
            predicate:(query)=>
              query.queryKey[0] === 'reference_info'
          })
        },
        onError:()=>{
          setNotficationSeverity('error')
        },
        onSettled:()=>{
          setNotificationSnackbarOpen(true)
        }
      })
    const handleActivityUpdate = (
      os:any,
      documentToUpdate?:string
      )=>{
      if(!documentToUpdate){
        return 
      }
      const updateData =  {
        ids:[documentToUpdate],
        isvoid:os?.objectstateCode==='OSD000000044' ? true : false,
        isissued:os.hasIssuingEffect,
        objectstate:os?.objectstateCode,
        user:localStorage.getItem('code') as string,
        activitiyDefinition:os.activityDefinition,
        orgUnitDef:activeBranch,
      }
      stateUpdateMutation.mutate(updateData)
    }
    const onEdit = (documentTitle:string,documentCode:string,isEditable:boolean)=>{
      if(!isEditable){
        setReferenceError({
          error:true,
          errorMessage:'This document is currently referenced by other documents and cannot be edited directly. Please consider creating a new version or revising documents that reference this one.'
        })
        return;
      }
      navigate(`/document/${documentTitle}/${documentCode}/edit`)
    }
    const [pdfUrl, setPdfUrl] = React.useState<string|null>(null);
    const [generatingPdf,setGeneratingPdf] = React.useState(false)
    const componentRef = React.useRef<null|HTMLElement>(null)
    const mainContentRef = React.useRef<null|HTMLElement>(null)
    const footerRef = React.useRef<null|HTMLElement>(null)
    const [showAmountInfo,setShowAmountInfo] = React.useState(true);
    const [showSubstitutionModal,setShowSubstitutionModal] = React.useState(false);
  const [filteredActivities,setFilteredActiviteis] = React.useState<any[]>([])
  const handlePrinting = useReactToPrint({
    content:()=>componentRef.current,
    copyStyles:true,
    documentTitle:`${documentCode}`,
    pageStyle: `@page { size: ${paperSize}; margin: 10mm; background: white }`,
  })
  const [attachmentHovered,setAttachmentHovered] = useState(true)
  // remove selected images
    const [attachmentNotificationSnackbarOpen,setAttachmentNotificationSnackbarOpen] = React.useState(false)
    const [attachmentNotificationSeverity,setAttachmentNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const handleAttachmentNotificationSnackbarClose = ()=>{
      setAttachmentNotificationSnackbarOpen(false)
    }
  
  const attachmentMutation  = useMutation({
    mutationFn:uploadAttachment,
    mutationKey:['upload_attachment'],
    onSuccess:()=>{
      setAttachmentNotficationSeverity('success')
      queryClient.invalidateQueries({
        predicate:(query)=>(
          query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
        )
      })
    },
    onError:()=>{
        setAttachmentNotficationSeverity('error');
    },
    onSettled:()=>{
      setAttachmentNotificationSnackbarOpen(true)
    },
  })
  const handleAttachmentUpload = (attachmentFiles:File[])=>{
      handleAttachmentClose();
      const formData = new FormData()
      formData.append('code',documentCode)
      attachmentFiles?.forEach((file)=>{
        formData.append('image',file)
      })
      if(attachmentFiles?.length > 0 && documentCode){
        attachmentMutation.mutateAsync(formData)
      }
  }
   const onDrop = (acceptedFiles:any) => {
       handleAttachmentUpload(acceptedFiles)
     };
      const { getRootProps, getInputProps} = useDropzone({
       onDrop,
       accept:{
         "image/*":[".png", ".gif", ".jpeg", ".jpg",".svg",'.pdf'],
       },
     })
     const [attachmentFiles,setAttachmentFiles] = React.useState<File[]>([]) 
     const openAttachments = (acceptedImages:any) => {
      const newFiles = acceptedImages.map((file:any,index:number) => file);
      setAttachmentFiles((prevFiles:any) => [...prevFiles, ...newFiles]);
    };
    // remove selected images
    const removeAttachmentFile = (index:number) => {
      const remainingAttachments = attachmentFiles?.filter((file,i)=>index !== i)
      setAttachmentFiles(remainingAttachments);
      if(remainingAttachments.length === 0){
        handleAttachmentClose();
      }
    }
      const onDropFullAttachment = (acceptedFiles:any) => {
          openAttachments(acceptedFiles);
        };
     const { getRootProps:getRootPropsFullAttachment, getInputProps:getInputPropsFullAttachment} = useDropzone({
      onDrop: onDropFullAttachment,
      accept:{
        "image/*":[".png", ".gif", ".jpeg", ".jpg",".svg",'.pdf'],
      },
    })
    const closeModal = () => {
      setPdfUrl(null);
      URL.revokeObjectURL(pdfUrl as string); // Clean up URL object
    };
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
      setAnchorEl(null);
    };
    const [pdfAnchorEl, setPdfAnchorEl] = React.useState<null | HTMLElement>(null);
    const openPdf = Boolean(pdfAnchorEl);
    const pdfId = openPdf ? 'pdf-popover' : undefined;
    const handlePdfClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      setPdfAnchorEl(event.currentTarget);
    };
    const handlePdfClose = () => {
      setPdfAnchorEl(null);
    };
    const [referenceAnchorEl, setReferenceAnchorEl] = React.useState<null | HTMLElement>(null);
    const openReference = Boolean(referenceAnchorEl);
    const referenceId = openReference ? 'reference-popover' : undefined
    const handleReferenceClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      setReferenceAnchorEl(event.currentTarget);
    };
    const handleReferenceClose = () => {
      setReferenceAnchorEl(null);
    };
      const [attachmentAnchorEl, setAttachmentAnchorEl] = React.useState<HTMLButtonElement | null>(null);
      const handleAttachmentClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setAttachmentAnchorEl(event.currentTarget);
      };
  
      const handleAttachmentClose = () => {
        setAttachmentAnchorEl(null);
      };
    
  const openAttachmentList = Boolean(attachmentAnchorEl);
  const attachmentId = openAttachmentList ? 'attachment-view-popover' : undefined;
  const [fullAttachmentAnchorEl, setFullAttachmentAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const handleFullAttachmentClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setFullAttachmentAnchorEl(event.currentTarget);
  };

  const handleFullAttachmentClose = () => {
    setFullAttachmentAnchorEl(null);
  };

const openFullAttachmentList = Boolean(fullAttachmentAnchorEl);
const fullAttachmentId = openFullAttachmentList ? 'full-attachment-view-popover' : undefined;
   const isVoid = documentAttachmentInfo?.voucher_data?.isVoid
   const isIssued = documentAttachmentInfo?.voucher_data?.isIssued
   const [isSpecialModalOpen, setIsSpecialModalOpen] = useState(false);
   const handleSpecialModalClose = ()=>{
     setIsSpecialModalOpen(false)
     setPaymentRows([
       {
         id:randomId(),
         method:'',
         amount:'0',
         referenceNumber:'',
         remark:'',
         description:'',
       }
      ])
      setVoucherExtenssions((prev:any)=>{
       const emptyExt:any = {}
       for(const key in prev){
         emptyExt[key] = ""
       }
       return emptyExt
     })
     setSelectedPaymentMethod(null)
   }
  const {data:documentSettings,error,isFetching:documentSettingFetching,isError} = useQuery({
     queryKey:['document_settings',dId,activeBranch],
     queryFn:()=>InitializeDocument({voucherDef:String(documentDefTobeRefered),loggedInUserCode:localStorage.getItem('code') as string,branch:activeBranch}),
     enabled:Boolean(activeBranch) && isSpecialModalOpen && Boolean(documentDefTobeRefered) 
    })
const paymentOptionForFull = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Enable Payment Option')?.currentValue === 'True'
const [paymentDate,setPaymentDate] = React.useState(dayjs())
const [paymentRows,setPaymentRows] = React.useState<PaymentRow[]>([
 {
   id:randomId(),
   method:'',
   amount:'0',
   referenceNumber:'',
   remark:'',
   description:'',
   value:'',
 }
])
const [selectedPaymentMethod,setSelectedPaymentMethod] = React.useState<any>(null)
const [paymentMethodInputValue,setPaymentMethodInputValue] = React.useState('')
const onlyOnePaymentRowLeft = paymentRows?.length === 1
const handlePaymentRowRemove = (id:string)=>{
if(onlyOnePaymentRowLeft){
 return;
}
setPaymentRows(paymentRows.filter((row:any)=>row.id !== id))
}
const handlePaymentRowAdd = ()=>{
 setSelectedPaymentMethod(null)
 setPaymentMethodInputValue('')
 setPaymentRows([...paymentRows,{
   id:randomId(),
   method:'',
   amount:'0',
   referenceNumber:'',
   remark:'',
   description:'',
   value:'',
 }])
 // setValue(null)
}
const handlePaymentRowChange = (rowId:string,name:string,value:string)=>{
 const rowsCopy = [...paymentRows]
 const rowIndexToUpdate = paymentRows?.findIndex((row)=>row?.id === rowId)
 const rowToUpdate = paymentRows?.find((row)=>row?.id === rowId)
 let updatedRow:any = {}
 if(rowIndexToUpdate !== -1 && rowToUpdate){
  updatedRow = {...rowToUpdate,[name]:value}
  rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
  setPaymentRows(rowsCopy)
 }
}
const setPaymentRowDetail = (rowId:string,...rowDetails:{[key:string]:any}[])=>{
 const rowsCopy = [...paymentRows]
 const rowIndexToUpdate = rowsCopy?.findIndex((row)=>row?.id === rowId)
 const rowToUpdate = rowsCopy?.find((row)=>row?.id === rowId)
 let updatedRow:any = rowToUpdate
 if(rowIndexToUpdate !== -1 && rowToUpdate){
   for (const detail of rowDetails){
     updatedRow = {...updatedRow,[detail.name]:detail.value}
   }
   }
 rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
 setPaymentRows(rowsCopy)
}
const resetPaymentRow = (rowId:string,)=>{
 setSelectedPaymentMethod(null);
 const rowsCopy = [...paymentRows]
 const rowIndexToUpdate = paymentRows?.findIndex((row)=>row?.id === rowId)
 const rowToUpdate = paymentRows?.find((row)=>row?.id === rowId)
 let updatedRow:any = {}
 if(rowIndexToUpdate !== -1 && rowToUpdate){
    updatedRow = {...rowToUpdate,method:'',amount:'0',referenceNumber:'',remark:'',description:''}
  rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
  setPaymentRows(rowsCopy)
 }
}
const {data:paymentMethods,} = useQuery({
 queryKey:['paymentMethods'],
 queryFn:()=>getLookups('Payment Methods','CoMP000000188'),
 enabled:paymentOptionForFull && isSpecialModalOpen
})
const [receiptModalOpen, setReceiptModalOpen] = React.useState(false);
const [receiptUrl, setReceiptUrl] = React.useState<string>('');
const [iframeError, setIframeError] = React.useState(false);
const [voucherExtenssions,setVoucherExtenssions] = React.useState<{[key:string]:any|null}|any>(null)
const handleVoucherExtenssionChange = (e:React.ChangeEvent<HTMLInputElement>)=>{
 const value = e.target.value;
 const name = e.target.name;
 setVoucherExtenssions({
   ...voucherExtenssions,
   [name]:value
 })
}
   const {data:dateExtns,} = useQuery({
     queryKey:['dateExtns'],
     queryFn:()=>getLookups('Document Date Extension','CoMP000000188'),
     enabled:paymentOptionForFull && isSpecialModalOpen,
   })
 
   const getDocumentDetailsForSubstitution = ()=>{
    const vData:any = {
        branch:activeBranch,
        voucher_data:{
          code:documentCode,
          referredVoucherDefn:null,
          referencedDocumentCode:null,
          voucherDefinition:dId,
          consignee:documentAttachmentInfo?.voucher_data?.consignee,
          IssuedDate:dayjs().format('YYYY-MM-DD HH:mm:ss.SSS'),
          dueDate:null,
          year:dayjs().get('year'),
          month:dayjs().get('month')+1,
          date:dayjs().get('date'),
          IsVoid:'False',
          period:null,
          remark:'',
          type:'LKUP000000853',
          latestObj:activities?.activity?.find((ra:any)=>ra?.ADdescription ==='Substitute')?.objectstateCode||''
        },
        dateExtension:null,
        activity_data: {
          orgUnitDef:activeBranch,
          device: null,
          user:localStorage.getItem('code'),
          activitiyDefinition:activities?.activity?.find((ra:any)=>ra?.ADdescription ==='Substitute')?.activityDefinition,
      },
      voucher_value_data: {
        discount: 0,
        additionalCharge: 0,
    },
    store_taransaction_data: {
      source: documentAttachmentInfo?.store_taransaction_data?.source,
      destination:documentAttachmentInfo?.store_taransaction_data?.destination,
    },
    voucher_extension_transaction_data:documentAttachmentInfo?.voucher_extension_transaction_data?.length > 0 ? 
    documentAttachmentInfo?.voucher_extension_transaction_data?.map((ext:any)=>(
      {
        voucherExtension:ext?.voucherExtension,
        number:ext?.number
      }
    )) : null,
    voucher_term:documentAttachmentInfo?.voucher_term?.length > 0 ? 
                 documentAttachmentInfo?.voucher_term?.map((term:any)=>(
                  {
                    term:term?.term,
                    value:term?.value,
                  }
                 ))
                 : null
    }
    const otherConsignee:any[] = []
    if(documentAttachmentInfo?.first_consignee){
      otherConsignee.push(
        { 
        requiredGSL:documentAttachmentInfo?.first_consignee?.requiredGslCode,
        consignee:documentAttachmentInfo?.first_consignee?.code,
      }  
      )
    }
    if(documentAttachmentInfo?.second_consignee){
      otherConsignee.push(
        { 
        requiredGSL:documentAttachmentInfo?.second_consignee?.requiredGslCode,
        consignee:documentAttachmentInfo?.second_consignee?.code
      }  
      )
    }
    if(documentAttachmentInfo?.third_consignee){
      otherConsignee.push(
        { 
        requiredGSL:documentAttachmentInfo?.third_consignee?.requiredGslCode,
        consignee:documentAttachmentInfo?.third_consignee?.code
      }  
      )
    }
    if(otherConsignee?.length > 0){
      vData.otherConsignee = otherConsignee
     }
     const providedPaymentMethodDetail = documentAttachmentInfo?.payment_info
 if(Array.isArray(providedPaymentMethodDetail) && providedPaymentMethodDetail?.length>0){
    vData.advancePayment = providedPaymentMethodDetail.map((paymentRow:any)=>(
      {
        paymentMethod:paymentRow.paymentMethod,
        amount:Number(paymentRow.amount),
        depositRef:paymentRow.depositRef||'',
        remark:paymentRow.remark,
      }
    ))
  }
vData.iscinema = 'False'
vData.objectType = "CoMP000000129"
return vData
}
const createExtenssionObject = (extenssionDescriptonData:any)=>{
  const extenssionValues = []
  for(let i=0;i<extenssionDescriptonData?.length;i++){
    const extD = extenssionDescriptonData[i]
    if(!voucherExtenssions[extD]){
      break;
    }
    extenssionValues.push({
      voucherExtension:extD,
      number:voucherExtenssions[extD],
    })
  }
  return extenssionValues
}
const [extenssionValidationErros,setExtenssionValidationErrors] = React.useState<{name:string,errorDescription:string}[]>([])
const [showExtenssionError,setShowExtenssionError] = React.useState(false)
useEffect(()=>{
    if(Array.isArray(referenceLineItemDetails) && referenceLineItemDetails?.length > 0 && documentDefTobeRefered) {
      const totalTaxAmount = referenceLineItemDetails?.reduce((acc:number,cv:any)=>acc + cv?.taxAmount,0)
      const subTotal = referenceLineItemDetails?.reduce((acc:number,cv:any)=>acc + cv?.totalAmount,0)
      const discount = documentAttachmentInfo?.voucher_value_data?.discount
      let taxTransactionData =  groupByTaxId(
        referenceLineItemDetails?.map((lineitems:any)=>(
          {
            taxId:lineitems?.tax,
            taxAmount:lineitems?.taxAmount,
            totalAmount:lineitems?.totalAmount,
          }
        ))
      )
      const withHoldingTaxInfo = documentAttachmentInfo?.tax_transaction_data?.find((txtd:any)=>txtd?.taxType === 6)
      if(withHoldingTaxInfo){
        taxTransactionData = [...taxTransactionData,{
          taxType:withHoldingTaxInfo.taxType,
          taxAmount:withHoldingTaxInfo.taxAmount,
          taxableAmount:withHoldingTaxInfo.taxableAmount,
        }]
      }
      const dateExtension:{
        type:string,
        date:string,
      }[] = []
      if(paymentOptionForFull && paymentDate){
        dateExtension.push({
          type:dateExtns?.find((extn:any)=>extn?.description === 'Payment Date')?.code,
          date:paymentDate.format('YYYY-MM-DD HH:mm:ss.SSS')
        })
      }
      const extenssionDescription =voucherExtenssions? Object?.keys(voucherExtenssions!):null

      const vData:any = {
          branch:activeBranch,
          voucher_data:{
            code:null,
            referredVoucherDefn:dId,
            referencedDocumentCode:[documentCode],
            voucherDefinition:documentDefTobeRefered,
            consignee:documentAttachmentInfo?.voucher_data?.consignee,
            IssuedDate:dayjs().format('YYYY-MM-DD HH:mm:ss.SSS'),
            dueDate:null,
            year:dayjs().get('year'),
            month:dayjs().get('month')+1,
            date:dayjs().get('date'),
            IsVoid:'False',
            grandTotal:subTotal + totalTaxAmount - discount,
            period:null,
            remark:'',
            type:'LKUP000000853',
            latestObj:"OSD000000043" 
          },
          dateExtension:dateExtension?.length>0 ? dateExtension : null,
          line_item_data:referenceLineItemDetails.map((row:any)=>(
            {
              article:row.article,
              unitAmt:row?.unitAmt||0,
              quantity:row.qtyDue,
              UOM:row.uomCode,
              totalAmount:(row?.totalAmount)||0,
              taxableAmount:row.totalAmount||0,
              taxAmount:row?.taxAmount||0,
              calculatedCost:0,
              tax:row.tax,
              referringLineitemCode:null,
              serial_data:row?.serialData ?
              row.serial_definition?.map((s:any)=>(
                {
                  serialDefinition:s.serialDefinition,
                  number:s.number,
                  remark:s.remark
                }
              ))
              :
              null,
              referencedLineitemCode : row?.code,
              referencedDocumentCode : documentCode,
              life_span:null,
              remark:'',
            }
          )),
          activity_data: {
            orgUnitDef:activeBranch,
            device: null,
            user:localStorage.getItem('code'),
        },
        voucher_value_data: {
          discount,
          subTotal,
          additionalCharge: 0,
      },
      tax_transaction_data :taxTransactionData,
      store_taransaction_data: {
        source: documentAttachmentInfo?.store_taransaction_data?.source,
        destination:documentAttachmentInfo?.store_taransaction_data?.destination,
      },
      voucher_extension_transaction_data:(documentDefTobeRefered === 106 || documentDefTobeRefered === 108) ? extenssionDescription?createExtenssionObject(extenssionDescription):null : documentAttachmentInfo?.voucher_extension_transaction_data?.length > 0 ? 
      documentAttachmentInfo?.voucher_extension_transaction_data?.map((ext:any)=>(
        {
          voucherExtension:ext?.voucherExtension,
          number:ext?.number
        }
      )) : null,
      voucher_term:documentAttachmentInfo?.voucher_term?.length > 0 ? 
                   documentAttachmentInfo?.voucher_term?.map((term:any)=>(
                    {
                      term:term?.term,
                      value:term?.value,
                    }
                   ))
                   : null
      }
      if(paymentOptionForFull && (documentDefTobeRefered === 108 || documentDefTobeRefered === 106) ){
        vData.advancePayment = paymentRows.map((paymentRow)=>(
          {
            paymentMethod:paymentRow.method,
            amount:Number(paymentRow.amount),
            depositRef:paymentRow.referenceNumber,
            remark:paymentRow.remark,
          }
        ))
       }
      const otherConsignee:any[] = []
      if(documentAttachmentInfo?.first_consignee){
        otherConsignee.push(
          { 
          requiredGSL:documentAttachmentInfo?.first_consignee?.requiredGslCode,
          consignee:documentAttachmentInfo?.first_consignee?.code,
        }  
        )
      }
      if(documentAttachmentInfo?.second_consignee){
        otherConsignee.push(
          { 
          requiredGSL:documentAttachmentInfo?.second_consignee?.requiredGslCode,
          consignee:documentAttachmentInfo?.second_consignee?.code
        }  
        )
      }
      if(documentAttachmentInfo?.third_consignee){
        otherConsignee.push(
          { 
          requiredGSL:documentAttachmentInfo?.third_consignee?.requiredGslCode,
          consignee:documentAttachmentInfo?.third_consignee?.code
        }  
        )
      }
      if(otherConsignee?.length > 0){
        vData.otherConsignee = otherConsignee
       }
  vData.iscinema = 'False'
  vData.objectType = "CoMP000000129"
  handleReferenceClose();
  addDocumentMutation.mutate(vData);
  }
},[referenceLineItemDetails,documentDefTobeRefered])
React.useEffect(()=>{
  if(documentDefTobeRefered && documentDefTobeRefered !== 108 && documentDefTobeRefered !== 106 && documentDefTobeRefered !== 131){
    getLineItemDetail();
  }
},[documentDefTobeRefered])
React.useEffect(()=>{
  if(saveOnFullModalClicked){
    getLineItemDetail();
  }
},[saveOnFullModalClicked])
React.useEffect(()=>{
  if(isSuccess || lineitemsLoadError){
    setSaveOnFullModalCicked(false)
    console.log('is this running')
  }
},[isSuccess,lineitemsLoadError])
React.useEffect(()=>{
  if(documentAttachmentInfo){
    const providedLineitems = documentAttachmentInfo?.line_item_data
    const sourceStore = documentAttachmentInfo?.store_taransaction_data?.source||''
    // const branch = 
    setSourceStoreCode(sourceStore)
    if(Array.isArray(providedLineitems) && providedLineitems?.length > 0){
      const structuredLineitems = providedLineitems?.map((ltData:any)=>{
         const defaultUomCode =  ltData?.conversion ? ltData?.conversion.defaultUom:ltData?.UOM
         const conversionUomCodes1 = Array.isArray(ltData?.conversion_definition) && ltData?.conversion_definition?.length > 0 ? ltData?.conversion_definition?.map((cd:any)=>cd?.fromUOM):[]
         const conversionUomCodes = conversionUomCodes1?.length>0 ? [...conversionUomCodes1,defaultUomCode] : []
         return (
           {
             id:randomId(),
             code:ltData?.lineItemCode,
             description:ltData?.remark ? ltData?.remark : ltData?.articleName,
             Qty:`${ltData?.quantity}`,
             qtyToEdit:ltData?.quantity,
             qtyToReplace:`0`,
             unitAmnt:valueIsTaxInclusive ? Number(((ltData?.unitAmt)*(1+TaxEnums[ltData?.tax as 1||2||3||4]/100))).toFixed(2) : ltData?.unitAmt,
             unitPrice:ltData?.unitAmt,
             placeHolder:'click to select an item',
             itemCategory:ltData?.category,
             itemCode:ltData?.articleCode,
             uomCode:ltData?.UOM,
             uomDesc:ltData?.unit,
             taxableAmount:ltData?.taxableAmount,
             taxAmount:ltData?.taxAmount,
             totalAmount:ltData?.totalAmount,
             taxValue:TaxEnums[ltData?.tax as 1|2|3|4],
             taxId:`${ltData?.tax}`,
             taxDescription:ltData?.taxType,
             balanceOnSourceStore:0,
             maxQty:undefined,
             imageUrl:Array.isArray(ltData?.images)&&ltData?.images?.length > 0 ? ltData?.images?.at(0) : '',
             serialData:(ltData?.serial_definition && ltData?.serial_definition?.length>0)  ? ltData?.serial_definition?.map((s:any)=>(
                 {
                   id:randomId(),
                   serialDefCode:s?.serialDefinition,
                   isMandatory: s?.isMandantory,
                   description: s?.description,
                   serialNumber: s?.number,
                   remark:s?.remark||'',
                   productionDate:s?.prodDate,
                   expairyDate:s?.expiryDate,
                 }
               ))
               :null,
             referencedDocumentCode:ltData?.referencedDocumentCode?.code ? ltData?.referencedDocumentCode?.code : undefined,
             referencedLineitem: ltData?.referencedDocumentCode?.referenced ? ltData?.referencedDocumentCode?.referenced : undefined,
             referringLineitemCode:ltData?.referencedDocumentCode?.lineItem ? ltData?.referencedDocumentCode?.lineItem : undefined,
             defaultUomCode,
             conversionUomCodes,
             }
         )
       }) 
       setLineitems(structuredLineitems)
    }
  }
},[documentAttachmentInfo])
useEffect(()=>{
if(Array.isArray(activities?.activity) && activities?.activity?.length > 0){
  const viewWorkflow = activities?.activity.find((ra:any)=> ra?.ADdescription === 'View')
  if(viewWorkflow){
    setUserHasViewWorkflow(true)
  }
  const activitiesToFilter = [
      'View','PREPARED','Substitute','Edit'
  ]
  const actionableActivities = activities?.activity?.filter((ra:any)=> !activitiesToFilter.includes(ra?.ADdescription))
  setFilteredActiviteis(actionableActivities)
}
},[activities])
React.useEffect(()=>{
  const userDocumentDefs = sampleDocuments?.map((sample:any)=>sample?.voucherDef)
  if(Array.isArray(documentReferenceInfo) && documentReferenceInfo?.length > 0) {
    const allowedReferences = documentReferenceInfo?.filter((refInfo:any)=>userDocumentDefs?.includes(refInfo?.voucherDefinition))
    const directReferenceEligiable = allowedReferences?.filter((info:any) =>info?.isFullyConsumed === 'false')
    const uniqueDirectReferenceEligiable = Array.from(
    new Set(directReferenceEligiable.map((obj) => obj.voucherDefinition))) // Create a Set of unique IDs
    .map((id) => directReferenceEligiable.find((obj) => obj.voucherDefinition === id))
    if(directReferenceEligiable?.length > 0){
      setDirectReferenceEligiableDocuments(
        uniqueDirectReferenceEligiable?.map((directReference:any)=>(
          {
            name:directReference?.name,
            documentDef:Number(directReference?.voucherDefinition),
            isLineitem:directReference?.isLineitem,
            isFullAllowed:directReference?.isFullAllowed,
          }
        ))
      )
    }
  }
 },[documentReferenceInfo,documentCode])
    // const [isReferenceOpen, setIsReferenceOpen] = useState(false);
   
React.useEffect(()=>{
  if(Array.isArray(paymentMethods) && paymentMethods.length > 0 && isSpecialModalOpen){
    const total = documentAttachmentInfo?.voucher_data?.grandTotal
    const defaultPaymentMethod =paymentMethods?.find((method:any)=>method?.isDefault)
    if(defaultPaymentMethod){
      setSelectedPaymentMethod(defaultPaymentMethod)
      setPaymentRows(
        [
          {
            id:randomId(),
            method:defaultPaymentMethod.code,
            amount:total.toFixed(3),
            referenceNumber:'',
            remark:'',
            description:defaultPaymentMethod?.description,
            value:defaultPaymentMethod?.value,
          }
        ]
      )
    }
  }
},[paymentMethods,isSpecialModalOpen])
 React.useEffect(()=>{
  const extenssionError:any = []
  if(voucherExtenssions && isSpecialModalOpen && Array.isArray(documentSettings?.vouher_extension_by_defn) && documentSettings?.vouher_extension_by_defn?.length > 0){
   for (let i=0;i<documentSettings?.vouher_extension_by_defn?.length;i++){
       const extenssion = documentSettings?.vouher_extension_by_defn[i]
       if(extenssion?.IsMandatory){
         if(!voucherExtenssions[`${extenssion?.code}`]){
          extenssionError.push(
            {
              name:extenssion?.code as string,
              errorDescription:`${extenssion?.description} is Mandantory`
          }
          )
         }
           const errorCopy = [...extenssionValidationErros]
           const extErrorIndex = errorCopy.findIndex((error:any)=>error.name === `${extenssion?.code}`)
           if(extErrorIndex !== -1){
            errorCopy.splice(extErrorIndex,1)
            setExtenssionValidationErrors(errorCopy)
           }
       }
      }
  }
 setExtenssionValidationErrors(extenssionError)
 },[voucherExtenssions,documentSettings,isSpecialModalOpen])
 useEffect(()=>{
 if(Array.isArray(documentSettings?.vouher_extension_by_defn) && documentSettings?.vouher_extension_by_defn?.length > 0 && isSpecialModalOpen){
  setVoucherExtenssions(
    documentSettings?.vouher_extension_by_defn?.reduce((acc:any,cv:any)=>({
      ...acc, [cv?.code]: (cv?.ExDataType === 'Combo' && cv?.description === 'Shipped from') ? cv?.combo?.find((c:any)=>c?.value === activeBranch)?.description||"" : ""
    }),{})
  )
 }
 },[documentSettings,isSpecialModalOpen])
return(
    <>
      <Box
      sx={{
        width:mediumScreen ? '100vw' : 800,
        minHeight:'calc(100vh-56px)',
        display:'flex',
        flexDirection:'column',
      }}
      >
        {
           (isFetching || configurationFetching) 
          ?
          (
           <Box sx={{alignSelf:'center'}}>
             <FadingBalls
             color='black'
             />
           </Box>

          ):
          (
            <Stack
            sx={{
             p:1,
            }}
            spacing={1}>
             <Box
            sx={{
              display:'flex',
              alignItems:'center',
              justifyContent:'space-between',
              pl:1,
            }}
            >
            <Typography variant="h6">
              {documentCode}
            </Typography>
            <Stack
            direction={'row'}
            alignItems={'center'}
            spacing={.5}
            >
            {
              (
                <Stack
                spacing={.5}
                direction={'row'}
                alignItems={'center'}
                >
                  <>
                 {
                  attachmentMutation.isPending ? (
                    <CircularProgress/>
                  ):
                  (
                    <Button
                    variant='text'
                    size="small"
                    startIcon={<AttachFile/>}
                    onClick={handleAttachmentClick}
                  >
                    {
                      documentAttachmentInfo?.attachment?.length > 0 && (
                        <span>
                        {
                          `${documentAttachmentInfo?.attachment?.length} File`
                        }
                      </span>
                      )
                    }
                  </Button>
                  )
                 }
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
                  <Stack
                    sx={{
                      width:380,
                    }}
                    spacing={1}
                  >
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                    sx={{
                      p:1,
                      background:'#f1f1f3',
                      borderBottom:'1px solid #aeaeb1'
                    }}
                  >
                  <Typography variant='body2' fontWeight={'bold'}>
                  Attachments
                  </Typography>
                  <IconButton 
                    size='small' 
                    color='error'
                    onClick={handleAttachmentClose}
                    >
                    <CloseIcon fontSize='small'/>
                  </IconButton>
                  </Stack>
                  <Stack
                    spacing={1}
                    sx={{
                      px:1,
                    }}
                   >
                  {
                    documentAttachmentInfo?.attachment?.map((att:any)=>(
                      <Stack
                      alignItems={'center'}
                      justifyContent={'space-between'}
                      direction={'row'}
                      sx={{
                     background:attachmentHovered ? '#f1f1f3' : '',
                      }}
                     onMouseEnter = {()=>{
                       setAttachmentHovered(true)
                     }}
                     onMouseLeave = {()=>{
                       setAttachmentHovered(false)
                     }}
                     key={att?.code}
                    >
                    <NavLink
                       to={att?.url}
                       target='_blank'
                       style={{
                        color:'blue',
                        textDecoration:'none',
                        padding:'8px'
                       }}
                      >
                     
                       <Typography variant='body2'>
                         {
                          `${att?.type} file`  // name should be here
                         }
                       </Typography>
                        {/* <Typography variant='caption'>
                        File Size: 10.8 KB 
                      </Typography> */}
                   </NavLink>
                     {
                       attachmentHovered && (
                         <IconButton
                         size='small'
                         color='error'
                       >
                        <DeleteOutlineOutlined 
                          fontSize='small'
                          sx={{
                            fontSize:'1rem'
                           }}  
                          />
                       </IconButton>
                       )
                     }
                    </Stack>
                    ))
                  }
                  {
                    documentAttachmentInfo?.attachment?.length > 0 && (
                      <Divider/>
                    )
                  }
                  <Box
                   sx={{
                    alignSelf:'center'
                   }}
                  >
            <div {...getRootProps({className: 'dropzone'})}>
            <input {...getInputProps()} />
             <Button
               variant='text'
               startIcon={<Upload/>}  
               sx={{
                alignSelf:'flex-start',
               }}
              >
                Upload Files
              </Button>
             </div>
                  </Box>
                  </Stack>
                  </Stack>
              </Popover>
                  </>
              {
                !documentAttachmentInfo?.voucher_data?.isVoid && filteredActivities?.length > 0 && (
                <>
                {
                  stateUpdateMutation.isPending ? (
                    <CircularProgress/>
                  ):
                  (
                    <Tooltip
                    title="More activities"
                    >
                    <IconButton
                        id="activity-button"
                        aria-controls={open ? 'activity-menu' : undefined}
                        aria-haspopup="true"
                        aria-expanded={open ? 'true' : undefined}
                        onClick={handleClick}
                      >
                        <MoreVertIcon/>
                      </IconButton>
                    </Tooltip>
                  )
                }
                </>
                )
              }
           
              <Menu
                id="activity-menu"
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                MenuListProps={{
                  'aria-labelledby': 'activity-button',
                }}
            
                slotProps={{
                  paper:{
                    sx:{
                      mt:1,
                    }
                  }
                }}
                >
                {
                  filteredActivities?.map((os:any)=>(
                    <MenuItem 
                    key={os.activityDefinition} 
                    onClick={()=>{
                      if(os?.objectstateCode === 'OSD000000100'){
                        if(onEdit){
                          onEdit(documentTitle!,documentCode,documentAttachmentInfo?.referedBy?.every((ref:any)=>ref?.IsVoid));
                          return;
                        }
                        navigate(`/document/${documentTitle}/${documentCode}/edit`)
                      }
                      if(handleActivityUpdate){
                        handleClose();
                        handleActivityUpdate(os,documentCode)
                      }
                    }}
                    sx={{
                      textTransform:"capitalize",
                      '&:hover':{
                      background:theme.palette.primary.main,
                      color:'white'
                      }
                    }}
                    >
                      <span>
                        {os.objectstate?.toLowerCase()}
                      </span>
                      </MenuItem>
                  ))
                } 
                      </Menu>
              <Divider orientation='vertical' flexItem/>
              <Button
              variant='text'
              sx={{
                color:'#3c3c3c',
                '&:hover':{
                  color:theme.palette.primary.main
                }
              }}
              onClick={()=>setOpenDocumentHistory(true)}
              >
                History
              </Button>
              <Divider orientation='vertical' flexItem/>
                </Stack>
              )
            }
                <IconButton
                onClick={handlePreviewClose}
              >
              <CloseIcon/>
            </IconButton>
            </Stack>
            </Box>
            <Divider/> 
            <Box 
            sx={{display:'flex',alignItems:'center',gap:1,}}
            >
           {
            (activities?.activity?.find((activity:any)=>activity?.objectstateCode==='OSD000000051')) && (
              <Button
              size="small"
              variant="text"
              disabled={
                documentAttachmentInfo?.voucher_data?.latestObj === 'OSD000000045' || documentAttachmentInfo?.voucher_data?.isVoid
              }
              onClick={()=>{
                if(documentAttachmentInfo?.voucher_data?.latestObj === 'OSD000000045'){
                  return;
                }
                if(onEdit){
                  onEdit(documentTitle!,documentCode,documentAttachmentInfo?.referedBy?.every((ref:any)=>ref?.IsVoid));
                  return;
                }
                navigate(`/document/${documentTitle}/${documentCode}/edit`)
              }}
              sx={{
                display:'flex',alignItems:'center',gap:.4,color:'#535252',
                '&:hover':{
                  color:theme.palette.primary.main
                }
              }}
              >
                <ModeEditOutlineOutlinedIcon sx={{fontSize:'1rem'}} fontSize="small"/>
                <Typography variant="body1">
                  Edit
                </Typography>
              </Button>
            )
           }
            <Divider orientation="vertical" variant="middle" flexItem />
         
            <Divider orientation="vertical" variant="middle" flexItem />
              {
                generatingPdf ? 
                (
                  <CircularProgress/>
                ):
                (
                  <ButtonGroup>
                    <Button
                  // onClick={()=>generatePDF(true)}
                  onClick={handlePrinting}
                  size="small"
                  variant="text"
                  sx={{
                    display:'flex',alignItems:'center',gap:.4,color:'#535252',
                    '&:hover':{
                      color:theme.palette.primary.main
                    }
                  }}
                  >
                    <PrintIcon sx={{fontSize:'1rem'}} fontSize="small"/>
                    <Typography variant="body2">
                      Print
                    </Typography>
                  </Button>
                  {/* <IconButton
                  onClick={handlePdfClick}
                  color='primary'
                  >
                  <ArrowDropDownIcon sx={{fontSize:'1rem'}} fontSize="small"/>
                  </IconButton> */}
                  </ButtonGroup>
                )
              }
            <Popover
               id={pdfId}
               open={openPdf}
               anchorEl={pdfAnchorEl}
               onClose={handlePdfClose}
               anchorOrigin={{
                 vertical: 'bottom',
                 horizontal: 'left',
               }}
               slotProps={{
                paper:{
                  sx:{
                    width:110,
                    p:1,
                  }
                }
               }}
            >
           
            
            </Popover>
              {
               !userHasViewWorkFlow  && (
                  <>
                   <Divider orientation="vertical" variant="middle" flexItem />
                  <Tooltip title="Hide Amount Information">
                  <IconButton
                    onClick={()=>setShowAmountInfo(!showAmountInfo)}
                  >
                    <HideSourceIcon/>
                  </IconButton>
                  </Tooltip>
                  </>
                )
              }
            <Divider orientation="vertical" variant="middle" flexItem />
             {
                  activities?.activity.find((ra:any)=> ra?.ADdescription ==='Substitute') && (
                    <>
                  <Tooltip title="Substitute items">
                <IconButton
                  onClick={()=>setShowSubstitutionModal(true)}
                >
                   <SwapHoriz/>
                </IconButton>
                </Tooltip>
                <Divider orientation="vertical" variant="middle" flexItem />
                    </>
                  )
            }
             {
              (directReferenceEligiableDocuments?.length > 0 ) && enableDirectReferencing && (
                <>
             {
              (addDocumentMutation.isPending || documentReferenceInfoLoading) ? (
                <CircularProgress/>
                )
              :
              (
                <Button
                size="small"
                variant="text"
                sx={{
                  display:'flex',alignItems:'center',gap:.4,color:'#535252',
                  '&:hover':{
                    color:theme.palette.primary.main
                  }
                }}
                endIcon={<ArrowDropDownIcon/>}
                onClick={handleReferenceClick}
                >
                  Reference
                </Button>
              )
             }
            <Popover
               id={referenceId}
               open={openReference}
               anchorEl={referenceAnchorEl}
               onClose={handleReferenceClose}
               anchorOrigin={{
                 vertical: 'bottom',
                 horizontal: 'left',
               }}
               slotProps={{
                paper:{
                  sx:{
                    p:1,
                  }
                }
               }}
            >
              {
                directReferenceEligiableDocuments?.map((directRef)=>(
                <Stack
                 spacing={.5}
                 key={directRef?.documentDef}
                >
                  <Typography
                    variant='body2'
                  >
                     {
                      directRef?.name
                     }
                  </Typography>
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    spacing={1}
                  >
                    <Button
                      variant='text'
                      size='small'
                      onClick={()=>{
                        if (directRef?.documentDef === 108 || directRef?.documentDef === 106 || directRef?.documentDef === 131) {
                          setDocumentDefTobeRefered(directRef?.documentDef);
                          handleReferenceClose();
                          setIsSpecialModalOpen(true);
                        } else {
                          setDocumentDefTobeRefered(directRef?.documentDef);
                        }
                        
                      }}
                      disabled={lineItemDetailLoading || !directRef?.isFullAllowed}
                    >
                      Full
                    </Button>
                    <Button
                    variant='text'
                    size='small'
                    onClick={()=>{
                    const title = directRef?.name
                    navigate(`/document/${title}/${documentCode}/${directRef?.isLineitem ? 'reference' : 'referenceNL'}`)
                    handleReferenceClose();
                    handlePreviewClose();
                  }}
                    >
                      Partial
                    </Button>
                  </Stack>
                  <Divider/>
                </Stack>
                ))
              }
            </Popover>
                </>
              )
             }
            </Box>
            {/* <Divider/> */}
            <PrintContainer
            ref={componentRef}
            >
              <Content>
              {
                (isVoid || !isIssued) && (
                  <Box
                  sx={{
                    position:'absolute',
                    left:0,
                    top:0,
                    p:.4,
                    minWidth:100,
                    background: isVoid ? 'red' : (!isIssued) ? '#FC9534' : 'gray',
                    color:"white"
                  }}
                  >
                    <Typography
                    textTransform={'uppercase'}
                    textAlign={'center'}
                    sx={{
                      textDecoration: isVoid ? 'line-through' : ''
                    }}
                    >
                     {
                      isVoid ? 'Void' : !isIssued ? 'Invalid' : ''
                     }
                    </Typography>
                  </Box>
                )
              }
               <PreviewBody
               companyInfo={companyDetail} 
               documentAttachment={documentAttachmentInfo}
               isFromPreparation={false}
               printValues={userHasViewWorkFlow ? 'None' : showAmountInfo ? printValues : 'None'}
               ref={mainContentRef}
               showGrandTotalInfo={!showAmountInfo && printValues !=='None'}
               hideVatColumn={hideVatColumn}
               dId={dId}
               />
              </Content>
              <PrintFooter>
              <PreviewFooterComponent
                 activity_data={documentAttachmentInfo?.activity_data}
                 documentDef={dId}
                 ref={footerRef}
                 totalItems={documentAttachmentInfo?.line_item_data?.reduce((acc:number,cv:any)=>acc+cv?.quantity,0)}
               />
              </PrintFooter>
            </PrintContainer>
            </Stack>
          )
        }
        <Drawer
        hideBackdrop
        anchor='right'
        open={openDocumentHistory}
        >
        <DrawerHeader/>
       <DocumentHistory
       data={documentAttachmentInfo?.activity_data}
       close={()=>setOpenDocumentHistory(false)}
       />
        </Drawer>
        {
        pdfUrl && (
        <PdfModal pdfUrl={pdfUrl} onClose={closeModal} />)
        }
         { 
               instantNotificationSnackBarOpen &&(
                <CustomAlert
                open={instantNotificationSnackBarOpen}
                handleSnackBarClose = {handleInstantNotificationSnackbarClose}
                severity={instantNotificationSeverity}
                errorMessage={addDocumentMutation.error?.message as string}
                successMessage={`Document Created Successfully`}
                position={{
                  veritcal:'bottom',
                  horizontal:'right'
                }}
                />
               ) 
            }
             { 
                attachmentNotificationSnackbarOpen &&(
                 <CustomAlert
                 open={attachmentNotificationSnackbarOpen}
                 handleSnackBarClose = {handleAttachmentNotificationSnackbarClose}
                 severity={attachmentNotificationSeverity}
                 errorMessage={attachmentMutation.error?.message as string}
                 successMessage={`Attachment Added Successfully`}
                 position={{
                  veritcal:'bottom',
                  horizontal:'right'
                }}
                 />
                ) 
             }
             {
              notificationSnackbarOpen&&(
                <CustomAlert
                successMessage='Document successfully updated'
                open={notificationSnackbarOpen}
                handleSnackBarClose = {handleNotificationSnackbarClose}
                severity={notificationSeverity}
                errorMessage={stateUpdateMutation.error?.message as string}
                position={{
                  veritcal:'bottom',
                  horizontal:'right'
                }}
                />
              )
              }
               {
                               referenceError?.error&&(
                                <CustomAlert
                                open={referenceError.error}
                                handleSnackBarClose = {()=>setReferenceError({error:false,errorMessage:''})}
                                severity={'error'}
                                errorMessage={referenceError.errorMessage}
                                hideDuration={6000}
                                position={{
                                  veritcal:'top',
                                  horizontal:'right'
                                }}
                                />
                               )
                              }
      <Modal
        open={showSubstitutionModal}
      >
        <Box
          sx={{
            position: 'absolute',
            left: mediumScreen ? 2 : 150,
            // width: mediumScreen ? '100%' : '60%',
            bgcolor: 'background.paper',
            p: 2,
            pl:3,
            pr:8,
            display:'flex',
            flexDirection:'column',
            gap:1,
            width:mediumScreen ? '100%' : `calc(100vw - ${drawerWidth}px)`
            }}
        >
          <SubstitutionArea
           onClose={()=>setShowSubstitutionModal(false)}
           lineItems={lineItems}
           valueIsTaxInclusive={valueIsTaxInclusive}
           valueType={valueType}
           enableFlexibleTax={enableFlexibleTax}
           enableUomConversion={enableUomConversion}
           enableLineitemExtenssion = {enableLineitemExtenssion}
           valueRule={valueRule}
           stockBalanceViewOption={stockBalanceViewOption}
           dId={dId}
           sourceStore={sourceStoreCode}
           documentCode = {documentCode}
           getDocumentDetails={getDocumentDetailsForSubstitution}
           enablePaymentOption={enablePaymentOption}
          />
        </Box>    
      </Modal>
      </Box>  
      <Modal
        open= {isSpecialModalOpen}
        onClose={handleSpecialModalClose}
      >
        <Box
          sx={{
            position: 'relative',
            left: mediumScreen ? 2 : 150,
            // width: mediumScreen ? '100%' : '60%',
            bgcolor: 'background.paper',
            p: 2,
            pl:3,
            pr:8,
            display:'flex',
            flexDirection:'column',
            gap:1,
            width:mediumScreen ? '100%' : `calc(100vw - ${drawerWidth}px)`,
            height:'90vh',
            }}
        >
          <Stack
            spacing={1}
            sx={{
              overflowY:'auto',
              height:'calc(90vh - 90px)'
            }}
          >
            <Stack
              direction={'row'}
              alignItems={'center'}
              justifyContent={'space-between'}
            >
              <Typography variant='h6'>
                Full
              </Typography>
              <IconButton
                size='small'
                onClick={handleSpecialModalClose}
              >
                <Close color="error"/>
              </IconButton>
            </Stack>
            <Divider/>
             {
              showExtenssionError && extenssionValidationErros?.length > 0 && (
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                  >
                    {
                      extenssionValidationErros?.map((validationError)=>(
                      <Typography key={validationError.name} variant='body2' color='error'>
                        <strong>&bull;</strong> {validationError.errorDescription}
                      </Typography>
                      ))
                    }
                    <IconButton
                     onClick={()=>setShowExtenssionError(false)}
                     size='small'
                    >
                      <Close fontSize='small' color="error"/>
                    </IconButton>
                  </Stack>
              )
             }
             {
              documentSettingFetching  ? (
                  <Box sx={{alignSelf:'center'}}>
                    <FadingBalls color='black'/>
                  </Box>
              ):
              (
                <>
                 {
                  isError ? (
                    <Box sx={{alignSelf:'center'}}>
                      <Typography color={'error'}> 
                        {
                          error?.message
                        }
                      </Typography>
                    </Box>
                  ) 
                  :
                  (
                    <>
                     {
                        paymentOptionForFull && (
                            <Box>
                              <Stack>
                              <Box
                               sx={{
                                 p:1,
                                 backgroundColor:'white',
                                 borderTopRightRadius:'8px',
                                 borderTopLeftRadius:'8px',
                                 borderBottom:'1px solid #e5e5e4',
                               }}
                               >
                                 <Typography fontWeight={'bold'} variant="subtitle1">
                                   Payment Method
                                 </Typography>
                                       </Box>
                                     <Stack
                                       spacing={1}
                                       sx={{
                                        backgroundColor:'white',
                                        p:1,
                                       }}
                                     >
                                     <DatePicker
                                      label="Payment Date"
                                      sx={{
                                        width:300,
                                      }}
                                      value={paymentDate}
                                      onChange={(newValue)=>setPaymentDate(newValue as Dayjs)}
                                     />
                                     <TableContainer
                                         sx={{
                                          background:'white'
                                         }}
                                        >
                                         <Table>
                                         <TableHead>
                                     <StyledTableRow>
                                       <StyledTableCell
                                       sx={{width:'35%'}}
                                       >
                                         Payment Method
                                       </StyledTableCell>
                                       <StyledTableCell
                                       sx={{width:'20%'}}
                                       >
                                         Amount
                                       </StyledTableCell>
                                       <StyledTableCell 
                                       sx={{width:'30%'}}
                                       >
                                         Reference 
                                       </StyledTableCell>
                                       <StyledTableCell
                                       //  align="right"
                                        sx={{width:'15%'}}
                                        >
                                         Remark
                                       </StyledTableCell>
                                     </StyledTableRow>
                                   </TableHead>
                                   <TableBody>
                                     {
                                       paymentRows?.map((paymentRow)=>(
                                         <StyledTableRow key={paymentRow.id}>
                                         <StyledTableCell>
                                      
                                         {
                                          paymentRow?.method ? (
                                            <Button 
                                            variant='text'
                                            onClick={()=>handlePaymentRowChange(paymentRow.id,'method','')}
                                            >
                                              {
                                                paymentRow?.description
                                              }
                                            </Button>
                                          ):
                                          (
                              <Stack
                                                      direction={'row'}
                                                      alignItems={'center'}
                                                      spacing={.5}
                                                    >
                                                      <Autocomplete
                                                    value={selectedPaymentMethod}
                                                    inputValue={paymentMethodInputValue}
                                                    onInputChange={(e:any,newValue:any)=>setPaymentMethodInputValue(newValue)}
                                                    onChange={(event:any,value:any)=>{
                                                      setSelectedPaymentMethod(value)
                                                      setPaymentRowDetail(paymentRow.id,
                                                        {
                                                          name:'method',
                                                          value:value?.code,
                                                        },
                                                        {
                                                          name:'description',
                                                          value:value?.description
                                                        },
                                                        {
                                                          name:'value',
                                                          value:value?.value||''
                                                        }
                                                      )
                                                    }}
                                                    options={ paymentMethods||[] }
                                                    getOptionLabel={(option:any)=>option?.description}
                                                    // isOptionEqualToValue={(option, value) => option.code === value.code}
                                                    renderInput={(params) => <TextField {...params}  size='small'/>}
                                                    sx={{
                                                      width:'100%'
                                                    }}
                                                />   
                                                                <IconButton 
                                                               size="small"
                                                               onClick={()=>{
                                                                 setPaymentRowDetail(paymentRow.id,
                                                                   {
                                                                     name:'method',
                                                                     value:selectedPaymentMethod?.code,
                                                                   },
                                                                   {
                                                                     name:'description',
                                                                     value:selectedPaymentMethod?.description
                                                                   },
                                                                   {
                                                                     name:'value',
                                                                     value:selectedPaymentMethod?.value||''
                                                                   }
                                                                 )
                                                               }}
                                                               >
                                                    <ArrowBack color="primary" fontSize="small"/>
                                                  </IconButton>
                                                  </Stack>
                                          )
                                         }
                                         </StyledTableCell>
                                         <StyledTableCell>
                                          <TableTextField 
                                           fullWidth 
                                           value={paymentRow.amount}
                                           onChange={(e)=>{
                                            const value = e.target.value
                                            const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                            handlePaymentRowChange(paymentRow.id,'amount',sanitizedValue)
                                          }}
                                           name="amount"
                                           placeholder='Amount'
                                           />
                                         </StyledTableCell>
                                         <StyledTableCell>
                                          <TableTextField
                                           value={paymentRow.referenceNumber} 
                                           onChange={(e)=>handlePaymentRowChange(paymentRow.id,'referenceNumber',e.target.value)}
                                           disabled={paymentRow.method === 'LKUP000000508'}
                                           fullWidth
                                           placeholder="Reference Number"
                                           name="referenceNumber"
                                           />
                                         </StyledTableCell>
                                         <StyledTableCell>
                                          <TableTextField 
                                          value={paymentRow.remark} 
                                          onChange={(e)=>handlePaymentRowChange(paymentRow.id,'remark',e.target.value)}
                                          placeholder="Remark"
                                          name="remark"
                                          />
                                         </StyledTableCell>
                                         <TableCell>
                                      <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                                        {
                                          Number(paymentRow?.amount)>0 && (paymentRow?.description?.includes('CBE') || paymentRow?.description?.includes('Tele Birr')) && (
                                            <Tooltip
                                            title={'Verify Amount'}
                                            arrow={false}
                                            placement="bottom"
                                            >
                                              <IconButton
                                                onClick={() => {
                                                  // if (paymentRow?.method && paymentRow?.referenceNumber) {
                                                  //   verifyPaymentMutation.mutate({
                                                  //     paymentType: paymentRow.method,
                                                  //     reference: paymentRow.referenceNumber
                                                  //   });
                                                  // } else {
                                                  //   toast.error('Reference number is required');
                                                  // }
                                                  // if(paymentRow?.description?.includes('CBE')){
                                                  //   const url = `${CBE_RECEIPT_URL}?id=${paymentRow?.referenceNumber}${paymentRow?.value||''}`;
                                                  //   console.log(url);
                                                  //   setReceiptUrl(url);
                                                  //   setIframeError(false);
                                                  //   setReceiptModalOpen(true);
                                                  // }else if(paymentRow?.description?.includes('Tele Birr')){
                                                  //   const url = TELE_BIRR_RECEIPT_URL + paymentRow?.referenceNumber;
                                                  //   setReceiptUrl(url);
                                                  //   setIframeError(false);
                                                  //   setReceiptModalOpen(true);
                                                  // }
                                                  
                                                  // Handle CBE PDF and Tele Birr receipt
                                                  if(paymentRow?.description?.includes('CBE')){
                                                    const url = `${CBE_RECEIPT_URL}?id=${paymentRow?.referenceNumber}${paymentRow?.value?.slice(-8)||''}`;
                                                    // const url = 'https://apps.cbe.com.et:100/?id=FT252417TJFM31441518'
                                                    // Try to fetch the PDF and display it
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
                                                        setReceiptModalOpen(true);
                                                      })
                                                      .catch(error => {
                                                        toast.error('Error fetching PDF:', error);
                                                        // Fallback to opening in new tab
                                                        // window.open(url, '_blank');
                                                      });
                                                  }
                                                  else if(paymentRow?.description?.includes('Tele Birr')){
                                                    // const url = TELE_BIRR_RECEIPT_URL + paymentRow?.referenceNumber;
                                                    // window.open(url, '_blank');
                                                    const url = TELE_BIRR_RECEIPT_URL + paymentRow?.referenceNumber;
                                                    setReceiptUrl(url);
                                                    setIframeError(false);
                                                    setReceiptModalOpen(true);
                                                  }
                                                }}
                                                disabled={!paymentRow?.referenceNumber}
                                              >
                                                <PriceCheckOutlined color="primary"/>
                                              </IconButton>
                                            </Tooltip>
                                          )
                                        }
                                       <Tooltip
                                        title={onlyOnePaymentRowLeft?"":"Remove"}
                                        arrow={false}
                                        placement="bottom"
                                        >
                                        <IconButton
                                        onClick={()=>{
                                         handlePaymentRowRemove(paymentRow?.id)
                                        }}
                                        >
                                           <DoDisturbOnOutlined sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                                         </IconButton>
                                        </Tooltip>
                                        <Tooltip
                                        title={"Clear"}
                                        arrow={false}
                                        placement="bottom"
                                        >
                                        <IconButton
                                        onClick={()=>{
                                         resetPaymentRow(paymentRow?.id)
                                        }}
                                        >
                                           <HighlightOffOutlined sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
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
                                         backgroundColor:'#f9f9fb',
                                         color:'#212529',
                                         display:'flex',
                                         alignItems:'center',
                                         gap:.5,
                                         alignSelf:'flex-start',
                                         '&:hover':{
                                           backgroundColor:'#f9f9fb',
                                           color:'#212529',
                                         }
                                       }}
                               >
                                     <Add color="primary" fontSize="small"/>
                                     <Typography variant="body2">
                                       Add
                                     </Typography>
                                     </Button>
                                     {
                                      paymentRows.filter((pRow)=>Number(pRow.amount)>0).length>1 && (
                                        <Typography variant='body2'>
                                        {
                                          `Sum - ${paymentRows.reduce((acc,cv)=>acc+Number(cv?.amount),0).toFixed(3)}`
                                        }
                                       </Typography>
                                      )
                                     }
                                      </Stack>
                                     </Stack>
                                     <Divider/>
                       
                                       </Stack>
                                     </Box>
                                )
                               }
                    </>
                  )
                 }
                </>
              )
             }
              {
            documentSettings?.vouher_extension_by_defn?.map((ve:any)=>{
                      
                        return  (
                          <React.Fragment
                          key={ve?.code}
                          >
                            <Stack  spacing={.5}>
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
                                      width:'100%'
                                    }}
                                    type='date' 
                                    name={ve.code}
                                    //  onFocus={(e)=>e.target.type="date"}
                                    //  onBlur={(e)=>e.target.type="text"}
                                    onChange={handleVoucherExtenssionChange} 
                                    value={voucherExtenssions?voucherExtenssions[`${ve.code}`]:null}
                                      />
                                    )
                                    }
                                    {
                                      ve.ExDataType === 'String' && (
                                        <TextField 
                                      fullWidth
                                      id={ve.description}
                                      onChange={handleVoucherExtenssionChange} 
                                      value={voucherExtenssions?voucherExtenssions[`${ve.code}`]:''}
                                      key={ve.description} 
                                      name={ve.code}  
                                      inputProps={{required:ve.IsMandatory}}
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
                                        value={voucherExtenssions?voucherExtenssions[`${ve.code}`]:''}   
                                        >
                                        {
                                          ve?.combo?.map((comboValues:any)=>(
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
              {/* <Stack spacing={.5}>
                     <Typography variant="body2">
                          Attachment
                        </Typography>
                         <Stack
                          direction={'row'}
                          alignItems={'center'}
                          spacing={1}
                         >
                          <div {...getRootPropsFullAttachment ({className: 'dropzone'})}>
                        <input {...getInputPropsFullAttachment()} />
                       <Stack>
                       <Button
                           variant='text'
                           startIcon={<Upload/>}  
                           sx={{
                            alignSelf:'flex-start',
                           }}
                          >
                            Upload File 
                          </Button>
                       </Stack>
                         </div>
                           {
                            attachmentFiles.length > 0 && (
                              <>
                         <Divider flexItem orientation='vertical'/>
                         <Button
                        onClick={handleFullAttachmentClick}
                        startIcon={<AttachFile fontSize='small' color='inherit'/>}
                        size='small'
                         >
                          <Typography color={'white'}>
                            {
                              attachmentFiles?.length
                            }
                          </Typography>
                         </Button>
                         <Popover
                            id={fullAttachmentId}
                            open={openFullAttachmentList}
                            anchorEl={fullAttachmentAnchorEl}
                            onClose={handleFullAttachmentClose}
                            anchorOrigin={{
                              vertical: 'bottom',
                              horizontal: 'left',
                            }}
                     >
                    <Box
                      sx={{
                        p:1,
                        display:'flex',
                        flexDirection:"column",
                        gap:1,
                        width:400
                      }}
                    >
                      {
                        attachmentFiles?.map((file,index)=>(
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
                          onClick={()=>{
                            removeAttachmentFile(index)
                          }}
                          >
                            <Delete fontSize='small'/>
                          </IconButton>
                        </Stack>
                        <Divider/>
                           </Stack>
                        ))
                      }
                    </Box>
                          </Popover>
                              </>
                            )
                           }
                         </Stack>
                      </Stack>     */}
          </Stack>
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
                        position: 'absolute',
                        bottom: 0,
                        // left: navDrawerOpened?drawerWidth:`calc(${theme.spacing(7)} + 1px)`,
                        left: 0,
                        m: 0,
                        p: 2,
                        borderWidth: 0,
                        borderTopWidth: 1,
                        height:70,
                        width:'100%'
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
                          size="small"  variant="contained"
                          onClick={()=>{
                            if(extenssionValidationErros?.length > 0){
                              setShowExtenssionError(true)
                              return;
                            }
                            setSaveOnFullModalCicked(true)
                          }}
                          sx={{display:'flex',alignItems:'center',gap:.5}}
                          disabled = {isError || documentSettingFetching}
                          >
                            <Typography variant='body2'>
                              {
                                addDocumentMutation.isPending || attachmentMutation?.isPending || lineItemDetailLoading ? 'Saving':'Save'
                              }
                            </Typography>
                            {
                              (addDocumentMutation.isPending || attachmentMutation?.isPending || lineItemDetailLoading) &&(<CircularProgress  size={'1rem'} color='inherit'/>)
                            }
                          </Button>
                          <Button
                          sx={{
                            color:'black'
                          }}
                          variant="text" size="small" 
                          onClick={handleSpecialModalClose}
                          >
                            Cancel
                          </Button>
                        </Stack>
                      </Stack>
                    </Paper>
                  </Fade>
            </TrapFocus>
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
                  <IconButton
                    onClick={() => {
                      setReceiptModalOpen(false);
                      setReceiptUrl('');
                    }}
                  >
                    <CloseIcon />
                  </IconButton>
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
                    <Box sx={{ p: 2, textAlign: 'center', borderTop: '1px solid #ccc' }}>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        If the receipt doesn't load, you can:
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => window.open(receiptUrl, '_blank')}
                        sx={{ mr: 1 }}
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
      <Toaster/>
    </>
      )
}

export default DocumentPreview3