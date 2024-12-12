import { Grid, Stack, Table, TableBody, TableContainer, TableHead, TextField, Typography } from "@mui/material"
import { StyledTableCell, StyledTableRow } from "../itemDetail"
import { TableTextField } from "../../v/documentPrepareForm"
import { InventoryInfo } from "../itemForm"
interface IStockBegnningsProps {
    inventoryInfo:InventoryInfo[]
    beggningCost:any
    setBeggningCost:React.Dispatch<React.SetStateAction<string>>
    setInventoryInfo:React.Dispatch<React.SetStateAction<InventoryInfo[]>>
}
export default function StockBegnnings(props:IStockBegnningsProps){
    const {inventoryInfo,beggningCost,setBeggningCost,setInventoryInfo,} = props
    const handleInventoryInfoRowChange = (rowId:string,name:string,value:string)=>{
        const rowsCopy = [...inventoryInfo]
        const rowIndexToUpdate = inventoryInfo?.findIndex((row)=>row?.id === rowId)
        const rowToUpdate = inventoryInfo?.find((row)=>row?.id === rowId)
        let updatedRow:any = {}
        if(rowIndexToUpdate !== -1 && rowToUpdate){
         updatedRow = {...rowToUpdate,[name]:value}
         rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
         setInventoryInfo(rowsCopy)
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
         sm={7}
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
                        Beginning Balance
                        </StyledTableCell>
                    </StyledTableRow>
                    </TableHead>
                    <TableBody>
                    {
                        inventoryInfo?.map((info)=>(
                        <StyledTableRow key={info?.id}>
                        <StyledTableCell>
                        <TableTextField
                        name={`storeName`}
                        sx={{
                            // ml:'41px',
                            mt:.5,
                            flexGrow:1
                        }}
                        defaultValue={info.storeName}
                        InputProps={{readOnly:true}}
                        />
                        </StyledTableCell>
                    
                    
                        <StyledTableCell align="center">
                        <TableTextField 
                            name={`balance`}
                            onChange={(e)=>{
                            handleInventoryInfoRowChange(info.id,'balance',e.target.value)
                            }}
                            value={info?.balance}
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
         <Grid
        item
        xs={12}
        sm={5}
        >
         <Stack
         spacing={1}
         >
               <Stack
                spacing={.5}
                >
            <Typography variant="body2" sx={{textTransform:'capitalize'}}>
            Beginning Cost
             </Typography>
            <TextField
            value={beggningCost}
            onChange={(e)=>setBeggningCost(e.target.value)}
            />
         </Stack>
        
         </Stack>
        
        </Grid>           
     </Grid>
    )
}