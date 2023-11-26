import * as React from 'react'
import { Box,Tooltip, TextField,Autocomplete,useMediaQuery, Divider,Snackbar,createFilterOptions, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography, Table, TableHead, TableCell, TableBody, TableRow, Grid } from '@mui/material'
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
import SaveIcon from '@mui/icons-material/Save';
import {
  GridRowsProp,
  GridRowModesModel,
  GridRowModes,
  DataGrid,
  GridColDef,
  GridToolbarContainer,
  GridActionsCellItem,
  GridEventListener,
  GridRowId,
  GridRowModel,
  GridRowEditStopReasons,
} from '@mui/x-data-grid';
import {
 randomId,
} from '@mui/x-data-grid-generator';
import AddIcon from '@mui/icons-material/Add'
import CancelIcon from '@mui/icons-material/Cancel'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import { serialDefValues,timeFactors } from '../../Utils/itemConstants';
import getItemDetail from '../../api/Warehouse/item/getItemDetail';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import { BranchContext } from '../../components/context/branchContext';
interface EditToolbarProps {
  setRows: (newRows: (oldRows: GridRowsProp) => GridRowsProp) => void;
  setRowModesModel: (
    newModel: (oldModel: GridRowModesModel) => GridRowModesModel,
  ) => void;
}
function EditToolbar(props: EditToolbarProps) {
  const { setRows, setRowModesModel } = props;

  const handleClick = () => {
    const id = randomId();
    setRows((oldRows) => [...oldRows, { id, name: 'LKUP000000718', mandatory: false, isNew: true }]);
    setRowModesModel((oldModel) => ({
      ...oldModel,
      [id]: { mode: GridRowModes.Edit, fieldToFocus: 'name' },
    }));
  };

  return (
    <GridToolbarContainer>
     <Box sx={{display:'flex',alignItems:'center'}}>
      <Typography>
          Batch Control
      </Typography>
     <Tooltip title="New">
     <IconButton
      sx={{ml:40}}
      onClick={handleClick}
      >
      <AddIcon color='primary'/> 
      </IconButton>
     </Tooltip>
     </Box>
     <Divider/>
    </GridToolbarContainer>
  );
}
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
  const activeBranch = localStorage.getItem('branch') as string
  const {data:itemInfo,isLoading:itemInfoLoading,refetch:refetchItemInfo} = useQuery({
    queryKey:['item',activeBranch],
    queryFn:()=>getItemInfo({organizationUnit:activeBranch}),
    enabled:Boolean(activeBranch)
  })
  const {data:items,refetch:refetchItemList} = useQuery({
    queryKey:['allItems',activeBranch],
    queryFn:()=>getItems({branch:activeBranch}),
    enabled:Boolean(activeBranch)

})
const [article,setArticle] = React.useState<any>(null)
const {data:itemDetail} = useQuery({
  queryKey:['item_detail',article],
  queryFn:()=>getItemDetail(article?.ArticleCode as string),
  enabled:Boolean(article)
})
const theme = useTheme()
const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
const [branch,setBranch] = React.useState<any>([])
const [branchInputValue,setBranchInputValue] = React.useState('')
const [articleInputValue,setArticleInputValue] = React.useState('')
const handleArticleChange = (e:any,newValue:any)=>{
if(newValue === null){
  // setArticle(newValue)
  setItemCode(itemInfo?.new_article_code)
  setName('')
  setPrice('')
  setLifeTime('')
  setFactor('')
  setRows([])
}
setArticle(newValue)
}
const [selectedStates,setSelctedStates] = React.useState<string[]>(['OSD000000001'])
// const [code,setCode] = React.useState('')
const [name,setName] = React.useState('')
const [uom,setUom] = React.useState<any>(null)
const [uomInputValue,setUomInputValue] = React.useState('')
const [tax,setTax] = React.useState<any>(null)
const [taxInputValue,setTaxInputValue] = React.useState('')
const [category,setCategory] = React.useState<any>(null)
const [categoryInputValue,setCategoryInputValue] = React.useState('')
const [isActive,setIsActive] = React.useState<boolean>(article?.isActive!==undefined?article.isActive:true)
const [factor,setFactor] = React.useState('')
const handleFactorChange = (e:SelectChangeEvent)=>{
  setFactor(e.target.value as string);
}
const [lifeTime,setLifeTime] = React.useState<string>('')
const [price,setPrice] = React.useState<string>('')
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
    setRows([])
    setLifeTime('')
    setFactor('')
    setPrice('')
  }
  const {data:branches} = useQuery({
    queryKey:['branches'],
    queryFn:()=>getOrganizationDef('LKUP000000491')
  })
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
      setBranch([])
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
  const [itemCode,setItemCode] = React.useState(Boolean(itemInfo)?itemInfo?.new_article_code:'')
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }

  const [rows, setRows] = React.useState<GridRowsProp>([]);
    const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({});
    const handleRowEditStop: GridEventListener<'rowEditStop'> = (params, event) => {
        if (params.reason === GridRowEditStopReasons.rowFocusOut) {
          event.defaultMuiPrevented = true;
        }
      };
      const handleEditClick = (id: GridRowId) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } });
      };
      const handleSaveClick = (id: GridRowId) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View } });
      };
    
      const handleDeleteClick = (id: GridRowId) => () => {
        setRows(rows.filter((row) => row.id !== id));
      };
      const handleCancelClick = (id: GridRowId) => () => {
        setRowModesModel({
          ...rowModesModel,
          [id]: { mode: GridRowModes.View, ignoreModifications: true },
        });
    
        const editedRow = rows.find((row) => row.id === id);
        if (editedRow!.isNew) {
          setRows(rows.filter((row) => row.id !== id));
        }
      };
    
      const processRowUpdate = (newRow: GridRowModel) => {
        const updatedRow = { ...newRow, isNew: false };
        setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
        return updatedRow;
      };
    
      const handleRowModesModelChange = (newRowModesModel: GridRowModesModel) => {
        setRowModesModel(newRowModesModel);
      };
      const columns: GridColDef[] = [
        { 
            field: 'name', 
            headerName: 'Description',
            editable:true,
            type:'singleSelect',
            valueOptions:serialDefValues,
            width:180,
          
        },
        { 
            field: 'mandatory',
            headerName: 'Is Mandatory',
            type:'singleSelect',
            valueOptions:['true','false'],
            editable:true,
            width:180,
            renderCell:(params)=>{
            const {value} = params
            return(
             <>
             {
                value==='true'||value===true?<CheckBoxIcon color='success'/>:<CloseIcon color='error'/>
             }
             </>
            )
            }
        },
        {
            field: 'actions',
            type: 'actions',
            headerName: 'Actions',
            width: 100,
            cellClassName: 'actions',
            getActions: ({ id }) => {
              const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;
      
              if (isInEditMode) {
                return [
                  <GridActionsCellItem
                    icon={<SaveIcon />}
                    label="Save"
                    sx={{
                      color: 'primary.main',
                    }}
                    onClick={handleSaveClick(id)}
                  />,
                  <GridActionsCellItem
                    icon={<CancelIcon />}
                    label="Cancel"
                    className="textPrimary"
                    onClick={handleCancelClick(id)}
                    color="inherit"
                  />,
                ];
              }
      
              return [
                <GridActionsCellItem
                  icon={<EditIcon />}
                  label="Edit"
                  className="textPrimary"
                  onClick={handleEditClick(id)}
                  color="inherit"
                />,
                <GridActionsCellItem
                  icon={<DeleteIcon />}
                  label="Delete"
                  onClick={handleDeleteClick(id)}
                  color="inherit"
                />,
              ];
            }
            },
      ];
  const handleItemSave = ()=>{
    const factorDescription = timeFactors?.find((f)=>f.value === factor)?.label
    let itemData:any = {
      code:itemCode,
      gslType:1,
      description:name,
      preference:category?.code,
      uom:uom?.code,
      isActive,
      tax:tax?.code ,
      organizationUnit:activeBranch,
      branch:branch?.map((b:any)=>(b?.code)),
      remark:'item test',
      objectStateDefinition:selectedStates,
      user:localStorage.getItem('code'),
    }
    if(price){
      itemData.value = {
        value:Number(price),
        isDefault:true,
        currency:'Curr000000001',
        priority:1,
        description:'Default Price',
        remark:'4loop price',
      }
    }
    if(lifeTime&&factor){
      itemData.life_time = {
        description:factorDescription,
        factor,
        value:Number(lifeTime)
      }
    }
    if(rows?.length>0){
      itemData.serial_definition = rows.map((row)=>(
        {
          description:row.name,
          isMandantory:row.mandatory==='true'?true:false
        }
      ))
    }
    mutuation.mutate(itemData)
  }
  React.useEffect(()=>{
    setItemCode(article?.ArticleCode as string)
    setName(article?.ArticleName as string)
    const selectedPreference = itemInfo?.Preference_by_compand_refer?.find((category:any)=>category?.code === article?.preference)
    const selectedUom = itemInfo?.lookup_by_type?.find((uom:any)=>uom.code === article?.uom)
    const selectdTax = itemInfo?.tax_by_catagory?.find((tax:any)=>tax.code === article?.tax)
    setTax(selectdTax)
    setUom(selectedUom)
    setCategory(selectedPreference)

  },[article,itemInfo])
  React.useEffect(()=>{
    if(itemDetail){
      const providedStates = itemDetail?.object_state?.map((os:any)=>os.objectStateDefinition)
      const providedLifeTime = itemDetail?.life_time?.find((lifeTime:any)=>lifeTime?.value)
      const providedTimeFactor = itemDetail?.life_time?.find((lifeTime:any)=>lifeTime?.factor)
      const providedPrice = itemDetail?.value?.map((v:any)=>v?.priceValue)
      const providedBranches = branches?.filter((branch:any)=>itemDetail?.org?.map((o:any)=>o?.organizationUnitDefinition)?.includes(branch?.code))
      const initialRows: GridRowsProp = itemDetail?.serial_definition?.map((sDef:any)=>(
        {
          id:randomId(),
          mandatory:sDef?.isMandantory,
          name:sDef?.description,
        }
      ));
      setPrice(providedPrice)
      if(providedTimeFactor){
        setFactor(providedTimeFactor?.factor)
  
      }
      if(providedLifeTime){
        setLifeTime(providedLifeTime?.value)
      }
      if(providedStates){
        setSelctedStates(providedStates)
      }
      if(providedBranches){
        setBranch(providedBranches)
      }
      if(Array.isArray(initialRows)&&initialRows?.length>0){
        setRows(initialRows)
      }
    }
    
  },[itemDetail])
    return (
       <Box sx={{padding:1}}>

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
               <Box>
               <IconButton onClick={()=>closeForm()}>
                <CloseIcon fontSize='large' />
                </IconButton>
                <Tooltip title="Save">
                <IconButton 
                disabled={mutuation.isLoading}
                  onClick={handleItemSave}
                
                >
                <SaveIcon fontSize='large' color='primary'/>
                </IconButton>
                </Tooltip>
               </Box>
                </Box>
                <Divider/>
                       {
                        itemInfoLoading ?
                        (
                          <ItemSkeleton/>
                        ):
                        (
                          <Box sx={{display:'flex',gap:smallScreen?8:16,mt:3,flexDirection:smallScreen?'column':'row'}}>
                            <Grid container spacing={2}>
                              <Grid item xs={12} sm={6}>
                              <Box sx={{display:"flex",flexDirection:'column',gap:2,}}>
                          <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                          <TextField 
                           defaultValue={itemInfo?.new_article_code}
                           InputProps={{readOnly:true}}
                          value={itemCode}
                          onChange={(e)=>setItemCode(e.target.value)}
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
                         
                           value={price}
                           onChange={(e)=>{
                            const value = e.target.value
                            const sanitizedValue = value.replace(/[^0-9.]/g, '');
                            setPrice(sanitizedValue)
                           }}
                           label={"Price"}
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
                          <Autocomplete
                            multiple
                            value={branch}
                              onChange={(event: any, newValue: any) => {
                              setBranch(newValue);
                            }}
                          inputValue={branchInputValue}
                          onInputChange={(event, newInputValue) => {
                              setBranchInputValue(newInputValue);
                            }}
                          options={branches?branches:[]}
                          getOptionLabel={(option:any)=>option?.description}
                          renderInput={(params) => <TextField {...params} label="Branch" size='medium' />}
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
                          <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                          <TextField 
                          fullWidth
                         
                           value={lifeTime}
                           onChange={(e)=>{
                            const value = e.target.value
                            const sanitizedValue = value.replace(/[^0-9.]/g, '');
                            setLifeTime(sanitizedValue)
                           }}
                           label={"Life Time"}
                           />
                              <FormControl fullWidth>
                              <InputLabel id="factorlabel">Time Factor</InputLabel>
                              <Select
                                labelId='factorlabel'
                                
                                onChange={handleFactorChange}
                                input={<OutlinedInput label="Time Factor" />}
                                 MenuProps={MenuProps}
                                 value={factor}
                          >
                               {
                               timeFactors.map((factor) => (
                                  <MenuItem key={factor.value} value={factor.value}>
                                    {
                                      factor.label
                                    }
                                  </MenuItem>
                              ))}
                          </Select>
                          </FormControl>
                            </Box>
                            {/* <Button 
                            disabled={mutuation.isLoading}
                            onClick={handleItemSave}
                            disableElevation sx={{height:'40px'}}>
                              {
                                article?'Update':'Save'
                              }
                            </Button> */}
                          </Box>
                              </Grid>
                              
                              <Grid item xs={12} sm={6}>
                              <Box
        sx={{
          height: '100%',
        //   width: 400,
          '& .actions': {
            color: 'text.secondary',
          },
          '& .textPrimary': {
            color: 'text.primary',
          },
        }}
      >
        <DataGrid
          hideFooter
          rows={rows}
          columns={columns}
          editMode="row"
          rowModesModel={rowModesModel}
          onRowModesModelChange={handleRowModesModelChange}
          onRowEditStop={handleRowEditStop}
          processRowUpdate={processRowUpdate}
          slots={{
            toolbar: EditToolbar,
          }}
          slotProps={{
            toolbar: { setRows, setRowModesModel },
          }}
        />
      </Box>
                              </Grid>
                            </Grid>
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