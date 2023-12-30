import * as React from 'react';
import { DataGrid, GridRowSelectionModel, GridColDef } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box'
import Select,{SelectChangeEvent} from '@mui/material/Select'
import { Autocomplete, FormControl, InputLabel, MenuItem,Stack,TextField,Tooltip, IconButton,  Divider, createFilterOptions, Typography, Button, Drawer } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add';
import { useParams,useNavigate} from 'react-router-dom';
import useDate from '../../Utils/hooks/useDate';
import dateCriteria from '../../Utils/dateCriteria';
import { useQuery,useMutation,QueryClient} from '@tanstack/react-query';
import getVoucherDocument from '../../api/document/getVoucherDocument';
import dayjs from 'dayjs';
import Menu from '@mui/material/Menu';
import { sampleDocuments } from '../../Utils/sampleDocuments';
import updateVoucherState from '../../api/document/upateDocumentState';
import CustomAlert from '../../components/common/alert';
import getStores from '../../api/Warehouse/store/getStores';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUsers from '../../api/User/getUsersForLogin';
import Vpreview from '../../components/V/vPreview';
import PreviewDialog from '../../components/common/previewDialog';
import getDocumentPrivelages from '../../api/document/getDocumentPrivielages';
import getDocumentStates from '../../api/document/getDocumentStateList';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import getUserDetail from '../../api/User/getUserDetail';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { drawerWidth } from '../root';
import CloseIcon from '@mui/icons-material/Close';
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="down" ref={ref} {...props} />;
});
const queryClient = new QueryClient()

const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
  '& .row-style--PREPARED': {
    color:'blue',
  },
  '& .row-style--APPROVED': {
    color:'green',
  },
  '& .row-style--VOID': {
     color:'red',
     textDecoration:'line-through'
  },
}));
// Grid columns
const columns: GridColDef[] = [
  { field: 'voucherCode', headerName: 'Code', width: 150 },
  { field: 'IssuedDate', headerName: 'Date', width: 150,
    valueGetter:((params)=>{
      const date = new Date(params.row.IssuedDate);
      return `${date.toUTCString()}`
    })
    },
  {field:'userName',headerName:'User',width:150},
  {field:'consigneeName',headerName:'Consignee',width:150},
  { field: 'grandTotal', headerName: 'Grand Total', width: 150 },
  { field: 'LastObjectStateDesc', headerName: 'State', width: 150 },
  {field:'sourceStoreName',headerName:'Source Store',width:150},
  {field:'destinationStoreName',headerName:'Destination Store',width:150},
];


export default function DocumentBrowser() {
  const documentToPrintRef = React.useRef('')
  const [consigneeInfo,setConsigneeInfo] = React.useState({
    name:'',
    tin:'',
    phone:''
  })
  const mutation = useMutation({
    networkMode:'always',
    mutationFn:updateVoucherState,
    onSuccess:()=>{
      setNotficationSeverity('success')
      setRowSelectionModel([])
      queryClient.invalidateQueries(['document_list'])
      refetch()
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
      setNotificationSnackbarOpen(true)
      handleClose()
      handleContextMenuClose()
    }
  })
  const [selectedRow,setSelectedRow] = React.useState<string>()
  const [contextMenu, setContextMenu] = React.useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);
  const handleContextMenu = (event: React.MouseEvent) => {
    // if(selectedDocument?.LastObjectState === 'OSD000000044'){
    //   return 
    // }
    event.preventDefault();
    setSelectedRow(String(event.currentTarget.getAttribute('data-id')));
    setContextMenu(
      contextMenu === null && selectedDocument?.LastObjectState !== 'OSD000000044'
        ? { mouseX: event.clientX - 2, mouseY: event.clientY - 4 }
        : null,
    );
  };
 
  const handleContextMenuClose = () => {
    setContextMenu(null);
  };
  const activeBranch = localStorage.getItem('branch') as string
const [branch,setBranch] = React.useState<any>([])
const [branchInputValue,setBranchInputValue] = React.useState('')
const {data:userDetail,isLoading:userDetailLoading} = useQuery({
  queryKey:['userDetail'],
  queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
})
const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)
  const handleContextMenuClick = (activityData:{stateCode:string,hasEffect:boolean,activityDef:string})=>{
    const updateData = {
      ids:[selectedRow],
      isvoid:activityData.stateCode==='OSD000000044'?true:false,
      isissued:activityData.hasEffect,
      objectstate:activityData.stateCode,
      user:localStorage.getItem('code') as string,
      activitiyDefinition:activityData.activityDef,
    }
    if(mutation.isLoading){
      return
    }
    if(selectedDocument?.LastObjectState === 'OSD000000044' || (selectedDocument?.LastObjectState === 'OSD000000045' && activityData?.stateCode === 'OSD000000051')){
      return
    }
    if(activityData?.stateCode === 'OSD000000051'){
     
      navigate(`/d/${dId}/${selectedRow}/edit`)
      return
    }
    mutation.mutate(updateData)
  }
  const [previewOpen,setPreviewOpen] = React.useState(false)
  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };
  const {dId} = useParams()
  const [code,setCode] = React.useState('')
  const [openAdvancedFilter,setOpenAdvancedFilter] = React.useState(false)
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const supplierFilterOptions = createFilterOptions({
    stringify: (option:any) => option.name + option.OrganizationCode
  });
  const [dateCriterion,setDateCriterion]=React.useState<string>('daily')
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
const [consignee,setConsignee] = React.useState<any>(null)
const [consigneeInputValue,setConsigneeInputValue] = React.useState('')
const handleConsigneeChange = (e:any,newValue:any)=>{
  
  setConsignee(newValue)
}
const handleConsigneeInputChange = (e:any,newValue:any)=>{
  
  setConsigneeInputValue(newValue)
}
React.useEffect(()=>{
  if(Array.isArray(userDetail?.at(0)?.organizationunitdefinition) && userDetail?.at(0)?.organizationunitdefinition?.length>0){
    setBranch(userDetail?.at(0)?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
    if(userDetail?.at(0)?.organizationunitdefinition?.length>1){
      setBranchSelectionOff(false)
    }
  }
},[userDetail])
  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const {data:stores} = useQuery({
    queryFn:getStores,
    queryKey:['store'],
  })
  const [sourceStore,setSourceStore] = React.useState<any>(null)
  const [sourceStoreInputValue,setStoreInputValue] = React.useState('')
  const handleSourceStoreChange = (event: any, newValue: any) => {
   setSourceStore(newValue)
}
const [destinationStore,setDestinationStore] = React.useState<any>(null)
const [destinationStoreInputValue,setDestinatinStoreInputValue] = React.useState('')
const handleDestinationStoreChange = (event: any, newValue: any) => {
  setDestinationStore(newValue)
}
const {data:forLoopUsers} = useQuery({
  queryKey:['4loop_users'],
  queryFn:getUsers,
})
const {data:consignees} = useQuery({
  queryKey:['consignees',dId],
  queryFn:()=>getConsigneesForDocumentBrowser({
      gslType:dId==='118'?6:7,
    })
})
const [user,setUser] = React.useState<any>(null)
const [userInputValue,setUserInputValue] = React.useState('')
  const navigate = useNavigate()
  const theme = useTheme()
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const handleObjectstateClick = (OS:any)=>{
    if(rowSelectionModel?.length === 0){
      return 
    }
    const updateData = {
      ids:rowSelectionModel,
      isvoid:OS?.objectstateCode==='OSD000000045'?false:true,
      isissued:OS.hasIssuingEffect,
      objectstate:OS?.objectstateCode,
      user:OS.userid,
      activitiyDefinition:OS.activityDefinition,
    }
    mutation.mutate(updateData)
  }

   const {data:activityPrevilages} = useQuery({
    queryKey:['documentPrevilages',dId],
    queryFn:()=>getDocumentPrivelages({voucherDef:dId as string,loggedInUserCode:localStorage.getItem('code') as string})
   })
   const {data:documetnSates} = useQuery({
    queryKey:['documetn_states',dId],
    queryFn:()=>getDocumentStates(dId as string)
   })
   const [state, setState] = React.useState('');
  const handleStateChange = (event: SelectChangeEvent) => {
    setState(event.target.value as string);
    }
    const {data:voucherDocuments,isLoading,refetch,isRefetching} = useQuery({
      queryKey:['document_list',dId],
      queryFn:() => getVoucherDocument({
        voucherDefnition:dId as string,
        code,
        branch:branch?.length>0?branch?.map((b:any)=>b?.code)?.join(','):userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),
        user:user?.code,
        issuedDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
        issueDateEnd:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
        Source:sourceStore?.code,
        Destination:destinationStore?.code,
        ObjectStateDescription:state
      }),
      
    })

  // const {data:selectedDocument,isLoading:documentLoading} = useQuery({
  //   queryKey:['selectedDocument',selectedRow],
  //   queryFn:()=>getDocumentInfoByCode(selectedRow as string),
    
  // })
  React.useEffect(()=>{
    setConsignee(null)
  },[dId])
  const selectedDocument = voucherDocuments?.find((document:any)=>document?.voucherCode === selectedRow)
  const documentName = sampleDocuments.find(sv=>sv.voucherDef.toString()=== dId as string)?.name
  React.useEffect(()=>{
    document.title = `${documentName} | For Loop Inventory`
  },[])
  return (
    <>
     <Box sx={{display:"flex",flexDirection:'column',gap:2}}>  
    <Box
      sx={{
        display:'flex',
        alignItems:'center',
        gap:10,
        ml:2
        
      }}    
    >
      <Typography variant='h6'>
      {
        sampleDocuments.find(sv=>sv.voucherDef.toString()=== dId as string)?.name
      }
      </Typography>
      <Tooltip title="Advanced Filter">
      <IconButton
      onClick={()=>setOpenAdvancedFilter(true)}
      >
        <FilterAltOutlinedIcon/>
      </IconButton>
      </Tooltip>
      <Button
      size='small'
      sx={{
        display:'flex',
        alignItems:'center',
        
      }}
      onClick={()=>navigate(`/d/${dId}/create`)} 
      >
        <AddIcon fontSize='small'/>
        <Typography variant='body2'>
        New
        </Typography>
      </Button>
    </Box>
    
    {/* <Box sx={{p:1}}>
          <Grid container spacing={2} sx={{border:'1px solid black',pr:1,pb:1}}>
          <Grid item xs={12} sm={2}>
              <Stack 
              direction={'row'} 
              sx={{mt:2}}
              >
                 <Tooltip title="Show">
                 <IconButton
                 onClick={()=>refetch()}
                 >
                  <VisibilityIcon fontSize='large'/>
                  </IconButton>
                 </Tooltip>
                  <Divider orientation='vertical' flexItem/>
                <Divider  orientation='vertical' flexItem/>
                  <Tooltip title="Activites">
                  <IconButton
                    id="basic-button"
                    aria-controls={open ? 'basic-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={open ? 'true' : undefined}
                    onClick={handleClick}
                  >
                  <MoreHorizIcon fontSize='large'/>
                </IconButton>
                  </Tooltip>
                <Divider orientation='vertical' flexItem/>
                <Tooltip title="New">
               <IconButton
               onClick={()=>navigate(`/d/${dId}/create`)} 
                >
                <AddIcon fontSize='large'/>
               </IconButton>
                </Tooltip>
                <Divider  orientation='vertical' flexItem/>
                </Stack>
          </Grid>
              <Grid item xs={12} sm={2.5}>
              <Stack gap={1}>
                  <FormControl fullWidth>
  <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriterion}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    {
   
    
   dateCriteria.map((Dc,index)=>{
      const modifiedDc = {...Dc,dummy:`dummy ${index}`}
      return (
        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
      )
     
})
    }

  </Select>
</FormControl>
<Stack direction={'row'} spacing={1}>
 <DatePicker
slotProps={{textField:{size:'small',fullWidth:true}}}
label={dateCriterion==='atdo'?'Date':"From"}
value={fromDate}
onChange={newValue=>handleFromDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
<DatePicker
sx={{display:dateCriterion==='atdo'?'none':''}}
slotProps={{textField:{size:'small',fullWidth:true}}}
label="To"
value={toDate}
onChange={newValue=>handleToDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
                  </Stack>
                  </Stack>
              </Grid>
              <Grid item xs={12} sm={2}>
              <Stack spacing={1}>
                 <TextField
                 value={code}
                 onChange={(e)=>setCode(e.target.value)}
                 label='Code'/>
                  <Autocomplete
                  options={consignees?consignees:[]}
                  renderInput={(params) => <TextField {...params}
                  label={`Consignee`} 
                   />}
                  value={consignee}
                  inputValue={consigneeInputValue}
                  onInputChange={handleConsigneeInputChange}
                  filterOptions = {supplierFilterOptions}
                  onChange={handleConsigneeChange}
                  getOptionLabel={(option:any)=> `${option?.tradeName}`}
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
                
              </Stack>
          </Grid>
          <Grid item xs={12} sm={2} >
            <Stack spacing={1}>
            <Autocomplete
                          options={stores?stores:[]}
                          value={sourceStore}
                          onChange={handleSourceStoreChange}
                          inputValue={sourceStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>{
                            setStoreInputValue(newValue)
                          }}
                          renderInput={(params) => <TextField {...params} label="Source" />}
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
            <Autocomplete
                          options={stores?stores:[]}
                          value={destinationStore}
                          onChange={handleDestinationStoreChange}
                          inputValue={destinationStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>{
                            setDestinatinStoreInputValue(newValue)
                          }}
                          renderInput={(params) => <TextField {...params} label="Destination" />}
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
          </Grid>
            <Grid item xs={12} sm={2}>
              <Stack gap={1}>
              <Autocomplete
              multiple
              disabled = {branchSelectionOff}
              value={branch}
              onChange={(event: any, newValue: any) => {
              setBranch(newValue);
            }}
          inputValue={branchInputValue}
          onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
          options={userDetail?.at(0)?.organizationunitdefinition?userDetail?.at(0)?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
          renderOption={(props, option, { inputValue })=>{
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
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
             value={user}
             onChange={(e:any,newValue:any)=>{
              setUser(newValue)
             }}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Users"/>}
             />
              </Stack>
            </Grid>
            <Grid item xs={12} sm={1.5}>
            <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">State</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={state}
          label="State"
          onChange={handleStateChange}
        >
            <MenuItem value="">none</MenuItem>
            {
                documetnSates?.map((state:any)=>(
                    <MenuItem key = {state?.objectstateDefCode} value={state?.description}>
                        {state?.description}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
            </Grid>
          </Grid>
          <Menu
        id="basic-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'basic-button',
        }}
      >
        {
          activityPrevilages?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.map((os:any)=>(
            <MenuItem key={os.activityDefinition}  onClick={()=>handleObjectstateClick(os)}>
              <span>
                {os.objectstate}
              </span>
              </MenuItem>
          ))
        } 
      </Menu>
      {
           notificationSnackbarOpen&&(
            <CustomAlert
            successMessage='Document successfully updated'
            open={notificationSnackbarOpen}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            severity={notificationSeverity}
            errorMessage={mutation.error as string}
            />
           )
          }
    </Box> */}
   <Box
    sx={{width: '100%'}}
   >
   <StyledDataGrid
          autoHeight
          disableRowSelectionOnClick
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {  
            setRowSelectionModel(newRowSelectionModel);
          }}
          onRowDoubleClick={(params)=>{
            documentToPrintRef.current = params.row.voucherCode
            setConsigneeInfo({
              name:params.row.consigneeName,
              tin:params.row.consigneeTIN,
              phone:params.row.consigneeTelephone,
            })
            setPreviewOpen(true)
           
          }}
          slotProps={{
            row: {
              onContextMenu: handleContextMenu,
              style: { cursor: 'context-menu' },
            },
          }}
          rowSelectionModel={rowSelectionModel}
          rows={voucherDocuments?voucherDocuments:[]}
          columns={columns}  
          loading={isLoading || isRefetching || mutation.isLoading}
          getRowId={(row:any)=>row?.voucherCode}
          isRowSelectable={(params)=>params.row?.LastObjectStateDesc !== 'VOID'}
          getRowClassName={(params) => `row-style--${params.row.LastObjectStateDesc}`} 
          
        />
   </Box>
         
    </Box>
    <Menu
        open={contextMenu !== null}
        onClose={handleContextMenuClose}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu !== null
            ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
            : undefined
        }
        slotProps={{
          root: {
            onContextMenu: (e) => {
              e.preventDefault();
              handleContextMenuClose();
            },
          },
        }}
      >
        {
          activityPrevilages?.activity.filter((ra:any)=>ra?.ADdescription !== 'PREPARED')?.map((roleActivity:any)=>(
            <MenuItem key={roleActivity?.activityDefinition} onClick={()=>handleContextMenuClick({
              stateCode:roleActivity?.objectstateCode,
              activityDef:roleActivity?.activityDefinition,
              hasEffect:roleActivity?.hasIssuingEffect,
            })}>
            {
              roleActivity?.ADdescription
            }
            </MenuItem>
          ))
        }
      </Menu>
      {
        previewOpen&&(
          <PreviewDialog
      previewOpen={previewOpen}
      handlePreviewClose={handlePreviewClose}   
     >
     <Vpreview handlePreviewClose={handlePreviewClose} title={sampleDocuments.find(sv=>sv.voucherDef.toString()=== dId as string)?.name as string}  voucherCode={documentToPrintRef.current} consigneeInfo = {consigneeInfo}/>
     </PreviewDialog>
        )
      }
      {
        openAdvancedFilter&&(
         <Dialog
         open={openAdvancedFilter}
         scroll="body"
         PaperProps={
         {
          sx:{
            position: 'fixed',
            top: 0,
            left: drawerWidth,
            right: 0,
            m: 0,
            p:2,
            borderWidth: 0,
            borderTopWidth: 1,
          
          }
         }
         }
         TransitionComponent={Transition}
         keepMounted
         onClose={()=>setOpenAdvancedFilter(false)}
         aria-describedby="document advanced filter"
         >
          <DialogTitle>
            <Typography variant='h6' fontWeight={'lighter'}>
              {
                `Search ${sampleDocuments.find(sv=>sv.voucherDef.toString()=== dId as string)?.name}`
              }
            </Typography>
            </DialogTitle>
            <IconButton
          aria-label="close"
          onClick={()=>setOpenAdvancedFilter(false)}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
        <DialogContent dividers>
          <Grid container spacing={2} columnSpacing={5}>
            <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
  <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriterion}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    {
   
    
   dateCriteria.map((Dc,index)=>{
      const modifiedDc = {...Dc,dummy:`dummy ${index}`}
      return (
        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
      )
     
})
    }

      </Select>
    </FormControl>
                </Grid>
            <Grid item xs={12} sm={6}>
            <Stack direction={'row'} spacing={1}>
                    <DatePicker
                    slotProps={{textField:{size:'small',fullWidth:true}}}
                    label={dateCriterion==='atdo'?'Date':"From"}
                    value={fromDate}
                    onChange={newValue=>handleFromDate(newValue)}
                    disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                    />
                    <DatePicker
                    sx={{display:dateCriterion==='atdo'?'none':''}}
                    slotProps={{textField:{size:'small',fullWidth:true}}}
                    label="To"
                    value={toDate}
                    onChange={newValue=>handleToDate(newValue)}
                    disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                    />
                  </Stack>
        </Grid>
        <Grid item xs={12} sm={6}>
          <>
          <TextField
                 fullWidth
                 value={code}
                 onChange={(e)=>setCode(e.target.value)}
                 label='Code'/>
                 
          </>
        </Grid>
        <Grid item xs={12} sm={6}>
        <Autocomplete
                  options={consignees?consignees:[]}
                  renderInput={(params) => <TextField {...params}
                  label={`Consignee`} 
                   />}
                  value={consignee}
                  inputValue={consigneeInputValue}
                  onInputChange={handleConsigneeInputChange}
                  filterOptions = {supplierFilterOptions}
                  onChange={handleConsigneeChange}
                  getOptionLabel={(option:any)=> `${option?.tradeName}`}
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
        </Grid>
        <Grid item xs={12} sm={6}>
        <Autocomplete
                          options={stores?stores:[]}
                          value={sourceStore}
                          onChange={handleSourceStoreChange}
                          inputValue={sourceStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>{
                            setStoreInputValue(newValue)
                          }}
                          renderInput={(params) => <TextField {...params} label="Source" />}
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
        <Grid item xs={12} sm={6}>
        <Autocomplete
                          options={stores?stores:[]}
                          value={destinationStore}
                          onChange={handleDestinationStoreChange}
                          inputValue={destinationStoreInputValue}
                          onInputChange={(e:any,newValue:any)=>{
                            setDestinatinStoreInputValue(newValue)
                          }}
                          renderInput={(params) => <TextField {...params} label="Destination" />}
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
        <Grid item xs={12} sm={6}>
        <Autocomplete
              multiple
              disabled = {branchSelectionOff}
              value={branch}
              onChange={(event: any, newValue: any) => {
              setBranch(newValue);
            }}
          inputValue={branchInputValue}
          onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
          options={userDetail?.at(0)?.organizationunitdefinition?userDetail?.at(0)?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
          renderOption={(props, option, { inputValue })=>{
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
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
             
        </Grid>
        <Grid item xs={12} sm={6}>
        <Autocomplete
             value={user}
             onChange={(e:any,newValue:any)=>{
              setUser(newValue)
             }}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Users"/>}
             />
        </Grid>
        <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">State</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={state}
          label="State"
          onChange={handleStateChange}
        >
            <MenuItem value="">none</MenuItem>
            {
                documetnSates?.map((state:any)=>(
                    <MenuItem key = {state?.objectstateDefCode} value={state?.description}>
                        {state?.description}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
        </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Stack direction={'row'} gap={1}>
            <Button
            onClick={()=>{
              refetch()
              setOpenAdvancedFilter(false)
            }}
            size='small'>
              Search
            </Button>
            <Button
            onClick={()=>setOpenAdvancedFilter(false)}
            size='small'
            variant='text'
            sx={{color:'black'}}
            >
              Cancel
            </Button>
          </Stack>
        </DialogActions>
         </Dialog>
        )
      }
    </>
   
  );
}
