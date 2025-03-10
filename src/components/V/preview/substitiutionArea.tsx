import { Close,} from "@mui/icons-material";
import {Divider, IconButton, Table, TableBody, TableContainer, TableHead,Typography } from "@mui/material";
import Stack from "@mui/material/Stack";
import { ROW, StyledTableCell, StyledTableRow, } from "../../../routes/v/documentPrepareForm";
import * as React from 'react'
import SubstitutingItemsTable from "./substitutingItemsTable";
import {create} from 'zustand'
export interface SubsitutionRow extends ROW {
   code:string,
}
export interface ComputedLineItem extends SubsitutionRow {
  replacement?:{
    replacedLineitem:string,
    quantity:string,
  }
}
interface ISubstitutionArea {
    onClose:()=>void,
    lineItems:ComputedLineItem[]
    valueType:string,
    valueIsTaxInclusive:boolean,
    enableUomConversion:boolean,
    enableFlexibleTax:boolean,
    enableLineitemExtenssion:boolean,
    valueRule:string,
    sourceStore:string,
    dId:string,
    stockBalanceViewOption:string
}
interface ComputedLineItemState {
  computedLineItems:ComputedLineItem[], //this holds lineitems after substitution
  addToComputedLineitems:(lineitem:ComputedLineItem)=>void,
  updateComputedLineItems:(lineitem:ComputedLineItem)=>void,
  removeFromComputedLineItems:(lineitemId:string)=>void,
  isLineitemExists:(lineitemId:string)=>boolean,
}
export const useStore = (initialData:ComputedLineItem[])=>create<ComputedLineItemState>((set,get)=>({
  computedLineItems:initialData,
  addToComputedLineitems:(lineitem)=>set((state)=>({computedLineItems:[...state.computedLineItems,lineitem]})),
  updateComputedLineItems:(lineitem)=>set((state)=>{
    const index = state.computedLineItems?.findIndex((computed)=>computed?.id === lineitem?.id)
    const copy = [...state.computedLineItems]
    if(index !== -1){
      copy.splice(index,1,lineitem)
    }
    return {computedLineItems:copy}
  }),
  removeFromComputedLineItems:(lineitemId)=>set((state)=>({computedLineItems:state.computedLineItems.filter((computed)=>computed.id !== lineitemId)})),
  isLineitemExists:(lineitemId)=>{
    const {computedLineItems} = get();
    return computedLineItems.some((lineitem)=>lineitem.id === lineitemId)
  }
}))
export default function SubstitutionArea(props:ISubstitutionArea){
    const {
    onClose,lineItems: sourceLineItems,valueType,valueIsTaxInclusive,enableFlexibleTax,
    enableUomConversion,enableLineitemExtenssion,valueRule,dId,
    sourceStore,stockBalanceViewOption,
    }
     = props 
  const [computedLineItems,setComputedLineItems] = React.useState<ComputedLineItem[]>(sourceLineItems) // this holds lineitems after substitution
  console.log(computedLineItems)
  const addToComputedLineitems = (lineItem:ComputedLineItem)=>{
     setComputedLineItems([...computedLineItems,lineItem])
  }
  const updateComputedLineItems = (lineItem:ComputedLineItem)=>{
    const index = computedLineItems?.findIndex((computed)=>computed?.id === lineItem?.id)
    const copy = [...computedLineItems]
    if(index !== -1){
      copy.splice(index,1,lineItem) 
    }
    setComputedLineItems(copy)
 }
  const removeFromComputedLineItems = (lineitemId:string)=>{
    setComputedLineItems(computedLineItems.filter((computedLineitem)=>computedLineitem.id !== lineitemId))
  }
  const checkInComputedLineitems = (lineitemId:string)=>{
    const index = computedLineItems?.findIndex((computedLineItem)=>computedLineItem.id === lineitemId)
    return index !== -1
  }
  // React.useEffect(()=>{
  //   if(Array.isArray(sourceLineItems) && sourceLineItems?.length > 0) {
  //     const constructedLineItems : typeof replacingItems = []
  //     sourceLineItems.forEach((lineitem)=>{
  //       replacingItems.push({
  //         sourceLineitemCode:lineitem?.code,
  //         lineitems:initialRowState
  //       })
  //     })
  //     setReplacingItems(constructedLineItems)
  //   }
  // },[sourceLineItems])
    return (
        <Stack
         spacing={1}
         sx={{
            overflowY:'auto',
            height:'90vh',
         }}
        >
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
        <Typography>
            Item Substitution
        </Typography>
        <IconButton onClick={onClose}>
        <Close color="error"/>
        </IconButton>
        </Stack>
        <Divider/>
        <TableContainer>
            <Table>
            <TableHead>
                <StyledTableRow>
                  <StyledTableCell>
                  Source Item
                  </StyledTableCell>
                  <StyledTableCell>
                   Current Qty
                  </StyledTableCell>
                  <StyledTableCell align="center">
                    Qty to Replace
                  </StyledTableCell>
                  <StyledTableCell/>
                </StyledTableRow>
            </TableHead>
            <TableBody>
                {
                    computedLineItems?.filter((computed)=> computed.code)?.map((lineitem)=>(
                       <React.Fragment
                       key={lineitem?.id}
                       >
                       <SubstitutingItemsTable
                        sourceLineItemDetail={lineitem}
                        dId={dId}
                        enableFlexibleTax={enableFlexibleTax}
                        enableLineitemExtenssion={enableLineitemExtenssion}
                        enableUomConversion={enableUomConversion}
                        sourceStore={sourceStore}
                        stockBalanceViewOption={stockBalanceViewOption}
                        valueIsTaxInclusive={valueIsTaxInclusive}
                        valueRule={valueRule}
                        valueType={valueType}
                        key={lineitem.code}
                        addToComputedLineitems={addToComputedLineitems}
                        removeFromComputedLineItems={removeFromComputedLineItems}
                        updateComputedLineItems={updateComputedLineItems}
                        checkInComputedLineitems={checkInComputedLineitems}
                       />
                       </React.Fragment>
                    ))
                }
            </TableBody>
            </Table>
        </TableContainer>
        </Stack>
    )
}