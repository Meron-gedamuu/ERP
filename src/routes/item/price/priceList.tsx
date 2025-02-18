import { Stack, TableContainer,Table,TableHead,TableBody,TableRow,TableCell,IconButton,Button, DialogContent, Dialog, DialogTitle, tableCellClasses, CircularProgress, Alert,} from "@mui/material"
import CheckBoxIcon from '@mui/icons-material/CheckBox'
import CloseIcon from '@mui/icons-material/Close'
import PriceForm from "./priceForm"
import { useContext, useState } from "react"
import { PaperComponent } from "../../v/documentPrepareForm"
import { styled as styled2 } from '@mui/material/styles';
import DeleteIcon from '@mui/icons-material/Delete'
import { PriceContext } from "./priceContext"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import deleteValueExtn from "../../../api/Warehouse/item/deleteValueExtn"
import useReactRouterQuery from "../../../Utils/hooks/useQuery"
import CustomAlert from "../../../components/common/alert"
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
  '&:last-child td, &:last-child th': {
  },
}))
interface IPriceListProps {
    formulationData:any[],
    conversionData:any[],
    relationData:any[]
}
export default function PriceList(props:IPriceListProps){
    const {formulationData,conversionData,relationData} = props
    const {priceData} = useContext(PriceContext)
    const [openPriceForm,setOpenPriceForm] = useState(false)
    const [priceMode,setPriceMode] = useState<'EDIT'|'CREATE'>('CREATE')
    const [priceToUpdate,setPriceToUpdate] = useState();
    const query = useReactRouterQuery();
    const itemCode = query.get('selectedItem')!
    const queryClient = useQueryClient();  
    const handlePriceRowClick = (e:React.MouseEvent<HTMLTableRowElement>,dataToUpdate:any)=>{
        if(e.detail===1){
            return;
        }
        setPriceMode('EDIT')
        setOpenPriceForm(true)
        setPriceToUpdate(dataToUpdate)
      }
   const extnDeleteMutation = useMutation({ 
    mutationFn:deleteValueExtn,
    mutationKey:['delete_value_extn'],
    onSuccess:()=>{
      queryClient.invalidateQueries({
        predicate:(query)=>(
            query.queryKey[0] === 'item_detail' && query.queryKey[1] === itemCode
        )
    })
    },
   
   })
   const handleValueExtnDeletion = (extnCode:string)=>{
     extnDeleteMutation.mutate({
      extnCode,
     })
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
          {
            extnDeleteMutation.isError && (
              <Alert severity="error">
                {
                  extnDeleteMutation?.error.message
                }
              </Alert>
            )
          }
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
                priceData?.map((data,index:number)=>(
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
                        data?.description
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
                      onClick={()=>handleValueExtnDeletion(data?.valueCode as string)}
                      >
                        {
                          extnDeleteMutation.isPending ? (
                            <CircularProgress
                              size={'20px'}
                            />
                          ):
                          (
                     
                        <DeleteIcon
                        fontSize='small'
                        color='error'
                        />
                       
                          )
                        }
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