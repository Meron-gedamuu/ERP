import * as React from 'react'
import { Box,Tooltip, TextField,Autocomplete,useMediaQuery, Divider,Snackbar,createFilterOptions, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography, Table, TableHead, TableCell, TableBody, TableRow, Grid, Stack, TableContainer, CircularProgress, Fade, Paper } from '@mui/material'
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
import TrapFocus from '@mui/material/Unstable_TrapFocus';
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
  GridCell,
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
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate } from 'react-router-dom';
import getStores from '../../api/Warehouse/store/getStores';
import { BranchContext } from '../../components/context/branchContext';
import { StyledTableCell, StyledTableRow, TableTextField } from '../v/documentPrepareForm';
import { drawerStateContext, drawerWidth } from '../root';
interface InventoryInfo {
  id:string;
  storeCode:string;
  storeName:string;
  balance:string;
  minValue:string;
  maxValue:string;
}
interface SerialRow {
  id:string;
  serialCode:string;
  serialDescription:string;
  isMandatory:boolean;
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

export default function ItemForm(){
  const navigate = useNavigate();
  const [enableSerial,setEnableSerial] = React.useState(false)
  const [enableStockLeve,setEnableStockLevel] = React.useState(false)
  const {data:itemInfo,isLoading:itemInfoLoading,refetch:refetchItemInfo,error} = useQuery({
    queryKey:['item'],
    queryFn:getItemInfo,
  })
const [article,setArticle] = React.useState<any>(null)
const {open:navDrawerOpened} = React.useContext(drawerStateContext)
const [inventoryInfo,setInventoryInfo] = React.useState<InventoryInfo[]>([])
const [serialDefRows,setSerialDefRows] = React.useState<SerialRow[]>(
[  {
  id:randomId(),
  serialCode:serialDefValues[0]?.value,
  serialDescription:serialDefValues[0]?.label,
  isMandatory:false,
}]
)
const {data:itemDetail} = useQuery({
  queryKey:['item_detail',article],
  queryFn:()=>getItemDetail(article?.ArticleCode as string),
  enabled:Boolean(article)
})
const {data:stores} = useQuery({
  queryFn:getStores,
  queryKey:['store'],
})
const theme = useTheme()
const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
const {activeBranch} = React.useContext(BranchContext)
const [validationErrors,setValidationErros] = React.useState<{name:string,errorDescription:string}[]>([])
const [showValidationErrors,setShowValidationErrors] = React.useState(false)
const errorBoxRef = React.useRef<HTMLDivElement|null>(null)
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
  const mutation = useMutation({
    networkMode:'always',
    mutationFn:Boolean(article)?updateItem:saveBasicItemInfo,
    onSuccess:()=>{
      setNotficationSeverity('success')
      clearFields()
      queryClient.invalidateQueries({queryKey:['item','items_for_DB','allItems']})
      refetchItemInfo()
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
      organizationUnit:'OUD000000049',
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
    mutation.mutate(itemData)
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

  },[article])
  React.useEffect(()=>{
    if(itemDetail){
      const providedStates = itemDetail?.object_state?.map((os:any)=>os.objectStateDefinition)
      const providedLifeTime = itemDetail?.life_time?.find((lifeTime:any)=>lifeTime?.value)
      const providedTimeFactor = itemDetail?.life_time?.find((lifeTime:any)=>lifeTime?.factor)
      const providedPrice = itemDetail?.value?.map((v:any)=>v?.priceValue)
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
      if(Array.isArray(initialRows)&&initialRows?.length>0){
        setRows(initialRows)
      }
    }
    
  },[itemDetail])
  React.useEffect(()=>{
    if(Array.isArray(stores) && stores.length>0){
      setInventoryInfo(stores?.map((store:any)=>(
        {
          id:randomId(),
          storeCode:store?.code,
          storeName:store?.description,
          balance:'0',
          minValue:'0',
          maxValue:'0',
        }
      )))
    }
  },[stores])
    return (
       <>
       
       <Box
        sx={{
          display:'flex',
          flexDirection:'column',
        }}
        >
          {
            itemInfoLoading ? (
              
                <Box
                sx={{
                  alignSelf:'center',
                  mt:1,
                }}
                >
                <FadingBalls color='black' />
                </Box>
            ):
            (
              <Box
              sx={{
                display:'flex',
                flexDirection:'column',
                height:`calc(100vh - 140px)`,
                overflowY:'auto',
                
              }}
              >
          <Box 
          sx={
            {display:'flex',
            alignItems:'center',
            justifyContent:'space-between',
            p:1,
            }}>
                <Typography variant="h6" fontWeight={'bold'}>
                  {
                  // mode === 'EDIT' ? `Edit ${documentName}` :
                  // `New ${documentName}`
                  'New Item'
                  }
                </Typography>
                <IconButton
                onClick={()=>{
                  navigate(-1)
                }}
                >
                  <CloseIcon/>
                </IconButton>
        </Box>
         {
          error ? (
            <>
            <Divider/>
              <Box
              sx={{alignSelf:'center',mt:1}}
              >
                <Alert severity="error">
               {error?.toString()}
              </Alert>
              </Box>
            </>
          )
          :
          (
           <>
            <div
            ref={errorBoxRef}
            >
             {
              validationErrors.length>0&&showValidationErrors&&(
                <>
             <Divider/>
          <Box
          
          sx={{
            p:1,
            pl:2,
            background:'#feedee',
            borderRadius:'8px',
            m:1,
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
         <Stack spacing={.5}>
            {
              validationErrors?.map((validationError)=>(
                <Typography key={validationError.name} variant='body2'>
                <strong>&bull;</strong>  {validationError.errorDescription}
              </Typography>
              ))
            }
         </Stack>
         <IconButton
         onClick={()=>{
          setShowValidationErrors(false)
         }}
         >
          <CloseIcon fontSize='small' color='error'/>
         </IconButton>
          </Box>
             </>
              )
             }
            </div>
            <Grid
            container
            spacing={1}
            columnSpacing={4}
            sx={{
              p:2,
              backgroundColor:'#f9f9fb',
              pt:1,
              
            }}
            >
              <Grid
              item
              xs={12}
              sm={7}
              >
               {/* basic info area */}
               <Box
                sx={{
                  display:'flex',
                  flexDirection:'column',
                  gap:1,
                }}
               >
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Code
                    </Typography>
                    <TextField 
                           defaultValue={itemInfo?.new_article_code}
                           InputProps={{readOnly:true}}
                          value={itemCode}
                          onChange={(e)=>setItemCode(e.target.value)}
                          
                          />
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Name
                    </Typography>
                    <TextField 
                           fullWidth
                           value={name}
                           onChange={(e)=>setName(e.target.value)}
                           
                           />
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Unit
                    </Typography>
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
                          renderInput={(params) => <TextField {...params} />}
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
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Category
                    </Typography>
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
                          renderInput={(params) => <TextField {...params}/>}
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
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      State
                    </Typography>
                    <FormControl fullWidth>
                              <Select
                                labelId='statelabel'
                                multiple
                                onChange={handleStateChange}
                                input={<OutlinedInput/>}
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
                </Stack>
               </Box>
              </Grid>
              <Grid
               item
               xs={12}
               sm={5}
              >
                  {/* upload images area */}
                  <Box
                  sx={{
                    border:'2px solid black',
                    p:1,
                    mt:smallScreen ? 0 :4 ,
                  }}
                  >
                  Image upload area
                  </Box>
              </Grid>
            </Grid>
            <Box
            sx={{
              p:1,
            }}
            >
              <Box
             sx={{
              p:1,
              backgroundColor:'#F8F9F9',
              width:'100%',
              borderTopRightRadius:'8px',
              borderTopLeftRadius:'8px'
            }}
            >
          <Typography fontWeight={'bold'} variant="subtitle1">
            Value Information
          </Typography>
            </Box>
              <Grid
              container
              spacing={1}
              sx={{background:'white'}}
              >
               <Grid
               item
               xs={12}
               sm={7}
               >
                 <Box
               sx={{
                display:'flex',
                flexDirection:'column',
                gap:1,
                pl:1,
               }}
               >
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Tax
                    </Typography>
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
                          renderInput={(params) => <TextField {...params}/>}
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
                </Stack>
                <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Price
                    </Typography>
                    <TextField 
                          fullWidth
                           value={price}
                           onChange={(e)=>{
                            const value = e.target.value
                            const sanitizedValue = value.replace(/[^0-9.]/g, '');
                            setPrice(sanitizedValue)
                           }}
                           />
                </Stack>
               </Box>
               </Grid>
              </Grid>
            </Box>
            <Box
            sx={{
              p:1,
              display:'flex',
              flexDirection:'column',
              gap:1,
            }}
            >
              <Box
             sx={{
              p:1,
              backgroundColor:'#F8F9F9',
              width:'100%',
              borderTopRightRadius:'8px',
              borderTopLeftRadius:'8px',
              display:'flex',
              alignItems:'center',
              gap:.5,
            }}
            >
          <Typography fontWeight={'bold'} variant="subtitle1">
            Inventory Information
          </Typography>
            </Box>
             
               <Grid
               container
               spacing={1}
               columnSpacing={4}
                sx={
                  {
                   
                    background:'white'
                  }
                }
                > 
               <Grid
                item
                xs={12}
                sm={7}
                >
                   <TableContainer>
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell
                >
                  Store 
                </StyledTableCell>
                <StyledTableCell
                >
                  Balance
                </StyledTableCell>
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                inventoryInfo?.map((info)=>(
                <StyledTableRow key={info?.id}>
                <StyledTableCell>
                <TableTextField
                  name={`storeName`}
                  sx={{
                    // ml:'41px',
                    mt:.5,
                    flexGrow:1
                  }}
                  defaultValue={info.storeName}
                  InputProps={{readOnly:true}}
                  />
                </StyledTableCell>
              
              
                <StyledTableCell align="center">
                <TableTextField 
                    name={`minValue`}
                    // onChange={(e)=>{
                    //   handleRowChange(info.id,'unitAmnt',e.target.value)
                    // }}
                    value={info?.minValue}
                    type="number"
                    inputProps={{
                      min:0
                    }} 
                    
                     />
                </StyledTableCell>
              </StyledTableRow>
                ))
              }
            </TableBody>
          </Table>
                </TableContainer>
                </Grid>   
                <Grid
               item
               xs={12}
               sm={5}
               >
                <Stack
                spacing={1}
                >
                      <Stack
                spacing={.5}
                >
                   <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                      Cost
                    </Typography>
                   <TextField/>
                </Stack>
               
                </Stack>
               
               </Grid>           
               </Grid>
            </Box>
            <Divider/>
            <Box
            sx={{
              p:1,
              display:'flex',
              flexDirection:'column',
              // gap:1,
            }}
            >
              {/* <Box
             sx={{
              p:1,
              backgroundColor:'#F8F9F9',
              width:'100%',
              borderTopRightRadius:'8px',
              borderTopLeftRadius:'8px'
            }}
            >
          <Typography fontWeight={'bold'} variant="subtitle1">
            Serial Information
          </Typography>
            </Box> */}
             <Stack
             direction={'row'}
             alignItems={'center'}
             >
              <Checkbox 
              size="small"
              onChange={(e)=>setEnableSerial(e.target.checked)}
              value={enableSerial}
              />
              <Typography variant='body2'>
                Add Serial Information for this item
              </Typography>
             </Stack>
              {
                enableSerial && (
                  <Grid
                  container
                  spacing={1}
                  columnSpacing={4}
                   sx={
                     {
                       background:'white',
                       p:1,
                       // width:'80%'
                     }
                   }
                   >
                   <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                   <Stack
                   spacing={1}
                   >
                      <TableContainer>
             <Table size="small">
               <TableHead>
                 <StyledTableRow>
                   <StyledTableCell
                   sx={{width:'50%'}}
                   >
                     Description
                   </StyledTableCell>
                   <StyledTableCell
                   sx={{width:'50%'}}
   
                   >
                     Is Mandatory
                   </StyledTableCell>
                 </StyledTableRow>
               </TableHead>
               <TableBody>
                 {
                   serialDefRows?.map((row)=>(
                   <StyledTableRow key={row?.id}>
                   <StyledTableCell>
                   <Autocomplete
                     sx={{width:'100%'}}
                     options={serialDefValues}
                     renderInput={(params) => <TableTextField {...params}/>}
                     
                     // onChange={(e,newValue:any)=>{
                      
                     // }}
                   
                   />
                   </StyledTableCell>
                   <StyledTableCell >
                     <TableTextField
                     fullWidth
                     select
                     defaultValue={'false'}
                     id="serail_mandatory"
                     >
                     <MenuItem value={'true'}>True</MenuItem>
                     <MenuItem value={'false'}>False</MenuItem>
                     </TableTextField>
                   </StyledTableCell>
                   {/* <TableCell>
                    <Tooltip
                    title={onlyOneItemLeft?"":"Remove"}
                    arrow={false}
                    placement="right-end"
                    >
                    <IconButton
                    onClick={()=>{
                     handleLineItemRemove(row?.id)
                    }}
                    >
                       <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                     </IconButton>
                    </Tooltip>
                   </TableCell> */}
                 </StyledTableRow>
                   ))
                 }
               </TableBody>
             </Table>
                     </TableContainer>   
                     <Button
                     size='small'
                     sx={{
                       display:'flex',
                       alignItems:'center',
                       gap:.5,
                       alignSelf:'flex-end'
                     }}
                     >
                       <AddIcon fontSize='small'/>
                       <Typography
                       variant='body2'
                       >
                         Add
                       </Typography>
                     </Button>
                   </Stack>
                   </Grid>  
                  <Grid
                  item
                  xs={12}
                  sm={6}
                  >
                  
                   <Stack
                  spacing={1}
                  direction={'row'}
                  alignItems={'center'}
                  >
                  <Stack
                   spacing={.5}
                   sx={{width:'100%'}}
                   >
                      <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                         Life time
                       </Typography>
                       <TextField 
                             
                              value={lifeTime}
                              onChange={(e)=>{
                               const value = e.target.value
                               const sanitizedValue = value.replace(/[^0-9.]/g, '');
                               setLifeTime(sanitizedValue)
                              }}
                              />
                   </Stack>
                   <Stack
                   spacing={.5}
                   width={'100%'}
                   >
                      <Typography variant="body2" sx={{textTransform:'capitalize'}}>
                         Time factor
                       </Typography>
                       <FormControl>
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
                   </Stack>
                  </Stack>
                  </Grid>   
                          
                  </Grid>
                )
              }
            </Box>
           </>
          )
         }
              </Box>
            )
          }
        </Box>
        <TrapFocus open disableAutoFocus disableEnforceFocus>
        <Fade appear={false} in={true}>
          <Paper
            role="dialog"
            aria-modal="false"
            aria-label="Cookie banner"
            square
            variant="outlined"
            tabIndex={-1}
            sx={{
              position: 'fixed',
              bottom: 0,
              left: navDrawerOpened?drawerWidth:`calc(${theme.spacing(7)} + 1px)`,
              right: 0,
              m: 0,
              p: 2,
              borderWidth: 0,
              borderTopWidth: 1,
              height:80,
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              gap={2}
            >
              
              <Stack
                gap={2}
                direction={{
                  xs: 'row-reverse',
                  sm: 'row',
                }}
                sx={{
                  flexShrink: 0,
                  alignSelf: { xs: 'flex-end', sm: 'center' },
                }}
              >
                <Button 
                size="small"  variant="contained"
                // onClick={handleVSave}
                sx={{display:'flex',alignItems:'center',gap:.5}}
                >
                  <Typography variant='body2'>
                    {
                      mutation.isLoading?'Saving':'Save'
                    }
                  </Typography>
                  {
                    mutation.isLoading&&(<CircularProgress  size={'1rem'} color='inherit'/>)
                  }
                </Button>
              
                <Button
                sx={{
                  color:'black'
                }}
                variant="text" size="small" 
                onClick={()=>navigate(-1)}
                >
                  Cancel
                </Button>
              </Stack>
             
            </Stack>
          </Paper>
        </Fade>
      </TrapFocus>
            </>
    )
}