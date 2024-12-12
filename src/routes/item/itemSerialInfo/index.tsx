import { Autocomplete, Button, FormControl, Grid, IconButton, MenuItem, OutlinedInput, Select, SelectChangeEvent, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TextField, Tooltip, Typography } from "@mui/material"
import { StyledTableCell, StyledTableRow } from "../itemDetail"
import { TableTextField } from "../../v/documentPrepareForm"
import { MenuProps, SerialRow } from "../itemForm"
import * as React from 'react'
import {randomId} from '@mui/x-data-grid-generator';
import { serialDefValues, timeFactors } from "../../../Utils/itemConstants"
import AddIcon from '@mui/icons-material/Add'
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
interface ISerialInfoProps {
    serialDefRows:SerialRow[],
    setSerialDefRows:React.Dispatch<React.SetStateAction<SerialRow[]>>
    lifeTime:string
    setLifeTime:React.Dispatch<React.SetStateAction<string>>
    factor:string
    setFactor:React.Dispatch<React.SetStateAction<string>>
}
export default function ItemSerialInfo(props:ISerialInfoProps){
const {serialDefRows,setSerialDefRows,lifeTime,setLifeTime,factor,setFactor} = props
const [serialDefinitionValue,setSerialDefinitionValue] = React.useState<any>(null)
const [serialDefinitionInputValue,setSerialDefinitionInputValue] = React.useState('')
const handleFactorChange = (e:SelectChangeEvent)=>{
    setFactor(e.target.value as string);
  }
const onlyOneItemLeft = serialDefRows?.length === 1
const handleSerialDefRowRemove = (id:string)=>{
if(onlyOneItemLeft){
  return;
}
setSerialDefRows(serialDefRows.filter((row:any)=>row.id !== id))
}
const handleSerialDefAdd = ()=>{
  setSerialDefRows([...serialDefRows,{
    id:randomId(),
    serialCode:'',
    serialDescription:'',
    isMandatory:'false',
  }])
  setSerialDefinitionValue(null)
  setSerialDefinitionInputValue('')
}
const handleSerialRowChange = (rowId:string,name:string,value:string)=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
   updatedRow = {...rowToUpdate,[name]:value}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
  }
 }
 const setSerialDefDetail = (rowId:string,...rowDetails:{[key:string]:any}[])=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = rowToUpdate
  if(rowIndexToUpdate !== -1 && rowToUpdate){
    for (const detail of rowDetails){
      updatedRow = {...updatedRow,[detail.name]:detail.value}
    }
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
  }
 }
 const resetSerialDefRows = (rowId:string,)=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
     updatedRow = {
      ...rowToUpdate,
      serialCode:'',
      serialDescription:'',
      isMandatory:'false',
    }
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
   setSerialDefinitionValue(null)
   setSerialDefinitionInputValue('')
  }
 }
    return (
        <Grid
        container
        spacing={1}
        columnSpacing={4}
         sx={
           {
             background:'white',
             p:1,
             // width:'80%'
           }
         }
         >
         <Grid
        item
        xs={12}
        sm={6}
        >
         <Stack
         spacing={1}
         >
            <TableContainer>
   <Table size="small">
     <TableHead>
       <StyledTableRow>
         <StyledTableCell
         sx={{width:'50%'}}
         >
           Description
         </StyledTableCell>
         <StyledTableCell
         sx={{width:'50%'}}

         >
           Is Mandatory
         </StyledTableCell>
         <StyledTableCell/>
       </StyledTableRow>
     </TableHead>
     <TableBody>
       {
         serialDefRows?.map((row)=>(
         <StyledTableRow key={row?.id}>
         <StyledTableCell>
           {
            row?.serialCode ? 
              ( 
                <TextField
                name={`serialDescription`}
                sx={{
                  mt:.5,
                }}
                defaultValue={row.serialDescription}
                InputProps={{readOnly:true}}
                />
              ):
              (
                <Autocomplete
                sx={{width:'100%'}}
                options={serialDefValues}
                renderInput={(params) => <TableTextField {...params} placeholder="click here to select serial types"/>}
                value={serialDefinitionValue}
                inputValue={serialDefinitionInputValue}
                isOptionEqualToValue={(option,value)=>option?.value === value?.value}
                onInputChange={(event, newInputValue) => {
                 setSerialDefinitionInputValue(newInputValue);
               }}
                onChange={(e,newValue:any)=>{
                setSerialDefinitionValue({...newValue,rowId:row.id})
                setSerialDefDetail(
                 row?.id,
                 {
                  name:'serialCode', 
                  value:newValue?.value,
                 },
                 {
                  name:'serialDescription',
                  value:newValue?.label,
                 }
                )
                }}
              />
              )
           }
         </StyledTableCell>
         <StyledTableCell >
           <TableTextField
           name='isMandatory'
           fullWidth
           select
           value={row?.isMandatory}
           id="serail_mandatory"
           onChange ={(e)=>{
            handleSerialRowChange(row.id,'isMandatory',e.target.value)
          }}
           >
           <MenuItem value={'true'}>True</MenuItem>
           <MenuItem value={'false'}>False</MenuItem>
           </TableTextField>
         </StyledTableCell>
         <StyledTableCell>
         <Stack spacing={.5} direction={'row'} alignItems={'center'}>
          <Tooltip
          title={onlyOneItemLeft?"":"Remove"}
          arrow={false}
          placement="right-end"
          >
          <IconButton
          onClick={()=>{
           handleSerialDefRowRemove(row?.id)
          }}
          >
             <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
           </IconButton>
          </Tooltip>
          <Tooltip
          title={"Clear"}
          arrow={false}
          placement="right-end"
          >
          <IconButton
          onClick={()=>{
           resetSerialDefRows(row?.id)
          }}
          >
             <HighlightOffOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
           </IconButton>
          </Tooltip>
          </Stack>
         </StyledTableCell>
       </StyledTableRow>
         ))
       }
     </TableBody>
   </Table>
           </TableContainer>   
           <Button
           size='small'
           sx={{
             display:'flex',
             alignItems:'center',
             gap:.5,
             alignSelf:'flex-end'
           }}
           onClick={handleSerialDefAdd}
           >
             <AddIcon fontSize='small'/>
             <Typography
             variant='body2'
             >
               Add Row
             </Typography>
           </Button>
         </Stack>
         </Grid>  
        <Grid
        item
        xs={12}
        sm={6}
        >
         {
          serialDefRows?.filter((sDef)=>Boolean(sDef?.serialCode))?.length > 0 && (
            <Stack
        spacing={1}
        direction={'row'}
        alignItems={'center'}
        >
        <Stack
         spacing={.5}
         sx={{width:'100%'}}
         >
            <Typography variant="body2" sx={{textTransform:'capitalize'}}>
               Life time
             </Typography>
             <TextField 
                    value={lifeTime}
                    onChange={(e)=>{
                     const value = e.target.value
                     const sanitizedValue = value.replace(/[^0-9.]/g, '');
                     setLifeTime(sanitizedValue)
                    }}
                    />
         </Stack>
         <Stack
         spacing={.5}
         width={'100%'}
         >
            <Typography variant="body2" sx={{textTransform:'capitalize'}}>
               Time factor
             </Typography>
             <FormControl>
                       <Select
                         labelId='factorlabel'
                         onChange={handleFactorChange}
                         input={<OutlinedInput label="Time Factor" />}
                          MenuProps={MenuProps}
                          value={factor}
                   >
                        {
                        timeFactors.map((factor) => (
                           <MenuItem key={factor.value} value={factor.value}>
                             {
                               factor.label
                             }
                           </MenuItem>
                       ))}
                   </Select>
                   </FormControl>
         </Stack>
        </Stack>
          )
         }
        </Grid>   
                
        </Grid>
    )
}