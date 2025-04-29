import { TableContainer,Table, TableHead, TableRow, TableCell, TableBody, IconButton, Collapse, Typography, Stack, TextField, Grid, Divider, Button, Autocomplete, Box } from "@mui/material";
import { IScheduleItem } from "./scheduleForm";
import {KeyboardArrowDown, KeyboardArrowUp } from "@mui/icons-material";
import { useEffect, useState } from "react";
import dayjs, { Dayjs } from "dayjs";
import { DateTimePicker } from "@mui/x-date-pickers";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import getActiveProductionMachines from "../../api/schedule/getActiveProductionMachines";
import createSchedule from "../../api/schedule/createSchedule";
import getEstimatedTime from "../../api/schedule/getEstimatedTime";
interface LinteitemToScheduleProps {
    lineItemList:IScheduleItem[],
    
}
interface ItemsToSchedule extends IScheduleItem {
   startDate:Dayjs|null,
   endDate:Dayjs|null,
   machine:{
    id:number,
    name:string,
   },
   finalQty:number,
   maxQty:number,
}
export default function LinteitemToSchedule(props:LinteitemToScheduleProps){
    const {lineItemList} = props
    const [open,setOpen] = useState<ItemsToSchedule|null>(null)
    const [openDetail,setOpenDetail] = useState<
    {
      machineId:number,
      productId:string,
      quantity:number,
    }|null
    >(null)
    const handleOpen = (item:ItemsToSchedule|null)=>{
        setOpen(item)
      }
    const [itemsToSchedule,setItemsToSchedule] = useState<ItemsToSchedule[]>([]) 
    const [machine,SetMachine] = useState<any>(null)
    const [machineInputValue,setMachineInputValue] = useState('')
    const queryClient = useQueryClient();
    const setRowItemDetail = (rowId:string,...rowDetails:{[key:string]:any}[])=>{
        const rowsCopy = [...itemsToSchedule]
        const rowIndexToUpdate = rowsCopy?.findIndex((row)=>row?.lineitemCode === rowId)
        const rowToUpdate = rowsCopy?.find((row)=>row?.lineitemCode === rowId)
        let updatedRow:any = rowToUpdate
        if(rowIndexToUpdate !== -1 && rowToUpdate){
          for (const detail of rowDetails){
            updatedRow = {...updatedRow,[detail.name]:detail.value}
          }
          }
        rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
        setItemsToSchedule(rowsCopy)
      }
    const {data:estimatedTime} = useQuery({
      queryKey:['get_estimated_time',openDetail],
      queryFn:()=>getEstimatedTime({
        machineId:openDetail?.machineId as number,
        productId:openDetail?.productId as string,
        quantity:openDetail?.quantity as number
      }),
      enabled:Boolean(openDetail?.machineId) && Boolean(openDetail?.productId) && Boolean(openDetail?.quantity)
    })
    const {data:productionMachines} = useQuery({
        queryKey:['get_production_machines'],
        queryFn:()=>getActiveProductionMachines(),
    })
     const scheduleMutation = useMutation({
          mutationKey:['create_schedule'],
          mutationFn:createSchedule,
          onSuccess:()=>{
            queryClient.invalidateQueries({queryKey:['lineitems_to_schedule']})
            queryClient.invalidateQueries({queryKey:['get_schedules']})
          }
      })
    const handleScheduleCreation = (lineItem:ItemsToSchedule)=>{
      const payload = {
        machineId:lineItem?.machine?.id as number,
        lineitemId:lineItem?.lineitemCode,
        quantity:lineItem.finalQty,
        startTime:lineItem.startDate?.toISOString() as string,
        endTime:lineItem.endDate?.toISOString() as string,
        scheduledBy:localStorage.getItem('code') as string
      }
      scheduleMutation.mutate([payload])
    }
    useEffect(()=>{
        if(lineItemList.length > 0){
            setItemsToSchedule(
                lineItemList.map((item)=>({
                    ...item,
                    startDate:null,
                    endDate:null,
                    machine:{
                        id:0,
                        name:''
                    },
                    finalQty:item?.qtyToSchedule,
                    maxQty:item?.qtyToSchedule,
                }))
            )
        }
    },[lineItemList])   
useEffect(()=>{
  if(open){
    const {lineitemCode} = open
    const openitemDetail = itemsToSchedule.find((item)=>item?.lineitemCode === lineitemCode)
    if(openitemDetail){
      setOpenDetail(
        {
          machineId:openitemDetail?.machine?.id,
          productId:openitemDetail.itemCode,
          quantity:openitemDetail?.finalQty
        }
      )
    }
  }
},[open,itemsToSchedule])
useEffect(()=>{
  if(open && estimatedTime && estimatedTime?.length > 0){
    const {lineitemCode} = open
    const estTime = estimatedTime[0]
    setRowItemDetail(lineitemCode,{name:'startDate',value:dayjs(estTime?.estimatedStartTime)},{name:'endDate',value:dayjs(estTime?.estimatedEndTime)})
  }
},[open,estimatedTime])
    return (
        <>
        <TableContainer>
            <Table size="small" stickyHeader>
                <TableHead>
                    <TableRow>
                        <TableCell>
                            Product Code
                        </TableCell>
                        <TableCell>
                            Product Name
                        </TableCell>
                        <TableCell>
                            Total Qty
                        </TableCell>
                        <TableCell>
                            Remaining Qty
                        </TableCell>
                        <TableCell/>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {
                        itemsToSchedule?.map((lineItem)=>(
                          <>
                            <TableRow key={lineItem?.lineitemCode}>
                                <TableCell>
                                    {lineItem.itemCode}
                                </TableCell>
                                <TableCell>
                                    {lineItem?.itemName}
                                </TableCell>
                                <TableCell>
                                    {lineItem.totalQty}
                                </TableCell>
                                <TableCell>
                                    {lineItem?.qtyToSchedule}
                                </TableCell>
                                <TableCell>
                                    <IconButton 
                                    size="small"
                                    onClick={()=>handleOpen(open === lineItem ? null : lineItem)}
                                    >
                                        {open?.lineitemCode === lineItem?.lineitemCode ? <KeyboardArrowUp/> : <KeyboardArrowDown/>}
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={5}>
                                    <Collapse in={open?.lineitemCode === lineItem?.lineitemCode} timeout="auto" unmountOnExit>
                                     <Stack
                                      sx={{
                                        p:1,
                                        backgroundColor:'#f1efef',
                                      }}
                                      spacing={.5}
                                     >
                                      {
                                        scheduleMutation.isError && (
                                        <Box 
                                         sx={{
                                          p:.5,
                                          px:1,
                                          backgroundColor:'white'
                                         }}
                                        >
                                            <Typography variant="body2" color={'error'}>
                                            {
                                              scheduleMutation.error.message
                                            }
                                          </Typography>
                                        </Box>
                                        )
                                      }
                                      <Grid
                                     container
                                     spacing={1}
                                     alignItems={'center'}
                                    >
                                     <Grid
                                      item
                                      xs={12}
                                      sm={6}
                                     >
                                     {

                                        lineItem?.machine?.id ? (
                                           <Box
                                            sx={{
                                                background:'white',
                                               
                                            }}
                                           >
                                             <Button 
                                             variant="text"
                                             onClick={()=>{
                                                setRowItemDetail(lineItem?.lineitemCode,{name:'machine',value:{id:'',name:''}})
                                             }}
                                             >
                                              {
                                                `Machine - ${lineItem?.machine?.name}`
                                              }
                                            </Button>
                                           </Box>
                                        ):
                                        (
                                            <Autocomplete
                                            options={productionMachines||[]}
                                            renderInput={(params) => <TextField {...params} label="Machine"/>}
                                            getOptionLabel={(option:any)=> `${option?.name}`}
                                            value={machine?.rowId === lineItem?.lineitemCode ? machine : null}
                                            inputValue={machineInputValue}
                                            onInputChange={(event, newInputValue) => {
                                              setMachineInputValue(newInputValue);
                                            }}
                                            isOptionEqualToValue={(option,value)=>option?.id === value?.id}
                                            onChange={(event,newValue)=>{
                                              SetMachine({...newValue,rowId:lineItem?.lineitemCode})
                                              setRowItemDetail(lineItem?.lineitemCode,{name:'machine',value:{id:newValue.id,name:newValue.name}})
                                            }}
                                          />
                                        )
                                     }
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={6}
                                     >
                                    <TextField
                                      label="Qty"
                                      fullWidth
                                      value={lineItem.finalQty}
                                      onChange={(e)=>{
                                        setRowItemDetail(lineItem?.lineitemCode,{name:'finalQty',value:e.target.value})
                                      }}
                                    />
                                    </Grid>
                                     </Grid>
                                    <Grid
                                     container
                                     spacing={1}
                                     alignItems={'center'}
                                    >
                                     <Grid
                                      item
                                      xs={12}
                                      sm={6}
                                     >
                                    <DateTimePicker
                                      label="Start Date & Time"
                                      sx={{
                                        width:'100%'
                                      }}
                                      value={lineItem?.startDate}
                                      onChange={(value)=>setRowItemDetail(lineItem?.lineitemCode,{name:'startDate',value:value})}
                                    />
                                    </Grid>   
                                    <Grid
                                      item
                                      xs={12}
                                      sm={6}
                                     >
                                    <DateTimePicker
                                      label="End Date & Time"
                                      sx={{
                                        width:'100%'
                                      }}
                                      value={lineItem?.endDate}
                                      onChange={(value)=>setRowItemDetail(lineItem?.lineitemCode,{name:'endDate',value:value})}
                                    />
                                    </Grid>   
                                    </Grid>
                                    <Divider/>
                                     <Button
                                     sx={{
                                        alignSelf:'flex-end'
                                     }}
                                     size="small"
                                     onClick={()=>{handleScheduleCreation(lineItem)}}
                                     disabled = {scheduleMutation.isPending}
                                     >
                                        Create Schedule
                                     </Button>
                                     </Stack>
                                    </Collapse>
                                </TableCell>
                            </TableRow>
                          </>
                        ))
                    }
                </TableBody>
            </Table>
        </TableContainer>
        </>
    )

}