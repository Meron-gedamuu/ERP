import * as React from 'react';
import { DataGrid, GridRowSelectionModel, GridColDef, GridValueFormatterParams, GridRowClassNameParams } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box'
import Select,{SelectChangeEvent} from '@mui/material/Select'
import { Autocomplete, FormControl, InputLabel, MenuItem,Stack,TextField,Tooltip, IconButton,  Divider, createFilterOptions, Typography, Button, Drawer, Modal, Paper } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add';
import { useParams,useNavigate, useLocation, useSearchParams} from 'react-router-dom';
import useDate from '../../Utils/hooks/useDate';
import dateCriteria from '../../Utils/dateCriteria';
import { useQuery,useMutation,QueryClient, useQueryClient} from '@tanstack/react-query';
import getDocuments from '../../api/document/getDocuments';
import dayjs from 'dayjs';
import Menu from '@mui/material/Menu';
import { sampleDocuments } from '../../Utils/sampleDocuments';
import updateVoucherState from '../../api/document/upateDocumentState';
import CustomAlert from '../../components/common/alert';
import getStores from '../../api/Warehouse/store/getStores';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUsers from '../../api/User/getUsersForLogin';
import DocumentPreview from '../../components/V/documentPreview';
import getDocumentPrivelages from '../../api/document/getDocumentPrivielages';
import getDocumentStates from '../../api/document/getDocumentStateList';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import getUserDetail from '../../api/User/getUserDetail';
import FilterAltOutlinedIcon from '@mui/icons-material/FilterAltOutlined';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { DrawerHeader,} from '../root';
import CloseIcon from '@mui/icons-material/Close';
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import ContentPasteSearchOutlinedIcon from '@mui/icons-material/ContentPasteSearchOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import FilterListIcon from '@mui/icons-material/FilterList';
import { BranchContext } from '../../components/context/branchContext';
import DocumentPreview2 from '../../components/V/documentPreview2';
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
  const [consigneeInfo,setConsigneeInfo] = React.useState({
    name:'',
    tin:'',
    phone:''
  })
  const query = useReactRouterQuery()
  const queryClient = useQueryClient();
  const mutation = useMutation({
    //networkMode:'always',
    mutationFn:updateVoucherState,
    onSuccess:()=>{
      setNotficationSeverity('success')
      setRowSelectionModel([])
      queryClient.invalidateQueries({
        queryKey:['document_list',dId,sourceStore,destinationStore,state,branch,fromDate,toDate],
        refetchType:'all'
      })
      queryClient.invalidateQueries({
        queryKey:['attachment'],
        refetchType:'all'
      })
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
  const [referenceError,setReferenceError] = React.useState({
    error:false,
    errorMessage:'Test Error',
  })
  // const queryClient = useQueryClient();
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
const {activeBranch}  = React.useContext(BranchContext)
const [branch,setBranch] = React.useState<any>([])
const [branchInputValue,setBranchInputValue] = React.useState('')
const [showDocumentDetail,setShowDocumentDetail] = React.useState(query.get('detailOpen')?true:false)
const {data:userDetail,isLoading:userDetailLoading} = useQuery({
  queryKey:['userDetail'],
  queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
})
const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)
const handleDocumentEdit = (documentTitle:string,documentCode:string,isEditable:boolean)=>{
  if(!isEditable){
    setReferenceError({
      error:true,
      errorMessage:'This document is currently referenced by other documents and cannot be edited directly. Please consider creating a new version or revising documents that reference this one.'
    })
    handleContextMenuClose()
    return;
  }
  navigate(`/document/${documentTitle}/${documentCode}/edit`)
 
}
  const handleContextMenuClick = (activityData:{stateCode:string,hasEffect:boolean,activityDef:string})=>{
    const updateData = {
      ids:[selectedRow],
      isvoid:activityData.stateCode==='OSD000000044'?true:false,
      isissued:activityData.hasEffect,
      objectstate:activityData.stateCode,
      user:localStorage.getItem('code') as string,
      activitiyDefinition:activityData.activityDef,
      orgUnitDef:activeBranch
    }
    if(mutation.isPending){
      return
    }
    if(selectedDocument?.LastObjectState === 'OSD000000044' || (selectedDocument?.LastObjectState === 'OSD000000045' && activityData?.stateCode === 'OSD000000051')){
      return
    }
    if(activityData?.stateCode === 'OSD000000051' || activityData?.stateCode === 'OSD000000100'){
      // if(selectedRow?.length ===13){
      //   setReferenceError({
      //     error:true,
      //     errorMessage:'This document is Refered Please Void Thoses first'
      //   })
      //   handleContextMenuClose()
      //   return;
      // }
      // navigate(`/document/${title}/${selectedRow}/edit`)
      handleDocumentEdit(title!,selectedRow!,(selectedDocument?.refering?.every((ref:any)=>ref?.isvoid)))
      return;
    }
    mutation.mutate(updateData)
  }
  const [isIssued,setIsissued] = React.useState(true)
  const [isVoid,setIsVoid] = React.useState(false)
  const {title} = useParams()
  const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
  const dId = sampleDocuments?.find((sample:any)=>sample.name === title!.replace(/-/g, ' '))?.voucherDef
  const userAllowedActivites = userDocuments?.find((ud:any)=>ud?.voucherDefinition === dId)?.ActivityDefn?.map((ad:any)=>ad?.objectstateCode)
  const userHasPreparePrevilage = userAllowedActivites?.includes("OSD000000043")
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
  const [dateCriterion,setDateCriterion]=React.useState<string>(query.get('dateCriteria')!)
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
},[userDetail,activeBranch])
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
      gslType:dId===118?6:7,
    })
})
const [user,setUser] = React.useState<any>(null)
const [userInputValue,setUserInputValue] = React.useState('')
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name:string,value:string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name:string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const theme = useTheme()
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
    addSearchParam('dateCriteria',e.target.value)
  }
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const handleObjectstateClick = (
    os:any,
    documentToUpdate?:string
    )=>{
    if(rowSelectionModel?.length === 0 && !Boolean(documentToUpdate)){
      return 
    }
    const updateData = documentToUpdate ? 
    {
      ids:[documentToUpdate],
      isvoid:os?.objectstateCode==='OSD000000044' ? true : false,
      isissued:os.hasIssuingEffect,
      objectstate:os?.objectstateCode,
      // user:os.userId,
      user:localStorage.getItem('code') as string,
      activitiyDefinition:os.activityDefinition,
      orgUnitDef:activeBranch,
    }
    :
  
    {
      ids:rowSelectionModel,
      isvoid:os?.objectstateCode === 'OSD000000044' ? true : false,
      isissued:os.hasIssuingEffect,
      objectstate:os?.objectstateCode,
      user:localStorage.getItem('code'),
      activitiyDefinition:os.activityDefinition,
      orgUnitDef:activeBranch,
    }
    mutation.mutate(updateData)
  }

   const {data:activityPrevilages} = useQuery({
    queryKey:['documentPrevilages',dId],
    queryFn:()=>getDocumentPrivelages({voucherDef:String(dId),loggedInUserCode:localStorage.getItem('code') as string})
   })
   const {data:documetnSates} = useQuery({
    queryKey:['documetn_states',dId],
    queryFn:()=>getDocumentStates(String(dId))
   })
   const [state, setState] = React.useState('');
  const handleStateChange = (event: SelectChangeEvent) => {
    setState(event.target.value as string);
    }
    const {data:documents,isLoading,refetch,isRefetching} = useQuery({
      queryKey:['document_list',dId,sourceStore,destinationStore,state,branch,fromDate,toDate],
      queryFn:() => getDocuments({
        voucherDefnition:String(dId),
        code,
        user:user?.usercode,
        issuedDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
        issueDateEnd:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
        Source:sourceStore?.code,
        Destination:destinationStore?.code,
        ObjectStateDescription:state,
        consignee:consignee?.OrganizationCode,
        branch:branch?.length>0?branch?.map((b:any)=>b?.code)?.join(','):userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),
      }),
      
    })
   
  React.useEffect(()=>{
    setConsignee(null)
  },[dId])
  const selectedDocument = documents?.find((document:any)=>document?.voucherCode === selectedRow)
  
  return (
    <>
     <Box sx={{display:"flex",flexDirection:'column',gap:1}}>  
   
   
      <Typography variant='h5' sx={{m:1.5,mb:0}}>
      {
        sampleDocuments?.find((sv:any)=>sv.voucherDef.toString()=== String(dId))?.name
      }
      </Typography>
      <Divider/>
      <Stack direction={'row'} spacing={2} alignItems={'center'} sx={{ml:4,mt:1}}>
      <Button
       id="bulk-button"
      disabled={!(rowSelectionModel.length > 0)}
      aria-controls={open ? 'bulk-menu' : undefined}
      aria-haspopup="true"
      aria-expanded={open ? 'true' : undefined}
      onClick={handleClick}
      sx={{
        display:'flex',
        alignItems:'center',
        gap:.5,
        // background:'white',
        // color:'black',
        // border:'1px solid #424949',
        // '&:hover':{
        //   background:'#EBEDEF'
        // },
        // '&:disabled':{
        //   background:'#EAEDED',
        // }
      }}
      size="small"
      >
        <Typography variant='body2'>
          Bulk Actions
        </Typography>
      <KeyboardArrowDownIcon/>
      </Button>
      <Tooltip title="Show Advanced Filter Options">
      <Button
      onClick={()=>setOpenAdvancedFilter(true)}
      sx={{
        display:'flex',
        alignItems:'center',
        gap:.5,
      
      }}
      size="small"
      >
      <FilterListIcon fontSize='small'/>
        <Typography variant='body2'>
          Search Options
        </Typography>
      </Button>
      </Tooltip>
      {
        (dId !== '109') && userHasPreparePrevilage && (
          <Button
          sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
          }}
          onClick={()=>navigate(`/document/${title}/new`)} 
          >
            <AddIcon fontSize='small'/>
            <Typography variant='body2'>
            New Document
            </Typography>
          </Button>
        )
      }
      </Stack>
    <Box>
       
          <Menu
        id="bulk-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'bulk-button',
        }}
        PaperProps={{
          sx:{
            width:140,
            p:.5,
            mt:.5 
          }
        }}
      >
        {
          activityPrevilages?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.map((os:any)=>(
            <MenuItem 
            key={os.activityDefinition}  onClick={()=>handleObjectstateClick(os)}
            sx={{
              textTransform:"capitalize",
              '&:hover':{

              background:theme.palette.primary.main,
              color:'white'
              }
            }}
            >
              <span>
                {os.objectstate?.toLowerCase()}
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
            errorMessage={mutation.error?.message as string}
            />
           )
          }
            {
           referenceError?.error&&(
            <CustomAlert
            open={referenceError.error}
            handleSnackBarClose = {()=>setReferenceError({error:false,errorMessage:''})}
            severity={'error'}
            errorMessage={referenceError.errorMessage}
            hideDuration={6000}
            position={{
              veritcal:'top',
              horizontal:'right'
            }}
            />
           )
          }
    </Box> 
   <Box
    sx={{width: '100%'}}
   >
   <StyledDataGrid
            sx={{
              fontWeight:'light',
              '& .MuiDataGrid-cell:hover': {
              },
            }}
        
          autoHeight
          disableRowSelectionOnClick
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {  
            setRowSelectionModel(newRowSelectionModel);
            
          }}
          onRowDoubleClick={(params)=>{
            setConsigneeInfo({
              name:params.row.consigneeName,
              tin:params.row.consigneeTIN,
              phone:params.row.consigneeTelephone,
            })
            setIsVoid(params.row.IsVoid)
            setIsissued(params.row.IsIssued)
            setShowDocumentDetail(true)
            addSearchParam('detailOpen',`${true}`)
            addSearchParam('selectedDocument',`${params.row.voucherCode}`)
            // setDocumentName(params.row.voucherDefinitionName)
          }}
          slotProps={
            {
            row: {
              onContextMenu: handleContextMenu,
              style: { 
                cursor: 'context-menu',
              },
            },
          }
        }
          rowSelectionModel={rowSelectionModel}
          rows={documents?documents:[]}
          columns={columns}  
          loading={isLoading || isRefetching || mutation.isPending}
          getRowId={(row:any)=>row?.voucherCode}
          isRowSelectable={(params)=>params.row?.LastObjectStateDesc !== 'VOID'}
          getRowClassName={(params) =>  `row-style--${params.row.LastObjectStateDesc}`} 
          
        />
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
         <Modal
         open={openAdvancedFilter}
         >
         <Box
         sx={{
          position: 'absolute' as 'absolute',
          left: 100,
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
                `Search ${title?.replace(/-/g, ' ')}`
              }
            </Typography>
            
            <IconButton
          aria-label="close"
          onClick={()=>setOpenAdvancedFilter(false)}
          sx={{
           
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon fontSize='small' />
        </IconButton>
        </Box>
        <Divider sx={{mb:1}}/>
          <Grid container spacing={2} columnSpacing={5} >
            <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
  <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriterion}
    label="Date criteria"
    onChange={handleDateCriterialChange}
  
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
        
            <Divider sx={{m:2,}}/>
          <Stack direction={'row'} gap={1} sx={{alignSelf:'center',mb:2}}>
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
        
         </Box>
         </Modal>
        
         {
          
            <Drawer
            anchor="right"
            open={showDocumentDetail}
            onClose={()=>setShowDocumentDetail(false)}
            // hideBackdrop
            >
              <DrawerHeader/>
              <DocumentPreview2
                 handlePreviewClose={()=>{
                  setShowDocumentDetail(false)
                  removePrams('detailOpen')
                  removePrams('selectedDocument')
              }}   
              // consigneeInfo = {consigneeInfo}
              onEdit={handleDocumentEdit}
              origin={'documentBrowser'}
              activities={activityPrevilages}
              handleActivityUpdate={handleObjectstateClick}
              />
            </Drawer>
         }
    </Box>
    </>
   
  );
}
