import { useEffect, useState } from "react"
import BCGrid from "../grids/binCardGrid"
import {Autocomplete, Box,Button,createFilterOptions,Divider,FormControl,Grid,InputLabel,MenuItem,Stack, TextField, useTheme} from '@mui/material'
import dayjs, { Dayjs } from "dayjs"
import { useQuery } from "@tanstack/react-query"
import getBinCardReport from "../../../../api/report/stock report/getBinCardReport"
import VisibilityIcon from '@mui/icons-material/Visibility';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import IconButton from '@mui/material/IconButton';
import { DatePicker } from "@mui/x-date-pickers"
import getItems from '../../../../api/Warehouse/item/getItems';
import getStores from '../../../../api/Warehouse/store/getStores';
import getCategories from '../../../../api/Warehouse/category/getCategories';
import { BranchContext } from '../../../../components/context/branchContext';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import useReactRouterQuery from "../../../../Utils/hooks/useQuery"
import React from "react"
import Select, { SelectChangeEvent } from '@mui/material/Select';
const date = dayjs.utc()
const dateCriteria = [
  {
    value:'toDate',
    description:'To Date'
  },
  {
    value:'dateRange',
    description:'Date Range'
  }
]
export default function BinCardReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [startDate,setStartDate] = useState<Dayjs | null>(null)
    const [store,setStore] = useState<any>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
      const [selectedCriteria, setSelectedDateCriteria] = React.useState('toDate');
      const handleSelectedCriteriaChange = (event: SelectChangeEvent) => {
        setSelectedDateCriteria(event.target.value as string);
        if(event.target.value === 'toDate'){
          setStartDate(null)
        }
      };
      const articleFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
      const handleStoreChange = (event: any, newValue: any) => {
        setStore(newValue)
    }
        const handleStoreInputValueChange = (event:any, newInputValue:any) => {
            setStoreInputValue(newInputValue);
        }
        const [category,setcategory] = useState<any>(null)
        const [categoryInputValue,setcategoryInputValue] = useState('')
        const handlecategoryChange = (event: any, newValue: any) => {
         setcategory(newValue)
      }
          const handlecategoryInputValueChange = (event:any, newInputValue:any) => {
              setcategoryInputValue(newInputValue);
          }
        const [item,setItem] = useState<any>(null)
          const [itemInputValue,setItemInputValue] = useState('')
          const handleItemChange = (e:any,newValue:any)=>{
            setItem(newValue)
          }    
          const handleItemInputValueChange = (event:any, newInputValue:any) => {
            setItemInputValue(newInputValue);
          }
          const theme = useTheme()
          const query = useReactRouterQuery()
          const selectedStore  = query.get('store')
          const selectedItem = query.get('itemCode')
          const selectedDate = query.get('date')
          const {activeBranch} = React.useContext(BranchContext)
          const {data:stores} = useQuery({
            queryKey:['store',activeBranch],
            queryFn:()=>getStores(activeBranch),
          })
          const {data:items} = useQuery({
            queryFn:()=>getItems({branch:activeBranch}),
            queryKey:['allItems',activeBranch],
          })
          const {data:categories} = useQuery({
            queryKey:['category'],
            queryFn:()=>getCategories({component:'CoMP000000060',reference:"1"}),
          })
          
          const {data:binCardData,isFetching,refetch} = useQuery({
            queryKey:['bin_card',query],
            queryFn:()=>getBinCardReport({
              store:store?.code as string,
              article:item?.ArticleCode as string,
              date:dayjs.utc(filterDate).format('YYYY-MM-DD'),
              category:category?.code,
              startDate:startDate ? dayjs.utc(startDate).format('YYYY-MM-DD') : undefined,
            }),
            enabled:Boolean(store) && (Boolean(item) || Boolean(category) && (selectedCriteria==='toDate' ? Boolean(filterDate) : Boolean(filterDate) && Boolean(startDate))),
          })
          React.useEffect(()=>{
            if(Array.isArray(stores) && stores.length > 0 && Boolean(selectedStore)){
              const selectedStoreDetail = stores?.find((store:any)=>store?.code === selectedStore)
              if(selectedStoreDetail){
                setStore(selectedStoreDetail)
              }
            }
          },[stores,query])

          React.useEffect(()=>{
            if(Array.isArray(items) && items.length > 0 && Boolean(selectedStore)){
              const selectedItemDetail = items?.find((item:any)=>item?.ArticleCode === selectedItem)
              console.log(selectedItemDetail)
              if(selectedItemDetail){
                setItem(selectedItemDetail)
              }
            }
          },[items,query])
    useEffect(()=>{
      if(Array.isArray(stores) && stores?.length>0){
        const defaultStore =  stores?.find((s:any)=>s?.abbriviation === 'isDefault');
        if(defaultStore){
        setStore(defaultStore)
        }
      }
    },[stores])
    useEffect(()=>{
      if(selectedDate){
        setSelectedDateCriteria('toDate')
        setFilterDate(dayjs.utc(selectedDate))
      }
    },[selectedDate])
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
          sx={{
            background:'white',
            py:.5
          }}
          alignItems={'center'}
          >
        <Grid 
          item 
          xs={12} 
          sm={3}
        
          >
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
        <Grid item xs={12} sm={3}>
        <Autocomplete
                          options={categories?categories:[]}
                          value={category}
                          onChange={handlecategoryChange}
                          inputValue={categoryInputValue}
                          onInputChange={handlecategoryInputValueChange}
                          // groupBy={(option:any)=>option?.parent}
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
                  value={item}
                  inputValue={itemInputValue}
                  onInputChange={handleItemInputValueChange}
                  filterOptions = {articleFilterOptions}
                  onChange={handleItemChange}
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
        <Grid
        item
        xs={12}
        sm={3}
        >
       <FormControl
       fullWidth
       >
        <InputLabel
           id="date-criteria-select-label"
           >
         Date Crieria
       </InputLabel>
       <Select
        fullWidth
        label="Date Criteria"
        labelId="date-criteria-select-label"
        id="date-criteria-select" 
        value={selectedCriteria}
        onChange={handleSelectedCriteriaChange}
        >
          {
            dateCriteria?.map((c)=>(
              <MenuItem key={c.value} value={c.value}>
                {c.description}
             </MenuItem>
            ))
          }
          </Select>
       </FormControl>
        </Grid>
        <Grid item xs={12} sm={4}>
         <Stack
         spacing={1}
         alignItems={'center'}
         direction={'row'}
         >
          {
            selectedCriteria === 'dateRange' && (
              <DatePicker 
              disableFuture 
              value={startDate} 
              onChange={(newValue:any)=>setStartDate(newValue)} 
              label={"Start Date"}
              />  
            )
          }
         <DatePicker 
            disableFuture 
            value={filterDate} 
            onChange={(newValue:any)=>setFilterDate(newValue)} 
            label={selectedCriteria === 'dateRange' ? "End Date" : 'Date'}
            />  
         </Stack>
        </Grid>
        <Grid
        item
        xs={12}
        sm={4}
        >
            <Button
            size="small"
            onClick={()=>refetch()}
            >
            Run Report
          </Button>
        </Grid>
       </Grid>
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <BCGrid 
          selectedStore={store?.code}
          data={binCardData} 
          loading={isFetching}
          defaultExpanded = {selectedItem ? selectedItem : '' }  
        />
        </Box>
       </Stack>
    )
}