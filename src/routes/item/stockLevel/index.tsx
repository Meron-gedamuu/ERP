import { Grid, Stack, Table, TableBody, TableContainer, TableHead, TextField, Typography } from "@mui/material"
import { StyledTableCell, StyledTableRow } from "../itemDetail"
import { TableTextField } from "../../v/documentPrepareForm"
import { StockLeveRow } from "../itemForm"
interface ItemStockLevelProps {
    stockLevelRow:StockLeveRow[],
    setStockLevelRow:React.Dispatch<React.SetStateAction<StockLeveRow[]>>
}
export default function ItemStockLevel(props:ItemStockLevelProps){
    const {stockLevelRow,setStockLevelRow} = props
    const handleStockLevelRowChange = (rowId:string,name:string,value:string)=>{
        const rowsCopy = [...stockLevelRow]
        const rowIndexToUpdate = stockLevelRow?.findIndex((row)=>row?.id === rowId)
        const rowToUpdate = stockLevelRow?.find((row)=>row?.id === rowId)
        let updatedRow:any = {}
        if(rowIndexToUpdate !== -1 && rowToUpdate){
         updatedRow = {...rowToUpdate,[name]:value}
         rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
         setStockLevelRow(rowsCopy)
        }
       }
    return (
        <Grid
        container
        spacing={1}
        columnSpacing={4}
         sx={
           {
            
             background:'white'
           }
         }
         > 
        <Grid
         item
         xs={12}
         sm={12}
         >
    <TableContainer>
   <Table size="small">
     <TableHead>
       <StyledTableRow>
         <StyledTableCell
         >
           Store 
         </StyledTableCell>
         <StyledTableCell
         >
           Min Value
         </StyledTableCell>
         <StyledTableCell
         >
           Max Value
         </StyledTableCell>
         <StyledTableCell
         >
           EOQ
         </StyledTableCell>
         <StyledTableCell
         >
           Lead time
         </StyledTableCell>
       </StyledTableRow>
     </TableHead>
     <TableBody>
       {
         stockLevelRow?.map((stockLevel)=>(
         <StyledTableRow key={stockLevel?.id}>
         <StyledTableCell>
         <TableTextField
           name={`storeName`}
           sx={{
             // ml:'41px',
             mt:.5,
             flexGrow:1
           }}
           defaultValue={stockLevel.storeName}
           InputProps={{readOnly:true}}
           />
         </StyledTableCell>
       
       
         <StyledTableCell align="center">
         <TableTextField 
             name={`minValue`}
             onChange={(e)=>{
               handleStockLevelRowChange(stockLevel.id,'minValue',e.target.value)
             }}
             value={stockLevel?.minValue}
             type="number"
             inputProps={{
               min:0
             }} 
             
              />
         </StyledTableCell>
         <StyledTableCell align="center">
         <TableTextField 
             name={`maxValue`}
             onChange={(e)=>{
              handleStockLevelRowChange(stockLevel.id,'maxValue',e.target.value)
            }}
             value={stockLevel?.maxValue}
             type="number"
             inputProps={{
               min:0
             }} 
             
              />
         </StyledTableCell>
         <StyledTableCell align="center">
         <TableTextField 
             name={`eoq`}
             onChange={(e)=>{
              handleStockLevelRowChange(stockLevel.id,'eoq',e.target.value)
            }}
             value={stockLevel?.eoq}
             type="number"
             inputProps={{
               min:0
             }} 
             
              />
         </StyledTableCell>
         <StyledTableCell align="center">
         <TableTextField 
             name={`leadTime`}
             onChange={(e)=>{
              handleStockLevelRowChange(stockLevel.id,'leadTime',e.target.value)
            }}
             value={stockLevel?.leadTime}
             type="number"
             inputProps={{
               min:0
             }} 
             
              />
         </StyledTableCell>
       </StyledTableRow>
         ))
       }
     </TableBody>
   </Table>
         </TableContainer>
         </Grid>   
             
        </Grid>
    )
}