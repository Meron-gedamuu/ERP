import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton,Chip,FormControl,InputLabel,OutlinedInput,MenuItem,ListItemText } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import InputMask from 'react-input-mask';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import getConsigneeInfo from '../../api/consignees/getConsigneeInfo';
import { useQuery,useMutation,QueryClient } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material'
import saveConsignee from '../../api/consignees/saveConsignee';
import CustomAlert from '../../components/common/alert';
import ItemSkeleton from '../item/itemSkeleton';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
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
type formProps = {
    closeForm:()=>void,
    refetchData?:any,
}
export default function SupplierForm(props:formProps){
const {closeForm,refetchData} = props
const theme = useTheme()
const [tradeName,setTradeName] = React.useState('')
const [tinNumber,setTinNumber] = React.useState('')
const [phoneNumber,setPhoneNumber] = React.useState('')
const [remark,setRemark] = React.useState('')
const [selectedStates,setSelctedStates] = React.useState<string[]>(['OSD000000022'])
const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
    const {
      target: { value },
    } = event;
    setSelctedStates(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const [tax,setTax] = React.useState<{
    description:string,
    taxCode:number
  }|null>(null)
  const [taxInputValue,setTaxInputValue] = React.useState('')
  const consigneeType = 7
  const {data:supplierInfo,isLoading:supplierInfoLoading,refetch} = useQuery(({
    queryKey:['supplier_info',consigneeType],
    queryFn:()=>getConsigneeInfo(consigneeType)
  }))
 const clearFields = ()=>{
    setTax(null)
    setTaxInputValue('')
    setTinNumber('')
    setPhoneNumber('')
    setTradeName('')
    setRemark('')
 }
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const mutation = useMutation({
    mutationFn:saveConsignee,
    onSuccess:()=>{
      setNotficationSeverity('success')
      clearFields()
      queryClient.invalidateQueries({queryKey:['supplier_info','supplierssForDb']})
      refetch()
      refetchData()
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
        setNotificationSnackbarOpen(true)
    }
  })
  const handleSupplierSave = ()=>{
    let supplierData:any = {
        tradeName,
        brandName:tradeName,
        businessType:'LKUP000000121',
        type: 7,
        preference:'PREFE000001057',
        isActive: true,
        remark,
        organizationUnit:'OUD000000049',
        activitiyDefinition:'AD-000000009',
        tax:tax?.taxCode,
        objectStateDefinition:selectedStates,
        user:localStorage.getItem('code'),
        identification:{idNumber:tinNumber} , 
    }
    if(phoneNumber) {
      supplierData.address = {
        value:phoneNumber,
      }
    }
    mutation.mutate(supplierData)
  }
    return (
       <>
       {
        supplierInfoLoading?
        <ItemSkeleton/>:
        <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center'}}>
                <h3 style={{fontWeight:'bold',flexGrow:1}}>Supplier</h3>
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
                </Box>
                <Divider/>
                        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                        <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                        <TextField 
                           defaultValue={supplierInfo?.new_organization_code}
                           InputProps={{readOnly:true}}
                          // value={code}
                          // onChange={(e)=>setCode(e.target.value)}
                          sx={{flexGrow:1}} placeholder='Code'/>
                        <FormControlLabel control={<Checkbox defaultChecked />} label="Active" />
                        </Box>
                        <TextField
                        value={tradeName}
                        onChange={(e)=>setTradeName(e.target.value)}
                        placeholder="supplier's name" label="Trade Name"/>
                       
                        <Autocomplete
                          options={ supplierInfo?supplierInfo?.tax_by_catagory:[]}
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
                        <InputMask mask="9999999999" value={tinNumber} onChange={(e)=>setTinNumber(e.target.value)}>
                            <TextField label="Tin Number"/>
                        </InputMask>
                        <InputMask mask="(+251) 999999999" value={phoneNumber} onChange={(e)=>setPhoneNumber(e.target.value)}>
                            <TextField label="Phone Number"/>
                        </InputMask>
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
                                      const selectedOne = supplierInfo?.object_state_dfn_by_type?.find((os:any)=>os.code===value)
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
                               {supplierInfo?.object_state_dfn_by_type?.map((state:any) => (
                                  <MenuItem key={state.code} value={state.code}>
                                 <Checkbox checked={selectedStates.indexOf(state.code) > -1} />
                                  <ListItemText sx={{color:`${state.color?.toLowerCase()}`}} primary={state?.description} />
                                  </MenuItem>
                              ))}
                          </Select>
                          </FormControl>
                          <TextField
                             value={remark}
                             onChange={(e)=>setRemark(e.target.value)}
                             placeholder="remark" label="Remark"/>
                          <Button
                            disabled={mutation.isLoading}
                            onClick={handleSupplierSave}
                            disableElevation sx={{height:'40px'}}>
                            Save
                          </Button>
                        </Box>
                        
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
                        
                        </Box>
       }
       </>
    )
}