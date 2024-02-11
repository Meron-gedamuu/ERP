import { Button, Stack, IconButton, Typography, Box, Divider } from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import { StyledTableCell, StyledTableRow, TableTextField } from './documentPrepareForm';
import CloseIcon from '@mui/icons-material/Close'
import { DrawerHeader } from '../root';
import { DatePicker } from '@mui/x-date-pickers';
import { serialDefValues } from '../../Utils/itemConstants';
import { useEffect, useState } from 'react';
import { randomId } from '@mui/x-data-grid-generator';
interface BatchControlProps  {
    handleClose:()=>void;
    lineItemRowId:string;
    itemCode:string;
    itemName:string;
    serialDefData?:any;
}
interface BatchRow {
    id:string;
    serialDefCode:string;
    isMandatory:boolean;
    description:string;
    serialNumber:string;
    remark?:string;
}
const serialDefs = [
    {
        "id": "266F4398-CD60-4388-855E-B4009510760D",
        "code": "sd000000001",
        "article": "IT3-00001-N1",
        "description": "LKUP000000718",
        "isMandantory": false,
        "remark": null
    }
]
export default function BatchControl(props:BatchControlProps){
    const {handleClose,lineItemRowId,itemCode,itemName,serialDefData} = props;
    const [batchRows,setBatchRows] = useState<BatchRow[]>([])
    useEffect(()=>{
      if(serialDefData){
        setBatchRows(
            serialDefData?.map((serialData:any)=>(
                {
                    id:randomId(),
                    serialDefCode:serialData?.code,
                    isMandatory:serialData?.isMandantory,
                    description:serialData?.description,
                    serialNumber:'',
                    remark:''
                }
            ))
        )
      }      
    },[serialDefData])
    return (
       <>
       <DrawerHeader/>
       <Stack spacing={1} sx={{p:1,}}>
          <Box
          sx={
            {
              display:'flex',
              alignItems:'center',
              justifyContent:'space-between'
            }
          }
          >
         <Typography>
            Batch Control - {`${itemName} [${itemCode}]`}
         </Typography>
         <IconButton onClick={handleClose}>
            <CloseIcon/>
         </IconButton>
          </Box>
          <Divider/>
              <TableContainer>
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell
                // sx={{width:'40%'}}
                >
                  Serial Definition
                </StyledTableCell>
                <StyledTableCell
                // sx={{width:'20%'}}
                >
                  Serial Number
                </StyledTableCell>
                <StyledTableCell 
                // sx={{width:'15%'}}
                >
                  Remark
                </StyledTableCell>
                <StyledTableCell
                 >
                  Production Date
                </StyledTableCell>
                <StyledTableCell>
                  Expiration Date
                </StyledTableCell>
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                batchRows?.map((row)=>(
                <StyledTableRow key={row?.id}>
                <StyledTableCell>
                 <TableTextField 
                 InputProps={{readOnly:true}}
                 defaultValue={serialDefValues?.find((serialDef)=>serialDef.value === row?.description)?.label}
                 />
                </StyledTableCell>
                <StyledTableCell >
                  <TableTextField
                  name={`serialNumber`}
                //   onChange={(e)=>{
                //     handleRowChange(row.id,'Qty',Math.abs(Number(e.target.value)).toString())
                //   }}
                //   value={row?.Qty}
                  
                  />                
                </StyledTableCell>
                <StyledTableCell >
                
                    <TableTextField 
                    name={`remark`}
                    // onChange={(e)=>{
                    //   handleRowChange(row.id,'unitAmnt',e.target.value)
                    // }}
                    // value={row?.unitAmnt}
                    // InputProps={{readOnly:valueRule==='Fixed'}}
                     />
                
                </StyledTableCell>
                <StyledTableCell>
                {/* <TableTextField placeholder='Production Date'/> */}
                <DatePicker
                slots={{
                    textField:TableTextField,
                }}
                slotProps={{
                    openPickerIcon:{fontSize:'small'},
                    openPickerButton:{size:'small'}
                }}
                />
                </StyledTableCell>
                <TableCell >
                <DatePicker
                slots={{
                    textField:TableTextField,
                }}
                slotProps={{
                    openPickerIcon:{fontSize:'small'},
                    openPickerButton:{size:'small'}
                }}
                />
                </TableCell>
                <TableCell>
                 {/* <Tooltip
                 title={onlyOneItemLeft?"":"Remove"}
                 arrow={false}
                 placement="right-end"
                 > */}
                 <IconButton
                //  onClick={()=>{
                //   handleLineItemRemove(row?.id)
                //  }}
                 >
                    <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                  </IconButton>
                 {/* </Tooltip> */}
                </TableCell>
              </StyledTableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        </Stack>
       </>
    )
}