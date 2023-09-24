import { IconButton, Typography } from "@mui/material";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Grid from '@mui/material/Grid'
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import PreviewDialog from "../common/previewDialog";
import { useRef, useState } from "react";
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print'
import { useReactToPrint } from "react-to-print";
import MuiTooltip from '@mui/material/Tooltip'
const data = [
    {
        "articleCode":"JX0810/HA11303",
        "articleName":null,
        "quantity":300,
        "avgAmount":86.95652166666666,
        "totalAmount":26086.9565,
        "totalServCharge":0,
        "totalDiscount":0,
        "taxAmount":3913.0435
     },
     {
        "articleCode":"00001",
        "articleName":"ALFA DOOR LOCK",
        "quantity":100,
        "avgAmount":86.96,
        "totalAmount":8696,
        "totalServCharge":0,
        "totalDiscount":0,
        "taxAmount":1304.4
     },
     {
        "articleCode":"00024",
        "articleName":"COBRA DOOR LOCK 9180",
        "quantity":100,
        "avgAmount":15,
        "totalAmount":1500,
        "totalServCharge":0,
        "totalDiscount":0,
        "taxAmount":1500
     },
     {
        "articleCode":"IT-00017-OU",
        "articleName":"FIRST ITEM",
        "quantity":3,
        "avgAmount":10000,
        "totalAmount":30000,
        "totalServCharge":0,
        "totalDiscount":0,
        "taxAmount":0
     },
     {
        "articleCode":"00033",
        "articleName":"HULIK DOOR LOCK AR430",
        "quantity":110,
        "avgAmount":2013.6363636363635,
        "totalAmount":221500,
        "totalServCharge":0,
        "totalDiscount":0,
        "taxAmount":34500
     },
     {
      "articleCode":"IT-00017-OU",
      "articleName":"FIRST ITEM",
      "quantity":3,
      "avgAmount":10000,
      "totalAmount":30000,
      "totalServCharge":0,
      "totalDiscount":0,
      "taxAmount":0
   },
   {
      "articleCode":"00033",
      "articleName":"HULIK DOOR LOCK AR430",
      "quantity":110,
      "avgAmount":2013.6363636363635,
      "totalAmount":221500,
      "totalServCharge":0,
      "totalDiscount":0,
      "taxAmount":34500
   },
]
export default function SlowMovingItems(){
  const [openAllSlow,setOPenAllSlow] = useState(false)
  const [openAllFast,setOpenAllFast] = useState(false)
  const slowPrintRef = useRef(null)
  const fastPrintRef = useRef(null)
  const handleSlowPrint = useReactToPrint({
    content:()=>slowPrintRef.current
  })
  const handleFastPrint = useReactToPrint({
    content:()=>fastPrintRef.current
  })
    return (
     <>
        <Grid container spacing={4} sx={{mt:1}}>
          <Grid item xs={12} sm={6}>
          <Box>
        <Box sx={{display:'flex',alignItems:'center',gap:1,mb:1}}>
        <Typography  variant="h6">
            Slow Moving Items
        </Typography>
        {
          data?.length>=6&&(
            <IconButton
            onClick={()=>setOPenAllSlow(true)}
            >      
              <ArrowForwardIosIcon/>
            </IconButton>
          )
        }
        </Box>
        <SlowMovingItemsTable
        data={data?.slice(0,5)}
        />
        </Box>
          </Grid>
          <Grid item xs={12} sm={6}>
          <Box>
          <Box sx={{display:'flex',alignItems:'center',gap:1,mb:1}}>
        <Typography  variant="h6">
            Fast Moving Items
        </Typography>
        {
          data?.length>=6&&(
            <IconButton
            onClick={()=>setOpenAllFast(true)}
            >      
              <ArrowForwardIosIcon/>
            </IconButton>
          )
        }
        </Box>
        <FastMovingItemsTable
        data={data?.slice(0,5)}
        />
        </Box>
          </Grid>
        </Grid>
        {
          <PreviewDialog
          previewOpen={openAllSlow}
          handlePreviewClose={()=>setOPenAllSlow(false)}
          >
           <Box sx={{display:'flex',flexDirection:'column',gap:2}}>
           <Box sx={{display:'flex',gap:1}}>
          <MuiTooltip title="Close">
          <IconButton
            onClick={()=>setOPenAllSlow(false)}
            >
              <CloseIcon/>
            </IconButton>
          </MuiTooltip>
          <MuiTooltip title="Print">
          <IconButton
            onClick={handleSlowPrint}
          >
              <PrintIcon/>
            </IconButton>
          </MuiTooltip>
           </Box>
          
            <div ref={slowPrintRef}>
            <SlowMovingItemsTable data={data}/>
            </div>
           </Box>
          </PreviewDialog>
        }
        {
          <PreviewDialog
          previewOpen={openAllFast}
          handlePreviewClose={()=>setOpenAllFast(false)}
          >
           <Box sx={{display:'flex',flexDirection:'column'}}>
            <Box sx={{display:'flex',gap:2}}>
            <MuiTooltip title="Close">
            <IconButton
            onClick={()=>setOpenAllFast(false)}
            >
              <CloseIcon/>
            </IconButton>
            </MuiTooltip>
          <MuiTooltip title="Print">
          <IconButton 
            onClick={handleFastPrint}
          >
              <PrintIcon/>
            </IconButton>
          </MuiTooltip>
            </Box>
            
            <div ref={fastPrintRef}>
            <FastMovingItemsTable data={data}/>
            </div>
           </Box>
           {/* <Divider/> */}
          </PreviewDialog>
        }
     </>
    )
}
function SlowMovingItemsTable({data}:{data:any}){
  return(
    <Box sx={{display:'flex',flexDirection:'column',gap:1}}>
 <Typography sx={{alignSelf:'center'}} variant="h6">
              Slow Moving Items
             </Typography>
      <TableContainer  component={Paper} 
    
    >
<Table style={{border:'none'}}  size='small' aria-label="simple table">
 <TableHead>
   <TableRow>
     <TableCell >Item Code</TableCell>
     <TableCell>Item Name</TableCell>
     <TableCell>Quantity</TableCell>
     <TableCell>Category</TableCell>
     
   </TableRow>
 </TableHead>
 <TableBody>
   {
     data?.map((data:any)=>(
       <TableRow>
       <TableCell >{data?.articleCode}</TableCell>
       <TableCell >{data?.articleName?.toUpperCase()}</TableCell>
       <TableCell >{data?.quantity}</TableCell>
       <TableCell >{data?.avgAmount}</TableCell>
     
   </TableRow>
     ))
   }
 </TableBody>
</Table>
</TableContainer>
    </Box>
  )
}
function FastMovingItemsTable({data}:{data:any}){
  return (
  <Box sx={{display:'flex',flexDirection:'column',gap:1}}>
     <Typography sx={{alignSelf:'center'}} variant="h6">
              Fast Moving Items
             </Typography>
      <TableContainer  component={Paper} 
    >
<Table style={{border:'none'}}  size='small' aria-label="simple table">
 <TableHead>
   <TableRow>
     <TableCell >Item Code</TableCell>
     <TableCell>Item Name</TableCell>
     <TableCell>Quantity</TableCell>
     <TableCell>Category</TableCell>
   </TableRow>
 </TableHead>
 <TableBody>
   {
     data?.map((data:any)=>(
       <TableRow>
       <TableCell >{data?.articleCode}</TableCell>
       <TableCell >{data?.articleName?.toUpperCase()}</TableCell>
       <TableCell >{data?.quantity}</TableCell>
       <TableCell >{data?.avgAmount}</TableCell>
       
   </TableRow>
     ))
   }
 </TableBody>
</Table>
</TableContainer>
    </Box>
  )
}