import { Stack, TableContainer,Table,TableHead,TableBody,TableRow,TableCell,IconButton,Button, DialogContent, Dialog, DialogTitle,} from "@mui/material"
import CheckBoxIcon from '@mui/icons-material/CheckBox'
import CloseIcon from '@mui/icons-material/Close'
import PriceForm from "./priceForm"
import { useState } from "react"
import { PaperComponent } from "../../v/documentPrepareForm"
interface IPriceListProps {
    priceData:any,
    setPriceData:React.Dispatch<any>
}
export default function PriceList(props:IPriceListProps){
    const {priceData,setPriceData} = props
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
           <TableContainer>
          <Table
          size='small'
          >
            <TableHead>
              <TableRow>
                <TableCell>
                  #
                </TableCell>
                <TableCell>
                  Description
                </TableCell>
                <TableCell>
                  Value
                </TableCell>
                <TableCell>
                  Is Default
                </TableCell>
                <TableCell/>
              </TableRow>
            </TableHead>
            <TableBody>
               {
                priceData?.map((data:any,index:number)=>(
                  <TableRow
                   onClick = {(e)=>handlePriceRowClick(e,data)}
                   key={data?.id}
                  >
                    <TableCell>
                    {
                        index+1
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.priceType?.description
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.value
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.isDefault ? (
                          <CheckBoxIcon fontSize='small' color='success'/>
                        ):
                        <CloseIcon fontSize='small' color="error"/>
                      }
                    </TableCell>
                      <TableCell>
                      <IconButton
                      size='small'
                      onClick={()=>{
                        handleRemovePriceData(data?.id)
                      }}
                      >
                        <CloseIcon
                        fontSize='small'
                        color='error'
                        />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
               }
            </TableBody>
          </Table>
        </TableContainer>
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
          New Price Value
        </Button>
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
           />
           </DialogContent>
       </Dialog>
      }
        </Stack>
    )
}