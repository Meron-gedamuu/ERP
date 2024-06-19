import { Box, IconButton, Checkbox, Stack, Typography, useTheme, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Collapse, Tooltip } from "@mui/material";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import getLineItemReferenceHistory from "../../../api/document/getLineItemReferenceHistory";
import isSubset from "../../../Utils/isSubset";
import { randomId } from "@mui/x-data-grid-generator";
interface Props {
    documentList:any,
    checkIfItemIsSelected:(lineiItemCode: string) => boolean
    removeFromSelected:(code: string) => void
    handleLineitemSelection:(item: any) => void
    referingDocumentCode:number,
    onAllSelection:(lineitems:any)=>void
    onAllRemove:(lineitems:any)=>void
    selectedItems:any[],
}
export default function ReferencedDocumentList(props:Props){
    const {documentList,checkIfItemIsSelected,removeFromSelected,handleLineitemSelection,referingDocumentCode,onAllSelection,selectedItems,onAllRemove} = props
    const theme = useTheme();
    const [hovered,setHovered] = useState({
        hovered:false,
        id:'',
    })
    const [referencedLineitems,setReferencedLineItems] = useState<{
        document:string,
        lineitems:any[]
    }[]>([])
    const [selectedDocument,setSelectedDocument] = useState('')
    const removeFromRefredLineItems = (documentCode:string)=>{
        const stateCopy = [...referencedLineitems]
        const indexToRemove = referencedLineitems?.findIndex(rlt=>rlt?.document === documentCode)
        if(indexToRemove !== -1) {
            stateCopy.splice(indexToRemove,1)
            setReferencedLineItems(stateCopy)
        }
    }
    // to open/close collapses
    const [selectedDocumentsHistory,setSelectedDocumentsHistory] = useState<string[]>([])
    const {data,isInitialLoading:lineItemsLoading,isRefetching:lineitemsRefetching} = useQuery({
        queryKey:['referenced_lineitems',selectedDocument],
        queryFn:() => getLineItemReferenceHistory(selectedDocument,`${referingDocumentCode}`),
        enabled:Boolean(selectedDocument),
        refetchOnWindowFocus:false
      })
    const handleAllSelection = (documentCode:string)=>{
        const lineItems = referencedLineitems?.find((rlt)=>rlt?.document === documentCode)?.lineitems
        const selectedLineItemCodes = selectedItems?.map((selected:any)=>selected?.code)
         // filter items if they are already selected
         const filteredLineItems = lineItems?.filter((selected:any)=>!selectedLineItemCodes?.includes(selected?.code))
        if(filteredLineItems){
            onAllSelection(filteredLineItems?.map((lineItem:any)=>({...lineItem,Qty:lineItem?.qtyDue,id:randomId()})))
        }
    }
    // function to check if all lineitems under a document are selected
    const checkIfAllIsSelected = (documentCode:string)=>{
        const lineItems = referencedLineitems?.find((rlt)=>rlt?.document === documentCode)?.lineitems
        if(lineItems){
            const lineItemCodes = lineItems?.map((selected:any)=>selected?.code)
            const selectedLineItemCodes = selectedItems?.map((selected:any)=>selected?.code)
            return isSubset(lineItemCodes,selectedLineItemCodes)
        }
        return false
    }
    const handleRemoveAll = (documentCode:string)=>{
        const lineItems = referencedLineitems?.find((rlt)=>rlt?.document === documentCode)?.lineitems
        const lineItemCodes = lineItems?.map((selected:any)=>selected?.code)
        // filter items if they are already selected
        const filteredLineItems = selectedItems?.filter((selected:any)=>!lineItemCodes?.includes(selected?.code))
       if(filteredLineItems){
           onAllRemove(filteredLineItems)
       }

    }
      useEffect(()=>{
        if(Array.isArray(data) && data?.length > 0) {
          const documentCodeArray = data?.map((d:any)=>d?.voucher)
          const documentCode = Array.from(new Set(documentCodeArray))[0]
          // check if a document is already in the list
          const existingIndex = referencedLineitems?.findIndex((rlt)=>rlt.document === documentCode)
          if(existingIndex !== -1){
              return;
          }
          setReferencedLineItems([...referencedLineitems, {
              document:documentCode,
              lineitems:data
          }])
        }
      },[data])
   return (
    <Stack >
    {
      documentList?.map((document:any)=>(
         <Stack
         key={document?.code}
         >
           <Box
          key={document?.code}
          onMouseEnter={()=>{
              setHovered({
                  hovered:true,
                  id:document?.code
              })
          }}
          onMouseLeave={()=>{
              setHovered({
                  hovered:false,
                  id:''
              })
          }}
          sx={{
              display:'flex',
              alignItems:'center',
              justifyContent:'space-between',
              mt:2,
              border:'1px solid white',
              p:1,
              backgroundColor:'#f1f4f9',
              color:'#5E6161',
              '&:hover':{
                  color:'#4382ff'
              }
          }}
          >
          <Stack>
              <Typography variant="body1">
                  {document?.code}
              </Typography>
              <Box sx={{display:'flex',alignItems:'center',gap:1}}>
              <Typography variant="body2">
                  Date: {new Date(document?.IssuedDate).toDateString()}
              </Typography>
              <Typography variant="body2">
                  User: {document?.userName}
              </Typography>
              </Box>
          </Stack>
            <IconButton
             sx={{
              visibility:(hovered.hovered&&(hovered.id === document?.code))?'visible':'hidden'
          }}
          onClick={()=>{
              setSelectedDocument(document?.code)
              setSelectedDocumentsHistory([...selectedDocumentsHistory,document?.code])
          }}
            >
              <KeyboardArrowDownIcon/>
            </IconButton>
            
          </Box>
           {
              selectedDocumentsHistory?.includes(document?.code) && (
                  <Collapse in={selectedDocumentsHistory?.includes(document?.code)}>
                  <Stack
                  spacing={1}
                  sx={{p:.5,}}
                  >
                   {
                    lineItemsLoading || lineitemsRefetching ? (
                      <Typography variant="caption">
                          Loading...
                      </Typography>
                    ):
                    (
                      <TableContainer>
                      <Table size='small'>
                          <TableHead>
                              <TableRow>
                                  <TableCell>
                                      Item
                                  </TableCell>
                                  <TableCell>
                                      Qty
                                  </TableCell>
                                  <TableCell>
                                      Remaining Qty
                                  </TableCell>
                                  <TableCell>
                                      Consumed Qty
                                  </TableCell>
                                  <TableCell>
                                      <Tooltip
                                      title="Select all"
                                      >
                                      <Checkbox 
                                      size="small"
                                      onClick={()=>{
                                        if(checkIfAllIsSelected(document?.code)){
                                            handleRemoveAll(document?.code)
                                            return;
                                        }
                                        handleAllSelection(document?.code)
                                      }}
                                      checked={checkIfAllIsSelected(document?.code)}
                                      />
                                      </Tooltip>
                                  </TableCell>
                              </TableRow>
                          </TableHead>
                          <TableBody>
                              {
                                  referencedLineitems?.find((rl)=>rl.document === document?.code)
                                  ?.lineitems
                                  ?.filter((referedItem:any)=> referedItem?.qtyDue > 0)
                                  ?.map((lineItem:any)=>(
                                      <TableRow
                                      key={lineItem?.code}
                                      >
                                      <TableCell 
                                      sx={{
                                          color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                          
                                          }}
                                          >
                                          {
                                              lineItem.name
                                          }
                                      </TableCell>
                                      <TableCell
                                       sx={{
                                          color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                          
                                          }}
                                      >
                                          {
                                              Number(lineItem.quantity)
                                          }
                                      </TableCell>
                                      <TableCell
                                       sx={{
                                          color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                          
                                          }}
                                      >
                                          {
                                              lineItem.qtyDue 
                                              }
                                      </TableCell>
                                      <TableCell
                                       sx={{
                                          color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                          
                                          }}
                                      >
                                          {
                                              lineItem.qtyConsumed
                                          }
                                      </TableCell>
                                      <TableCell>
                                          <Checkbox
                                           size="small"
                                           onClick={(e)=>{
                                              if(checkIfItemIsSelected(lineItem?.code)){
                                                  removeFromSelected(lineItem?.code)
                                                  return;
                                              }
                                              handleLineitemSelection(
                                                  {
                                                      ...lineItem,Qty:lineItem?.qtyDue,id:randomId()
                                                  }
                                              )
                                          }}
                                          checked = {checkIfItemIsSelected(lineItem?.code)}
                                           />
                                      </TableCell>
                                      </TableRow>
                                  ))
                              }
                          </TableBody>
                      </Table>
                  </TableContainer>
                    )
                   }
                   <IconButton 
                   size="small"
                   onClick={()=>{
                      setSelectedDocument('')
                      setSelectedDocumentsHistory(selectedDocumentsHistory?.filter(sd=>sd!==document?.code))
                      removeFromRefredLineItems(document?.code)
                   }}
                   sx={{alignSelf:'flex-end'}}>
                       <KeyboardArrowUpIcon fontSize="small"/>
                   </IconButton>
                  </Stack>
               </Collapse>
              )
           }
          </Stack>
      ))
    }
     </Stack>
   )
}