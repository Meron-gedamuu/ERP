import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton,Chip,FormControl,createFilterOptions,InputLabel,OutlinedInput,MenuItem,ListItemText, Typography, Stack, Fade, Paper, CircularProgress, Grid, Tabs, Tab, List, ListItemButton, ListItemIcon } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import InputMask from 'react-input-mask';
import CloseIcon from '@mui/icons-material/Close';
import Select, {SelectChangeEvent} from '@mui/material/Select'
import getConsigneeInfo from '../../api/consignees/getConsigneeInfo';
import { useQuery,useMutation, useQueryClient } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import {useTheme} from '@mui/material'
import saveConsignee from '../../api/consignees/saveConsignee';
import updateConsignee from '../../api/consignees/updateConsignee';
import {drawerStateContext, drawerWidth } from '../root';
import { BranchContext } from '../../components/context/branchContext';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate } from 'react-router-dom';
import { Alert } from '../item/itemForm';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import getLookups from '../../api/common/getLookups';
import toast,{Toaster} from 'react-hot-toast';
import { Add } from '@mui/icons-material';
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
interface IAddress {
  description:string,
  preference:string,
  value:string,
}
function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{pt:2,}}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}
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
    closeForm?:()=>void,
    // optional doucment id and branch if invalidation of document initialization is wanted
    documentId?:string,
    branch?:string,
    type:6|7,
    mode?:'EDIT'|'CREATE',
}
export default function ConsigneeForm(props:formProps){
const {closeForm,documentId,branch,type,mode} = props
const navigate = useNavigate()
const theme = useTheme();
const queryClient = useQueryClient();
const [tradeName,setTradeName] = React.useState('')
const [tinNumber,setTinNumber] = React.useState('')
// const [phoneNumber,setPhoneNumber] = React.useState('')
const [address,setAddress] = React.useState<IAddress[]>([])
const [selectedRelation,setSelectedRelation] = React.useState<{
   code:string,
   type:string,
   reference:number,
}>({
  code:'',
  type:'',
  reference:0
})
const [openRelationForm,setOpenRelatioForm] = React.useState(false)
const [remark,setRemark] = React.useState('')
const [selectedStates,setSelctedStates] = React.useState<string[]>(['OSD000000021'])
const {activeBranch} = React.useContext(BranchContext)
const {open:navDrawerOpened} = React.useContext(drawerStateContext)
 const [tabValue, setTabValue] = React.useState(0);
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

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
  const {data:consigneeInfo,isLoading:consigneeInfoLoading,refetch,error} = useQuery(({
    queryKey:['consignee_info',type],
    queryFn:()=>getConsigneeInfo(type)
  }))
const [creditLimit,setCreditLimit] = React.useState('')
const [limitFactor,setLimitFactor] = React.useState('0')

 const clearFields = ()=>{
    setTax(null)
    setTaxInputValue('')
    setTinNumber('')
    setAddress([])
    setTradeName('')
    setRemark('')
    setCreditLimit('')
    setLimitFactor('0')
 }
  const [hoveredRelation,setHoveredRelation] = React.useState('')
  const [code,setCode] = React.useState(consigneeInfo ? consigneeInfo?.new_organization_code:'')
  const {data:relationTypeList,isFetching:relationTypeFetching} = useQuery({
    queryKey:['relation_type_list',tabValue],
    queryFn:()=>getLookups('Organization Relation Type','CoMP000000004'),
    enabled:tabValue === 2
})
const handleAddressChange = (preference:string,value:string)=>{
    const addressDetail = address?.find((address)=>address?.preference === preference)
    const addressIndex = address?.findIndex((address)=>address?.preference === preference)
     if(addressDetail){
      const copy = [...address]
      copy.splice(addressIndex,1,{...addressDetail,value})
      setAddress(copy);
     }
}
const mutation = useMutation({
  //networkMode:'always',
  mutationFn: mode === 'EDIT' ? updateConsignee:saveConsignee,
  onSuccess:()=>{
    toast.success('Saved Successfully')
    clearFields()
    queryClient.invalidateQueries({queryKey:['consignee_info']})
    queryClient.invalidateQueries({queryKey:['consigneeList']})
    if(documentId && branch) {
      queryClient.invalidateQueries({
        predicate:(query)=> query.queryKey[0]==='document_settings' && query.queryKey[1] === documentId && query.queryKey[2] === branch
      })
    }
  },
  onError:(error)=>{
    toast.error(`Something went wrong: ${error?.message}`)
  },
})
const handleCustomerSave = ()=>{
   if(mutation.isPending){
    return;
  }
  const consigneeData:any = {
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
  if(address.length > 0){
    const addressWithValue = address?.filter((address)=>address?.value)
    if(addressWithValue.length > 0){
      consigneeData.address = addressWithValue.map((address)=>(
        {
          preference:address.preference,
          value:address.value,
        }
      ))
    }
  }
 
   if(creditLimit){
    consigneeData.transactionLimit = {"limitFactor":limitFactor ? Number(limitFactor) : 0,"value":Number(creditLimit)}
  }
  mutation.mutate(consigneeData)
}
React.useEffect(()=>{
  if(Array.isArray(consigneeInfo?.address_map) && consigneeInfo?.address_map.length > 0){
    const addressList = consigneeInfo?.address_map.map((address:any)=>({
      description:address?.description,
      preference:address?.prefrrence,
      value:''
    }))
    setAddress(addressList)
  }
},[consigneeInfo])
    return (
    <>
     <Stack>
      <Box
         sx={{
          display:'flex',
          flexDirection:'column',
          mx:1,
        }}
      >
        {
          consigneeInfoLoading ? (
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
                height:`calc(100vh - 124px)`,
                overflowY:'auto',
              }}
            >
               <Box 
              sx={
                {
                display:'flex',
                alignItems:'center',
                justifyContent:'space-between',
                p:1,
                }}>
                    <Typography>
                      {
                    
                      mode ==='EDIT' ?  `Edit ${type === 6 ? 'Customer' : 'Supplier'}` :  `New ${type === 6 ? 'Customer' : 'Supplier'}`
                      }
                    </Typography>
                    <IconButton
                    onClick={()=>{
                      navigate(-1)
                    }}
                    >
                      <CloseIcon color='error'/>
                    </IconButton>
            </Box>
              {
                error ? (
                    <>
                      <Divider/>
                        <Box
                        sx={{alignSelf:'center'}}
                        >
                          <Alert severity="error">
                          {error?.toString()}
                        </Alert>
                        </Box>
                      </>
                ):
                (
                <>
                  {
                    // error validation might be here
                  }
                 <Stack 
                 spacing={3}
                  sx={{
                        p:2,
                        backgroundColor:'#f9f9fb',
                      }}
                 >
                   <Stack>
                    <Grid
                      container
                      spacing={1}
                      >
                      <Grid
                       item
                       xs={12}
                       sm={7}
                       >
                            <>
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
                       
                      
                        <InputMask mask="9999999999" value={tinNumber} onChange={(e)=>setTinNumber(e.target.value)}>
                            <TextField label="Tin Number"/>
                        </InputMask>
                        {/* <InputMask mask="(+251) 999999999" value={phoneNumber} onChange={(e)=>setPhoneNumber(e.target.value)}>
                            <TextField label="Phone Number"/>
                        </InputMask> */}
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
                        </Box>
                    </>
                      </Grid>
                    </Grid>
                  </Stack>
                    <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
          <Tab label="Other Details" {...a11yProps(0)} />
          <Tab label="Address" {...a11yProps(1)} />
          <Tab label="Relations" {...a11yProps(2)} />
        </Tabs>
      </Box>
      <CustomTabPanel value={tabValue} index={0}>
        <Grid
          container
          spacing={1}
        >
        <Grid
         item
         xs={12}
         sm={7}
        >
        <Stack spacing={2}>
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
          {
            type === 6 && (
              <>
         <TextField
        value={creditLimit}
        onChange={(e)=>{
          const {value} = e.target
          const sanitizedValue = value.replace(/[^0-9.]/g, '')
          setCreditLimit(sanitizedValue)
        }}
        label="Credit Limit"
        fullWidth
        />
        <TextField
        value={limitFactor}
        onChange={(e)=>{
          const {value} = e.target
          const sanitizedValue = value.replace(/[^0-9.]/g, '')
          setLimitFactor(sanitizedValue)
        }}
        label="Credit Valid for in Days"
        fullWidth
        />

              </>
            )
          }
         <TextField
          value={remark}
          onChange={(e)=>setRemark(e.target.value)}
          placeholder="remark" label="Rremark (for internal use)"
          fullWidth
          />                  
        </Stack>
        </Grid>
        </Grid>
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={1}>
        <Grid
         container
         spacing={1}
        >
         
          <Grid
           item
           xs={12}
           sm={7}
          >
             {
              address.length>0 && (
                 <Stack spacing={2}>
              {
                address?.map((ad)=>(
                  <TextField
                    label={ad?.description}
                    value={ad?.value}
                    onChange={(e)=>{
                      handleAddressChange(ad.preference,e.target.value)
                    }}
                    key={ad?.preference}
                  />
                ))
              }
            </Stack>
              )
             }
          </Grid>
        </Grid>
      </CustomTabPanel>
      <CustomTabPanel value={tabValue} index={2}>
        <Grid
         container
         spacing={1}
        >
          <Grid
           item
           xs={12}
           sm={3}
          >
          {
            relationTypeFetching ? (
              <Typography variant='body2'>
                Loading...
              </Typography>
            ):
            (
              <List
                sx={{
                '& .MuiListItemIcon-root': {
                  minWidth: 0,
                  marginRight:1,
                },
                '& .MuiListItemButton-root': {
                    fontSize:12,
                    '&:hover':{
                      backgroundColor:theme.palette.primary.main,
                      color:'white',
                    }
                },
                height:300,
                overflowY:'auto',
              }}
              >
                {
                  relationTypeList?.map((relation:any)=>(
                    <ListItemButton 
                      key={relation?.id}
                      onClick={()=>{
                        setSelectedRelation({
                          code:relation?.code,
                          type:relation?.type,
                          reference:relation?.remark ? relation?.remark : 0
                        })
                      }}
                      sx={{
                        backgroundColor:relation?.code === selectedRelation?.code ? theme.palette.primary.main : '',
                        mx:1,
                        my:.5,
                      }}
                      onMouseEnter={()=>setHoveredRelation(relation?.id)}
                      onMouseLeave={()=>setHoveredRelation('')}
                      >
                       <ListItemText
                          primary={relation?.description}
                          primaryTypographyProps={{
                            color:relation?.code === selectedRelation?.code ? 'white' : '',
                            fontSize:13,
                          }}
                        />
                        {
                          hoveredRelation === relation?.id && (
                          <ListItemIcon
                          onClick={()=>{
                          setSelectedRelation({
                            code:relation?.code,
                            type:relation?.type,
                            reference:relation?.remark ? relation?.remark : 0
                          })
                          setOpenRelatioForm(true)
                        }}
                        sx={{
                          color:(relation?.code === selectedRelation?.code || hoveredRelation === relation?.id) ? 'white' : '',
                        }}
                         >
                          <Add/>
                        </ListItemIcon>
                          )
                        }
                    </ListItemButton>
                  ))
                }
              </List>
            )
          }
          </Grid>
        </Grid>
      </CustomTabPanel>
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
                                left: navDrawerOpened ? drawerWidth:`calc(${theme.spacing(7)} + 1px)`,
                                right: 0,
                                m: 0,
                                p: 2,
                                borderWidth: 0,
                                borderTopWidth: 1,
                                height:60,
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
                                  type='submit'
                                  sx={{display:'flex',alignItems:'center',gap:.5}}
                                  onClick={handleCustomerSave}
                                  >
                                    <Typography variant='body2'>
                                      {
                                        mutation.isPending?'Saving':'Save'
                                      }
                                    </Typography>
                                    {
                                      mutation.isPending && (<CircularProgress  size={'1rem'} color='inherit'/>)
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
                </Stack>
                </>
               
                )
              }
            </Box>
          )
        }
      </Box>
     </Stack>
     <Toaster/>
    </>
    )
}