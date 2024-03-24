import * as React from 'react'
import { Box,Tooltip, TextField,Autocomplete,useMediaQuery, Divider,Snackbar,createFilterOptions, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography, Table, TableHead, TableCell, TableBody, TableRow, Grid, Stack, TableContainer, CircularProgress, Fade, Paper } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { QueryClient } from '@tanstack/react-query';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import getItemInfo from '../../api/Warehouse/item/getItemInfo';
import { useQuery,useMutation } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme } from '@mui/material/styles';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import saveBasicItemInfo from '../../api/Warehouse/item/saveItemBasicInfo';
import getItems from '../../api/Warehouse/item/getItems';
import CustomAlert from '../../components/common/alert';
import updateItem from '../../api/Warehouse/item/updateItem';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import DeleteIcon from '@mui/icons-material/DeleteOutlineOutlined'
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';

import {
 randomId,
} from '@mui/x-data-grid-generator';
import AddIcon from '@mui/icons-material/Add'
import { serialDefValues,timeFactors } from '../../Utils/itemConstants';
import getItemDetail from '../../api/Warehouse/item/getItemDetail';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate } from 'react-router-dom';
import getStores from '../../api/Warehouse/store/getStores';
import { BranchContext } from '../../components/context/branchContext';
import { StyledTableCell, StyledTableRow, TableTextField } from '../v/documentPrepareForm';
import { drawerStateContext, drawerWidth } from '../root';
import { useDropzone } from "react-dropzone";
interface InventoryInfo {
  id:string;
  storeCode:string;
  storeName:string;
  balance:string;
}
interface StockLeveRow {
  id:string;
  storeCode:string;
  storeName:string;
  minValue:string;
  maxValue:string;
  eoq:string;
  leadTime:string;
}
interface SerialRow {
  id:string;
  serialCode:string;
  serialDescription:string;
  isMandatory:'true'|'false';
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
  const [enableStockLevel,setEnableStockLevel] = React.useState(false)
  const {data:itemInfo,isLoading:itemInfoLoading,refetch:refetchItemInfo,error} = useQuery({
    queryKey:['item'],
    queryFn:getItemInfo,
  })
const {open:navDrawerOpened} = React.useContext(drawerStateContext)
const [inventoryInfo,setInventoryInfo] = React.useState<InventoryInfo[]>([])
const handleInventoryInfoRowChange = (rowId:string,name:string,value:string)=>{
  const rowsCopy = [...inventoryInfo]
  const rowIndexToUpdate = inventoryInfo?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = inventoryInfo?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
   updatedRow = {...rowToUpdate,[name]:value}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setInventoryInfo(rowsCopy)
  }
 }
const [stockLevelRow,setStockLevelRow] = React.useState<StockLeveRow[]>([])
const handleStockLevelRowChange = (rowId:string,name:string,value:string)=>{
  const rowsCopy = [...stockLevelRow]
  const rowIndexToUpdate = stockLevelRow?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = stockLevelRow?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
   updatedRow = {...rowToUpdate,[name]:value}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setStockLevelRow(rowsCopy)
  }
 }
const [serialDefRows,setSerialDefRows] = React.useState<SerialRow[]>(
[  {
  id:randomId(),
  serialCode:'',
  serialDescription:'',
  isMandatory:'false',
}]
)

const [serialDefinitionValue,setSerialDefinitionValue] = React.useState<any>(null)
const [serialDefinitionInputValue,setSerialDefinitionInputValue] = React.useState('')
const onlyOneItemLeft = serialDefRows?.length === 1
const handleSerialDefRowRemove = (id:string)=>{
if(onlyOneItemLeft){
  return;
}
setSerialDefRows(serialDefRows.filter((row:any)=>row.id !== id))
}
const handleSerialDefAdd = ()=>{
  setSerialDefRows([...serialDefRows,{
    id:randomId(),
    serialCode:'',
    serialDescription:'',
    isMandatory:'false',
  }])
  setSerialDefinitionValue(null)
  setSerialDefinitionInputValue('')
}
const handleSerialRowChange = (rowId:string,name:string,value:string)=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
   updatedRow = {...rowToUpdate,[name]:value}
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
  }
 }
 const setSerialDefDetail = (rowId:string,...rowDetails:{[key:string]:any}[])=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = rowToUpdate
  if(rowIndexToUpdate !== -1 && rowToUpdate){
    for (const detail of rowDetails){
      updatedRow = {...updatedRow,[detail.name]:detail.value}
    }
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
  }
 }
 const resetSerialDefRows = (rowId:string,)=>{
  const rowsCopy = [...serialDefRows]
  const rowIndexToUpdate = serialDefRows?.findIndex((row)=>row?.id === rowId)
  const rowToUpdate = serialDefRows?.find((row)=>row?.id === rowId)
  let updatedRow:any = {}
  if(rowIndexToUpdate !== -1 && rowToUpdate){
     updatedRow = {
      ...rowToUpdate,
      serialCode:'',
      serialDescription:'',
      isMandatory:'false',
    }
   rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
   setSerialDefRows(rowsCopy)
   setSerialDefinitionValue(null)
   setSerialDefinitionInputValue('')
  }
 }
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
    // setRows([])
    setLifeTime('')
    setFactor('')
    setPrice('')
  }
  const mutation = useMutation({
    networkMode:'always',
    // mutationFn:Boolean(article)?updateItem:saveBasicItemInfo,
    mutationFn:saveBasicItemInfo,
    onSuccess:()=>{
      setNotficationSeverity('success')
      clearFields()
      queryClient.invalidateQueries({queryKey:['item','items_for_DB','allItems']})
      refetchItemInfo()
      setSerialDefRows(
        [{
        id:randomId(),
        serialCode:'',
        serialDescription:'',
        isMandatory:'false',
      }]
      )
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
      setNotificationSnackbarOpen(true)
    }
  })
 
  const [itemCode,setItemCode] = React.useState('')
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }

    // image upload
    const [selectedImages, setSelectedImages] = React.useState<any>([]);
    const [activeImage,setActiveImage] = React.useState(-1)
    const [primaryImage,setPrimaryImage] =React.useState(-1)
    const openImages = (acceptedImages:any) => {
      const newFiles = acceptedImages.map((file:any,index:number) => {
        return {
          file,
          preview: URL.createObjectURL(file),
        };
      });
      setSelectedImages((prevFiles:any) => [...prevFiles, ...newFiles]);
      setActiveImage(0)
      setPrimaryImage(0)
    };
    // remove selected images
    const removeImage = (index:number) => {
      const updatedFiles = [...selectedImages];
      updatedFiles.splice(index, 1);
      setSelectedImages(updatedFiles);
      if(index !==0){
        setActiveImage(index-1)
      }
      if(index===primaryImage){
        setPrimaryImage(0)
      }
    };
     //preview images on Drop
     const onDrop = (acceptedFiles:any) => {
      openImages(acceptedFiles);
    };
     //image dropzone initialization
     const { getRootProps, getInputProps,open} = useDropzone({
      onDrop,
      accept:{
        "image/*":[".png", ".gif", ".jpeg", ".jpg",".svg"],
      },
      noClick:selectedImages?.length>0,
      noKeyboard:selectedImages?.length>0,
    })
  const handleItemSave = ()=>{
    const factorDescription = timeFactors?.find((f)=>f.value === factor)?.label
    const selectedSerialDefValues = serialDefRows?.filter((serialDefRow) => Boolean(serialDefRow?.serialCode))
    let itemData:any = {
      code:itemCode,
      gslType:1,
      description:name,
      preference:category?.code,
      uom:uom?.code,
      isActive:true,
      tax:tax?.code ,
      organizationUnit:'OUD000000049',
      remark:'item test',
      objectStateDefinition:selectedStates,
      user:localStorage.getItem('code'),
      // branch:activeBranch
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
    if(selectedSerialDefValues?.length > 0){
      itemData.serial_definition = selectedSerialDefValues.map((row)=>(
        {
          description:row.serialCode,
          isMandantory:row.isMandatory === 'true'?true:false
        }
      ))
    }
    mutation.mutate(itemData)
  }
 
  // React.useEffect(()=>{
  //   if(itemDetail){
  //     const providedStates = itemDetail?.object_state?.map((os:any)=>os.objectStateDefinition)
  //     const providedLifeTime = itemDetail?.life_time?.find((lifeTime:any)=>lifeTime?.value)
  //     const providedTimeFactor = itemDetail?.life_time?.find((lifeTime:any)=>lifeTime?.factor)
  //     const providedPrice = itemDetail?.value?.map((v:any)=>v?.priceValue)
  //     const initialRows: GridRowsProp = itemDetail?.serial_definition?.map((sDef:any)=>(
  //       {
  //         id:randomId(),
  //         mandatory:sDef?.isMandantory,
  //         name:sDef?.description,
  //       }
  //     ));
  //     setPrice(providedPrice)
  //     if(providedTimeFactor){
  //       setFactor(providedTimeFactor?.factor)
  
  //     }
  //     if(providedLifeTime){
  //       setLifeTime(providedLifeTime?.value)
  //     }
  //     if(providedStates){
  //       setSelctedStates(providedStates)
  //     }
  //     if(Array.isArray(initialRows)&&initialRows?.length>0){
  //     }
  //   }
    
  // },[itemDetail])

  React.useEffect(()=>{
    if(Array.isArray(stores) && stores.length>0){
      setInventoryInfo(stores?.map((store:any)=>(
        {
          id:randomId(),
          storeCode:store?.code,
          storeName:store?.description,
          balance:'0',
        }
      )))
      setStockLevelRow(stores?.map((store:any)=>(
        {
          id:randomId(),
          storeCode:store?.code,
          storeName:store?.description,
          minValue:'0',
          maxValue:'0',
          eoq:'0',
          leadTime:'0',
        }
      )))
    }
  },[stores])
  React.useEffect(()=>{
  const providedCode = itemInfo?.new_article_code
  setItemCode(providedCode)
  },[itemInfo])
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
            columnSpacing={8}
            sx={{
              p:2,
              backgroundColor:'#f9f9fb',
              pt:1,
              
            }}
            >
              <Grid
              item
              xs={12}
              sm={6}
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
               sm={4}
              >
                  {/* upload images area */}
             <Stack
             spacing={1}
             >
            {
              (selectedImages?.length > 0 && activeImage !== -1) ?
              (
                <div
                style={{
                  height:180,
                  width:190,
                  display:'flex',
                  flexDirection:'column',
                  border:'1px solid black',
                  position:'relative'
                }}
                >
                  <img
                  src={selectedImages[activeImage]?.preview}
                  width={'100%'}
                  height={100}
                  style={{objectFit:'contain',marginTop:'32px'}}
                  />
                 
                    
                  {
                    activeImage === primaryImage ? (
                      <Typography
                      variant='caption'
                      sx={{
                        position:'absolute',
                        left:.5,
                        bottom:.5,
                        p:1,
                        color:theme.palette.primary.main
                      }}
                      >
                      Primary
                      </Typography>
                    ):
                    (
                      <Typography
                     variant='caption'
                     sx={{
                      position:'absolute',
                      left:.5,
                      bottom:.5,
                      p:1,
                      color:'blue',
                      cursor:'pointer'
                    }}
                    onClick={()=>setPrimaryImage(activeImage)}
                      >
                        Mark as primary
                      </Typography>
                    )
                   }
                     <IconButton 
                  size='small'
                  sx={{
                    position:'absolute',
                    right:.5,
                    bottom:.5,
                    p:1,
                  }}
                  onClick={()=>removeImage(activeImage)}
                  >
                    <DeleteIcon fontSize='small' sx={{fontSize:'1rem'}}/>
                  </IconButton>
                  {/* </Stack>  */}
                
                </div>
              )
              :
              (
                <div 
                {...getRootProps({className: 'dropzone'})}
               style={{
                display:'flex',
                flexDirection:'column', 
                border:'1px solid black',
                padding:'8px',
                cursor:'pointer',
                height:180,
                width:190
                }}>
              <div 
              style={{alignSelf:'center',marginTop:'32px'}}
              >
              <input {...getInputProps()} />
              
              <Box
              sx={{
                display:'flex',
                flexDirection:'column',
                gap:1,
              }}
              >
                <img style={{alignSelf:'center'}} width={30} src="/fallbackPic.svg"/>
                <Stack>
                  <Typography variant='body2'>Drag Or Select Images</Typography>
                </Stack>
              </Box>
              </div>
                  </div>
              )
            }
      {
          selectedImages?.length>0&&(
            <Stack 
            direction={'row'}
            sx={{overflowX:'auto'}} 
            spacing={1}
            alignItems={'center'}
            >
            {
              selectedImages?.map((selecteImage:any,index:number)=>(
                <Box
            sx={{
              
              position:'relative',
              border:index === activeImage ? `1px solid ${theme.palette.primary.main}` : '',
              borderRadius:1,
              p:.5,
              cursor:"pointer",
            }}
            onClick={()=>setActiveImage(index)}
            >
              <img src={selecteImage.preview} width={40} height={20} style={{objectFit:'contain'}}/>
            </Box>
              ))
            }
            <IconButton
            size='small'
            onClick={open}
            >
              <AddIcon
              // fontSize='small'
              />
            </IconButton>
            </Stack>
          )
         }
             </Stack>
              </Grid>
              <Grid
               item
               xs={12}
               sm={2}
              >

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
                    name={`balance`}
                    onChange={(e)=>{
                      handleInventoryInfoRowChange(info.id,'balance',e.target.value)
                    }}
                    value={info?.balance}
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
              gap:1,
            }}
            >
              <Stack
             direction={'row'}
             alignItems={'center'}
             >
              <Checkbox 
              size="small"
              onChange={(e)=>setEnableStockLevel(e.target.checked)}
              value={enableSerial}
              />
              <Typography variant='body2'>
                Set Stock levels for this item
              </Typography>
             </Stack>
              {
                enableStockLevel && (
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
                   sm={8}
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
                     Min Value
                   </StyledTableCell>
                   <StyledTableCell
                   >
                     Max Value
                   </StyledTableCell>
                   <StyledTableCell
                   >
                     EOQ
                   </StyledTableCell>
                   <StyledTableCell
                   >
                     Lead time
                   </StyledTableCell>
                 </StyledTableRow>
               </TableHead>
               <TableBody>
                 {
                   stockLevelRow?.map((stockLevel)=>(
                   <StyledTableRow key={stockLevel?.id}>
                   <StyledTableCell>
                   <TableTextField
                     name={`storeName`}
                     sx={{
                       // ml:'41px',
                       mt:.5,
                       flexGrow:1
                     }}
                     defaultValue={stockLevel.storeName}
                     InputProps={{readOnly:true}}
                     />
                   </StyledTableCell>
                 
                 
                   <StyledTableCell align="center">
                   <TableTextField 
                       name={`minValue`}
                       onChange={(e)=>{
                         handleStockLevelRowChange(stockLevel.id,'minValue',e.target.value)
                       }}
                       value={stockLevel?.minValue}
                       type="number"
                       inputProps={{
                         min:0
                       }} 
                       
                        />
                   </StyledTableCell>
                   <StyledTableCell align="center">
                   <TableTextField 
                       name={`maxValue`}
                       onChange={(e)=>{
                        handleStockLevelRowChange(stockLevel.id,'maxValue',e.target.value)
                      }}
                       value={stockLevel?.maxValue}
                       type="number"
                       inputProps={{
                         min:0
                       }} 
                       
                        />
                   </StyledTableCell>
                   <StyledTableCell align="center">
                   <TableTextField 
                       name={`eoq`}
                       onChange={(e)=>{
                        handleStockLevelRowChange(stockLevel.id,'eoq',e.target.value)
                      }}
                       value={stockLevel?.eoq}
                       type="number"
                       inputProps={{
                         min:0
                       }} 
                       
                        />
                   </StyledTableCell>
                   <StyledTableCell align="center">
                   <TableTextField 
                       name={`leadTime`}
                       onChange={(e)=>{
                        handleStockLevelRowChange(stockLevel.id,'leadTime',e.target.value)
                      }}
                       value={stockLevel?.leadTime}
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
                       
                  </Grid>
                )
              }
            </Box>
            <Box
            sx={{
              p:1,
              display:'flex',
              flexDirection:'column',
              
            }}
            >
           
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
                   <TableCell/>
                 </StyledTableRow>
               </TableHead>
               <TableBody>
                 {
                   serialDefRows?.map((row)=>(
                   <StyledTableRow key={row?.id}>
                   <StyledTableCell>
                     {
                      row?.serialCode ? 
                        ( 
                          <TextField
                          name={`serialDescription`}
                          sx={{
                            // ml:'41px',
                            mt:.5,
                            // flexGrow:1
                          }}
                          defaultValue={row.serialDescription}
                          InputProps={{readOnly:true}}
                          />
                        ):
                        (
                          <Autocomplete
                          sx={{width:'100%'}}
                          options={serialDefValues}
                          renderInput={(params) => <TableTextField {...params} placeholder="click here to select serial types"/>}
                          value={serialDefinitionValue}
                          inputValue={serialDefinitionInputValue}
                          isOptionEqualToValue={(option,value)=>option?.value === value?.value}
                          onInputChange={(event, newInputValue) => {
                           setSerialDefinitionInputValue(newInputValue);
                         }}
                          onChange={(e,newValue:any)=>{
                          setSerialDefinitionValue({...newValue,rowId:row.id})
                          setSerialDefDetail(
                           row?.id,
                           {
                            name:'serialCode', 
                            value:newValue?.value,
                           },
                           {
                            name:'serialDescription',
                            value:newValue?.label,
                           }
                          )
                          }}
                        />
                        )
                     }
                   </StyledTableCell>
                   <StyledTableCell >
                     <TableTextField
                     name='isMandatory'
                     fullWidth
                     select
                     defaultValue={'false'}
                     id="serail_mandatory"
                     onChange ={(e)=>{
                      handleInventoryInfoRowChange(row.id,'isMandatory',e.target.value)
                    }}
                     >
                     <MenuItem value={'true'}>True</MenuItem>
                     <MenuItem value={'false'}>False</MenuItem>
                     </TableTextField>
                   </StyledTableCell>
                   <TableCell>
                   <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                    <Tooltip
                    title={onlyOneItemLeft?"":"Remove"}
                    arrow={false}
                    placement="right-end"
                    >
                    <IconButton
                    onClick={()=>{
                     handleSerialDefRowRemove(row?.id)
                    }}
                    >
                       <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                     </IconButton>
                    </Tooltip>
                    <Tooltip
                    title={"Clear"}
                    arrow={false}
                    placement="right-end"
                    >
                    <IconButton
                    onClick={()=>{
                     resetSerialDefRows(row?.id)
                    }}
                    >
                       <HighlightOffOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                     </IconButton>
                    </Tooltip>
                    </Stack>
                   </TableCell>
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
                     onClick={handleSerialDefAdd}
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
                size="small"  
                variant="contained"
                onClick={handleItemSave}
                sx={{display:'flex',alignItems:'center',gap:.5}}
                >
                  <Typography variant='body2'>
                    {
                      mutation.isLoading?'Saving':'Save'
                    }
                  </Typography>
                  {
                    mutation.isLoading && (<CircularProgress  size={'1rem'} color='inherit'/>)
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
      { 
         notificationSnackbarOpen&&(
          <CustomAlert
          open={notificationSnackbarOpen}
          handleSnackBarClose = {handleNotificationSnackbarClose}
          severity={notificationSeverity}
          errorMessage={mutation.error as string}
          />
         ) 
      }
        </>
    )
}