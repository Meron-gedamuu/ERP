import * as React from 'react';
import { DataGrid, GridRowSelectionModel, GridColDef,GridActionsCellItem,GridToolbar,GridToolbarContainer,GridToolbarExport } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box'
import Select,{SelectChangeEvent} from '@mui/material/Select'
import { Autocomplete, FormControl, InputLabel, MenuItem,Stack,Button,TextField,Tooltip, IconButton, Icon, Divider } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ClearIcon from '@mui/icons-material/Clear';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import RefreshIcon from '@mui/icons-material/Refresh';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import AddIcon from '@mui/icons-material/Add';
import { useParams,useNavigate} from 'react-router-dom';
import useDate from '../../Utils/useDate';
import dateCriteria from '../../Utils/dateCriteria';
import { useQuery,useMutation} from '@tanstack/react-query';
import getVoucherDocument from '../../api/getVoucherDocument';
import dayjs from 'dayjs';
import Menu from '@mui/material/Menu';
import { sampleVouchers } from '../../Utils/sampleVouchers';
import updateVoucherState from '../../api/updateVoucherState';
import CustomAlert from '../../components/common/alert';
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

const items = [
  { id: 1, col1: 'Hello', col2: 'World',objectstate:'prepared'},
  { id: 2, col1: 'DataGridPro', col2: 'is Awesome',objectstate:'void'},
  { id: 3, col1: 'MUI', col2: 'is Amazing',objectstate:'void' },
];
type Item = (typeof items)[number]
interface sumHeader {
  id:'SUM'
  label:string;
  sumValue:number;
}
type Row = Item|sumHeader
const rows:Row[] = [
  ...items
  // ,{id:'SUM',label:'sum',sumValue:58522}
]
const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
  '& .row-style--PREPARED': {
    color:'blue',
  },
  '& .row-style--APPROVED': {
    color:'green',
  },
  '& .row-style-- VOID': {
    // backgroundColor:'red',
     color:'red',
     textDecoration:'line-through'
    // '&:hover': {
    //   backgroundColor: getHoverBackgroundColor(
    //     theme.palette.error.main,
    //     theme.palette.mode,
    //   ),
    // },
    // '&.Mui-selected': {
    //   backgroundColor: getSelectedBackgroundColor(
    //     theme.palette.error.main,
    //     theme.palette.mode,
    //   ),
    //   '&:hover': {
    //     backgroundColor: getSelectedHoverBackgroundColor(
    //       theme.palette.error.main,
    //       theme.palette.mode,
    //     ),
    //   },
    // },
  },
}));

const columns: GridColDef[] = [
  { field: 'voucherCode', headerName: 'Code', width: 150 },
  { field: 'IssuedDate', headerName: 'Date', width: 150 ,type:'date',
    valueGetter:((params)=>{
      const date = new Date(params.row.IssuedDate);
      return date
      // .toLocaleDateString('en-US');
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
    renderCell: (params) => {
      const handleClick = () => {
        // Handle button click
        console.log(`Button clicked for row ${params.row.id}`);
      };

      return (
       <Tooltip title="print preview">
         <IconButton onClick={handleClick}>
          <VisibilityIcon fontSize='small'/>
        </IconButton>
       </Tooltip>
      )
  }
  }
];

export default function VBrowser() {
  const {vId} = useParams()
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
  const [dateCriterion,setDateCriterion]=React.useState<string>('daily')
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
  const dateRange = {start:dayjs(fromDate).format('YYYY-MM-DD'),end:dayjs(toDate).format('YYYY-MM-DD')}
  const {data:voucherDocuments,isLoading,refetch} = useQuery({
    queryKey:['voucher_document',dateRange,vId],
    queryFn:() => getVoucherDocument(dateRange,vId as string),
    enabled:false
  })
  const navigate = useNavigate()
  const theme = useTheme()
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const handleObjectstateClick = (objectState:string)=>{
    if(rowSelectionModel.length === 0){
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
  return (
    <>
    <h2 style={{paddingLeft:theme.spacing(4)}}>
      {
        sampleVouchers.find(sv=>sv.voucherDef.toString()=== vId as string).name
      }
    </h2>
    <div style={{paddingLeft:theme.spacing(4),marginTop:theme.spacing(2)}}>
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
  <InputLabel id="demo-simple-select-label">Dummy filter</InputLabel>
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
                 <TextField label='d code'/>
                <Autocomplete
                options={localArticles}
                renderInput={params=><TextField {...params} label='Actors' />}
                />
                
              </Stack>
          </Grid>
          <Grid item xs={12} sm={2} >
            <Stack spacing={1}>
            <TextField label='cinema'/>
            <TextField label='m state'/>
            </Stack>
          </Grid>
            <Grid item xs={12} sm={2}>
              <Stack gap={1}>
              <TextField label='dev'/>
               <TextField label='user'/>
              </Stack>
            </Grid>
          </Grid>
  
          <Box sx={{maxHeight:555,mt:2}}>
          <StyledDataGrid 
          checkboxSelection
          onRowSelectionModelChange={(newRowSelectionModel) => {
            setRowSelectionModel(newRowSelectionModel);
          }}
          rowSelectionModel={rowSelectionModel}
          rows={voucherDocuments?voucherDocuments?.invoice_by_date:[]}
          columns={columns}  
          loading={isLoading}
          getRowId={(row:any)=>row?.voucherCode}
          getRowClassName={(params) => `row-style--${params.row.LastObjectStateDesc}`} 
        />
          </Box>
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
    </div>
    </>
  );
}
