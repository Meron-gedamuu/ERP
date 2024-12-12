import { Stack, TableContainer,Table,TableHead,TableBody,TableRow,TableCell,IconButton,Button, DialogContent, Dialog, DialogTitle,} from "@mui/material"
import CloseIcon from '@mui/icons-material/Close'
import { PaperComponent } from "../../v/documentPrepareForm"
import ConversionForm from "./conversionForm"
import { useState } from "react"
interface UomConversionListProps {
    conversionData:any
    setConversionData:React.Dispatch<any>
    itemFormMode:'CREATE'|'EDIT'
    defaultUom:any,
    uoms:any
}
export default function UomConversionList(props:UomConversionListProps){
    const {conversionData,setConversionData,itemFormMode,defaultUom,uoms} = props
    const [conversionMode,setConversionMode] = useState<'CREATE'|'EDIT'>('CREATE')
    const [conversionToUpdate,setConversionToUpdate] = useState();  
    const [openConversionForm,setOpenConversionForm] = useState(false)
    const handleConversionRowClick = (e:React.MouseEvent<HTMLTableRowElement>,dataToUpdate:any)=>{
        if(e.detail===1){
            return;
        }
        setConversionMode('EDIT')
        setOpenConversionForm(true)
        setConversionToUpdate(dataToUpdate)
      }
    
      const handleConversionData = (data:any)=>{
        setConversionData([...conversionData,data])
      }
      const updateConversionData = (data:any)=>{
        const {id} = data
        const indexToUpdate = conversionData?.findIndex((data:any)=>data?.id === id)
        const conversionStateCopy = [...conversionData]
        if(indexToUpdate !== -1) {
          conversionStateCopy?.splice(indexToUpdate,1,data)
        }
        setConversionData(conversionStateCopy)
      }
      const handleRemoveConversionDef = (id:string)=>{
        setConversionData(conversionData.filter((sc:any)=>sc.id !== id))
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
                  Index
                </TableCell>
                <TableCell>
                  From Unit
                </TableCell>
                <TableCell>
                  From Qty
                </TableCell>
                <TableCell>
                  To Qty
                </TableCell>
                <TableCell>
                  To Unit
                </TableCell>
                <TableCell/>
              </TableRow>
            </TableHead>
            <TableBody>
               {
                conversionData?.map((data:any)=>(
                  <TableRow
                   onClick = {(e)=>handleConversionRowClick(e,data)}
                  >
                    <TableCell>
                    {
                        data?.index
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.fromUnit?.description
                      }
                    </TableCell>
                    <TableCell>
                      {
                        1
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.toQty
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.toUnit?.description
                      }
                    </TableCell>
                   {
                    itemFormMode==='CREATE' 
                    && (
                      <TableCell>
                      <IconButton
                      size='small'
                      onClick={()=>{
                        handleRemoveConversionDef(data?.id)
                      }}
                      >
                        <CloseIcon
                        fontSize='small'
                        color='error'
                        />
                      </IconButton>
                    </TableCell>
                    )
                   }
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
          setOpenConversionForm(true)
          setConversionToUpdate(undefined)
          setConversionMode('CREATE')
        }}
        disabled={!defaultUom}
        >
          New Conversion
        </Button>
        {
        <Dialog
               
        aria-labelledby="draggable-modal"
       //  style={{cursor:'move'}}
        onClose={()=>setOpenConversionForm(false)}
        open={openConversionForm}
        PaperComponent={PaperComponent}
        >
         <DialogTitle style={{ cursor: 'move' }} id='draggable-modal'>
   
    </DialogTitle>
           <DialogContent>
           <ConversionForm 
           closeForm={()=>setOpenConversionForm(false)}
           handleSave={conversionMode === 'CREATE' ? handleConversionData : updateConversionData}
           conversionData={conversionData}
           defaultUnit={defaultUom}
           mode={conversionMode}
           dataToUpdate={conversionMode === 'EDIT' ? conversionToUpdate : undefined}
           uoms={uoms}
           />
           </DialogContent>
       </Dialog>
      }
        </Stack> 
    )
}