import { useState } from "react"
import BCFilters from "../filters/binCardFilter"
import BCGrid from "../grids/binCardGrid"
import {Box,Divider,Stack} from '@mui/material'
import dayjs from "dayjs"
import { useQuery } from "@tanstack/react-query"
import getBinCardReport from "../../../../api/report/stock report/getBinCardReport"
import VisibilityIcon from '@mui/icons-material/Visibility';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import IconButton from '@mui/material/IconButton';
const date = dayjs()
export default function BinCardReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [open,setOpen] = useState(false)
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
        }
          const {data:binCardData,isLoading,refetch} = useQuery({
            queryKey:['bin_card',queryData],
            queryFn:()=>getBinCardReport(queryData),
            enabled:false,
            onSuccess(data) {
              setOpen(true)
            },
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
       <BCFilters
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
       />
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <BCGrid data={binCardData} item={article?.articleCde} open={open} handleOpen ={()=>setOpen(!open)}/>
        </Box>
       </>
    )
}