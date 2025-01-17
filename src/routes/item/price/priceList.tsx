import { Stack, TableContainer,Table,TableHead,TableBody,TableRow,TableCell,IconButton,Button, DialogContent, Dialog, DialogTitle, tableCellClasses,} from "@mui/material"
import CheckBoxIcon from '@mui/icons-material/CheckBox'
import CloseIcon from '@mui/icons-material/Close'
import PriceForm from "./priceForm"
import { useState } from "react"
import { PaperComponent } from "../../v/documentPrepareForm"
import { styled as styled2 } from '@mui/material/styles';
import DeleteIcon from '@mui/icons-material/Delete'
const StyledTableCell = styled2(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    padding:7,
    fontSize:13,
    border: "1px solid rgba(224, 224, 224, 1)"

    
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 12,
    border: "1px solid rgba(224, 224, 224, 1)"
  },
}));
const StyledTableRow = styled2(TableRow)(({ theme }) => ({
  // borderBottom:'1px solid #757674',
  '&:last-child td, &:last-child th': {
  },
}))
interface IPriceListProps {
    priceData:any,
    setPriceData:React.Dispatch<any>,
    formulationData:any[],
    conversionData:any[],
    relationData:any[]
}
export default function PriceList(props:IPriceListProps){
    const {priceData,setPriceData,formulationData,conversionData,relationData} = props
    const [openPriceForm,setOpenPriceForm] = useState(false)
    const [priceMode,setPriceMode] = useState<'EDIT'|'CREATE'>('CREATE')
    const [priceToUpdate,setPriceToUpdate] = useState();
    const handlePriceRowClick = (e:React.MouseEvent<HTMLTableRowElement>,dataToUpdate:any)=>{
        if(e.detail===1){
            return;
        }
        setPriceMode('EDIT')
        setOpenPriceForm(true)
        setPriceToUpdate(dataToUpdate)
      }
      const handleRemovePriceData = (id:string)=>{
        setPriceData(priceData.filter((sc:any)=>sc.id !== id))
      }
      const handlePriceData = (data:any)=>{
        setPriceData([...priceData,data])
      }
      const updatePriceData = (data:any)=>{
        const {id} = data
        // console.log(id)
        const indexToUpdate = priceData?.findIndex((data:any)=>data?.id === id)
        const priceStateCopy = [...priceData]
        if(indexToUpdate !== -1) {
          priceStateCopy?.splice(indexToUpdate,1,data)
        }
        setPriceData(priceStateCopy)
      }
    return (
        <Stack
        spacing={1}
        >
         <Button
        size='small'
        sx={{
          alignSelf:'flex-end'
        }}
        onClick={()=>{
          setOpenPriceForm(true)
          setPriceToUpdate(undefined)
          setPriceMode('CREATE')
        }}
        >
          New Value
        </Button>
          <TableContainer>
          <Table
          size='small'
          >
            <TableHead>
              <StyledTableRow>
                <StyledTableCell>
                  #
                </StyledTableCell>
                <StyledTableCell>
                  Description
                </StyledTableCell>
                <StyledTableCell>
                  Value
                </StyledTableCell>
                <StyledTableCell>
                  Is Default
                </StyledTableCell>
                <StyledTableCell/>
              </StyledTableRow>
            </TableHead>
            <TableBody>
               {
                priceData?.map((data:any,index:number)=>(
                  <StyledTableRow
                   onClick = {(e)=>handlePriceRowClick(e,data)}
                   key={data?.id}
                  >
                    <StyledTableCell>
                    {
                        index+1
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        // data?.priceType?.description
                        data?.priceType
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        data?.value
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        data?.isDefault ? (
                          <CheckBoxIcon fontSize='small' color='success'/>
                        ):
                        <CloseIcon fontSize='small' color="error"/>
                      }
                    </StyledTableCell>
                      <StyledTableCell>
                      <IconButton
                      size='small'
                      onClick={()=>{
                        handleRemovePriceData(data?.id)
                      }}
                      >
                        <DeleteIcon
                        fontSize='small'
                        color='error'
                        />
                      </IconButton>
                    </StyledTableCell>
                  </StyledTableRow>
                ))
               }
            </TableBody>
          </Table>
        </TableContainer>
        {
        <Dialog  
        aria-labelledby="draggable-modal"
        onClose={()=>setOpenPriceForm(false)}
        open={openPriceForm}
        PaperComponent={PaperComponent}
        >
         <DialogTitle style={{ cursor: 'move' }} id='draggable-modal'/>
           <DialogContent>
           <PriceForm 
           closeForm={()=>setOpenPriceForm(false)}
           handleSave={priceMode==='CREATE' ? handlePriceData : updatePriceData}
           priceData={priceData}
           mode={priceMode}
           dataToUpdate={priceMode==='EDIT' ? priceToUpdate : undefined}
           formulationData={formulationData}
           relationData={relationData}
           conversionData={conversionData}
           />
           </DialogContent>
       </Dialog>
      }
        </Stack>
    )
}