import {Box,Divider,Button, Paper, Drawer, Tooltip, Menu, MenuItem, CircularProgress, Popover, Modal, ButtonGroup} from '@mui/material'
import {Typography,Stack} from '@mui/material'
import React, {useEffect, useState } from 'react'
import {useTheme} from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import getDocumentInfoByCode from '../../../api/document/getDocumentInfoBycode';
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import dayjs from 'dayjs';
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
import { AttachFile, DeleteOutlineOutlined, SwapHoriz, Upload } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import getDocumentReferenceInfo from '../../../api/document/getDocumentReferenceInfo';
import getLineItemReferenceHistory from '../../../api/document/getLineItemReferenceHistory';
import saveDocument from '../../../api/document/saveDocument';
import { groupByTaxId } from '../../../routes/v/documentPrepareForm';
import CustomAlert from '../../common/alert';
import uploadAttachment from '../../../api/common/uploadAttachment';
import HideSourceIcon from '@mui/icons-material/HideSource';
import PreviewBody from './previewBody';
import SubstitutionArea, { ComputedLineItem, SubsitutionRow } from './substitiutionArea';
import TaxEnums from '../../../Utils/taxEnums';
import { randomId } from '@mui/x-data-grid-generator';
import { useReactToPrint } from 'react-to-print';
import styled from '@emotion/styled';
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
  display: none;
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
  onEdit?:(docmentTitle:string,documentCode:string,isEditable:boolean)=>void,
  localData?:any;
  activities?:any;
  handleActivityUpdate?:(os:any,documentToUpdate?:string)=>void,
  providedDocumentDef?:string,
  providedDocumentCode?:string,
  origin:'binCard'|'documentCreation'|'documentBrowser'|'sales_report'|'reference'|'arDetail',
  activityUpdatePending?:boolean
}
 const DocumentPreview2 = (props:previewProps)=>{
    const {
      onEdit,
      handlePreviewClose,
      origin,
      localData,
      activities,
      handleActivityUpdate,
      providedDocumentDef,
      activityUpdatePending,
    } = props
    const theme = useTheme()
    const {title:documentTitle} = useParams()   
    const {mediumScreen} = useSmallScreen();
    const navigate = useNavigate()
    const query = useReactRouterQuery()
    const documentCode = query.get('selectedDocument')!
    const [sourceStoreCode,setSourceStoreCode] = useState('')
    const [lineItems,setLineitems] = React.useState<SubsitutionRow[]>([])
    const dId = providedDocumentDef ? providedDocumentDef : sampleDocuments?.find((sample:any)=>sample.name === documentTitle!.replace(/-/g, ' '))?.voucherDef
    const {activeBranch,companyDetail} = React.useContext(BranchContext) 
    const [openDocumentHistory,setOpenDocumentHistory] = useState(false)
    const [documentDefTobeRefered,setDocumentDefTobeRefered] = useState<number|undefined>()
    const [userHasViewWorkFlow,setUserHasViewWorkflow] = React.useState(false)
    const queryClient = useQueryClient();
      const [instantNotificationSnackBarOpen,setInstantNotificationSnackbarOpen] = React.useState(false)
      const [instantNotificationSeverity,setInstantNotficationSeverity] = React.useState<'error'|'success'|undefined>()
      const handleInstantNotificationSnackbarClose = ()=>{
        setInstantNotificationSnackbarOpen(false)
      }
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
  const [documentOriginBranch,setDocumentOriginBranch] = useState('')
    const {data:documentAttachmentInfo,isFetching} = useQuery({
      queryKey:['document_info',documentCode,origin,dId],
      queryFn:()=>getDocumentInfoByCode(documentCode),
      enabled:Boolean(documentCode) && !(origin==='documentCreation')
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
    const {data:referenceLineItemDetails,isFetching:lineItemDetailLoading,refetch:getLineItemDetail} = useQuery({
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
        queryClient.invalidateQueries({
          predicate:(query)=>
            query.queryKey[0] === 'reference_info' && query.queryKey[1] === documentCode
        })
      }, 
      onError:()=>{
        setInstantNotficationSeverity('error')
      },
      onSettled:()=>{
        setInstantNotificationSnackbarOpen(true)
        setDocumentDefTobeRefered(undefined)
      }
    })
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
      //image dropzone initialization
      const { getRootProps, getInputProps} = useDropzone({
       onDrop,
       accept:{
         "image/*":[".png", ".gif", ".jpeg", ".jpg",".svg",'.pdf'],
       },
     })
 
    // const generatePDF = async (isPrint:boolean) => {``
    //   setGeneratingPdf(true)
    //   const doc = new jsPDF("p", "mm", paperSize);
    //   const pageHeight = doc.internal.pageSize.height;
    //   const pageWidth = doc.internal.pageSize.width;
    //   // Capture component content with html2canvas
    //   const canvas = await html2canvas(mainContentRef.current as HTMLElement,{scale:3});
    //   const imgData = canvas.toDataURL("image/png");
    //   const imageHeight = (canvas.height * pageWidth) / canvas.width;
    //   // Capture the footer as an image
    //   const footerCanvas = await html2canvas(footerRef.current as HTMLElement,{scale:3});
    //   const footerImgData = footerCanvas.toDataURL("image/png");
    //   const footerHeight = (footerCanvas.height * pageWidth) / footerCanvas.width;
    //   // Add content and footer to each page
    //   let yOffset = 1; // Initial Y offset after header
    //   let pageNumber = 1;
    //   // addHeader();
    //   doc.addImage(imgData, "PNG", 10, yOffset, pageWidth - 20, imageHeight,undefined, 'SLOW');
    //   doc.addImage(footerImgData, "PNG", 10, pageHeight - footerHeight - 10, pageWidth - 20, footerHeight,undefined, 'SLOW');
    //   // Add pages if needed
    //   while (yOffset + imageHeight > pageHeight) {
    //     doc.addPage();
    //     pageNumber += 1;
    //     yOffset = 15;
    //     // addHeader();
    //     doc.addImage(imgData, "PNG", 10, yOffset, pageWidth - 20, imageHeight);
    //     doc.addImage(footerImgData, "PNG", 10, pageHeight - footerHeight - 10, pageWidth - 20, footerHeight);
    //   }
  
    //   if(isPrint){
    //     const pdfBlob = doc.output("blob");
    //     const pdfUrl = URL.createObjectURL(pdfBlob);
    //     setPdfUrl(pdfUrl);
    //     setGeneratingPdf(false)
    //     return;
    //   }
    //   doc.save(`${documentCode}.pdf`);
    //   setGeneratingPdf(false)
    // };
    // const generatePDF = async (isPrint: boolean) => {
    //   try {
    //     setGeneratingPdf(true);
    
    //     const doc = new jsPDF("p", "mm", paperSize);
    //     const pageHeight = doc.internal.pageSize.height;
    //     const pageWidth = doc.internal.pageSize.width;
    //     const marginX = 10;
    //     const marginY = 15;
    
    //     // Capture main content
    //     const scale = window.devicePixelRatio || 1;
    //     const canvas = await html2canvas(mainContentRef.current as HTMLElement, { scale });
    //     const imgData = canvas.toDataURL("image/png");
    //     const imageHeight = (canvas.height * pageWidth) / canvas.width;
    
    //     // Capture footer
    //     const footerCanvas = await html2canvas(footerRef.current as HTMLElement, { scale });
    //     const footerImgData = footerCanvas.toDataURL("image/png");
    //     const footerHeight = (footerCanvas.height * pageWidth) / footerCanvas.width;
    
    //     // Add content and footer to PDF
    //     let yOffset = marginY;
    //     let pageNumber = 1;
    
    //     const addImageToPDF = (imgData:string, x:number, y:number, width:number, height:number) => {
    //       doc.addImage(imgData, "PNG", x, y, width, height, undefined, "SLOW");
    //     };
    
    //     addImageToPDF(imgData, marginX, yOffset, pageWidth - 2 * marginX, imageHeight);
    //     addImageToPDF(footerImgData, marginX, pageHeight - footerHeight - marginY, pageWidth - 2 * marginX, footerHeight);
    
    //     // Add pages if needed
    //     while (yOffset + imageHeight > pageHeight) {
    //       doc.addPage();
    //       pageNumber += 1;
    //       yOffset = marginY;
    //       addImageToPDF(imgData, marginX, yOffset, pageWidth - 2 * marginX, imageHeight);
    //       addImageToPDF(footerImgData, marginX, pageHeight - footerHeight - marginY, pageWidth - 2 * marginX, footerHeight);
    //     }
    
    //     if (isPrint) {
    //       const pdfBlob = doc.output("blob");
    //       const pdfUrl = URL.createObjectURL(pdfBlob);
    //       setPdfUrl(pdfUrl);
    //     } else {
    //       doc.save(`${documentCode}.pdf`);
    //     }
    //   } catch (error) {
    //     console.error("Error generating PDF:", error);
    //   } finally {
    //     setGeneratingPdf(false);
    //   }
    // };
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
   const isVoid = documentAttachmentInfo?.voucher_data?.isVoid
   const isIssued = documentAttachmentInfo?.voucher_data?.isIssued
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
              documentDef:directReference?.voucherDefinition,
              isLineitem:directReference?.isLineitem,
              isFullAllowed:directReference?.isFullAllowed,
            }
          ))
        )
      }
    }
   },[documentReferenceInfo,documentCode])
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
          dateExtension:null,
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
  vData.iscinema = 'False'
  vData.objectType = "CoMP000000129"
  handleReferenceClose();
  addDocumentMutation.mutate(vData);
  }
},[referenceLineItemDetails,documentDefTobeRefered])
React.useEffect(()=>{
  if(documentDefTobeRefered){
    getLineItemDetail();
  }
},[documentDefTobeRefered])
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
    return(
      <Box
      sx={{
        width:mediumScreen ? '100vw' : 800,
        minHeight:'calc(100vh-56px)',
        display:'flex',
        flexDirection:'column',
      }}
      >
        {
          (origin !== 'documentCreation') && (isFetching || configurationFetching) 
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
              (origin === 'documentBrowser')&&(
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
                  activityUpdatePending ? (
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
            (origin === 'documentBrowser') && (activities?.activity?.find((activity:any)=>activity?.objectstateCode==='OSD000000051')) && (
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
           
              {/* <Button
               sx={{
                display:'flex',
                alignItems:'center',
                gap:1,
                '&:hover':{
                  color:theme.palette.primary.main
                }
               }}
               variant='text'
               color='inherit'
               fullWidth
               onClick={()=>{
                handlePdfClose();
                generatePDF(false)
               }}
              >
              <PictureAsPdfIcon fontSize='small' sx={{font`Size:'1rem'}}/>
              <Typography variant='body2'>
                Pdf
              </Typography>
              </Button> */}
            </Popover>
              {
               false && (!userHasViewWorkFlow && origin=='documentBrowser') && (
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
              (directReferenceEligiableDocuments?.length > 0 && origin === 'documentBrowser') && enableDirectReferencing && (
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
                        setDocumentDefTobeRefered(directRef?.documentDef)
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
                (isVoid || !isIssued || (origin==='documentCreation')) && (
                  <Box
                  sx={{
                    position:'absolute',
                    left:0,
                    top:0,
                    p:.4,
                    minWidth:100,
                    background: isVoid ? 'red' : (!isIssued && (origin !== 'documentCreation')) ? '#FC9534' : (origin === 'documentCreation') ? 'gray':'',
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
                      isVoid ? 'Void' : (origin === 'documentCreation') ? 'Draft': !isIssued ? 'Invalid' : ''
                     }
                    </Typography>
                  </Box>
                )
              }
               <PreviewBody
               companyInfo={companyDetail} 
               documentAttachment={origin==='documentCreation' ? localData:documentAttachmentInfo}
               isFromPreparation={origin === 'documentCreation'}
               printValues={userHasViewWorkFlow ? 'None' : showAmountInfo ? printValues : 'None'}
               ref={mainContentRef}
               showGrandTotalInfo={!showAmountInfo && printValues !=='None'}
               dId={dId}
               />
              </Content>
              <PrintFooter>
              <PreviewFooterComponent
                 activity_data={origin==='documentCreation' ? localData ?.activity_data : documentAttachmentInfo?.activity_data}
                 documentDef={dId}
                 ref={footerRef}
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
      )
}

export default DocumentPreview2