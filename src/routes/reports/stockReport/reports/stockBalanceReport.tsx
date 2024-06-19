import { useEffect, useState } from "react"
import SBFilters from "../filters/stockBalanceFilter"
import SBGrid from "../grids/stockBalanceGrid"
import Box from '@mui/material/Box'
import { Divider,Stack } from "@mui/material"
import getStockBalanceReport from '../../../../api/report/stock report/getStockBalanceReport';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import IconButton from '@mui/material/IconButton';
import { useQuery } from '@tanstack/react-query';
import dayjs from "dayjs"
import StockCostingGrid from "../grids/stockCostingGrid"
const date = dayjs()
export default function StockBalanceReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [includeWac,setIncludeWac] = useState(false)
    const handleIncludeWacChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setIncludeWac(event.target.checked);
    };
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
        const [category,setcategory] = useState<{
          code:string;
          description:string;
        }|null>()
        const [categoryInputValue,setcategoryInputValue] = useState('')
        const handlecategoryChange = (event: any, newValue: any) => {
          setcategory({
            description:newValue?.description,
            code:newValue?.code
          });
      }
          const handlecategoryInputValueChange = (event:any, newInputValue:any) => {
              setcategoryInputValue(newInputValue);
          }
        const [article,setArticle] = useState<
        {
          articleCde:string
          articleName:string
        }
        | null
        >()
          const [articleInputValue,setArticleInputValue] = useState('')
          const handleArticleChange = (e:any,newValue:any)=>{
            setArticle({
              articleCde:newValue?.ArticleCode,
              articleName:newValue?.ArticleName,
             })
          }      
          const handleArticleInputValueChange = (event:any, newInputValue:any) => {
            setArticleInputValue(newInputValue);
          }
    const queryData = {
        store:store?.code as string,
        article:article?.articleCde as string,
        date:dayjs(filterDate).format('YYYY-MM-DD'),
        category:category?.code,
    }
    const {data:stockBalances,refetch,isRefetching,isLoading} = useQuery({
        queryKey:['stock_balance'],
        queryFn:()=>getStockBalanceReport({...queryData,includeValue:false}),
        enabled:false
   })
   const {data:stockWithCosting,refetch:refetchStockCosting,isRefetching:stockCostingRefetching,isLoading:stockCostingLoading} = useQuery({
    queryKey:['stock_balance'],
    queryFn:()=>getStockBalanceReport({...queryData,includeValue:true}),
    enabled:false
})
   useEffect(()=>{
    if(store && includeWac){
      refetchStockCosting();
    }
   },[includeWac])
  return (
       <>
        <Stack direction={'row'} spacing={1} sx={{mt:1}}>
            <IconButton
             onClick={()=>{
              // console.log('called')
              includeWac ? refetchStockCosting() : refetch()
             }}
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
       <SBFilters
        storeValue={store}
        storeInputValue={storeInputValue}
        handleStoreValueChange = {handleStoreChange}
        handleStoreInputValueChange = {handleStoreInputValueChange}
        item = {article}
        itemInputValue={articleInputValue}
        handleItemValueChange={handleArticleChange}
        handleItemInputValueChange={handleArticleInputValueChange}
        category = {category}
        categoryInputValue = {categoryInputValue}
        handleCategoryValueChange = {handlecategoryChange}
        handlecategoryInputValueChange = {handlecategoryInputValueChange}
        date={filterDate}
        handleDateChange = {(newValue:any)=>setFilterDate(newValue)}
        includeWac= {includeWac}
        handleIncludeWacChange = {handleIncludeWacChange}
       />
       <Divider/>
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
         {
          includeWac ? (
            <StockCostingGrid loading={stockCostingRefetching||stockCostingLoading } data = {stockWithCosting}/>
          )
          :
          (
            <SBGrid loading={isRefetching||isLoading } data = {stockBalances}/>
          )
         }
        </Box>
       </>
    )
}