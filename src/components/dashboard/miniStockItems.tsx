import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Box from '@mui/material/Box'
import TableRowsIcon from '@mui/icons-material/TableRows';
import BarChartIcon from '@mui/icons-material/BarChart';
import { IconButton, Typography } from "@mui/material";
import MuiTooltip from '@mui/material/Tooltip'
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, Tooltip, XAxis, YAxis } from "recharts";
import { useRef, useState } from "react";
import PreviewDialog from "../common/previewDialog";
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print'
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import { useReactToPrint } from "react-to-print";
const data = [
    {
        "articlecode": "00018",
        "articleName": "first item",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 200,
        "minLevel": 400,
        "EOQ": 0
    },
    {
        "articlecode": "00018",
        "articleName": "Third Item",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 100,
        "minLevel": 200,
        "EOQ": 0
    },
    {
        "articlecode": "00018",
        "articleName": "YONATAN TOP DOOR LOCK 501AB",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 400,
        "minLevel": 800,
        "EOQ": 0
    },
    {
        "articlecode": "IT-00018-OU",
        "articleName": "Second item",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 500,
        "minLevel": 1000,
        "EOQ": 0
    },
    {
        "articlecode": "00018",
        "articleName": "first item",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 200,
        "minLevel": 400,
        "EOQ": 0
    },
    {
        "articlecode": "00018",
        "articleName": "Third Item",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 100,
        "minLevel": 200,
        "EOQ": 0
    },
    {
        "articlecode": "00018",
        "articleName": "YONATAN TOP DOOR LOCK 501AB",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 400,
        "minLevel": 800,
        "EOQ": 0
    },
    {
        "articlecode": "IT-00018-OU",
        "articleName": "Second item",
        "uom": "LKUP000000879",
        "prefCode": "PREFE000001070",
        "balance": 500,
        "minLevel": 1000,
        "EOQ": 0
    }
]
export default function MinStockItems(){
    const [view,setView] = useState<'tabular'|'chart'>('chart')
    const [showAll,setShowAll] = useState(false)
    const printRef = useRef(null)
    const handlePrint = useReactToPrint({
      content:()=>printRef.current
    })
    return(
        <>
          <Box sx={{mt:1}}>
        <Box sx={{display:'flex',gap:4,alignItems:'center',mb:1}}>
        <Box>
        <Typography  variant="h6">
            Items Bellow Their Minimum Stock level
        </Typography>
        </Box>
         <Box sx={{display:'flex',gap:2,alignItems:'center'}}>
          <MuiTooltip title="Chart View">
          <IconButton
          onClick={()=>setView('chart')}
          >
            <BarChartIcon color={view==='chart'?'primary':'inherit'}/>
          </IconButton>
          </MuiTooltip>
         <MuiTooltip title="Tabular View">
         <IconButton
          onClick={()=>setView('tabular')}
          >
            <TableRowsIcon color={view==='tabular'?'primary':'inherit'}/>
          </IconButton>
         </MuiTooltip>
        {
            (data?.length>=6&&view==='tabular')&&(
                <MuiTooltip title="Show All">
                <IconButton
                onClick={()=>setShowAll(true)}
                >
                   <ArrowForwardIosIcon/>
                </IconButton>
                </MuiTooltip>
            )
        }
         </Box>
        </Box>
        {
            view==='tabular'?
            (
             <MinStockItemsTable data={data?.slice(0,5)}/>
            ):
            (
               <Paper>
                 <BarChart width={730} height={250} data={data}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="articleName" />
  <YAxis />
  <Tooltip />
  <Legend />
  <Bar dataKey="balance" fill="#FA0A0A" />
  <Bar dataKey="minLevel" fill="#82ca9d" />
</BarChart>
               </Paper>
            )
        }
        </Box>    
      {
        <PreviewDialog
        previewOpen={showAll}
        handlePreviewClose={()=>setShowAll(false)}
        >
            <Box sx={{display:'flex',gap:1,flexDirection:'column'}}>
            <Box sx={{display:'flex',gap:1}}>
           <MuiTooltip title='Close'>
           <IconButton
            onClick={()=>setShowAll(false)}
            >
              <CloseIcon/>
            </IconButton>
           </MuiTooltip>
            <MuiTooltip title="Print">
            <IconButton onClick={handlePrint}>
              <PrintIcon/>
            </IconButton>
            </MuiTooltip>
            </Box>
           
            <div style={{display:'flex',flexDirection:'column'}} ref={printRef}>
            <Typography variant="h6" sx={{alignSelf:'center'}}>
              Min Stock Items
            </Typography>
            <MinStockItemsTable data={data}/>
            </div>
           </Box>
        </PreviewDialog>
      }
        </>
    )
}
function MinStockItemsTable({data}:{data:any}){
    return (
       <Box sx={{display:'flex',flexDirection:'column',gap:1}}>
     
         <TableContainer  component={Paper} 
        >
   <Table style={{border:'none'}}  size='small' aria-label="simple table">
     <TableHead>
       <TableRow>
         <TableCell >Item Code</TableCell>
         <TableCell>Item Name</TableCell>
         <TableCell>Balance</TableCell>
         <TableCell>Min Level</TableCell>
         
       </TableRow>
     </TableHead>
     <TableBody>
       {
         data?.map((data:any)=>(
           <TableRow>
           <TableCell >{data?.articlecode}</TableCell>
           <TableCell >{data?.articleName?.toUpperCase()}</TableCell>
           <TableCell >{data?.balance}</TableCell>
           <TableCell >{data?.minLevel}</TableCell>
           
       </TableRow>
         ))
       }
     </TableBody>
   </Table>
 </TableContainer>
       </Box>
    )
}