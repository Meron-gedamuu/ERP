import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {Box,Paper} from '@mui/material'
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CloseIcon from '@mui/icons-material/Close';
import BeggningCostForm from './itemBeggningCostForm';
import { useEffect, useState } from 'react';
export default function BList(props:any){
  const {beggningCost,refetch,handleCostSelection} = props
  const [rowInfo,setRowInfo] = useState<any>()
  const [open,setOpen] = useState(false)
  const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,row:any)=>{
    if(e.detail===1){
      setRowInfo(row)  
      return
    }
    
    setOpen(true)
}

useEffect(()=>{
  if(rowInfo?.code){
    handleCostSelection(rowInfo?.code)
  }
},[rowInfo])

return (
    <Box sx={{display:'flex',flexDirection:'column'}}>

    <TableContainer component={Paper} sx={{mt:1,maxHeight:210}}>
      <Table size='small' sx={{ minWidth: 650 }} aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell>Period</TableCell>
            <TableCell>Cost</TableCell>
            <TableCell>Is Provisional</TableCell>
            <TableCell>Remark</TableCell>
          </TableRow>
        </TableHead>
       {
        Boolean(beggningCost)&&(
          <TableBody>
          {beggningCost.map((row:any) => (
            <TableRow
              onClick = {(e)=>handleRowClick(e,row)}
              key={row.id}
              sx={{
                 '&:last-child td, &:last-child th': { border: 0 } ,
                 border:rowInfo?.code?rowInfo?.code===row.code?'2px solid green':'none':"none",
                 background:rowInfo?.code?rowInfo?.code===row.code?'#EAECEE':'':''

                }}
            >
              <TableCell component="th" scope="row">
                {row.period}
              </TableCell>
              <TableCell>{row.value}</TableCell>
              <TableCell>{
              row.isProvisional?
              <CheckBoxIcon color='primary'/>:
              <CloseIcon color='error'/>
              }</TableCell>
              <TableCell>{row.remark}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        )
       }
      </Table>
    </TableContainer>
      {
        open&&(
          <BeggningCostForm 
           providedRemark = {rowInfo?.remark}
           refetch = {refetch} isEdit providedCost={rowInfo?.value} code={rowInfo?.code}
           selectedPeriod={rowInfo?.period as string} selectedItem={rowInfo?.reference as string} 
           open={open} handleClose={()=>setOpen(false)} providedIsProvisional = {rowInfo?.isProvisional}
           /> 
        )
      }
    </Box>
)
}