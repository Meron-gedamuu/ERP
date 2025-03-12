import { Close,} from "@mui/icons-material";
import {Button, Divider, IconButton, Table, TableBody, TableContainer, TableHead,Typography } from "@mui/material";
import Stack from "@mui/material/Stack";
import { ROW, StyledTableCell, StyledTableRow, } from "../../../routes/v/documentPrepareForm";
import * as React from 'react'
import SubstitutingItemsTable from "./substitutingItemsTable";
import updateDocument from "../../../api/document/updateDocumentByCode";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import CustomAlert from "../../common/alert";
// import {create} from 'zustand'
export interface SubsitutionRow extends ROW {
   code?:string,
}
export interface ComputedLineItem extends SubsitutionRow {
  replacement?:{
    replacedLineitem:string,
    quantity:string,
  },
  qtyToReplace?:string,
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
    stockBalanceViewOption:string,
    getDocumentDetails:()=>any,
    documentCode:string,
}
export default function SubstitutionArea(props:ISubstitutionArea){
    const {
    onClose,lineItems: sourceLineItems,valueType,valueIsTaxInclusive,enableFlexibleTax,
    enableUomConversion,enableLineitemExtenssion,valueRule,dId,
    sourceStore,stockBalanceViewOption,getDocumentDetails,documentCode
    }
     = props 
  const [computedLineItems,setComputedLineItems] = React.useState<ComputedLineItem[]>(sourceLineItems) // this holds lineitems after substitution
  const addToComputedLineitems = (lineitems:ComputedLineItem[])=>{
    const lineitemIds = computedLineItems?.map((l)=>l?.id)
    const filteredLineitems = lineitems.filter((lineitem)=>!lineitemIds.includes(lineitem?.id)) 
    setComputedLineItems(computedLineItems.concat(filteredLineitems))
  }
  const handleQtyChange = (lineitemCode:string,qtyToReplace:string)=>{
    const lineitemDetail = computedLineItems?.find((cl)=>cl?.code === lineitemCode)
    const lineitemIndex = computedLineItems?.findIndex((cl)=>cl?.code === lineitemCode)
    if(lineitemDetail){
      const copy = [...computedLineItems]
      copy.splice(lineitemIndex,1,{...lineitemDetail,qtyToReplace:qtyToReplace,Qty:String(Number(lineitemDetail.Qty) - Number(qtyToReplace))})
      setComputedLineItems(copy)
    }
  }
    const [substitutionNotificationSnackBarOpen,setSubstitutionNotificationSnackbarOpen] = React.useState(false)
    const [substitutionNotificationSeverity,setSubstitutionNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const handleSubstitutionNotificationSnackbarClose = ()=>{
      setSubstitutionNotificationSnackbarOpen(false)
    }
  const queryClient = useQueryClient();
   const updateDocumentMutation = useMutation({
        mutationFn:updateDocument ,
        mutationKey:['item_subsitution'],
        onSuccess:()=> {
          queryClient.invalidateQueries({
            predicate:(query)=>
              query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
          })
          setSubstitutionNotficationSeverity('success')
          onClose();
        }, 
        onError:()=>{
          setSubstitutionNotficationSeverity('error')
        },
        onSettled:()=>{
          setSubstitutionNotificationSnackbarOpen(true)
        }
      })
  const handleItemSubstitiution = (lineitems:ComputedLineItem[])=>{
     const vData = getDocumentDetails()
     if(lineitems.length > 0 && Boolean(vData)) {
      const validQtyItems = lineitems?.filter((lineitem)=> Number(lineitem.Qty) > 0 ) // filter items with qty 0
      const totalTaxAmount = validQtyItems?.reduce((acc:number,cv:any)=>acc + cv?.taxAmount,0)
      const subTotal = validQtyItems?.reduce((acc:number,cv:any)=>acc + cv?.totalAmount,0)
      vData.voucher_data.grandTotal = totalTaxAmount + subTotal
      vData.voucher_value_data.subTotal = subTotal
      vData.line_item_data = validQtyItems.map(row=>(
        {
          article:row.itemCode,
          code:row?.code||null,
          unitAmt:row?.unitPrice||0,
          quantity:row.Qty,
          UOM:row.uomCode,
          totalAmount:(row?.totalAmount)||0,
          taxableAmount:row.totalAmount||0,
          taxAmount:row?.taxAmount||0,
          calculatedCost:0,
          tax:row.taxId,
          referringLineitemCode:null,
          serial_data:row?.serialData ?
          row.serialData?.map((s:any)=>(
            {
              serialDefinition:s.serialDefCode,
              number:s.serialNumber,
              remark:s.remark
            }
          ))
          :
          null,
          referencedLineitemCode : null,
          referencedDocumentCode : null,
          life_span:row?.serialData?.find((sd:any)=>sd?.description === 'LKUP000000718') ? {
            prodDate: row?.serialData?.find((sd:any)=>sd?.description === 'LKUP000000718')?.productionDate,
            expiryDate:row?.serialData?.find((sd:any)=>sd?.description === 'LKUP000000718')?.expairyDate,
          }:null,
          remark:enableLineitemExtenssion ? row?.description : '',
          replacement:row?.replacement ? [row?.replacement]:null,
        }
      ))
    updateDocumentMutation.mutate(vData)
     }
  }
    return (
        <Stack
         spacing={1}
         sx={{
            overflowY:'auto',
            height:'90vh',
            position:'relative',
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
        <TableContainer
         sx={{
          height:'calc(90vh - 110px)'
         }}
        >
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
                        handleQtyChange={handleQtyChange}
                       />
                       </React.Fragment>
                    ))
                }
            </TableBody>
            </Table>
        </TableContainer>
        <Stack
         sx={{
          background:'#f1efef',
          p:1,
          position:'absolute',
          bottom:0,
          width:'100%'
         }}
        >
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={1}
          sx={{
            alignSelf:'flex-end'
          }}
        >
        <Button
         size="small"
         variant="text"
         onClick={onClose}
        >
            Cancel
         </Button>
        <Button
          size="small"
          onClick={()=>handleItemSubstitiution(computedLineItems)}
          disabled={updateDocumentMutation.isPending}
        >
            Save
          </Button>
        </Stack>
        </Stack>
         { 
                       substitutionNotificationSnackBarOpen &&(
                        <CustomAlert
                        open={substitutionNotificationSnackBarOpen}
                        handleSnackBarClose = {handleSubstitutionNotificationSnackbarClose}
                        severity={substitutionNotificationSeverity}
                        errorMessage={updateDocumentMutation.error?.message as string}
                        successMessage={`Items Substituted Successfully`}
                        position={{
                          veritcal:'bottom',
                          horizontal:'right'
                        }}
                        />
                       ) 
                    }
        </Stack>
    )
}