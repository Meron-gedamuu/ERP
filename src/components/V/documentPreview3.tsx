import {Grid,Box,Divider,Button, Paper, Drawer, Tooltip, Menu, MenuItem, CircularProgress, Popover} from '@mui/material'
import {Typography,Stack} from '@mui/material'
import React, { forwardRef, useEffect, useState } from 'react'
import {useTheme} from '@mui/material/styles'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import convertToWords from '../../Utils/towords'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import formatToBirr from '../../Utils/formatInBirr';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import getDocumentInfoByCode from '../../api/document/getDocumentInfoBycode';
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import { styled as styled2 } from '@mui/material/styles';
import dayjs from 'dayjs';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate, useParams } from 'react-router';
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import DocumentHistory from './documentHistory';
import { DrawerHeader } from '../../routes/root';
import {NavLink} from 'react-router-dom';
import { sampleDocuments } from '../../Utils/sampleDocuments';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BranchContext } from '../context/branchContext';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import getConfiguration from '../../api/common/getConfigurationSetting';
import TaxEnums from '../../Utils/taxEnums';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import PreviewFooterComponent from './footerComponent';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { AttachFile, DeleteOutlineOutlined, Upload } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import getDocumentReferenceInfo from '../../api/document/getDocumentReferenceInfo';
import getLineItemReferenceHistory from '../../api/document/getLineItemReferenceHistory';
import saveDocument from '../../api/document/saveDocument';
import { groupByTaxId } from '../../routes/v/documentPrepareForm';
import CustomAlert from '../common/alert';
import uploadAttachment from '../../api/common/uploadAttachment';
import HideSourceIcon from '@mui/icons-material/HideSource';
const StyledTableCell = styled2(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: 'rgb(60 61 58)',
    color: theme.palette.common.white,
    padding:7,
    fontSize:13,
    
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 12,
    border: "1px solid rgba(224, 224, 224, 1)"
  },
}));
const StyledTableRow = styled2(TableRow)(({ theme }) => ({
  '&:last-child td, &:last-child th': {
  },
}))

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
  origin:'binCard'|'documentCreation'|'documentBrowser'|'sales_report'|'reference',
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
    const dId = providedDocumentDef ? providedDocumentDef : sampleDocuments?.find((sample:any)=>sample.name === documentTitle!.replace(/-/g, ' '))?.voucherDef
    const {activeBranch,companyDetail} = React.useContext(BranchContext) 
    const [openDocumentHistory,setOpenDocumentHistory] = useState(false)
    const [documentDefTobeRefered,setDocumentDefTobeRefered] = useState<number|undefined>()
    const queryClient = useQueryClient();
      const [instantNotificationSnackBarOpen,setInstantNotificationSnackbarOpen] = React.useState(false)
      const [instantNotificationSeverity,setInstantNotficationSeverity] = React.useState<'error'|'success'|undefined>()
      const handleInstantNotificationSnackbarClose = ()=>{
        setInstantNotificationSnackbarOpen(false)
      }
    
    const {data:documentAttachmentInfo,isFetching} = useQuery({
      queryKey:['document_info',documentCode,origin],
      queryFn:()=>getDocumentInfoByCode(documentCode),
      enabled:Boolean(documentCode) && !(origin==='documentCreation')
    })
    const {data:documentReferenceInfo,isFetching:documentReferenceInfoLoading} = useQuery({
      queryKey:['reference_info',documentCode],
      queryFn:()=>getDocumentReferenceInfo(documentCode),
      enabled:Boolean(documentCode)
    })
    const [directReferenceEligiableDocuments,setDirectReferenceEligiableDocuments] = React.useState<{
      name:string,
      documentDef:number,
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
    const [generatingPdf,setGeneratingPdf] = useState(false)
    const componentRef = React.useRef<null|HTMLElement>(null)
    const mainContentRef = React.useRef<null|HTMLElement>(null)
    const footerRef = React.useRef<null|HTMLElement>(null)
    const [showAmountInfo,setShowAmountInfo] = React.useState(false);
    const {data:configuration,isLoading:configurationLoading,isFetching:configurationFetching} = useQuery({
      queryKey:['configuration_settings',dId],
      queryFn:()=>getConfiguration({reference:String(dId)}),
      enabled:Boolean(activeBranch)
     })
  const printValues:'None'|'UnitAmountOnly'|'SubtotalOnly' = configuration?.find((conf:any)=>conf?.attribute === 'Print Values')?.currentValue
  const paperSize :string = configuration?.find((conf:any)=>conf?.attribute === 'Paper Size')?.currentValue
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
 
    const generatePDF = async (isPrint:boolean) => {
      setGeneratingPdf(true)
      const doc = new jsPDF("p", "mm", paperSize);
      const pageHeight = doc.internal.pageSize.height;
      const pageWidth = doc.internal.pageSize.width;
      // Capture component content with html2canvas
      const canvas = await html2canvas(mainContentRef.current as HTMLElement,{scale:3});
      const imgData = canvas.toDataURL("image/png");
      const imageHeight = (canvas.height * pageWidth) / canvas.width;
      // Capture the footer as an image
      const footerCanvas = await html2canvas(footerRef.current as HTMLElement,{scale:3});
      const footerImgData = footerCanvas.toDataURL("image/png");
      const footerHeight = (footerCanvas.height * pageWidth) / footerCanvas.width;
      // Add content and footer to each page
      let yOffset = 1; // Initial Y offset after header
      let pageNumber = 1;
      // addHeader();
      doc.addImage(imgData, "PNG", 10, yOffset, pageWidth - 20, imageHeight,undefined, 'SLOW');
      doc.addImage(footerImgData, "PNG", 10, pageHeight - footerHeight - 10, pageWidth - 20, footerHeight,undefined, 'SLOW');
      // Add pages if needed
      while (yOffset + imageHeight > pageHeight) {
        doc.addPage();
        pageNumber += 1;
        yOffset = 15;
        // addHeader();
        doc.addImage(imgData, "PNG", 10, yOffset, pageWidth - 20, imageHeight);
        doc.addImage(footerImgData, "PNG", 10, pageHeight - footerHeight - 10, pageWidth - 20, footerHeight);
      }
  
      if(isPrint){
        const pdfBlob = doc.output("blob");
        const pdfUrl = URL.createObjectURL(pdfBlob);
        setPdfUrl(pdfUrl);
        setGeneratingPdf(false)
        return;
      }
      doc.save(`${documentCode}.pdf`);
      setGeneratingPdf(false)
    };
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
    const [createAnchorEl, setCreateAnchorEl] = React.useState<null | HTMLElement>(null);
    const openCreate = Boolean(createAnchorEl);
    const createId = openCreate ? 'create-popover' : undefined
    const handleCreateClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      setCreateAnchorEl(event.currentTarget);
    };
    const handleCreateClose = () => {
      setCreateAnchorEl(null);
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
              documentDef:directReference?.voucherDefinition
            }
          ))
        )
      }
    }
   },[documentReferenceInfo,documentCode])
   useEffect(()=>{
    if(Array.isArray(referenceLineItemDetails) && referenceLineItemDetails?.length > 0 && documentDefTobeRefered) {
      const totalTaxAmount = referenceLineItemDetails?.reduce((acc:number,cv:any)=>acc + cv?.taxAmount,0)
      const subTotal = referenceLineItemDetails?.reduce((acc:number,cv:any)=>acc + cv?.totalAmount,0)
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
            grandTotal:subTotal + totalTaxAmount,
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
          discount: 0,
          subTotal,
          additionalCharge: 0,
      },
      tax_transaction_data : groupByTaxId(
        referenceLineItemDetails?.map((lineitems:any)=>(
          {
            taxId:lineitems?.tax,
            taxAmount:lineitems?.taxAmount,
            totalAmount:lineitems?.totalAmount,
          }
        ))
      ),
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
                !documentAttachmentInfo?.voucher_data?.isVoid && activities?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.length>0 && (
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
                  activities?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.map((os:any)=>(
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
                  <Button
                  onClick={handlePdfClick}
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
                      Print/PDF
                    </Typography>
                    <ArrowDropDownIcon sx={{fontSize:'1rem'}} fontSize="small"/>
                  </Button>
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
             <Button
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
                generatePDF(true)
               }}
              >
              <PrintIcon fontSize='small' sx={{fontSize:'1rem'}}/>
              <Typography variant='body2'>
                Print
              </Typography>
              </Button>
              <Button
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
              <PictureAsPdfIcon fontSize='small' sx={{fontSize:'1rem'}}/>
              <Typography variant='body2'>
                Pdf
              </Typography>
              </Button>
            </Popover>
            <Divider orientation="vertical" variant="middle" flexItem />
            <Tooltip title="Hide Amount Information">
            <IconButton
              onClick={()=>setShowAmountInfo(!showAmountInfo)}
            >
               <HideSourceIcon/>
            </IconButton>
            </Tooltip>
            <Divider orientation="vertical" variant="middle" flexItem />
             {
              directReferenceEligiableDocuments?.length > 0 && (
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
                      disabled={lineItemDetailLoading}
                    >
                      Full
                    </Button>
                    <Button
                    variant='text'
                    size='small'
                    onClick={()=>{
                    const title = directRef?.name
                    navigate(`/document/${title}/${documentCode}/reference`)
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
            <Divider/>
            <Box
            sx={{p:2}}
            >
            <Paper>
              <Box 
              sx={{
                p:1,
                position:'relative',
              }} 
              id="attachment_preview"
              ref={componentRef}
              >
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
               printValues={showAmountInfo ? printValues : 'None'}
               ref={mainContentRef}
               showGrandTotalInfo={!showAmountInfo && printValues !=='None'}
               />
               <PreviewFooterComponent
                 activity_data={origin==='documentCreation' ? localData ?.activity_data : documentAttachmentInfo?.activity_data}
                 ref={footerRef}
                 documentDef={dId}
               />
              </Box>
              </Paper>
            </Box>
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
      </Box>  
      )
}
interface IPreviewBodyProps {
    printValues:'None'|'UnitAmountOnly'|'SubtotalOnly'
    documentAttachment:any,
    companyInfo:any,
    isFromPreparation:boolean,
    showGrandTotalInfo?:boolean
}
export const  PreviewBody = forwardRef((props:IPreviewBodyProps,ref)=>{
  const {
    printValues,
    documentAttachment,
    companyInfo,
    showGrandTotalInfo
  } = props
  const theme = useTheme()
  const Zamount = documentAttachment?.voucher_extension_transaction_data?.find((ext:any)=>ext?.name === 'Z')?.number
  const DepositAmount = documentAttachment?.voucher_extension_transaction_data?.find((ext:any)=>ext?.name === 'Deposit')?.number
  const query = useReactRouterQuery()
  const binCardItem = query?.get('binCardItem')
  const navigate = useNavigate();
  const updateQueryParameter = (key:string, value:string,documentDef:number,isLineitem:boolean) => {
        const documentType = isLineitem ? 'L' : 'NL'
        const searchParams = new URLSearchParams(location.search);
        searchParams.set(key, value);
        navigate(`/document/${sampleDocuments?.find((s:any)=>s.voucherDef === String(documentDef))?.name?.replace(/\s/g, '-')}/view?${searchParams.toString()}&type=${documentType}`);
    };
  return (
    <Box sx={{
      display:'flex',
      flexDirection:'column',
      p:2,
      mt:1.5,
      gap:2,
      }}
      ref={ref}
      >
        <Box
         sx={{
          flexGrow:1,
         
        }}
         >
        <Stack
        spacing={1}
        >
        <Stack
        direction={'row'}
        justifyContent={'space-between'}
        spacing={1}
        >
        <Stack>
        <Typography fontWeight={'bold'}>
            {companyInfo?.name}
            
            </Typography>
            <Typography variant='body2'>
            {companyInfo?.TIN}
            
            </Typography>
            <Typography variant='body2'>
            { companyInfo?.cityAddress || 'Addis Abbaba Ethiopia'}
            
            </Typography>
           {
            companyInfo?.PhoneNumber && (
              <Typography variant='body2'>
              Tel:{companyInfo?.PhoneNumber}
              </Typography>
            )
           }
        </Stack>
        {/* <img
          src='/logo_small.png'
          height={100}
          width={100}
          style={{
            objectFit:'contain'
          }}
        /> */}
        </Stack>
       <Divider
       sx={{
        "&::before, &::after": {
          border: "solid #0A2A49",
          borderWidth:'thin'
        },
      }}
       >
       <Typography variant='h6'>
                {documentAttachment?.voucher_data?.voucherDefinitionName?.toUpperCase()}
           </Typography>
       </Divider>
          <Stack
           direction={'row'}
           justifyContent={'space-between'}
          >
            <Box>
        <Stack spacing={.5}>
         <Typography variant='body2'>
             <span style={{fontWeight:'bold'}}>Document# </span>   {`${documentAttachment?.voucher_data?.code}`}
           </Typography>
           <Typography variant='body2'>
           <span style={{fontWeight:'bold'}}>Date </span>
                {
                 dayjs(documentAttachment?.voucher_data?.IssuedDate).format('DD/MM/YYYY')
                }
            </Typography>
            {
                    Boolean(documentAttachment?.store_taransaction_data?.source)&&
                     (
                        <Typography variant='body2'>
                          <span style={{fontWeight:'bold'}}>Source </span>
                          {
                            `${`${documentAttachment?.store_taransaction_data?.sourceName}`}`
                          }
                        </Typography>
                     
                    )
                   }
                 {
                    documentAttachment?.store_taransaction_data?.destination&&(
                     
                      <Typography  variant='body2'>
                      <span style={{fontWeight:'bold'}}>Destination </span>
                      {
                      `${documentAttachment?.store_taransaction_data?.destinationName}`
                      }
                    </Typography>
                     
                    )
                  }
              
         </Stack>
          <Stack 
                   spacing={1}
                   direction={'row'}
                   alignItems={'center'}
                   sx={{
                    mt:1,
                   }}
                   >
                    {
                     documentAttachment?.referening?.length>0&&(
                       <Stack direction={'row'} alignItems={'center'} gap={.5}>
                          <Typography variant='body2' fontWeight={'bold'}>
                            References: 
                       </Typography>
                       <Stack direction={'row'} alignItems={'center'} gap={.5}>
                            {
                             [...new Set(documentAttachment?.referening)]?.map((ref:any)=>(
                                  <Typography
                                   variant='body2'
                                   sx={{
                                   cursor:'pointer',
                                   color:'#2E84CC'
                                   }}
                                   onClick={()=>{
                                   updateQueryParameter('selectedDocument',`${ref?.code}`,documentAttachment?.referredVoucherDefn,ref?.ref?.isLineitem)
                                   }}
                                   key={ref?.code as string}
                                   >
                                     {
                                       `${ref?.code}`
                                     }
                               </Typography>
                             ))
                            }
                       </Stack>
                       </Stack>
                    
                     )
                    }
                     {
                     documentAttachment?.referedBy?.length>0&&(
                       <Stack direction={'row'} alignItems={'center'} gap={.5}>
                          <Typography variant='body2' fontWeight={'bold'}>
                            Refered by : 
                       </Typography>
                       <Stack direction={'row'} alignItems={'center'} gap={.5}>
                            {
                             [...new Set(documentAttachment?.referedBy)]?.map((ref:any)=>(
                                  <Typography
                                   variant='caption'
                                   sx={{
                                   cursor:'pointer',
                                   color:'#2E84CC'
                                   }}
                                   onClick={()=>{
                                   updateQueryParameter('selectedDocument',`${ref?.code}`,ref?.voucherDefinition,ref?.isLineitem)
                                   }}
                                   key={ref?.code as string}
                                   >
                                     {
                                       `${ref?.code}`
                                     }
                               </Typography>
                             ))
                            }
                       </Stack>
                       </Stack>
                     )
                    }
                   </Stack>
            </Box>
              {
                (documentAttachment?.voucher_data?.main_consignee || documentAttachment?.voucher_data?.first_consignee) && (
                  <Box
                
                 >
                     <Stack>
                       <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),gap:.5}}>
                     {
                       documentAttachment?.voucher_data?.main_consignee && (
                         <>
                          <Typography fontWeight={'bold'} variant='body2'>
                             {
                               `${documentAttachment?.voucher_data?.main_consignee?.gslName} : ${documentAttachment?.voucher_data?.main_consignee?.name}`
                             }
                         </Typography>
                          {/* {
                         documentAttachment?.voucher_data?.main_consignee?.name&&(
                           <>
                             <Typography variant='body2'>
                             <span style={{fontWeight:'bold'}}>Name </span>
                             {
                             documentAttachment?.voucher_data?.main_consignee?.name
                             }
                         </Typography>
                           </>
                         )
                          } */}
                         {
                           documentAttachment?.voucher_data?.main_consignee?.idNumber&&(
                             <>
                                <Typography variant='body2'>
                                <span style={{fontWeight:'bold'}}>Tin </span>
                                {
                                documentAttachment?.voucher_data?.main_consignee?.idNumber
                                }
                            </Typography>
                             </>
                           )
                         }
                         {
                           documentAttachment?.voucher_data?.main_consignee?.Address&&(
                             <Typography variant='body2'>
                             <span style={{fontWeight:'bold'}}>Phone </span>
                             {
                                 documentAttachment?.voucher_data?.main_consignee?.Address
                             }
                         </Typography>
                           )
                         }
                         </>
                       )
                     }
                    </Box>
                    <Box sx={{display:'flex',padding:theme.spacing(.5),gap:.5}}>
                     {
                       documentAttachment?.voucher_data?.first_consignee&&(
                         <>
                          <Typography variant="body2" fontWeight={'bold'}>
                             {
                               documentAttachment?.voucher_data?.first_consignee?.gslName
                             }
                         </Typography>
                          {
                         documentAttachment?.voucher_data?.first_consignee.name&&(
                           <>
                             <Typography variant="body2" >
                             {documentAttachment?.voucher_data?.first_consignee.name}
                         </Typography>
                           </>
                         )
                          }
                       
                         </>
                       )
                     }
                    </Box>
                     </Stack>
                 </Box>
                )
              }
             {
              Array.isArray(documentAttachment?.voucher_extension_transaction_data) && documentAttachment.voucher_extension_transaction_data?.length>0 && (
                <Box>
              <Stack
                spacing={.5}
                >
                  <Typography
                  variant='body2'
                  fontWeight={'bold'}
                  >
                    Additional Info
                  </Typography>
                  <Box sx={{display:'flex',padding:theme.spacing(.5),gap:.5}}>
                 {
                                  
                                  (
                                    <>
                                    {
                                       
                                       documentAttachment?.voucher_extension_transaction_data?.map((ext:any)=>(
                                        <Typography variant="body2">
                                        {`${ext?.name}: ${ext.number}`}
                                    </Typography>
                                      ))
                                    
                                    }
                                    </>
                                  )
                                }
                 </Box>
                </Stack>
              
          </Box>
              )
             }
          </Stack>     

        </Stack>
        
  <Stack
  >
<TableContainer sx={{width:'100%',mt:1}}>
<Table
size='small'
>
  <TableHead>
    <TableRow>
      <StyledTableCell >#</StyledTableCell>
      <StyledTableCell >Description</StyledTableCell>
      <StyledTableCell  align='center'>Qty</StyledTableCell>
      {
        !(printValues === 'None') && (
          <StyledTableCell align='center'>Unit Amount</StyledTableCell>
        )
      }
         {
        !(printValues === 'None') && (
          <StyledTableCell align='center'>Tax Amount</StyledTableCell>
        )
      }
      {
        !(printValues === 'None') && (
          <StyledTableCell align='center'>Total Amount</StyledTableCell>
        )
      }
    </TableRow>
  </TableHead>
  <TableBody>
    {documentAttachment?.line_item_data?.map((lt:any,index:number) => (
      <StyledTableRow
        key={lt?.lineItemCode}
        sx={{
          backgroundColor:binCardItem === lt?.articleCode ? 'yellow' : ''
        }}
      >
        <StyledTableCell component="th" scope="row">
          {index+1}
        </StyledTableCell>
        <StyledTableCell >
          <Stack spacing={.5}>
          <Typography variant='caption'>
          {lt?.remark ? lt?.remark : lt?.articleName}
          </Typography>
            {
             Array.isArray(lt?.serial_definition) && lt?.serial_definition?.length>0 &&(
               <Typography variant='caption'>
              {
                `[ ${lt?.serial_definition?.map((sDef:any)=>sDef?.number)?.join(',')} ]`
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
          {`${lt?.quantity} ${lt.unit?.toLowerCase()}`}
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
         {
          !(printValues === 'None') && (
            <StyledTableCell align='center'>{
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.unitAmt)
            }
            </StyledTableCell>
          )
         }
          {
          !(printValues === 'None') && (
            <StyledTableCell align='center'>{
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.taxAmount)
            }
            </StyledTableCell>
          )
         }
         {
          !(printValues === 'None') && (
            <StyledTableCell align='center'>{
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.totalAmount + lt?.taxAmount)
            }
            </StyledTableCell>
          )
         }
      </StyledTableRow>
      
    ))}
    
  </TableBody>
</Table>
</TableContainer>

<Stack
 direction={'row'}
 alignItems={'center'}
 justifyContent={'space-between'}
>
{
      (printValues !== 'None' || showGrandTotalInfo) && documentAttachment?.voucher_data?.grandTotal>0 &&(
        <Box sx={{mt:1}}>
        <Typography variant='caption'  fontStyle={'italic'} fontWeight={'bold'}>
  {convertToWords(documentAttachment?.voucher_data?.grandTotal)} only
  </Typography>
        </Box>
      )
     }
<Box sx={{mt:1,}}>
  <Stack
  spacing={2}
  >
<Table size='small'>
  <TableBody>
   {
    (printValues !== 'None' || showGrandTotalInfo) && (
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
    (printValues !== 'None' || showGrandTotalInfo) && (
      <>
     {
      documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType !== 6)?.map((tax:any)=>(
        <StyledTableRow key={tax?.taxType}>
        <StyledTableCell>
           {
            `Tax [${TaxEnums[tax?.taxType as 1|2|3|4]}%]`
           }
          </StyledTableCell>
        <StyledTableCell >
          {
          formatToBirr(tax?.taxableAmount)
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
    (printValues !== 'None' || showGrandTotalInfo) && (
      <StyledTableRow sx={{backgroundColor:'#EBEDEF'}} >
      <StyledTableCell >Total</StyledTableCell>
      <StyledTableCell/>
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
        backgroundColor:'#CEEAF9',
        p:.5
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
</Stack>
{
 Array.isArray(documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)) && documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.length > 0 && (
  <Stack
  sx={{
    my:2,
    width:300,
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
          formatToBirr(documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.at(0)?.taxAmount)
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
          formatToBirr((documentAttachment?.voucher_data?.grandTotal) - (documentAttachment?.tax_transaction_data?.filter((ttd:any)=>ttd?.taxType === 6)?.at(0)?.taxAmount))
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
        mt:2,
      }}
      >
        <Typography
        variant='body2'
        fontWeight={'bold'}
        >
        Payment Methods
      </Typography>
        {
          documentAttachment?.payment_info?.map((paymentInfo:any)=>(
            <Typography
            variant='body2'
            >
              {
                `${paymentInfo?.description} : ${paymentInfo?.amount}`
              }
            </Typography>
          ))
        }
      </Stack>
    )
  }
  </Stack>
       {
        Array.isArray(documentAttachment?.voucher_term) && documentAttachment?.voucher_term?.length > 0
        && (
          <Box sx={{
            mt:4,
            display:'flex',
            flexDirection:'column',
            gap:2
            }}>
           <Stack>
            {
              documentAttachment?.voucher_term?.map((term:any)=>(
                <Typography variant='body2' fontWeight={'bold'}>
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
             <Typography            >
              Please don't hesitate to contact us if you have any questions about the terms stated above.
            </Typography>
            <Typography>
              Best Regards !
            </Typography>
             </Stack>
            
          </Box>
        )
       }
        {
        documentAttachment?.voucher_note_data?.note && ( 
          <Box sx={{mt:3}}>
            <Typography >
               Note:  
            </Typography>
            <Typography sx={{ml:1}}>
              {
                documentAttachment?.voucher_note_data?.note
              }
            </Typography>
            </Box>
        )
      }
        </Box>
      </Box>     
  )

})

export default DocumentPreview2