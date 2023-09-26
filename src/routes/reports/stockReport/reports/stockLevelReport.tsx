import { useState } from "react"
import dayjs from 'dayjs'
import MSLFilters from "../filters/minStockLevelFilter"
import MSLGrid from "../grids/minStockLevelGrid"
import Box from '@mui/material/Box'
import VisibilityIcon from '@mui/icons-material/Visibility';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import IconButton from '@mui/material/IconButton';
import {Stack,Divider} from '@mui/material'
import getMinStockLevelReport from "../../../../api/report/stock report/getMinStockLevelReport"
import { useQuery } from "@tanstack/react-query"
const date = dayjs()
export default function MinStockLevelReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [store,setStore] = useState<{
        code:string;
        description:string;
      }|null>()
      const [storeInputValue,setStoreInputValue] = useState('')
      const handleStoreChange = (event: any, newValue: any) => {
        setStore({
          description:newValue?.description,
          code:newValue?.code
        });
    }
        const handleStoreInputValueChange = (event:any, newInputValue:any) => {
            setStoreInputValue(newInputValue);
        }
    const queryData = {store:store?.code as string,date:dayjs(filterDate).format('YYYY-MM-DD'),}
    const {data:minStockLevel,refetch,isRefetching} = useQuery({
        queryKey:['min-stockLEvel',queryData],
        queryFn:()=>getMinStockLevelReport(queryData),
        enabled:false
    })
    return (
       <>
         <Stack direction={'row'} spacing={1} sx={{mt:1}}>
            <IconButton
             onClick={()=>refetch()}
            >
            <VisibilityIcon fontSize='large'/>
            </IconButton>
            <IconButton>
            <FileDownloadIcon fontSize='large'/>
            </IconButton>
            <IconButton>
            <PrintIcon fontSize='large'/>
            </IconButton>
        </Stack>
      <Divider/>
       <MSLFilters
               storeValue={store}
               storeInputValue={storeInputValue}
               handleStoreValueChange = {handleStoreChange}
               handleStoreInputValueChange = {handleStoreInputValueChange}
               date={filterDate}
               handleDateChange = {(newValue:any)=>setFilterDate(newValue)}
       />
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <MSLGrid
        data = {minStockLevel}
        loading={isRefetching}
        />
        </Box>
       </>
    )
}