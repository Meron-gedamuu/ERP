import {Grid,Box,Divider, Alert, Avatar,Button, Paper, Drawer, Tooltip, Menu, MenuItem} from '@mui/material'
import {Typography,Stack} from '@mui/material'
import React, { useState } from 'react'
import {useTheme} from '@mui/material/styles'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import convertToWords from '../../Utils/towords'
import { useQuery } from '@tanstack/react-query';
import formatToBirr from '../../Utils/formatInBirr';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { useReactToPrint } from 'react-to-print';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import getDocumentInfoByCode from '../../api/document/getDocumentInfoBycode';
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import styled from '@emotion/styled';
import { styled as styled2 } from '@mui/material/styles';
import dayjs from 'dayjs';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate, useParams } from 'react-router';
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import DocumentHistory from './documentHistory';
import { DrawerHeader } from '../../routes/root';
import {useLocation } from 'react-router-dom';
import { sampleDocuments } from '../../Utils/sampleDocuments';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import getDocumentStates from '../../api/document/getDocumentStateList';
import InitializeDocument from '../../api/document/initializeDocument';
import { BranchContext } from '../context/branchContext';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
// import Html2Pdf from 'js-html2pdf';
const StyledTableCell = styled2(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    backgroundColor: 'rgb(60 61 58)',
    color: theme.palette.common.white,
    padding:7,
    fontSize:'.8rem'
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
  },
}));
const StyledTableRow = styled2(TableRow)(({ theme }) => ({
  
  '&:last-child td, &:last-child th': {
  },
}))
function getWaterMarkImage(isIssued:boolean,isVoid:boolean,isDraft:boolean){
  let path = ''
  if(isDraft){
    return path = '/resources/draft.jpg'
  }
  if(isVoid) {
    return path = '/resources/Void.jpg'
  }
  else if(!isIssued){
    return path = '/resources/NotValid.jpg'
  }
}
const PrintFooter = styled.div`
  background-color: white;
  color: white;
  @media print {
    position: absolute;
    bottom: 20px;
    width: 100%;
    color: black;
    // text-align: center;
  }
`; 
// Function to remove duplicates activities
function removeDuplicates(activityHistory:any[]) {
  let uniqueCodes:any = {};
  let result:any = [];

  activityHistory?.forEach(obj => {
      if (!uniqueCodes[obj.activitiyDefinition]) {
          result.push(obj);
          uniqueCodes[obj.activitiyDefinition] = true;
      }
  });

  return result;
}
interface previewProps {
  handlePreviewClose:()=>void,
  // consigneeInfo:any,
  onEdit?:(docmentTitle:string,documentCode:string,isEditable:boolean)=>void,
  localData?:any;
  activities?:any;
  handleActivityUpdate?:(os:any,documentToUpdate?:string)=>void,
  providedDocumentName?:string,
  providedDocumentCode?:string,
  origin:'binCard'|'documentCreation'|'documentBrowser'
}
 const DocumentPreview2 = (props:previewProps)=>{
    const {onEdit,handlePreviewClose,origin,localData,activities,handleActivityUpdate,providedDocumentName: providedTitle,providedDocumentCode} = props
    const theme = useTheme()
    const {mediumScreen} = useSmallScreen();
    const navigate = useNavigate()
    const query = useReactRouterQuery()
    const documentCode = query.get('selectedDocument')!
    const {title:documentTitle} = useParams()   
    const [openDocumentHistory,setOpenDocumentHistory] = useState(false)
    const {data:documentAttachmentInfo,isLoading,refetch} = useQuery({
      queryKey:['attachment',query,documentCode],
      queryFn:()=>getDocumentInfoByCode(documentCode),
      enabled:Boolean(documentCode) && !(origin==='documentCreation')
    })
    const {data:companyInfo,isLoading:companyInfoLoading} = useQuery({
      queryKey:['companyInfo'],
      queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
    })
  
    const componentRef = React.useRef(null)
    const handlePrint = useReactToPrint({
      content:()=>componentRef.current,
      copyStyles:true,
      documentTitle:`${documentCode}`,
      removeAfterPrint:true,
      // print: async (printIframe)=>{
      //   const document = printIframe.contentDocument;
      //   if(document){
      //     const html = document.getElementById('attachment_preview')
      //     const options = {
      //       margin: 0,
      //       filename: `${documentCode}`,
      //       jsPDF: { unit: "mm", format: "a5", orientation: "portrait" },
      //       footer: {
      //         height: "28mm", // Specify the height of the footer
      //         contents: {
      //             default: '<div style="text-align: center;">powered by 4loop</div>', // Customize the content of the footer. {page} and {pages} are placeholders for current page number and total pages respectively.
      //         }
      //     }
      //     };
      //     const exporter = new Html2Pdf(html, options);
      //     await exporter.getPdf(options);
      //   }
      // }
    })
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
      setAnchorEl(null);
    };
   const isVoid = documentAttachmentInfo?.voucher_data?.isVoid
   const isIssued = documentAttachmentInfo?.voucher_data?.isIssued
   const dId = providedDocumentCode ? providedDocumentCode : sampleDocuments?.find((sample:any)=>sample.name === documentTitle!.replace(/-/g, ' '))?.voucherDef
   const loggedinUserCode = localStorage.getItem('code')
   const {activeBranch} = React.useContext(BranchContext)
   const {data:documentSettings,isLoading:settingsLoading} = useQuery({
     queryKey:['document_settings',dId,activeBranch],
     queryFn:()=>InitializeDocument({voucherDef:String(dId),loggedInUserCode:loggedinUserCode as string,branch:activeBranch}),
     enabled:Boolean(activeBranch)
    })
    const printValues:'None'|'UnitAmountOnly'|'SubtotalOnly' = documentSettings?.configuration.find((conf:any)=>conf?.attribute == 'Print Values')?.currentValue
 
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
          (origin !== 'documentCreation') && (companyInfoLoading || isLoading || settingsLoading) ?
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
              {
                !documentAttachmentInfo?.voucher_data?.isVoid && activities?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.length>0 && (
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
           
              <Menu
        id="activity-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'activity-button',
        }}
     
        PaperProps={{
          sx:{
            // width:140,
            mt:1,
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
                handleActivityUpdate(os,documentCode)
                refetch();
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
            <Button
            onClick={handlePrint}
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
              <Typography variant="body1">
                Print
              </Typography>
            </Button>
            <Divider orientation="vertical" variant="middle" flexItem />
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
              <PreviewBoddy
               companyInfo={companyInfo} 
               documentAttachment={origin==='documentCreation' ? localData:documentAttachmentInfo}
               isFromPreparation={origin === 'documentCreation'}
               providedDocumentCode={providedDocumentCode}
               printValues={printValues}
               />
               <>
               
               </>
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
       documentName={providedTitle? providedTitle : documentTitle!.replace(/-/g, ' ')}
       data={documentAttachmentInfo?.activity_data?.activity_history}
       close={()=>setOpenDocumentHistory(false)}
       />
        </Drawer>
      </Box>  
      )
}
function PreviewBoddy(
  {
    documentAttachment,
    companyInfo,
    printValues,
    isFromPreparation,
    providedDocumentCode,
  }
  :
  ({
    printValues:'None'|'UnitAmountOnly'|'SubtotalOnly'
    documentAttachment:any,
    companyInfo:any,
    isFromPreparation:boolean,
    providedDocumentCode?:string
  })){
  const theme = useTheme()
  const Zamount =       documentAttachment?.voucher_extension_transaction_data?.find((ext:any)=>ext?.name === 'Z')?.number
  const DepositAmount = documentAttachment?.voucher_extension_transaction_data?.find((ext:any)=>ext?.name === 'Deposit')?.number
  const location = useLocation()
  const navigate = useNavigate();
  const {title,documentCode} = useParams()
  const dId = providedDocumentCode ? providedDocumentCode : sampleDocuments?.find((sample:any)=>sample.name === title!.replace(/-/g, ' '))?.voucherDef
  const updateQueryParameter = (key:string, value:string,documentDef:number) => {
    
      const searchParams = new URLSearchParams(location.search);
      searchParams.set(key, value);
      navigate(`/document/${sampleDocuments?.find((s:any)=>s.voucherDef === String(documentDef))?.name?.replace(/\s/g, '-')}/view?${searchParams.toString()}`);
  };
  const {data:documetnSates} = useQuery({
    queryKey:['documetn_states',dId],
    queryFn:()=>getDocumentStates(String(dId))
   })
  const getIsManualStates = ()=>{
    const activityDefs = Array.from(new Set(documentAttachment?.activity_data?.activity_history?.map((history:any)=>history?.activitiyDefinition)))
    return documetnSates?.filter((state:any)=>!activityDefs?.includes(state.code) && state?.isManual)
  }  
  return (
    <Box sx={{
      display:'flex',
      flexDirection:'column',
      p:2,
      mt:2,
      gap:4,
      }}>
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
        // alignItems={'center'}
        justifyContent={'space-between'}

        spacing={1}
        >
        <Stack>
        <Typography fontWeight={'bold'}>
            {companyInfo?.at(0)?.name}
            
            </Typography>
            <Typography variant='body2'>
            {companyInfo?.at(0)?.TIN}
            
            </Typography>
            <Typography variant='body2'>
            { companyInfo?.at(0)?.cityAddress || 'Addis Abbaba Ethiopia'}
            
            </Typography>
           {
            companyInfo?.at(0)?.PhoneNumber && (
              <Typography variant='body2'>
              Tel:{companyInfo?.at(0)?.PhoneNumber}
              </Typography>
            )
           }
        </Stack>
        <Avatar
            
            src='/logo_small.png'
            sx={{ width: 56, height: 56 }}
       />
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
          <Grid
          container
          spacing={1}
          >
            <Grid
            item
            xs={12} 
            sm={6}
            >
            <Stack spacing={.5}>
         <Typography >
             <span style={{fontWeight:'bold'}}>Document# </span>   {`${documentAttachment?.voucher_data?.code}`}
           </Typography>
           <Typography>
           <span style={{fontWeight:'bold'}}>Date </span>
                {
                 dayjs(documentAttachment?.voucher_data?.IssuedDate).format('DD/MM/YYYY')
                }
            </Typography>
            {
                    Boolean(documentAttachment?.store_taransaction_data?.source)&&
                     (
                      
                        <Typography >
                          <span style={{fontWeight:'bold'}}>Source </span>
                          {
                            `${`${documentAttachment?.store_taransaction_data?.sourceName}`}`
                          }
                        </Typography>
                     
                    )
                   }
                 {
                    documentAttachment?.store_taransaction_data?.destination&&(
                     
                      <Typography >
                      <span style={{fontWeight:'bold'}}>Destination </span>
                      {
                      `${documentAttachment?.store_taransaction_data?.destinationName}`
                      }
                    </Typography>
                     
                    )
                  }
                {
                  documentAttachment?.voucher_data?.branch && (
                    <>
                     <Typography>
                     <span style={{fontWeight:'bold'}}>Branch </span>
                       {`${documentAttachment?.voucher_data?.branch}`}
                    </Typography>
                   
                  
                    </>
                  )
                }
         </Stack>
            </Grid>
            <Grid
             item
             xs={12} 
             sm={6}
            >
                <Stack
                // spacing={1}
                // direction={'row'}
                // alignItems={'center'}
                >
                  <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),gap:.5}}>
                {
                  documentAttachment?.voucher_data?.main_consignee && (
                    <>
                     <Typography fontWeight={'bold'}>
                        {
                          `${documentAttachment?.voucher_data?.main_consignee?.gslName}`
                        }
                    </Typography>
                     {
                    documentAttachment?.voucher_data?.main_consignee?.name&&(
                      <>
                        <Typography>
                        <span style={{fontWeight:'bold'}}>Name </span>
                        {
                        documentAttachment?.voucher_data?.main_consignee?.name
                        }
                    </Typography>
                      </>
                    )
                     }
                    {
                      documentAttachment?.voucher_data?.main_consignee?.idNumber&&(
                        <>
                           <Typography  >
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
                        <Typography  >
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
                    {/* {
                      consigneeInfo.tin&&(
                        <>
                           <Typography variant="body2" >
                           {consigneeInfo.tin}
                       </Typography>
                        </>
                      )
                    } */}
                    {/* {
                      consigneeInfo.phone&&(
                        <Typography variant="body2" >
                        {consigneeInfo.phone}
                    </Typography>
                      )
                    } */}
                    </>
                  )
                }
               </Box>
                </Stack>
            </Grid>
          </Grid>        
     <Grid 
        container 
        spacing={1} 
        alignItems={'center'} 
        >
          <Grid 
              item 
              xs={12} 
              sm={12}
              >
              {
              Array.isArray(documentAttachment?.voucher_extension_transaction_data) && documentAttachment.voucher_extension_transaction_data?.length>0 && (<Stack
              spacing={.5}
              >
                <Typography
                variant='body2'
                fontWeight={'bold'}
                >
                  Additional Information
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
            )}
        </Grid>
    </Grid>
    <Grid 
              container
              alignItems={'center'} 
              // columnSpacing={4}
              spacing={1}
            >
        <Grid 
        item xs={12} sm={12}>
          <Stack 
          spacing={1}
          direction={'row'}
          alignItems={'center'}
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
                          updateQueryParameter('selectedDocument',`${ref}`,documentAttachment?.referredVoucherDefn)
                          }}
                          key={ref as string}
                          >
                            {
                              `${ref}`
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
                   Refred by : 
              </Typography>
              <Stack direction={'row'} alignItems={'center'} gap={.5}>
                   {
                    [...new Set(documentAttachment?.referedBy)]?.map((ref:any)=>(
                         <Typography
                          variant='body2'
                          sx={{
                          cursor:'pointer',
                          color:'#2E84CC'
                          }}
                          onClick={()=>{
                          updateQueryParameter('selectedDocument',`${ref?.code}`,ref?.voucherDefinition)
                          }}
                          key={ref as string}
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
        </Grid>
    </Grid>
        </Stack>
        
  {/* line item table bellow */}
  <Stack>
  <TableContainer sx={{width:'100%'}}>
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
          <StyledTableCell align='center'>Total Amount</StyledTableCell>
        )
      }
    </TableRow>
  </TableHead>
  <TableBody>
    {documentAttachment?.line_item_data?.map((lt:any,index:number) => (
      <StyledTableRow
        key={lt?.lineItemCode}
        
      >
        <StyledTableCell component="th" scope="row">
          {index+1}
        </StyledTableCell>
        <StyledTableCell >
          <Stack spacing={.5}>
          <Typography variant='body2'>
          {lt?.articleName}
          </Typography>
            {
             Array.isArray(lt?.serial_definition) && lt?.serial_definition?.length>0 &&(
               <Typography variant='body2'>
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
          variant='body2'
          >
          {`${lt?.quantity} ${lt.unit?.toLowerCase()}`}
          </Typography>
           {
            lt?.conversion && (
              <Typography
              variant='body2'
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
              new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.quantity*lt?.unitAmt)
            }
            </StyledTableCell>
          )
         }
      </StyledTableRow>
      
    ))}
    
  </TableBody>
</Table>
</TableContainer>
<Box sx={{alignSelf:'flex-end',mt:1,}}>
  <Stack
  spacing={2}
  >
<Table size='small'>
  <TableBody>
   {
    !(printValues === 'None') && (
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
    !(printValues === 'None') && (
      <StyledTableRow>
      <StyledTableCell>Tax</StyledTableCell>
      <StyledTableCell >
        {
        formatToBirr(documentAttachment?.voucher_value_data?.subTotal)
        }
      </StyledTableCell>
      <StyledTableCell >
        {
        formatToBirr(
          (documentAttachment?.voucher_data?.grandTotal)-(documentAttachment?.voucher_value_data?.subTotal)
        )
        }
      </StyledTableCell>
    </StyledTableRow>
    )
   }
   {
    !(printValues === 'None') && (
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
      !(printValues === 'None') && documentAttachment?.voucher_data?.grandTotal>0 &&(
        <Box sx={{mt:1}}>
        <Typography  fontStyle={'italic'} fontWeight={'bold'}>
  {convertToWords(documentAttachment?.voucher_data?.grandTotal)} only
  </Typography>
        </Box>
      )
     }
     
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
             {/* <Stack
             spacing={.5}
             >
             <Typography            >
              Please don't hesitate to contact us if you have any questions about the terms stated above.
            </Typography>
            <Typography>
              Best Regards !
            </Typography>
             </Stack> */}
            
          </Box>
        )
       }
        {
        documentAttachment?.voucher_note_data?.note&&( 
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
        {
          !isFromPreparation && (
            <Box sx={{m:1}}>
        <Box sx={{display:'flex',gap:4,mb:3,mt:2}}>
          <Grid 
          container
          spacing={2}
           >
          {
            removeDuplicates(documentAttachment?.activity_data?.activity_history?.filter((ah:any)=>ah.isPrint))?.map((history:any)=>(
             <Grid
             item 
             xs={12}
             sm={6}
             md={4}
             >
               <Box key={history?.id} sx={{display:'flex',gap:1}}>
              <Typography variant='body2'>
                {
                  `${history?.ActivitiyDefinition_Desc?.toUpperCase()}`
                }
              </Typography>
              <Typography variant='body2'>
               By
              </Typography>
              <Typography variant='body2'>
                {
                  history?.user_name
                }
              </Typography>
              </Box>
             </Grid>
            ))
          }
          {
            getIsManualStates()?.map((state:any)=>(
              <Grid
              item 
              xs={12}
              sm={6}
              md={4}
              >
             <Box
             sx={{
              display:'flex',
              alignItems:'center',
              gap:1
             }}
             >
              <Typography
              variant='body2'
              >
                {
                  state?.ObjectState
                }
              </Typography>
              <Typography
              variant='body2'
              >
               By
              </Typography>
             <Box
               sx={{
                borderBottom:'1px solid black',
                width:'100%',
                alignSelf:'flex-end'
               }}
               /> 
             </Box>
              </Grid>
            ))
          }
          </Grid>
        </Box>
        <Divider
         sx={{
          marginBottom:"20px",
          "&::before, &::after": {
            border: "solid #0A2A49",
            borderWidth:'thin'
          },
        }}
        />
        <Typography variant='body2' textAlign={'right'}>
          powered by <span style={{fontWeight:'bold'}}>4loop</span> : 4loopictsolutions@gmail.com
           </Typography>
        
        </Box>
          )
        }
      </Box>     
  )
}

export default DocumentPreview2