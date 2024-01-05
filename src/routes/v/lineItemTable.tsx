import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import * as React from 'react'
import TableRow from '@mui/material/TableRow';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import Collapse from '@mui/material/Collapse';
import {LINEITEM} from './documentPrepareForm'
import { serialDefValues } from '../../Utils/itemConstants';
import { Box, IconButton, Paper } from '@mui/material';
function getSerialDefName(code:string){
    const serialDef = serialDefValues.find((sd)=>sd.value === code)
    return serialDef?.label
  }
export default function LineitemTable({lineItems,onRowClick,selectedRow}:{lineItems:LINEITEM[],onRowClick:(e: React.MouseEvent<HTMLTableRowElement>, rowId: {code:string,id:string,lnCode?:string}) => void,selectedRow:{code:string,id:string,lnCode?:string}}){
    const [openSerialDetail, setOpenSerialDetail] = React.useState('')
    const handleSerialDetailOpen = (rowId:string)=>{
      setOpenSerialDetail(rowId)
    }
  return(
      <TableContainer sx={{mt:4,width:'100%',overflow:'auto',maxHeight:150}} component={Paper}>
        <Table size='small'>
          <TableHead>
            <TableRow>
              <TableCell/>
              <TableCell>Code</TableCell>
              <TableCell >Name</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell >Total</TableCell>
              <TableCell>Tax Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {lineItems?.map((row) => (
            <>
              <TableRow
                key={row.id}
                sx={{border:selectedRow.id===row.id?'2px solid green':'none',background:selectedRow.id===row.id?'#EAECEE':''}}
              onClick={(e)=>onRowClick(e,{id:row?.id as string,code:row?.code as string,lnCode:row?.lnCode as string ||''})}
              >
                {
                  row?.serial?(
                    <TableCell>
                    <IconButton
                      aria-label="expand row"
                      size="small"
                      onClick={()=>handleSerialDetailOpen(openSerialDetail===''?row.id:'')}
                    >
                      {openSerialDetail === row.id ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                    </IconButton>
                  </TableCell>
                  ):
                  (
                    <TableCell/>
                  )
                }
                <TableCell component="th" scope="row">
                  {row.code}
                </TableCell>
                <TableCell>{row.name}</TableCell>
                <TableCell>{row.unitPrice}</TableCell>
                <TableCell >{row.Qty}</TableCell>
                <TableCell >{
                  row?.total?.toFixed(3)
                  }</TableCell>
                <TableCell>{row?.taxAmount?.toFixed(2)}</TableCell>
              </TableRow>
              <TableRow>
         {
          row?.serial&&(
            <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={openSerialDetail === row.id} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <Table size="small" aria-label="purchases">
                  <TableHead>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>Number</TableCell>
                      <TableCell>Remark</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {row?.serial?.map((serial) => (
                      <TableRow key={serial?.serialNumber}>
                         <TableCell component="th" scope="row">
                          {
                            getSerialDefName(serial?.serialDef as string)
                          }
                        </TableCell>
                        <TableCell component="th" scope="row">
                          {serial?.serialNumber}
                        </TableCell>
                        <TableCell>{serial?.remark}</TableCell>
                      
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
          )
         }
        </TableRow>
            </>  
            ))}
          </TableBody>
        </Table>
      </TableContainer>
  )
  }