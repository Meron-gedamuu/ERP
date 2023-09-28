import * as React from 'react'
import { Box, TextField,Autocomplete, Divider,Snackbar,createFilterOptions, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography, Table, TableHead, TableCell, TableBody, TableRow } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { QueryClient } from '@tanstack/react-query';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import getItemInfo from '../../api/Warehouse/item/getItemInfo';
import { useQuery,useMutation } from '@tanstack/react-query';
import ItemSkeleton from './itemSkeleton';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme } from '@mui/material/styles';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import saveBasicItemInfo from '../../api/Warehouse/item/saveItemBasicInfo';
import getItems from '../../api/Warehouse/item/getItems';
import CustomAlert from '../../components/common/alert';
import updateItem from '../../api/Warehouse/item/updateItem';
export function filterItemData(data:any,itemToFilter:'uom'|'category'){
  if(itemToFilter === 'uom') {
    return data?.lookup_by_type?.filter((obj:any, index:any, self:any) =>
  index === self.findIndex((t:any) => t.description === obj.description))
  }
  return data?.Preference_by_compand_refer?.filter((obj:any, index:any, self:any) =>
  index === self.findIndex((t:any) => t.description === obj.description))
}
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  props,
  ref,
) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});
const queryClient = new QueryClient()
type formProps = {
    closeForm:()=>void,
    reftechDocumentBrowserData?:any
}
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
}
export default function ItemForm(props:formProps){
  const {closeForm,reftechDocumentBrowserData} = props
  const {data:itemInfo,isLoading:itemInfoLoading,refetch:refetchItemInfo} = useQuery({
    queryKey:['item'],
    queryFn:getItemInfo,
  })
  const {data:items,refetch:refetchItemList} = useQuery({
    queryFn:getItems,
    queryKey:['allItems']
})
const [article,setArticle] = React.useState<any>(null)
const theme = useTheme()


const [articleInputValue,setArticleInputValue] = React.useState('')
const handleArticleChange = (e:any,newValue:any)=>{
if(newValue === null){
  // setArticle(newValue)
  setCode(itemInfo?.new_article_code)
  setName('')
}
setArticle(newValue)
}
const [selectedStates,setSelctedStates] = React.useState<string[]>(['OSD000000001'])
const [name,setName] = React.useState('')
const [uom,setUom] = React.useState<any>(null)
const [uomInputValue,setUomInputValue] = React.useState('')
const [tax,setTax] = React.useState<any>(null)
const [taxInputValue,setTaxInputValue] = React.useState('')
const [category,setCategory] = React.useState<any>(null)
const [categoryInputValue,setCategoryInputValue] = React.useState('')
const [isActive,setIsActive] = React.useState<boolean>(article?.isActive!==undefined?article.isActive:true)
const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
    const {
      target: { value },
    } = event;
    setSelctedStates(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const [openSuccessSnackBar,setOpenSuccessSnackBar] = React.useState(false)
const handleSuccessSnackBarClose = ()=>{
  setOpenSuccessSnackBar(false)
}
  const clearFields = ()=>{
 
    setUom(null)
    setUomInputValue('')
    setName(''),
    setCategory(null)
    setTax(null)
    setCategoryInputValue('')
    setTaxInputValue('')
    setSelctedStates(['OSD000000001'])
  }
  const mutuation = useMutation({
    networkMode:'always',
    mutationFn:Boolean(article)?updateItem:saveBasicItemInfo,
    onSuccess:()=>{
      setNotficationSeverity('success')
      clearFields()
      queryClient.invalidateQueries({queryKey:['item','items_for_DB','allItems']})
      reftechDocumentBrowserData()
      refetchItemInfo()
      refetchItemList()
      setArticle(null)
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
      setNotificationSnackbarOpen(true)
    }
  })
  const articleFilterOptions = createFilterOptions({
    stringify: (option:any) => option.ArticleName + option.ArticleCode
  });
  const [code,setCode] = React.useState(Boolean(itemInfo)?itemInfo?.new_article_code:'')
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const handleItemSave = ()=>{
    const itemData = {
      code,
      gslType:1,
      description:name,
      preference:category?.code,
      uom:uom?.code,
      isActive,
      tax:tax?.code ,
      organizationUnit:'OUD000000049',
      remark:'item test',
      objectStateDefinition:selectedStates,
    }
    mutuation.mutate(itemData)
  }
  
  React.useEffect(()=>{
    setCode(article?.ArticleCode as string)
    setName(article?.ArticleName as string)
    const selectedPreference = itemInfo?.Preference_by_compand_refer?.find((category:any)=>category?.code === article?.preference)
    const selectedUom = itemInfo?.lookup_by_type?.find((uom:any)=>uom.code === article?.uom)
    const selectdTax = itemInfo?.tax_by_catagory?.find((tax:any)=>tax.code === article?.tax)
    const providedStates = article?.object_state?.map((os:any)=>os.objectStateDefinition)
    setTax(selectdTax)
    setUom(selectedUom)
    setCategory(selectedPreference)
    if(providedStates){
      setSelctedStates(providedStates)
    }
  },[article])
  
    return (
       <Box sx={{padding:1,}}>

                <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:4,width:455}}>
                <Box>
                <h3 style={{fontWeight:'bold'}}>Item</h3>
                </Box>
                <Box sx={{flexGrow:1}}>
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
                  onInputChange={(event, newInputValue) => {
                    setArticleInputValue(newInputValue);
                  }}
                  filterOptions = {articleFilterOptions}
                  isOptionEqualToValue={(option,value)=>option?.articleCde === value?.articleCde}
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
                </Box>
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
                </Box>
                <Divider/>
                       {
                        itemInfoLoading ?
                        (
                          <ItemSkeleton/>
                        ):
                        (
                          <Box sx={{display:'flex',gap:16,mt:3,}}>
                            <Box sx={{display:"flex",flexDirection:'column',gap:2,}}>
                          <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                          <TextField 
                           defaultValue={itemInfo?.new_article_code}
                           InputProps={{readOnly:true}}
                          value={code}
                          // onChange={(e)=>setCode(e.target.value)}
                          sx={{flexGrow:1}} placeholder='Code' />
                          <FormControlLabel control={<Checkbox defaultChecked value={isActive} onChange={(e)=>setIsActive(e.target.checked)} />} label="Active" />
                          </Box>
                          <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                          <TextField 
                           fullWidth
                           value={name}
                           onChange={(e)=>setName(e.target.value)}
                           label={"Name"}
                           />
                          <TextField 
                          fullWidth
                           type='number'
                           inputProps={{
                            min:0
                           }}
                          //  value={name}
                          //  onChange={(e)=>setName(e.target.value)}
                           label={"Price"}
                           />
                          </Box>
                          <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                          <TextField 
                          fullWidth
                           type='number'
                           inputProps={{
                            min:0
                           }}
                          //  value={name}
                          //  onChange={(e)=>setName(e.target.value)}
                           label={"Life Time"}
                           />
                              <TextField 
                          fullWidth
                           type='number'
                           inputProps={{
                            min:0
                           }}
                          //  value={name}
                          //  onChange={(e)=>setName(e.target.value)}
                           label={"Time Factor"}
                           />
                            </Box>
                          <Autocomplete
                          value={uom}
                          onChange={(event: any, newValue: any) => {
                            setUom(newValue);
                          }}
                          inputValue={uomInputValue}
                          onInputChange={(event, newInputValue) => {
                            setUomInputValue(newInputValue);
                          }}
                          options={itemInfo?filterItemData(itemInfo,'uom'):[]}
                          getOptionLabel={(option:any)=>option?.description}
                          renderInput={(params) => <TextField {...params} label="UOM" />}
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
                                      {part.text.toLowerCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                              </Box>
                             
                            );
                          }}
                          />
                       
                          
                          <Autocomplete
                          options={itemInfo?
                            filterItemData(itemInfo,'category'):[]}
                          value={category}
                          onChange={(event: any, newValue: any) => {
                            setCategory(newValue);
                          }}
                          inputValue={categoryInputValue}
                          onInputChange={(event, newInputValue) => {
                            setCategoryInputValue(newInputValue);
                          }}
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
                                      {part.text.toLowerCase()}
                                    </span>
                                  ))}
                                </div>
                              </li>
                              </Box>
                             
                            );
                          }}
                          />
                          <Autocomplete
                          options={itemInfo?itemInfo?.tax_by_catagory:[]}
                          value={tax}
                          onChange={(event: any, newValue: any) => {
                            setTax(newValue)
                          }}
                          inputValue={taxInputValue}
                          onInputChange={(event, newInputValue) => {
                            setTaxInputValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params} label="Tax" />}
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
                          {/* <DatePicker label="Expiration Date"/> */}
                          <FormControl fullWidth>
                              <InputLabel id="statelabel">State</InputLabel>
                              <Select
                                labelId='statelabel'
                                multiple
                                onChange={handleStateChange}
                                input={<OutlinedInput label="State" />}
                                renderValue={(selected) => (
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {selected.map((value) => {
                                      const selectedOne = itemInfo?.object_state_dfn_by_type?.find((os:any)=>os.code===value)
                                          return (
                                              <Chip sx={{color:`${selectedOne?.color}`}} key={selectedOne?.id} label={selectedOne?.description} />
                                          )
                                    }
                                      
                                    )}
                                  </Box>
                                )}
                                 MenuProps={MenuProps}
                                 value={selectedStates}
                          >
                               {itemInfo?.object_state_dfn_by_type?.map((state:any) => (
                                  <MenuItem key={state.code} value={state.code}>
                                 <Checkbox checked={selectedStates.indexOf(state.code) > -1} />
                                  <ListItemText sx={{color:`${state.color?.toLowerCase()}`}} primary={state?.description} />
                                  </MenuItem>
                              ))}
                          </Select>
                          </FormControl>
                            <Button 
                            disabled={mutuation.isLoading}
                            onClick={handleItemSave}
                            disableElevation sx={{height:'40px'}}>
                              {
                                article?'Update':'Save'
                              }
                            </Button>
                          </Box>
                              
                              <Box>
                                <Typography>
                                  Serial Definition
                                </Typography>
                                <Divider/>
                                <Table size='small'>
                                  <TableHead>
                                   <TableRow>
                                   <TableCell>Serial Name</TableCell>
                                    <TableCell align='center'>Is Mandatory</TableCell>
                                   </TableRow>
                                  </TableHead>

                                  <TableBody>
                                    <TableRow>
                                      <TableCell>serial 1</TableCell>
                                      <TableCell align='center'>No</TableCell>
                                    </TableRow>
                                    <TableRow>
                                      <TableCell>serial 2</TableCell>
                                      <TableCell align='center'>Yes</TableCell>
                                    </TableRow>
                                  </TableBody>
                                </Table>
                              </Box>
                            </Box>
                        )
                       }
                        {
            openSuccessSnackBar&&(
              <Snackbar anchorOrigin={{
                vertical:'top',
                horizontal:'right'
              }} open={openSuccessSnackBar} autoHideDuration={2000} onClose={handleSuccessSnackBarClose}>
              <Alert onClose={handleSuccessSnackBarClose} severity="success" sx={{ width: '100%' }}>
                Saved Successfully!
              </Alert>
            </Snackbar>
            )
          }
          {
                                notificationSnackbarOpen&&(
                                 <CustomAlert
                                 open={notificationSnackbarOpen}
                                 handleSnackBarClose = {handleNotificationSnackbarClose}
                                 severity={notificationSeverity}
                                 errorMessage={mutuation.error as string}
                                 />
                                )
                               }
                        </Box>
    )
}