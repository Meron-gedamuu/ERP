import {Grid,Box,Divider, Alert, Avatar} from '@mui/material'
import {Typography,Stack} from '@mui/material'
import React from 'react'
import {useTheme} from '@mui/material/styles'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import convertToWords from '../../Utils/towords'
import { useQuery } from '@tanstack/react-query';
import getAttachmentOfVoucher from '../../api/document/getDocumentAttachment';
import formatToBirr from '../../Utils/formatInBirr';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import { useReactToPrint } from 'react-to-print';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import getDocumentInfoByCode from '../../api/document/getDocumentInfoBycode';
import styled from '@emotion/styled';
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
    const {voucherCode,title,handlePreviewClose,consigneeInfo,isIssued,isVoid} = props
    const {data:documentAttachmentInfo,isLoading,isSuccess,error} = useQuery({
      queryKey:['attachment',voucherCode],
      queryFn:()=>getDocumentInfoByCode(voucherCode as string),
      // enabled:Boolean(voucherCode)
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
        <Box  sx={{display:'flex',flexDirection:'column',gap:1,m:1}}>
            <Box sx={{border:'1px solid black',display:'flex',alignItems:'center',gap:2,p:1}}>
        <IconButton
              edge="start"
              color="inherit"
              onClick={handlePreviewClose}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
            <IconButton
              disabled={!isSuccess}
              edge="start"
              color="inherit"
              onClick={handlePrint}
              aria-label="close"
            >
              <PrintIcon />
            </IconButton>
            {/* <IconButton
              edge="start"
              color="inherit"
              // onClick={handleClose}
              aria-label="close"
            >
              <FileDownloadIcon />
            </IconButton> */}
        </Box>
           {
            isLoading||companyInfoLoading?
            <Box sx={{alignSelf:'center',mt:2,display:'flex',flexDirection:'column',alignItems:'center'}}>
              <CircularProgress/>
              <span style={{marginTop:'4px'}}>Loading Preview...</span>
            </Box>
            :
            error?
            (
              <div style={{marginTop:100}}>
              <Alert severity="error">
               {error?.toString()}
              </Alert>
     </div>
            ):
            (
              <Box sx={{border:'1px solid black',alignSelf:'center'}}>
              <Box sx={{p:1}} ref={componentRef}><PreviewBoddy issued={isIssued} isVoid={isVoid} consigneeInfo={consigneeInfo} companyInfo={companyInfo}  title={title} documentAttachment={documentAttachmentInfo} voucherCode={voucherCode as string}/></Box>
            </Box>
            )
           }
        </Box>
      )
}
function PreviewBoddy({title,documentAttachment,voucherCode,companyInfo,consigneeInfo,issued,isVoid}:({consigneeInfo:any,title:string,documentAttachment:any,voucherCode:string,companyInfo:any,issued:boolean,isVoid:boolean})){
  const theme = useTheme()
  console.log(getWaterMarkImage(issued,isVoid))
  return (
    <Box sx={{
      display:'flex',flexDirection:'column',
      background:`url(${getWaterMarkImage(issued,isVoid)})`,
      backgroundSize:'contain',                   
      backgroundRepeat:'no-repeat',
      backgroundPosition: 'center center',
      }}>
        <Box sx={{alignSelf:'center',}}>
        <img width={110} style={{borderRadius:'50%'}} src='/ykLogo.jpg'/>
        </Box>
        <Box sx={{flexGrow:1}}>
        <Grid container spacing={2} sx={{mt:1}}>
        <Grid item xs={12} sm={7} sx={{}}>
        <Typography sx={{fontSize:'16px'}} variant="h6">
            {companyInfo?.at(0)?.name}
            {/* NA Metal Industry & Engineering_spare part */}
            </Typography>
            <Typography sx={{fontSize:'16px'}} variant="h6">
            {companyInfo?.at(0)?.TIN}
            
            </Typography>
        </Grid>
        <Grid item xs={12} sm={5} sx={{border:'1px solid black'}}>
          <Typography sx={{fontSize:'13px'}} variant="h6">
          {companyInfo?.at(0)?.name}
            
            </Typography>
            <Typography sx={{fontSize:'13px'}} variant="h6">
            Addis Abbaba Ethiopia
            
            </Typography>
            <Typography sx={{fontSize:'13px'}} variant="h6">
            Tel:0911106633
            
            </Typography>
            {/* <Typography sx={{fontSize:'13px'}} variant="h6">
            Address3 : address value
            
            </Typography>
            <Typography sx={{fontSize:'13px'}} variant="h6">
            Address4 : address value
            
            </Typography> */}
        </Grid>
       
    </Grid>
        
      

  <Divider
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
  </Divider>
        
     <Grid container spacing={2}>
        <Grid item xs={12} sm={7} sx={{}}>
            <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),border:'1px solid black',gap:.5}}>
                {
                  consigneeInfo&&(
                    <>
                    <Box  sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                        Consignee
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        {consigneeInfo.name}
                    </Typography>
                        </Box>
                        </Box>
                         <Box  sx={{display:'flex',alignItems:'center'}}>
                         <Box sx={{width:150}}>
                         <Typography variant="body2">
                           TIN
                       </Typography>
                         </Box>
                           <Box>
                           <Typography variant="body2" >
                           {consigneeInfo.tin}
                       </Typography>
                           </Box>
                           </Box>
                            <Box  sx={{display:'flex',alignItems:'center'}}>
                            <Box sx={{width:150}}>
                            <Typography variant="body2">
                              Phone Number
                          </Typography>
                            </Box>
                              <Box>
                              <Typography variant="body2" >
                              {consigneeInfo.phone}
                          </Typography>
                              </Box>
                              </Box>
                              {
                                (Array.isArray(documentAttachment?.voucher_extension_transaction_data)&&documentAttachment.voucher_extension_transaction_data?.length>0)&&
                                (
                                  
                                    documentAttachment?.voucher_extension_transaction_data?.map((ext:any)=>(
                                      <Box  sx={{display:'flex',alignItems:'center'}}>
                            <Box sx={{width:150}}>
                            <Typography variant="body2">
                              {ext?.name?.toUpperCase()}
                          </Typography>
                            </Box>
                              <Box>
                              <Typography variant="body2" >
                              {ext.number}
                          </Typography>
                              </Box>
                              </Box>
                                    ))
                                  
                                )
                              }
                              </>
                  )
                }

               </Box>
        </Grid>
        <Grid item xs={12} sm={5} sx={{}}>
        <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),border:'1px solid black',gap:.5}}>
       
                       <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                        Document No
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        {voucherCode}
                    </Typography>
                        </Box>
                   </Box>
                   <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                        Date
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        {
                          `${new Date(documentAttachment?.voucher_data?.IssuedDate).toLocaleDateString()} ${new Date(documentAttachment?.voucher_data?.IssuedDate).toLocaleTimeString()}`
                        } 
                    </Typography>
                        </Box>
                   </Box>
                   {
                    Boolean(documentAttachment?.store_taransaction_data?.source)&&
                     (
                      <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                        From
                    </Typography>
                      </Box>
                        <Box>
                          
                            
                              <Typography variant="body2" >
                                {
                                  documentAttachment?.store_taransaction_data?.sourceName
                                }
                              </Typography>
                            
                          
                      
                        </Box>
                   </Box>
                    )
                   }
                  {
                    documentAttachment?.store_taransaction_data?.destination&&(
                      <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                      To
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        {documentAttachment?.store_taransaction_data?.destinationName}
                    </Typography>
                        </Box>
                   </Box>
                    )
                  }
            </Box> 
        </Grid>
  </Grid>
  {/* line item table bellow */}
  <TableContainer sx={{mt:2}}>
<Table size='small' sx={{ minWidth: 650 }} aria-label="simple table">
  <TableHead>
    <TableRow>
      <TableCell>SN</TableCell>
      <TableCell>Description</TableCell>
      <TableCell align='center'>Qty</TableCell>
      <TableCell align='center'>UOM</TableCell>
      <TableCell align='center'>Unit Amount</TableCell>
      <TableCell align='center'>Total Amount</TableCell>
    </TableRow>
  </TableHead>
  <TableBody>
    {documentAttachment?.line_item_data?.map((lt:any,index:number) => (
      <TableRow
        key={lt?.lineItemCode}
        
      >
        <TableCell component="th" scope="row">
          {index+1}
        </TableCell>
        <TableCell >{lt?.articleName}</TableCell>
        <TableCell align='center'>{lt?.quantity}</TableCell>
        <TableCell align='center'>{lt?.unit}</TableCell>
        <TableCell align='center'>{lt?.unitAmt}</TableCell>
        <TableCell align='center'>{lt?.quantity*lt?.unitAmt}</TableCell>
      </TableRow>
      
    ))}
     <TableRow>
      <TableCell rowSpan={3} colSpan={3}/>
      <TableCell colSpan={2}>Subtotal</TableCell>
      <TableCell>
        {
          formatToBirr(documentAttachment?.voucher_value_data?.subTotal)
        }
      </TableCell>
    </TableRow>
    <TableRow>
      <TableCell>Tax</TableCell>
      <TableCell >
        {
        formatToBirr(documentAttachment?.voucher_value_data?.subTotal)
        }
      </TableCell>
      <TableCell >
        {
        formatToBirr(
          (documentAttachment?.voucher_data?.grandTotal)-(documentAttachment?.voucher_value_data?.subTotal)
        )
        }
      </TableCell>
    </TableRow>
    <TableRow >
      <TableCell colSpan={2}>Total</TableCell>
      <TableCell>
        {
          formatToBirr(documentAttachment?.voucher_data?.grandTotal)
        }
      </TableCell>
    </TableRow>
  </TableBody>
</Table>
</TableContainer>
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
        <Typography variant='h6'>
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