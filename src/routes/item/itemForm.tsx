import * as React from 'react'
import { Box, TextField,Autocomplete, Divider,Snackbar,createFilterOptions, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { QueryClient } from '@tanstack/react-query';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import getItemInfo from '../../api/getItemInfo';
import { useQuery,useMutation } from '@tanstack/react-query';
import ItemSkeleton from './itemSkeleton';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme } from '@mui/material/styles';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import saveBasicItemInfo from '../../api/saveItemBasicInfo';
import getItems from '../../api/getItems';
const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(
  props,
  ref,
) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});
const queryClient = new QueryClient()
type formProps = {
    closeForm:()=>void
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
const theme = useTheme()
const {closeForm} = props
const [article,setArticle] = React.useState<
{
  articleCde:string
  articleName:string
  uom:string
  category:string,
  categoryName:string,
  Unit:string,
  taxType:string,
  isActive:boolean
  tax:number
}
| null
>()
const [articleInputValue,setArticleInputValue] = React.useState('')
const handleArticleChange = (e:any,newValue:any)=>{
setArticle({
  articleCde:newValue?.ArticleCode,
  articleName:newValue?.ArticleName,
  uom:newValue?.uom,
  category:newValue?.preference,
  isActive:newValue?.isActive,
  tax:newValue?.tax,
  Unit:newValue?.Unit,
  categoryName:newValue?.PreferenceName,
  taxType:newValue?.TaxType,
 })
}
const [selectedStates,setSelctedStates] = React.useState<string[]>(['OSD000000001'])
const [name,setName] = React.useState<string>(article?.articleName?article.articleName:'')
const [uom,setUom] = React.useState<{
  description:string,
  uomCode:string
}|null>(
  article?.uom&&article?.Unit?
  {
  description:article?.Unit,
  uomCode:article?.uom
  }:null)
const [uomInputValue,setUomInputValue] = React.useState('')
const [tax,setTax] = React.useState<{
  description:string,
  taxCode:number
}|null>(
  article?.tax&&article?.taxType?
  {
    description:article?.taxType,
    taxCode:article?.tax
  }:
  null
)
const [taxInputValue,setTaxInputValue] = React.useState('')
const [category,setCategory] = React.useState<{
  description:string,
  categoryCode:string
}|null>(
  article?.category&&article?.categoryName?
  {
    description:article?.categoryName,
    categoryCode:article?.category
  }:
  null
)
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
const [openErrorSnackBar,setOpenErrorSnackBar] = React.useState(false)
const handleErrorSnackBarClose = ()=>{
  setOpenErrorSnackBar(false)
}
  const {data:itemInfo,isLoading:itemInfoLoading} = useQuery({
    queryKey:['item'],
    queryFn:getItemInfo,
  })
  const {data:items,} = useQuery({
    queryFn:getItems,
    queryKey:['allItems']
})
  const clearFields = ()=>{
 
    setUom({
      uomCode:'',
      description:''
    })
    setUomInputValue('')
    setName(''),
    setCategory({
      description:'',
      categoryCode:''
    })
    setTax({
      description:'',
      taxCode:0,
    })
    setCategoryInputValue('')
    setTaxInputValue('')
    setSelctedStates(['OSD000000001'])
  }
  const mutuation = useMutation({
    mutationFn:saveBasicItemInfo,
    onSuccess:()=>{
      setOpenSuccessSnackBar(true)
      clearFields()
      queryClient.invalidateQueries({queryKey:['item']})
    },
    onError:()=>{
      setOpenErrorSnackBar(true)
    }
  })
  const articleFilterOptions = createFilterOptions({
    stringify: (option:any) => option.ArticleName + option.ArticleCode
  });
  const [code,setCode] = React.useState(Boolean(itemInfo)?itemInfo?.new_article_code:'')

  const handleItemSave = ()=>{
    const itemData = {
      code,
      gslType:1,
      description:name,
      preference:category?.categoryCode,
      uom:uom?.uomCode,
      isActive,
      tax:tax?.taxCode,
      organizationUnit:'OUD000000049',
      remark:'item test',
      objectStateDefinition:selectedStates,
    }
    mutuation.mutate(itemData)
  }
  console.log(Boolean(article?.articleName))
  console.log(article)
    return (
       <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:4}}>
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
                  onChange={handleArticleChange}
                  getOptionLabel={(option:any)=> `${option.ArticleCode}`}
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
                          <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                          <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                          <TextField 
                           defaultValue={itemInfo?.new_article_code}
                           InputProps={{readOnly:true}}
                          // value={code}
                          // onChange={(e)=>setCode(e.target.value)}
                          sx={{flexGrow:1}} placeholder='Code' inputProps={{readOnly:false}}/>
                          <FormControlLabel control={<Checkbox defaultChecked value={isActive} onChange={(e)=>setIsActive(e.target.checked)} />} label="Active" />
                          </Box>
                          <TextField 
                          value={name}
                          onChange={(e)=>setName(e.target.value)}
                          placeholder='item name' label="Name"/>
                          <Autocomplete
                          value={uom}
                          onChange={(event: any, newValue: any) => {
                            setUom({
                              description:newValue?.description,
                              uomCode:newValue?.code
                            });
                          }}
                          inputValue={uomInputValue}
                          onInputChange={(event, newInputValue) => {
                            setUomInputValue(newInputValue);
                          }}
                          options={
                            itemInfo?.lookup_by_type?.filter((obj:any, index:any, self:any) =>
                            index === self.findIndex((t:any) => t.description === obj.description))
                          }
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
                          options={
                            itemInfo?.Preference_by_compand_refer
                            .filter((obj:any, index:any, self:any) =>
                            index === self.findIndex((t:any) => t.description === obj.description))
                          }
                          value={category}
                          onChange={(event: any, newValue: any) => {
                            setCategory({
                              description:newValue?.description,
                              categoryCode:newValue?.code
                            });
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
                          options={itemInfo?.tax_by_catagory}
                          value={tax}
                          onChange={(event: any, newValue: any) => {
                            setTax({
                              description:newValue?.description,
                              taxCode:newValue?.code
                            });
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
                                mutuation.isLoading?'Saving':'Save'
                              }
                            </Button>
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
            openErrorSnackBar&&(
              <Snackbar anchorOrigin={{
                vertical:'top',
                horizontal:'right'
              }} open={openErrorSnackBar} autoHideDuration={2000} onClose={handleErrorSnackBarClose}>
              <Alert onClose={handleErrorSnackBarClose} severity="error" sx={{ width: '100%' }}>
                Saving failed!
              </Alert>
            </Snackbar>
            )
          }
                        </Box>
    )
}