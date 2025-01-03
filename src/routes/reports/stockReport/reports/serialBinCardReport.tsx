import { useState } from "react"
// import BCGrid from "../grids/binCardGrid"
import {Box,Stack} from '@mui/material'
import dayjs from "dayjs"
import { useQuery } from "@tanstack/react-query"
import SerialBinCardFilter from "../filters/serialBinCardFilter"
import getSerialBinCardReport from "../../../../api/report/stock report/getSerialBinCardReport"
import SerialBinCardGrid from "../grids/serialBinCardGrid";
const date = dayjs()
export default function SerialBinCardReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [type,setType] = useState<1|2>(1)
    const [store,setStore] = useState<any>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
      const handleStoreChange = (event: any, newValue: any) => {
        setStore(newValue)
    }
        const handleStoreInputValueChange = (event:any, newInputValue:any) => {
            setStoreInputValue(newInputValue);
        }
        const [serialDefinition,setSerialDefinition] = useState<any>(null)
        const [serialDefinitionInputValue,setSerialDefinitionInputValue] = useState('')
        const handleserialDefinitionChange = (event: any, newValue: any) => {
         setSerialDefinition(newValue)
      }
          const handlserialDefinitionInputValueChange = (event:any, newInputValue:any) => {
              setSerialDefinitionInputValue(newInputValue);
          }
        const [article,setArticle] = useState<any>(null)
          const [articleInputValue,setArticleInputValue] = useState('')
          const handleArticleChange = (e:any,newValue:any)=>{
            setArticle(newValue)
          }      
          const handleArticleInputValueChange = (event:any, newInputValue:any) => {
            setArticleInputValue(newInputValue);
          }
          const queryData = {
            store:store?.code as string,
            article:article?.ArticleCode as string,
            date:dayjs(filterDate).format('YYYY-MM-DD'),
            serialDef:serialDefinition?.code
        }
          const {data:serialBinCardData,isFetching,refetch} = useQuery({
            queryKey:['bin_card',queryData],
            queryFn:()=>getSerialBinCardReport(queryData),
            enabled:false,
          })
    return (
       <Stack
       sx={{
        py:1,
        px:.5,
       }}
       >
       <SerialBinCardFilter
       storeValue={store}
       storeInputValue={storeInputValue}
       handleStoreValueChange = {handleStoreChange}
       handleStoreInputValueChange = {handleStoreInputValueChange}
       item = {article}
       itemInputValue={articleInputValue}
       handleItemValueChange={handleArticleChange}
       handleItemInputValueChange={handleArticleInputValueChange}
       serialDefinition = {serialDefinition}
       serialDefinitionInputValue = {serialDefinitionInputValue}
       handleserialDefinitionChange = {handleserialDefinitionChange}
       handlserialDefinitionInputValueChange = {handlserialDefinitionInputValueChange}
       date={filterDate}
       handleDateChange = {(newValue:any)=>setFilterDate(newValue)}
       setStore = {setStore}
       refetch = {refetch}
       type={type}
       setType = {setType}
       />
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <SerialBinCardGrid data={serialBinCardData} loading={isFetching} selectedStore={store?.code}/>
        </Box>
       </Stack>
    )
}