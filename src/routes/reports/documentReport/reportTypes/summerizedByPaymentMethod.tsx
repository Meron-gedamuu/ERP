import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
// import data from '../../../../Utils/data.json'
import Box from '@mui/material/Box';
import { Typography } from '@mui/material'
import ReportTitle from '../reportTitle';
import { StyledTableCell,NotBoldRow} from '../../../../components/common/tableRowAndCell';

export default function SummerizedByPaymentMethod({data,tableId}:{data:any,tableId:string}){

    return (
    <>
      <ReportTitle title='Summerized By Payment Method'/>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5,mt:1}}>
     
    <TableContainer  sx={{mt:1}}>
     <Table
     size='small'
     id={tableId}
     >
       <TableHead>
         <TableRow>
           <StyledTableCell >Payment Method</StyledTableCell>
           <StyledTableCell>Total Amount</StyledTableCell>
         </TableRow>
       </TableHead>
       <TableBody>
         {
           data?.map((data:any)=>(
             <NotBoldRow>
             <StyledTableCell >{data?.description}</StyledTableCell>
             <StyledTableCell >{data?.amount}</StyledTableCell>
         </NotBoldRow>
           ))
         }
        <TableRow>
          <TableCell
            style={{border:'none'}}
          >
          <Typography>
         Total:  <span style={{fontWeight:'bolder'}}>
                {
                  data?.reduce((acc:number,cv:any)=>acc + cv?.amount,0)?.toFixed(2)
                }
          </span>
         </Typography>
          </TableCell>
        </TableRow>
       </TableBody>
     </Table>
   </TableContainer>
   
    </Box>
    </>
  
    )
   }