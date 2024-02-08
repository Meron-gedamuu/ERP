import {Grid,Box,Divider, Alert, Avatar,Button, Paper, Drawer} from '@mui/material'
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
function getWaterMarkImage(isIssued:boolean,isVoid:boolean){
  let path = ''
  if(isVoid) {
    path = '/resources/Void.jpg'
    // return;
  }
  else if(!isIssued){
    path = '/resources/NotValid.jpg'
  }
  return path
}
const PrintFooter = styled.div`
  background-color: white;
  color: white;
  @media print {
    position: fixed;
    bottom: 20px;
    width: 100%;
    
    color: black;
    text-align: center;
  }
`; 
interface previewProps {
  voucherCode:string;
  data?:any[];
  title:string;
  handlePreviewClose:()=>void,
  consigneeInfo:any,
  isIssued:boolean,
  isVoid:boolean,
}
 const Vpreview = (props:previewProps)=>{
    const theme = useTheme()
    const navigate = useNavigate()
    const query = useReactRouterQuery()
    const documentCode = query.get('selectedDocument')!
    const {title:documentTitle} = useParams()   
    const [openDocumentHistory,setOpenDocumentHistory] = useState(false)
    const {voucherCode,title,handlePreviewClose,consigneeInfo,isIssued,isVoid,} = props
    const {data:documentAttachmentInfo,isLoading,isSuccess,error} = useQuery({
      queryKey:['attachment',query],
      queryFn:()=>getDocumentInfoByCode(documentCode),
      enabled:Boolean(documentCode)
    })
    const {data:companyInfo,isLoading:companyInfoLoading} = useQuery({
      queryKey:['companyInfo'],
      queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
      
    })
    const componentRef = React.useRef(null)
    const handlePrint = useReactToPrint({
      content:()=>componentRef.current
    })
    
    return(
      <Box
      sx={{
        width:800,
        minHeight:'calc(100vh-56px)',
        display:'flex',
        flexDirection:'column',
      }}
      >
        {
          companyInfoLoading || isLoading ?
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
              justifyContent:'space-between'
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
            <Button
            size="small"
            variant="text"
            onClick={()=>{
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
              <Box sx={{p:1}} ref={componentRef}>
              <PreviewBoddy issued={isIssued} isVoid={isVoid} consigneeInfo={consigneeInfo} companyInfo={companyInfo}  title={title} documentAttachment={documentAttachmentInfo} voucherCode={documentCode}/>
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
       documentName={title}
       data={documentAttachmentInfo?.activity_data?.activity_history}
       close={()=>setOpenDocumentHistory(false)}
       />
        </Drawer>
      </Box>  
      )
}
function PreviewBoddy({title,documentAttachment,voucherCode: documentCode,companyInfo,consigneeInfo,issued,isVoid}:({consigneeInfo:any,title:string,documentAttachment:any,voucherCode:string,companyInfo:any,issued:boolean,isVoid:boolean})){
  const theme = useTheme()
  return (
    <Box sx={{
      display:'flex',flexDirection:'column',
      p:2,
      }}>
        <Box sx={{alignSelf:'center',}}>
        <img width={80} style={{borderRadius:'50%'}} src='/ykLogo.jpg'/>
        </Box>
        <Box
         sx={{
          flexGrow:1,
          background:`url(${getWaterMarkImage(issued,isVoid)})`,
          backgroundSize:'contain',                   
          backgroundRepeat:'no-repeat',
          backgroundPosition: 'center center',    
        }}
         >
        <Grid container spacing={2} sx={{mt:1}} alignItems={'center'}>
        <Grid item xs={12} sm={6} sx={{}}>
        <Typography fontWeight={'bold'}>
            {companyInfo?.at(0)?.name}
            
            </Typography>
            <Typography variant='body2'>
            {companyInfo?.at(0)?.TIN}
            
            </Typography>
            <Typography variant='body2'>
            Addis Abbaba Ethiopia
            
            </Typography>
            <Typography variant='body2'>
            Tel:0947552694
            
            </Typography>
        </Grid>
        <Grid item xs={12} sm={6} >
           <Typography variant='h4'>
                {title.toUpperCase()}
           </Typography>
           <Typography variant='body1'>
                {`Document# ${documentCode}`}
           </Typography>
        </Grid>
       
    </Grid>
        
      

  {/* <Divider
  sx={{
    "&::before, &::after": {
      border: "solid #0A2A49",
      borderWidth:'thin'
    },
  }}
  textAlign='right'>
    <Typography fontWeight='bold' variant='h6'>
    {title}
    </Typography>
  </Divider> */}
        
     <Grid container spacing={2} sx={{mt:1}} alignItems={'center'}>
        <Grid item xs={12} sm={7} sx={{}}>
            <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),gap:.5}}>
                {
                  consigneeInfo?.name&&(
                    <>
                     <Typography variant="body1" fontWeight={'bold'}>
                        Consignee
                    </Typography>
                     {
                    consigneeInfo.name&&(
                      <>
                        <Typography variant="body2" >
                        {consigneeInfo.name}
                    </Typography>
                      </>
                    )
                     }
                    {
                      consigneeInfo.tin&&(
                        <>
                           <Typography variant="body2" >
                           {consigneeInfo.tin}
                       </Typography>
                        </>
                      )
                    }
                    {
                      consigneeInfo.phone&&(
                        <Typography variant="body2" >
                        {consigneeInfo.phone}
                    </Typography>
                      )
                    }
                              {
                                (Array.isArray(documentAttachment?.voucher_extension_transaction_data)&&documentAttachment.voucher_extension_transaction_data?.length>0)&&
                                (
                                  
                                    documentAttachment?.voucher_extension_transaction_data?.map((ext:any)=>(
                                      <Typography variant="body2">
                                      {`${ext?.name}: ${ext.number}`}
                                  </Typography>
                                    ))
                                  
                                )
                              }
                              </>
                  )
                }

               </Box>
        </Grid>
        <Grid item xs={12} sm={5} sx={{}}>
        <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),gap:.5}}>
        <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                  <Typography variant="body2" fontWeight={'bold'}>
                    Document Date
                    </Typography>
                  <Typography variant="body2" >
                      {
                          `${dayjs(documentAttachment?.voucher_data?.IssuedDate).format('DD/MM/YYYY')}`
                        } 
                    </Typography>
                  </Box>
                   {
                    Boolean(documentAttachment?.store_taransaction_data?.source)&&
                     (
                      <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                        <Typography variant="body2" fontWeight={'bold'} >
                          Source Store
                        </Typography>
                        <Typography variant="body2" >
                                {
                                  `${documentAttachment?.store_taransaction_data?.sourceName}`
                                }
                              </Typography>
                     </Box>
                    )
                   }
                  {
                    documentAttachment?.store_taransaction_data?.destination&&(
                      <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                      <Box >
                      <Typography variant="body2" fontWeight={'bold'}>
                      Destination Store
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        {`${documentAttachment?.store_taransaction_data?.destinationName}`}
                    </Typography>
                        </Box>
                   </Box>
                    )
                  }
            </Box> 
        </Grid>
  </Grid>
  {/* line item table bellow */}
  <Stack>
  <TableContainer sx={{mt:2,width:'100%'}}>
<Table>
  <TableHead>
    <TableRow>
      <StyledTableCell sx={{width:'5%'}}>#</StyledTableCell>
      <StyledTableCell sx={{width:'50%'}}>Description</StyledTableCell>
      <StyledTableCell sx={{width:'15%'}} align='center'>Qty</StyledTableCell>
      {/* <StyledTableCell align='center'>UOM</StyledTableCell> */}
      <StyledTableCell sx={{width:'15%'}} align='center'>Unit Amount</StyledTableCell>
      <StyledTableCell sx={{width:'15%'}} align='center'>Total Amount</StyledTableCell>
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
        <StyledTableCell >{lt?.articleName}</StyledTableCell>
        <StyledTableCell align='center'>
        {`${lt?.quantity} ${lt.unit?.toLowerCase()}`}
        </StyledTableCell>
        {/* <StyledTableCell align='center'>{lt?.unit}</StyledTableCell> */}
        <StyledTableCell align='center'>{
          new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.unitAmt)
        }</StyledTableCell>
        <StyledTableCell align='center'>{
          new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(lt?.quantity*lt?.unitAmt)
        }</StyledTableCell>
      </StyledTableRow>
      
    ))}
    
  </TableBody>
</Table>
</TableContainer>
<Box sx={{alignSelf:'flex-end',mt:1,}}>
<Table size='small'>
  <TableBody>
  <StyledTableRow>
      <StyledTableCell colSpan={2}>Subtotal</StyledTableCell>
      <StyledTableCell>
        {
          formatToBirr(documentAttachment?.voucher_value_data?.subTotal)
        }
      </StyledTableCell>
    </StyledTableRow>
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
    <StyledTableRow sx={{backgroundColor:'#EBEDEF'}} >
      <StyledTableCell >Total</StyledTableCell>
      <StyledTableCell/>
      <StyledTableCell>
        {
          formatToBirr(documentAttachment?.voucher_data?.grandTotal)
        }
      </StyledTableCell>
    </StyledTableRow>
  </TableBody>
</Table>
</Box>
  </Stack>
      <Box sx={{mt:1}}>
      <Typography variant='h6' fontStyle={'italic'}>
{convertToWords(documentAttachment?.voucher_data?.grandTotal)} only
</Typography>
      </Box>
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
       
        <PrintFooter>
        <Box sx={{display:'flex',gap:4,mb:3}}>
          {
            documentAttachment?.activity_data?.activity_history?.filter((ah:any)=>ah.isPrint)?.map((history:any)=>(
              <Box key={history?.id} sx={{display:'flex',gap:2}}>
              <Typography>
                {
                  `${history?.ActivitiyDefinition_Desc?.toUpperCase()} By`
                }
              </Typography>
              <Typography>
                {
                  history?.user_name
                }
              </Typography>
             
              </Box>
            ))
          }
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
        <Typography >
          System Provided by for loop ict solutions Addis Abbaba Ethiopia
           </Typography>
           <Typography sx={{mt:1}}>
            0927784322 , 0947552694 , 0945913839
           </Typography>
        </PrintFooter>
      </Box>     
  )
}

export default Vpreview