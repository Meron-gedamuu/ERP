import { Button, Drawer, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material"
import { useState } from "react"
import CloseIcon from '@mui/icons-material/Close'
import { DrawerHeader } from "../../root"
import FormulationForm, { IRawMaterialsRow } from "./formulationForm"
import { IFormulationData } from "../itemForm"

interface FormulationListProps {
    formulationData:IFormulationData[],
    setFormulationData:React.Dispatch<React.SetStateAction<IFormulationData[]>>
}
export default function FormulationList(props:FormulationListProps){
const {formulationData,setFormulationData} = props
const [openFormulationForm,setOpenFormulationForm] = useState(false)
const [formulationToUpdate,setFormulationToUpdate] = useState<IFormulationData | undefined>();
const [formulationFormMode,setFormulationFormMode] = useState<'CREATE'|'EDIT'>('CREATE')
const handleFormulationDataChange = (data:IFormulationData)=>{
    setFormulationData([...formulationData,data])
}
const handleRemoveFormulationData = (id:string)=>{
    setFormulationData(formulationData.filter((sc:any)=>sc.id !== id))
  }
  const handleFormulationRowClick = (e:React.MouseEvent<HTMLTableRowElement>,dataToUpdate:IFormulationData)=>{
    if(e.detail===1){
        return;
    }
    setFormulationFormMode('EDIT')
    setOpenFormulationForm(true)
    setFormulationToUpdate(dataToUpdate)
    console.log(dataToUpdate)
  }
  const updateFormulationData = (data:IFormulationData)=>{
    const {id} = data
    const indexToUpdate = formulationData?.findIndex((fData)=>fData?.id === id)
    const formulationStateCopy = [...formulationData]
    if(indexToUpdate !== -1) {
      formulationStateCopy?.splice(indexToUpdate,1,data)
    }
    setFormulationData(formulationStateCopy)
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
              Total Cost
            </TableCell>
            <TableCell>
             Portion
            </TableCell>
            <TableCell/>
          </TableRow>
        </TableHead>
        <TableBody>
           {
            formulationData?.map((data,index:number)=>(
              <TableRow
               onClick = {(e)=>handleFormulationRowClick(e,data)}
               key={data?.id}
              >
                <TableCell>
                {
                    index+1
                  }
                </TableCell>
                <TableCell>
                  {
                    data?.description
                  }
                </TableCell>
                <TableCell>
                  {
                    data?.totalCost
                  }
                </TableCell>
                <TableCell>
                  {
                    data?.portion
                  }
                </TableCell>
                  <TableCell>
                  <IconButton
                  size='small'
                  onClick={()=>{
                    handleRemoveFormulationData(data?.id)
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
      setOpenFormulationForm(true)
      setFormulationToUpdate(undefined)
      setFormulationFormMode('CREATE')
    }}
    >
      New Formula
    </Button>
    <Drawer
      open={openFormulationForm}
      onClose={()=>setOpenFormulationForm(false)}
      anchor="right"
    >
      <DrawerHeader/>
      <FormulationForm
        onClose={()=>setOpenFormulationForm(false)}
        onSave = {formulationFormMode === 'CREATE' ?handleFormulationDataChange : updateFormulationData}
        mode = {formulationFormMode}
        formulationToUpdate = {formulationToUpdate}
      />
    </Drawer>
    </Stack>
  )
}