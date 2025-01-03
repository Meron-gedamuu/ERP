import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton,Chip,FormControl,createFilterOptions,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import InputMask from 'react-input-mask';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import getConsigneeInfo from '../../api/consignees/getConsigneeInfo';
import { useQuery,useMutation,QueryClient, useQueryClient } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material'
import saveConsignee from '../../api/consignees/saveConsignee';
import CustomAlert from '../../components/common/alert';
import ItemSkeleton from '../item/itemSkeleton';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import updateConsignee from '../../api/consignees/updateConsignee';
import { DrawerHeader } from '../root';
import { BranchContext } from '../../components/context/branchContext';
// const queryClient = new QueryClient()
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
    // optional doucment id and branch if invalidation of document initialization is wanted
    documentId?:string,
    branch?:string,
    type:6|7,
}
export default function CustomerForm(props:formProps){
const {closeForm,documentId,branch,type} = props
const theme = useTheme()
const queryClient = useQueryClient();
const [tradeName,setTradeName] = React.useState('')
const [tinNumber,setTinNumber] = React.useState('')
const [phoneNumber,setPhoneNumber] = React.useState('')
const [remark,setRemark] = React.useState('')
const [selectedStates,setSelctedStates] = React.useState<string[]>(['OSD000000021'])
const {activeBranch} = React.useContext(BranchContext)
const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
    const {
      target: { value },
    } = event;
    setSelctedStates(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const [tax,setTax] = React.useState<any>(null)
  const [taxInputValue,setTaxInputValue] = React.useState('')
  const {data:consigneeInfo,isLoading:consigneeInfoLoading,refetch} = useQuery(({
    queryKey:['consignee_info',type],
    queryFn:()=>getConsigneeInfo(type)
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
  
  const customerFilterOptions = createFilterOptions({
    stringify: (option:any) => option.name + option.OrganizationCode
  });
  const [code,setCode] = React.useState(consigneeInfo ? consigneeInfo?.new_organization_code:'')
  const [consignee,setConsignee] = React.useState<any>(null)
  const [consigneeInputValue,setConsigneeInputValue] = React.useState('')
  const handleCustomerChange = (e:any,newValue:any)=>{
    if(newValue === null){
      setCode(consigneeInfo?.new_organization_code)
      setTradeName('')
      setTinNumber('')
      setPhoneNumber('')
    }
    setConsignee(newValue)
  }
  const {data:consigneeList} = useQuery({
    queryKey:['consigneeList'],
    queryFn:()=>getConsigneesForDocumentBrowser({
        gslType:type,
      })
})
const mutation = useMutation({
  //networkMode:'always',
  mutationFn: consignee ? updateConsignee:saveConsignee,
  onSuccess:()=>{
    setNotficationSeverity('success')
    clearFields()
    queryClient.invalidateQueries({queryKey:['consignee_info']})
    queryClient.invalidateQueries({queryKey:['consigneeList']})
    if(documentId && branch) {
      queryClient.invalidateQueries({
        predicate:(query)=> query.queryKey[0]==='document_settings' && query.queryKey[1] === documentId && query.queryKey[2] === branch
      })
    }
  },
  onError:()=>{
    setNotficationSeverity('error')
  },
  onSettled:()=>{
      setNotificationSnackbarOpen(true)
  }
})
const handleCustomerSave = ()=>{
  const customerData:any = {
      tradeName,
      brandName:tradeName,
      businessType:'LKUP000000121',
      type,
      preference:'PREFE000001057',
      isActive: true,
      remark,
      organizationUnit:activeBranch,
      tax:tax?.code,
      activitiyDefinition:'AD-000000009',
      orgUnitDef:activeBranch,
      objectStateDefinition:selectedStates,
      user:localStorage.getItem('code'),
      identification:{idNumber:tinNumber} ,
  }
  if(phoneNumber){
    customerData.address = { value:phoneNumber,}
  }
  if(consignee){
    customerData.code = code
  }
  mutation.mutate(customerData)
}
React.useEffect(()=>{
 setCode(consignee?.OrganizationCode as string)
 setTradeName(consignee?.tradeName)
 setTinNumber(consignee?.TIN)
 setPhoneNumber(consignee?.PhoneNumber?consignee?.PhoneNumber:'')
 const selectedTax = consigneeInfo?.tax_by_catagory?.find((tax:any)=>{
  const description = `${tax.description} = ${tax?.amount?.toFixed(2)} %`
  return consignee?.taxTypeDesc === description
 })
 setTax(selectedTax)
 
},[consignee])
    return (
       <>
       <DrawerHeader/>
       {
        consigneeInfoLoading?
        <ItemSkeleton/>:
        <Box sx={{padding:1,width:455}}>

<Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:4}}>
                <Box>
                <Typography>
                  {
                    type === 6 ? 'Customer' : 'Supplier'
                  }
                </Typography>
                </Box>
                <Box sx={{flexGrow:1}}>
                <Autocomplete
                  options={consigneeList?consigneeList:[]}
                  renderInput={(params) => <TextField {...params}
                  label={
                    type === 6 ? 'Customer' : 'Supplier'
                  } 
                   />}
                  value={consignee}
                  inputValue={consigneeInputValue}
                  onInputChange={(event, newInputValue) => {
                    setConsigneeInputValue(newInputValue);
                  }}
                  filterOptions = {customerFilterOptions}
                  onChange={handleCustomerChange}
                  getOptionLabel={(option:any)=> `${option.OrganizationCode}`}
                  renderOption={(props, option, { inputValue })=>{
                    const nameMatches = match(option.name, inputValue, { insideWords: true });
                    const nameParts = parse(option.name, nameMatches);
                    const codeMatches = match(option.OrganizationCode, inputValue, { insideWords: true });
                    const codeParts = parse(option.OrganizationCode, codeMatches);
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
                        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                        <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                        <TextField 
                           defaultValue={consigneeInfo?.new_organization_code}
                          InputProps={{readOnly:true}}
                          value={code}
                          onChange={(e)=>setCode(e.target.value)}
                          sx={{flexGrow:1}} placeholder='Code'/>
                        <FormControlLabel control={<Checkbox defaultChecked />} label="Active" />
                        </Box>
                        <TextField
                        value={tradeName}
                        onChange={(e)=>setTradeName(e.target.value)}
                        placeholder="customer's name" label="Trade Name"/>
                       
                        <Autocomplete
                          options={consigneeInfo?consigneeInfo?.tax_by_catagory:[]}
                          value={tax}
                          onChange={(event: any, newValue: any) => {
                            setTax(newValue);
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
                                      const selectedOne = consigneeInfo?.object_state_dfn_by_type?.find((os:any)=>os.code===value)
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
                               {consigneeInfo?.object_state_dfn_by_type?.map((state:any) => (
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
                            disabled={mutation.isPending}
                            onClick={handleCustomerSave}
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
                                 errorMessage={mutation.error?.message as string}
                                 position={
                                  {
                                    veritcal:'bottom',
                                    horizontal:"center"
                                  }
                                 }
                                 />
                                )
                               }
                        
                        </Box>
       }
       </>
    )
}