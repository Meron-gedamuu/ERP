import * as React from 'react';
import { DataGrid, GridRowSelectionModel, GridColDef } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box'
import Select,{SelectChangeEvent} from '@mui/material/Select'
import { Autocomplete, FormControl, InputLabel, MenuItem,Stack,TextField,Tooltip, IconButton, Divider } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import VisibilityIcon from '@mui/icons-material/Visibility';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add';
import { useParams,useNavigate} from 'react-router-dom';
import useDate from '../../Utils/useDate';
import dateCriteria from '../../Utils/dateCriteria';
import { useQuery,useMutation} from '@tanstack/react-query';
import getVoucherDocument from '../../api/voucher/getVoucherDocument';
import dayjs from 'dayjs';
import Menu from '@mui/material/Menu';
import { sampleVouchers } from '../../Utils/sampleVouchers';
import updateVoucherState from '../../api/voucher/updateVoucherState';
import CustomAlert from '../../components/common/alert';
import getStores from '../../api/Warehouse/store/getStores';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUsers from '../../api/User/getUsers';
import Vpreview from '../../components/V/vPreview';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import Dialog from '@mui/material/Dialog';
import getVoucherInfo from '../../api/voucher/getVoucherInfo';

const objectstates = [
  {
    id:"OSD000000045",
    label:'Approve',
    color:'green'
  },
  {
    id:"OSD000000044",
    label:'Void',
    color:'red'
  },
]
const localArticles=[
  {
    label:'a1',
    id:0
  },
  {
    label:'a2',
    id:1
  }
]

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
  { field: 'IssuedDate', headerName: 'Date', width: 150 ,type:'date',
    valueGetter:((params)=>{
      const date = new Date(params.row.IssuedDate);
      return date
    })
    },
  {field:'userName',headerName:'User',width:150},
  {field:'consigneeName',headerName:'Consignee',width:150},
  {field:'sourceStoreName',headerName:'Source Store',width:150},
  {field:'destinationStoreName',headerName:'Destination Store',width:150},
  { field: 'LastObjectStateDesc', headerName: 'Object State', width: 150 },
  {
    field:"actions",
    headerName:'',
    sortable: false,
    filterable: false,
    width: 120,
  //   renderCell: (params) => { 
  //     return (
  //       <>
  //        <Tooltip title="print preview">
  //        <IconButton
  //        onClick={()=>{
         
  //        }}
  //        >
  //         <VisibilityIcon fontSize='small'/>
  //       </IconButton>
  //      </Tooltip>
        
  //       </>
  //     )
  // }
  }
];
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export default function VBrowser() {
  const voucherToPrintRef = React.useRef('')
  const [selectedRow,setSelectedRow] = React.useState<string>()
  console.log(selectedRow)
  const [contextMenu, setContextMenu] = React.useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);
  const handleContextMenu = (event: React.MouseEvent) => {
    event.preventDefault();
    setSelectedRow(String(event.currentTarget.getAttribute('data-id')));
    setContextMenu(
      contextMenu === null
        ? { mouseX: event.clientX - 2, mouseY: event.clientY - 4 }
        : null,
    );
  };

  const handleContextMenuClose = () => {
    setContextMenu(null);
  };
  const [previewOpen,setPreviewOpen] = React.useState(false)
  const handlePreviewClose = () => {
    setPreviewOpen(false);
  };
  const {vId} = useParams()
  const [code,setCode] = React.useState('')
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const mutation = useMutation({
    mutationFn:updateVoucherState,
    onSuccess:()=>{
      setNotficationSeverity('success')
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
      setNotificationSnackbarOpen(true)
    }
  })
  const [dateCriterion,setDateCriterion]=React.useState<string>('showAll')
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  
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
  const [sourceStore,setSourceStore] = React.useState<{
    code:string;
    description:string;
  }|null>()
  const [sourceStoreInputValue,setStoreInputValue] = React.useState('')
  const handleSourceStoreChange = (event: any, newValue: any) => {
    setSourceStore({
      description:newValue?.description,
      code:newValue?.code
    });
}
const [destinationStore,setDestinationStore] = React.useState<{
  code:string;
  description:string;
}|null>()
const [destinationStoreInputValue,setDestinatinStoreInputValue] = React.useState('')
const handleDestinationStoreChange = (event: any, newValue: any) => {
  setDestinationStore({
    description:newValue?.description,
    code:newValue?.code
  });
}
const {data:forLoopUsers} = useQuery({
  queryKey:['4loop_users'],
  queryFn:getUsers,
})
const [user,setUser] = React.useState<
{
  code:string;
  userName:string;
}|null
>()
const [userInputValue,setUserInputValue] = React.useState('')
  const navigate = useNavigate()
  const theme = useTheme()
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const handleObjectstateClick = (objectState:string)=>{
    if(rowSelectionModel?.length === 0){
      return 
    }
    const updateData = {
      ids:rowSelectionModel,
      isvoid:objectState==='OSD000000045'?false:true,
      isissued:true,
      objectstate:objectState,
    }
    mutation.mutate(updateData)
  }
  const {data:voucherDocuments,isLoading,refetch,isRefetching} = useQuery({
    queryKey:['voucher_document',vId],
    queryFn:() => getVoucherDocument({
      voucherDefnition:vId as string,
      code,
      user:user?.code,
      issuedDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      issueDateEnd:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      Source:sourceStore?.code,
      Destination:destinationStore?.code,
    }),
    
  })
  const {data:voucherInfo,isLoading:voucherInfoLoading,error} = useQuery({
    queryKey:['voucher_info',vId],
    queryFn:()=>getVoucherInfo({voucherDef:vId as string,loggedInUserCode:localStorage.getItem('code') as string}),
   })
 
  return (
    <>  

    <h2>
      {
        sampleVouchers.find(sv=>sv.voucherDef.toString()=== vId as string)?.name
      }
    </h2>
     <Dialog
      fullScreen
      open={previewOpen}
      onClose={handlePreviewClose}
      TransitionComponent={Transition}
     >
     <Vpreview handlePreviewClose={handlePreviewClose} title={sampleVouchers.find(sv=>sv.voucherDef.toString()=== vId as string)?.name as string}  voucherCode={voucherToPrintRef.current}/>
     </Dialog>
    <Box sx={{p:1,marginTop:theme.spacing(2)}}>
          <Grid container spacing={2} sx={{border:'1px solid black',pr:1,pb:1}}>
          <Grid item xs={12} sm={2.5}>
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
                  {/* <Tooltip title="Clear">
                  <IconButton >
                  <ClearIcon fontSize='large'/>
                </IconButton>
                  </Tooltip> */}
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
               onClick={()=>navigate(`/v/${vId}/create`)} 
                >
                <AddIcon fontSize='large'/>
               </IconButton>
                </Tooltip>
                <Divider  orientation='vertical' flexItem/>
                </Stack>
          </Grid>
              <Grid item xs={12} sm={3.5}>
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
                options={localArticles}
                renderInput={params=><TextField {...params} label='Actors' />}
                />
                
              </Stack>
          </Grid>
          <Grid item xs={12} sm={2} >
            <Stack spacing={1}>
            <Autocomplete
                          options={stores}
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
                          options={stores}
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
              <TextField label='State'/>
              <Autocomplete
             value={user}
             onChange={(e:any,newValue:any)=>{
              setUser({
                code:newValue?.code,
                userName:newValue?.userName
              })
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
          </Grid>
  
          {/* <Box sx={{maxHeight:555,mt:2}}> */}
       
          {/* </Box> */}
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
          objectstates.map((os)=>(
            <MenuItem key={os.id}  onClick={()=>handleObjectstateClick(os.id)}>
              <span style={{color:os.color}}>
                {os.label}
              </span>
              </MenuItem>
          ))
        } 
      </Menu>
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
    <StyledDataGrid
          sx={{mt:1}}
          disableRowSelectionOnClick
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setRowSelectionModel(newRowSelectionModel);
          }}
          onRowDoubleClick={(params)=>{
            voucherToPrintRef.current = params.row.voucherCode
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
          loading={isLoading || isRefetching}
          getRowId={(row:any)=>row?.voucherCode}
          // disableSelectionOnClick 
          getRowClassName={(params) => `row-style--${params.row.LastObjectStateDesc}`} 
        />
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
          voucherInfo?.role_activity_privillage?.filter((ra:any)=>ra?.ADdescription !== 'PREPARED')?.map((roleActivity:any)=>(
            <MenuItem onClick={handleContextMenuClose}>
            {
              roleActivity?.ADdescription
            }
            </MenuItem>
          ))
        }
        
        
      </Menu>
    </>
  );
}
