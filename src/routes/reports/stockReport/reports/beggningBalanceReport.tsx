import { useState } from "react"
import BgFilters from "../filters/beggningFilter"
import BgGrid from "../grids/beggningGrid"
import Box from '@mui/material/Box'
import { Divider, IconButton, Stack } from "@mui/material"
import VisibilityIcon from '@mui/icons-material/Visibility';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { useQuery } from "@tanstack/react-query"
import getBeggningReport from "../../../../api/report/stock report/getBeggningReport"
export default function BeggningBalanceReport(){
    const [store,setStore] = useState<any>(null)
    const [storeInputValue,setStoreInputValue] = useState('')
    const handleStoreChange = (event: any, newValue: any) => {
      setStore(newValue)
  }
      const handleStoreInputValueChange = (event:any, newInputValue:any) => {
          setStoreInputValue(newInputValue);
      }
      const [period,setPeriod] = useState<any>(null)
      const [periodInputValue,setPeriodInputValue] = useState('')
      const handlePeriodChange = (e:any,newValue:any)=>{
        setPeriod(newValue)
      }
      const handlePeriodInputValueChange = (e:any,newValue:any)=>{
        setPeriodInputValue(newValue)
      }
    const {data,refetch,isRefetching} = useQuery({
      queryKey:['beggningReport'],
      queryFn:()=>getBeggningReport(store?.code as string,period?.code as string),
      enabled:false
    })
    return (
       <Stack
       spacing={1}
       sx={{
        p:1,
       }}
       >
       <BgFilters
       period={period}
       handlePeriodChange = {handlePeriodChange}
       periodInputValue = {periodInputValue}
       handlePeriodInputValueChange = {handlePeriodInputValueChange}
       store={store}
       handleStoreChange = {handleStoreChange}
       storeInputValue = {storeInputValue}
       handleStoreInputValueChange = {handleStoreInputValueChange}
       setStore={setStore}
       refetch = {refetch}
       />
        <Box sx={{width:'100%' ,mt:1,height:'80vh',background:'white'}}>
        <BgGrid beggningData={data} loading={isRefetching}/>
        </Box>
       </Stack>
    )
}