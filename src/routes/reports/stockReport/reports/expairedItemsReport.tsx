import { useContext, useEffect, useState } from "react"
import Box from '@mui/material/Box'
import { Autocomplete, Button, createFilterOptions, Divider,Grid, IconButton, InputAdornment, Modal, Stack, TextField, Typography, useTheme } from "@mui/material"
import { useQuery } from '@tanstack/react-query';
import dayjs from "dayjs"
import { DatePicker } from "@mui/x-date-pickers"
import { DesktopDatePicker } from '@mui/x-date-pickers/DesktopDatePicker';
import { BranchContext } from "../../../../components/context/branchContext"
import getStores from "../../../../api/Warehouse/store/getStores"
import getItems from "../../../../api/Warehouse/item/getItems"
import getCategories from "../../../../api/Warehouse/category/getCategories"
import match from "autosuggest-highlight/match"
import parse from "autosuggest-highlight/parse"
import utc from 'dayjs/plugin/utc'
import ExpiredItemsGrid from "../grids/expiredItemsGrid";
import getExpiredItems from "../../../../api/report/stock report/getExpiredItems";
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import { getItemSerialDetail } from "../filters/serialBinCardFilter";
import getItemDetail from "../../../../api/Warehouse/item/getItemDetail";
import { Close } from "@mui/icons-material";
dayjs.extend(utc)
const date = dayjs.utc()
export default function ExpiredItemsReport(){
    const [filterDate,setFilterDate] = useState(date)
    const [expireBeforeDate,setExpireBeforeDate] = useState(null)
    const [expireAfterDate,setExpireAfterDate] = useState(null)
    const [prodBeforeDate,setProdBeforeDate] = useState(null)
    const [prodAfterDate,setProdAfterDate] = useState(null)
    const [store,setStore] = useState<any>(null)
    const [openMoreFilters,setOpenMoreFilters] = useState(false)
    const [storeInputValue,setStoreInputValue] = useState('')
    const [item,setItem] = useState<any>(null)
    const [itemInputValue,setItemInputValue] = useState('')
    const handleItemChange = (e:any,newValue:any)=>{
      setItem(newValue)
    }
    const handleItemInputValueChange = (e:any,newValue:any)=>{
      setItemInputValue(newValue)
    }
    const [category,setCategory] = useState<any>(null)
    const [categoryInputValue,setCategoryInputValue] = useState('')
    const handleCategoryChange = (e:any,newValue:any)=>{
      setCategory(newValue)
    }
    const handleCategoryInputValueChange = (e:any,newValue:any)=>{
      setCategoryInputValue(newValue)
    }  
      const handleStoreChange = (event: any, newValue: any) => {
        if(newValue === null){
          setStore(null)
          return;
        }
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
    const [serialNumber,setSerialNumber] = useState('')
    const {data:expiredItems,refetch,isFetching} = useQuery({
        queryKey:['get_expired_items'],
        queryFn:()=>getExpiredItems({
          store:store?.code as string,
          date:dayjs.utc(filterDate).format('YYYY-MM-DD'),
          prodBeforeDate:prodBeforeDate ? dayjs.utc(prodBeforeDate).format('YYYY-MM-DD') : undefined,
          prodAfterDate:prodAfterDate ? dayjs.utc(prodAfterDate).format('YYYY-MM-DD') : undefined,
          expireBeforeDate:expireBeforeDate ? dayjs.utc(expireBeforeDate).format('YYYY-MM-DD') : undefined,
          expireAfterDate:expireAfterDate ? dayjs.utc(expireAfterDate).format('YYYY-MM-DD') : undefined,
          article:item?.ArticleCode,
          category:category?.code,
          serialDefinition:serialDefinition?.code,
          serialNumber
        }),
        enabled:false
   })
const theme = useTheme()
const [openItem,setOpenItem] = useState(false)

const {activeBranch} = useContext(BranchContext)
const {data:stores} = useQuery({
   queryKey:['store',activeBranch],
    queryFn:()=>getStores(activeBranch),
    enabled:Boolean(activeBranch)
  })
  const {data:items,isFetching:ItemsFetching} = useQuery({
    queryFn:()=>getItems({branch:activeBranch}),
    queryKey:['allItems',activeBranch],
    enabled:openItem
  })
  const categoryQueryData = {component:'CoMP000000060',reference:"1"}
  const {data:categories} = useQuery({
    queryKey:['category',categoryQueryData],
    queryFn:()=>getCategories(categoryQueryData),
  })
  const itemFilterOptions = createFilterOptions({
    stringify: (option:any) => option.ArticleName + option.ArticleCode
  });
  const {data:itemDetail} = useQuery({
    queryKey:['item_detail',item],
    queryFn:()=>getItemDetail(item?.ArticleCode as string),
    enabled:Boolean(item)
  })
  const itemSerialDetail = getItemSerialDetail(itemDetail)
useEffect(()=>{
  if(Array.isArray(stores) && stores?.length > 0){
    const defaultStore = stores[0]
    if(stores.length === 1){
      setStore(defaultStore)
      return;
    }
  }
},[stores])  
  return (
       <Stack
       sx={{
        p:1,
       }}
       >
      <Grid 
          container 
          spacing={2}
          sx={{p:1,background:'white'}}
          >
        <Grid  item xs={12} sm={3}>
        <Autocomplete
                          options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
                          value={store}
                          disabled={stores && Array.isArray(stores) && stores?.length === 1}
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
        <DatePicker  
          value={date} 
          onChange={(value:any)=>{
            setFilterDate(value)
          }} 
          sx={{ml:1}}
          label="Date"
          />
        </Grid>

        <Grid  item xs={12} sm={4}>
          <Stack
            spacing={2}
            direction={'row'}
            alignItems={'center'}
          >
            
          <Button
          size="small"
          onClick={()=>{
            refetch()
          }}
          >
            Run Report
          </Button>
          <Button
          size="small"   
          variant="outlined"
          startIcon={<AddIcon/>}
          onClick={()=>setOpenMoreFilters(!openMoreFilters)}
        >
          More Filters
        </Button>
          </Stack>
        </Grid>
        
       </Grid>
        <Box sx={{width:'100%',mt:1,height:'80vh',background:'white'}}>
       <ExpiredItemsGrid loading={isFetching} data = {expiredItems}/>
        </Box>
        <Modal
   open={openMoreFilters}
   >
   <Box
         sx={{
          position: 'absolute',
          left: 100,
          top:60,
          width: '85%',
          bgcolor: 'background.paper',
          p: 2,
          pl:3,
          pr:8,
          display:'flex',
          flexDirection:'column',
          gap:1,
         }}
         >
             <Box
          sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
            <Typography variant='h6' fontWeight={'lighter'}>
              {
                `Filter Report`
              }
            </Typography>
            
            <IconButton
          aria-label="close"
          onClick={()=>setOpenMoreFilters(false)}
          sx={{
           
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
        </Box>
        <Divider/>
        <Grid container spacing={2} columnSpacing={5} >
              <Grid
              item
              xs={12}
              sm={4}
              >
                <DatePicker
                  label="Items Expiring Before Date"
                  sx={{
                    width:'100%'
                  }}
                  value={expireBeforeDate}
                  onChange={(newValue)=>setExpireBeforeDate(newValue)}
                />
              </Grid>
             
              <Grid
              item
              xs={12}
              sm={4}
              >
                 <DatePicker
                  label="Items Expiring After Date"
                  sx={{
                    width:'100%'
                  }}
                  value={expireAfterDate}
                  onChange={(newValue)=>setExpireAfterDate(newValue)}
                />
              </Grid>
            
              <Grid
              item
              xs={12}
              sm={4}
              >
                 <DatePicker
                  label="Items Produced Before Date"
                  sx={{
                    width:'100%'
                  }}
                  value={prodBeforeDate}
                  onChange={(newValue)=>setProdBeforeDate(newValue)}
                />
              </Grid>
              <Grid
              item
              xs={12}
              sm={4}
              >
                   <DatePicker
                  label="Items Produced After Date"
                  sx={{
                    width:'100%'
                  }}
                  value={prodAfterDate}
                  onChange={(newValue)=>setProdAfterDate(newValue)}
                />
              </Grid>
              <Grid
              item
              xs={12}
              sm={4}
              >
               <Autocomplete
                        options={
                          items?items?.filter((obj:any, index:any, self:any) =>
                          index === self.findIndex((t:any) => t.ArticleName === obj.ArticleName)):[]
                        }
                        open={openItem}
                        onOpen={()=>setOpenItem(true)}
                        onClose={()=>setOpenItem(false)}
                        loading={ItemsFetching}
                        renderInput={(params) => <TextField {...params}
                        label={`Item`} 
                         />
                        }
                        value={item}
                        inputValue={itemInputValue}
                        onInputChange={handleItemInputValueChange}
                        filterOptions = {itemFilterOptions}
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
              sm={4}
              >
               <Autocomplete
                                options={categories?categories:[]}
                                value={category}
                                onChange={handleCategoryChange}
                                inputValue={categoryInputValue}
                                onInputChange={handleCategoryInputValueChange}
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
              <Grid
              item
              xs={12}
              sm={4}
              >
                  <Autocomplete
                          options={itemSerialDetail || []}
                          value={serialDefinition}
                          onChange={handleserialDefinitionChange}
                          inputValue={serialDefinitionInputValue}
                          onInputChange={handlserialDefinitionInputValueChange}
                          renderInput={(params) => <TextField {...params} label="Serial Definition" />}
                          getOptionLabel={(option:any)=>option?.description}
                          isOptionEqualToValue={(option,value)=>option?.description === value?.description}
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
              <Grid
              item
              xs={12}
              sm={4}
              >
                <TextField 
                label="Serial Number"
                value={serialNumber}
                onChange={(e)=>setSerialNumber(e.target.value)}
                fullWidth
                />
              
              </Grid>
             </Grid>
             <Divider/>
             <Stack
             alignItems={'center'}
             direction={'row'}
             spacing={1}
             >
               <Button
            onClick={()=>{
              setOpenMoreFilters(false)
              refetch();
            }}
              >
            <Typography
            variant="body2"
            >
              Run Report
            </Typography>
           </Button>
           <Button
           variant="outlined"
           color='inherit'
           onClick={()=>setOpenMoreFilters(false)}
           >
            <Typography
            variant="body2"
            >
              Cancel
            </Typography>
           </Button>
             </Stack>
    </Box>
   </Modal>
       </Stack>
    )
}