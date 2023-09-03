import {Grid,Box,Divider} from '@mui/material'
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
import getAttachmentOfVoucher from '../../api/voucher/getAttachementOfVoucher';
import formatToBirr from '../../Utils/formatInBirr';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import { useReactToPrint } from 'react-to-print';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
const ConsigneeAttachmentValues = [
    {
    desc:'Actor',
    value: 'Actors Name'
},  {
    desc:'Num',
    value: '0202252333'
},
{
    desc:'Address',
    value: 'Actors adress'
},
{
    desc:'ext',
    value: 'ext1,ext2'
},
{
    desc:'Remark',
    value: 'some shit about your diet'
}
]
interface previewProps {
  voucherCode:string;
  data?:any[];
  title:string;
  handlePreviewClose:()=>void
}
 const Vpreview = (props:previewProps)=>{
    const {voucherCode,title,handlePreviewClose} = props
    const {data:voucherAttachment,isLoading,isSuccess} = useQuery({
      queryKey:['attachment',voucherCode],
      queryFn:()=>getAttachmentOfVoucher(voucherCode as string),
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
            : <Box sx={{border:'1px solid black',alignSelf:'center'}}>
              <Box sx={{p:1}} ref={componentRef}><PreviewBoddy companyInfo={companyInfo}  title={title} voucherAttachment={voucherAttachment} voucherCode={voucherCode as string}/></Box>
            </Box>
           }
        </Box>
      )
}
function PreviewBoddy({title,voucherAttachment,voucherCode,companyInfo}:({title:string,voucherAttachment:any,voucherCode:string,companyInfo:any})){
  const theme = useTheme()
  return (
    <>
    <>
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
            Long Long Ass Theater Name
            
            </Typography>
            <Typography sx={{fontSize:'13px'}} variant="h6">
            Address1 : address value
            
            </Typography>
            <Typography sx={{fontSize:'13px'}} variant="h6">
            Address2 : address value
            
            </Typography>
            <Typography sx={{fontSize:'13px'}} variant="h6">
            Address3 : address value
            
            </Typography>
            <Typography sx={{fontSize:'13px'}} variant="h6">
            Address4 : address value
            
            </Typography>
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
        </>
     <Grid container spacing={2}>
        <Grid item xs={12} sm={7} sx={{}}>
            <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),border:'1px solid black',gap:.5}}>
                {
                  voucherAttachment?.at(0)?.consignee&&(
                    <Box  sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                        Consignee
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        {voucherAttachment?.at(0).consignee}
                    </Typography>
                        </Box>
                        </Box>
                  )
                }

               </Box>
        </Grid>
        <Grid item xs={12} sm={5} sx={{}}>
        <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),border:'1px solid black',gap:.5}}>
       
                       <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                        Voucher Code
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
                          `${new Date(voucherAttachment?.at(0)?.IssuedDate).toLocaleDateString()} ${new Date(voucherAttachment?.at(0)?.IssuedDate).toLocaleTimeString()}`
                        } 
                    </Typography>
                        </Box>
                   </Box>
                   {
                    voucherAttachment?.at(0)?.source&& (
                      <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                        From
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        
                          {voucherAttachment?.at(0)?.source}
                        
                    </Typography>
                        </Box>
                   </Box>
                    )
                   }
                  {
                    voucherAttachment?.at(0)?.destination&&(
                      <Box sx={{display:'flex',alignItems:'center'}}>
                      <Box sx={{width:150}}>
                      <Typography variant="body2">
                      To
                    </Typography>
                      </Box>
                        <Box>
                        <Typography variant="body2" >
                        {voucherAttachment?.at(0)?.destination}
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
    {voucherAttachment?.map((lt:any,index:number) => (
      <TableRow
        key={`${lt.description} ${index}`}
        
      >
        <TableCell component="th" scope="row">
          {index+1}
        </TableCell>
        <TableCell >{lt?.name}</TableCell>
        <TableCell align='center'>{lt?.quantity}</TableCell>
        <TableCell align='center'>{lt?.uom}</TableCell>
        <TableCell align='center'>{lt?.unitAmt}</TableCell>
        <TableCell align='center'>{lt?.quantity*lt?.unitAmt}</TableCell>
      </TableRow>
      
    ))}
     <TableRow>
      <TableCell rowSpan={3} colSpan={3}/>
      <TableCell colSpan={2}>Subtotal</TableCell>
      <TableCell>
        {
          formatToBirr(voucherAttachment?.reduce((acc:number,cv:any)=>acc+cv?.subTotal,0))
        }
      </TableCell>
    </TableRow>
    <TableRow>
      <TableCell>Tax</TableCell>
      <TableCell >
        {
        formatToBirr( voucherAttachment?.reduce((acc:number,cv:any)=>acc+cv?.subTotal,0))
        }
      </TableCell>
      <TableCell >
        {
        formatToBirr(
          (voucherAttachment?.reduce((acc:number,cv:any)=>acc+cv?.grandTotal,0))-(voucherAttachment?.reduce((acc:number,cv:any)=>acc+cv?.subTotal,0))
        )
        }
      </TableCell>
    </TableRow>
    <TableRow >
      <TableCell colSpan={2}>Total</TableCell>
      <TableCell>
        {
          formatToBirr(voucherAttachment?.reduce((acc:number,cv:any)=>acc+cv?.grandTotal,0))
        }
      </TableCell>
    </TableRow>
  </TableBody>
</Table>
</TableContainer>
      <Box sx={{mt:1}}>
      <Typography variant='h6' fontStyle={'italic'}>
{convertToWords(voucherAttachment?.reduce((acc:number,cv:any)=>acc+cv?.grandTotal,0))} only
</Typography>
      </Box>

      </>     
  )
}

export default Vpreview