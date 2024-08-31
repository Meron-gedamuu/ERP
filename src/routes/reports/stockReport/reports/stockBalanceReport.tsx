import { useContext, useEffect, useState } from "react"
import SBGrid from "../grids/stockBalanceGrid"
import Box from '@mui/material/Box'
import { Autocomplete, Button, createFilterOptions, Divider,FormControlLabel,Grid,Stack, Switch, TextField, useTheme } from "@mui/material"
import getStockBalanceReport from '../../../../api/report/stock report/getStockBalanceReport';
import { useQuery } from '@tanstack/react-query';
import dayjs from "dayjs"
import StockCostingGrid from "../grids/stockCostingGrid"
import { useSearchParams } from "react-router-dom"
import { DatePicker } from "@mui/x-date-pickers"
import { BranchContext } from "../../../../components/context/branchContext"
import getStores from "../../../../api/Warehouse/store/getStores"
import getItems from "../../../../api/Warehouse/item/getItems"
import getCategories from "../../../../api/Warehouse/category/getCategories"
import match from "autosuggest-highlight/match"
import parse from "autosuggest-highlight/parse"
import utc from 'dayjs/plugin/utc'
dayjs.extend(utc)
const date = dayjs.utc()
export default function StockBalanceReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [includeWac,setIncludeWac] = useState(false)
    const handleIncludeWacChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setIncludeWac(event.target.checked);
    };
    const [searchParams, setSearchParams] = useSearchParams();
    const params = new URLSearchParams(searchParams.toString());
    const addSearchParam = (name:string,value:string) => {
      params.set(name, value);
      setSearchParams(params);
    };
    const removePrams = (name:string,) => {
      params.delete(name);
      setSearchParams(params);
    };
    const [store,setStore] = useState<any>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
      const handleStoreChange = (event: any, newValue: any) => {
        if(newValue === null){
          setStore(null)
          removePrams('store')
          return;
        }
       setStore(newValue)
       addSearchParam('store',newValue?.code)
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
        date:dayjs.utc(filterDate).format('YYYY-MM-DD'),
        category:category?.code,
    }
    const {data:stockBalances,refetch,isFetching} = useQuery({
        queryKey:['stock_balance'],
        queryFn:()=>getStockBalanceReport({...queryData,includeValue:false}),
        enabled:false
   })
   const {data:stockWithCosting,refetch:refetchStockCosting,isRefetching:stockCostingRefetching,isLoading:stockCostingLoading} = useQuery({
    queryKey:['stock_balance'],
    queryFn:()=>getStockBalanceReport({...queryData,includeValue:true}),
    enabled:false
})
const theme = useTheme()
const {activeBranch} = useContext(BranchContext)
const {data:stores} = useQuery({
   queryKey:['store',activeBranch],
    queryFn:()=>getStores(activeBranch),
    enabled:Boolean(activeBranch)
  })
  const {data:items} = useQuery({
    queryKey:['allItems',activeBranch],
    queryFn:()=>getItems({branch:activeBranch}),
  })
  const {data:categories} = useQuery({
    queryKey:['category'],
    queryFn:()=>getCategories( {component:'CoMP000000060',reference:"1"}),
  })
const articleFilterOptions = createFilterOptions({
  stringify: (option:any) => option.ArticleName + option.ArticleCode
});
   useEffect(()=>{
    if(store && includeWac){
      refetchStockCosting();
    }
   },[includeWac])
useEffect(()=>{
  if(Array.isArray(stores) && stores?.length > 0){
    const defaultStore = stores?.find((s:any)=>s?.abbriviation === 'isDefault');
    if(defaultStore){
      setStore(defaultStore)
    }
  }
},[stores,activeBranch])  
useEffect(()=>{
  if(filterDate){
    addSearchParam('date',dayjs.utc(filterDate).format('YYYY-MM-DD'))
  }
},[filterDate])
useEffect(()=>{
  if(store){
    addSearchParam('store',store?.code)
  }
},[store])
  return (
       <Stack
       spacing={1}
       sx={{
        py:1,
       }}
       >
           <Grid 
          container 
          spacing={2}
          sx={{background:'white',py:.5}}
          >
        <Grid  item xs={12} sm={3}>
        <Autocomplete
                          options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
                          value={store}
                          onChange={handleStoreChange}
                          inputValue={storeInputValue}
                          onInputChange={handleStoreInputValueChange}
                          renderInput={(params) => <TextField {...params} label="Store" />}
                          getOptionLabel={(option:any)=>option?.description}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
                            return (
                             
                              <Box component='li' sx={{display:"flex"}} {...props} >
                                 <li style={{flexGrow:1}}>
                                <div>
                                  {descriptionParts?.map((part:any, index:number) => (
                                    <span
                                      key={index}
                                      style={{
                                        fontWeight: part.highlight ? 700 : 400,
                                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                                      }}
                                    >
                                      {part.text.toUpperCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                              </Box>
                             
                            );
                          }}
                          />
        </Grid>

        <Grid  item xs={12} sm={3}>
        <Autocomplete
                          options={categories?categories:[]}
                          value={category}
                          onChange={handlecategoryChange}
                          inputValue={categoryInputValue}
                          onInputChange={handlecategoryInputValueChange}
                          renderInput={(params) => <TextField {...params} label="Category" />}
                          getOptionLabel={(option:any)=>option?.description}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
                            return (
                             
                              <Box component='li' sx={{display:"flex"}} {...props} >
                                 <li style={{flexGrow:1}}>
                                <div>
                                  {descriptionParts?.map((part:any, index:number) => (
                                    <span
                                      key={index}
                                      style={{
                                        fontWeight: part.highlight ? 700 : 400,
                                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                                      }}
                                    >
                                      {part.text.toUpperCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                              </Box>
                             
                            );
                          }}
                          />
        </Grid>

        <Grid item xs={12} sm={3}>
        <Autocomplete
                  options={
                    items?items?.filter((obj:any, index:any, self:any) =>
                    index === self.findIndex((t:any) => t.ArticleName === obj.ArticleName)):[]
                  }
                  renderInput={(params) => <TextField {...params}
                  label={`Item`} 
                   />}
                  value={article}
                  inputValue={articleInputValue}
                  onInputChange={handleArticleInputValueChange}
                  filterOptions = {articleFilterOptions}
                  onChange={handleArticleChange}
                  getOptionLabel={(option:any)=> `${option.ArticleName}`}
                  renderOption={(props, option, { inputValue })=>{
                    const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                    const nameParts = parse(option.ArticleName, nameMatches);
                    const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                    const codeParts = parse(option.ArticleCode, codeMatches);
                    return (
                     
                      <Box component='li' sx={{display:"flex"}} {...props} >
                         <li style={{flexGrow:1}}>
                        <div>
                          {nameParts.map((part:any, index:number) => (
                            <span
                              key={index}
                              style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                              }}
                            >
                              {part.text.toLowerCase()}
                            </span>
                          ))}
                        </div>
                      </li>
    
                         <li>
                        <div>
                          {codeParts.map((part:any, index:number) => (
                            <span
                              key={index}
                              style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                              }}
                            >
                              {part.text}
                            </span>
                          ))}
                        </div>
                      </li>
                        
                      </Box>
                     
                    );
                  }}
                /> 
        </Grid>
      
        <Grid item xs={12} sm={3}>
        <DatePicker  
          value={date} 
          onChange={(value:any)=>{
            setFilterDate(value)
          }} 
          sx={{ml:1}}
          />
        </Grid>

        <Grid  item xs={12} sm={5}>
         <Stack
           direction={'row'}
           alignItems={'center'}
           spacing={2}
         >
          <FormControlLabel control={<Switch checked = {includeWac} onChange={handleIncludeWacChange} inputProps={{'aria-label':'include_wac'}} />} label="Include Valuation ?" />
          <Button
          size="small"
          onClick={()=>{
            includeWac ? refetchStockCosting() : refetch()
          }}
          >
            Run Report
          </Button>
         </Stack>
        </Grid>
       </Grid>
        <Box sx={{height:'80vh',background:'white'}}>
         {
          includeWac ? (
            <StockCostingGrid loading={stockCostingRefetching||stockCostingLoading } data = {stockWithCosting}/>
          )
          :
          (
            <SBGrid loading={isFetching} data = {stockBalances}/>
          )
         }
        </Box>
       </Stack>
    )
}