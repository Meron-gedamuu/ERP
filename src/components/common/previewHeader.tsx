import { useMutation } from "@tanstack/react-query";
import uploadAttachment from "../../api/common/uploadAttachment";
import * as React from 'react'
import { Box, Button, CircularProgress, Divider, IconButton, Menu, MenuItem, Popover, Stack, Tooltip, Typography, useTheme } from "@mui/material";
import { ArrowDropDown, AttachFile, Close, DeleteOutlineOutlined, ModeEditOutlineOutlined, MoreVert, PictureAsPdf, Print, Upload } from "@mui/icons-material";
import useReactRouterQuery from "../../Utils/hooks/useQuery";
import { useDropzone } from "react-dropzone";
import { useNavigate, useParams } from "react-router-dom";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
interface IPreviewHeaderProps {
  voucher_data:any,
  referedBy:any[],
  activities?:any;
  handleActivityUpdate?:(os:any,documentToUpdate?:string)=>void,
  activityUpdatePending?:boolean,
  onEdit?:(docmentTitle:string,documentCode:string,isEditable:boolean)=>void,
  handlePreviewClose:()=>void,
  paperSize:string,
  previewSource:'binCard'|'documentCreation'|'documentBrowser'|'sales_report'|'reference',
}
export default function PreviewHeader(props:IPreviewHeaderProps){
  const {voucher_data,referedBy,activities,handleActivityUpdate,activityUpdatePending,onEdit,handlePreviewClose,paperSize,previewSource:origin} = props
  const navigate = useNavigate();
    const theme = useTheme();
    const query = useReactRouterQuery()
    const documentCode = query.get('selectedDocument')!
      const [attachmentAnchorEl, setAttachmentAnchorEl] = React.useState<HTMLButtonElement | null>(null);
          const handleAttachmentClick = (event: React.MouseEvent<HTMLButtonElement>) => {
            setAttachmentAnchorEl(event.currentTarget);
          };
      
          const handleAttachmentClose = () => {
            setAttachmentAnchorEl(null);
          };
          const openAttachmentList = Boolean(attachmentAnchorEl);
          const attachmentId = openAttachmentList ? 'attachment-view-popover' : undefined;
            
    const [attachmentNotificationSnackbarOpen,setAttachmentNotificationSnackbarOpen] = React.useState(false)
    const [attachmentNotificationSeverity,setAttachmentNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const handleAttachmentNotificationSnackbarClose = ()=>{
      setAttachmentNotificationSnackbarOpen(false)
    }
    const [attachmentHovered,setAttachmentHovered] = React.useState(true)
    const openAttachments = (acceptedImages:any) => {
      const newFiles = acceptedImages.map((file:any,index:number) => file);
      // setAttachmentFiles((prevFiles:any) => [...prevFiles, ...newFiles]);
    };
   const onDrop = (acceptedFiles:any) => {
         openAttachments(acceptedFiles);
       };
        //image dropzone initialization
        const { getRootProps, getInputProps} = useDropzone({
         onDrop,
         accept:{
           "image/*":[".png", ".gif", ".jpeg", ".jpg",".svg",'.pdf'],
         },
       })
  const attachmentMutation  = useMutation({
        mutationFn:uploadAttachment,
        mutationKey:['upload_attachment'],
        onSuccess:()=>{
          setAttachmentNotficationSeverity('success')
        },
        onError:()=>{
            setAttachmentNotficationSeverity('error');
            // setAttachmentFiles([])
        },
        onSettled:()=>{
          setAttachmentNotificationSnackbarOpen(true)
        },
      })
          const [pdfAnchorEl, setPdfAnchorEl] = React.useState<null | HTMLElement>(null);
          const openPdf = Boolean(pdfAnchorEl);
          const pdfId = openPdf ? 'pdf-popover' : undefined;
          const handlePdfClick = (event: React.MouseEvent<HTMLButtonElement>) => {
            setPdfAnchorEl(event.currentTarget);
          };
          const handlePdfClose = () => {
            setPdfAnchorEl(null);
          };
      
      const {title:documentTitle} = useParams()   
        const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
          const open = Boolean(anchorEl);
          const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
            setAnchorEl(event.currentTarget);
          };
          const handleClose = () => {
            setAnchorEl(null);
          };
          const [openDocumentHistory,setOpenDocumentHistory] = React.useState(false)
          const [pdfUrl, setPdfUrl] = React.useState<string|null>(null);
          const [generatingPdf,setGeneratingPdf] = React.useState(false)
          const componentRef = React.useRef<null|HTMLElement>(null)
          const mainContentRef = React.useRef<null|HTMLElement>(null)
          const footerRef = React.useRef<null|HTMLElement>(null)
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
      
    //   const handleAttachmentUpload = (documentCode:string)=>{
    //       const formData = new FormData()
    //       formData.append('code',documentCode)
    //       attachmentFiles?.forEach((file)=>{
    //         formData.append('image',file)
    //       })
    //       if(attachmentFiles?.length > 0 && documentCode){
    //         attachmentMutation.mutateAsync(formData)
    //       }
    //   }
    return (
      <Stack
       spacing={1}
       sx={{
        p:1,
       }}
      >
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
                <Button
                  variant='text'
                  size="small"
                  startIcon={<AttachFile/>}
                  onClick={handleAttachmentClick}
                >
                  1 File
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
                    <Close fontSize='small'/>
                  </IconButton>
                  </Stack>
                  <Stack
                    spacing={1}
                    sx={{
                      px:1,
                    }}
                   >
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
                   >
                   <Stack
                  sx={{
                    p:1,
                  }}
                  >
                    
                      <Typography variant='body2'>
                        file name here
                      </Typography>
                       <Typography variant='caption'>
                       File Size: 10.8 KB 
                     </Typography>
                  </Stack>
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
                  <Divider/>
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
              {
                voucher_data?.isVoid && activities?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.length>0 && (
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
                        <MoreVert/>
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
                          onEdit(documentTitle!,documentCode,referedBy?.every((ref:any)=>ref?.IsVoid));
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
              <Close/>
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
                voucher_data?.latestObj === 'OSD000000045' || voucher_data?.isVoid
              }
              onClick={()=>{
                if(voucher_data?.latestObj === 'OSD000000045'){
                  return;
                }
                if(onEdit){
                  onEdit(documentTitle!,documentCode,referedBy?.every((ref:any)=>ref?.IsVoid));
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
                <ModeEditOutlineOutlined sx={{fontSize:'1rem'}} fontSize="small"/>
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
                  id="pdf-button"
                  aria-controls={open ? 'pdf-menu' : undefined}
                  >
                    <Print sx={{fontSize:'1rem'}} fontSize="small"/>
                    <Typography variant="body2">
                      Print/PDF
                    </Typography>
                    <ArrowDropDown sx={{fontSize:'1rem'}} fontSize="small"/>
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
              <Print fontSize='small' sx={{fontSize:'1rem'}}/>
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
              <PictureAsPdf fontSize='small' sx={{fontSize:'1rem'}}/>
              <Typography variant='body2'>
                Pdf
              </Typography>
              </Button>
            </Popover>
            <Divider orientation="vertical" variant="middle" flexItem />
            </Box>    
      </Stack>
    )
}