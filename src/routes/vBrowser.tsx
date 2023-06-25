import * as React from 'react';
import { DataGrid, GridRowsProp, GridColDef,GridActionsCellItem,GridToolbar,GridToolbarContainer,GridToolbarExport } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Select,{SelectChangeEvent} from '@mui/material/Select'
import { Autocomplete, FormControl, InputLabel, MenuItem,Stack,Button,TextField,Tooltip } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ClearIcon from '@mui/icons-material/Clear';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import RefreshIcon from '@mui/icons-material/Refresh';
import useMediaQuery from '@mui/material/useMediaQuery';
import {useTheme } from '@mui/material/styles';
import Grid from '@mui/material/Grid'
import dayjs from 'dayjs';
import { Dayjs } from 'dayjs';
import Vtitle from '../components/V/vTitle';
import AddIcon from '@mui/icons-material/Add';
import { useParams,useNavigate} from 'react-router-dom';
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
const dateCriterias = [
  {id:'daily',label:'Daily',},
  {id:'weekly',label:'Weekly',},
  {label:'Monthly',id:'monthly'},
  {label:'Anually',id:"anually"},
  {label:'At the day of',id:'atdo'},
  {label:'Custom Range',id:'cr'},
  {label:'Show All',id:'showAll'}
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
  '& .row-style--prepared': {
    color:'blue',
  },
  '& .row-style--void': {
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
function CustomToolbar() {
  return (
      <GridToolbarContainer>
      <GridToolbarExport
        printOptions={{
          hideFooter:true,
          hideToolbar:true,
        }}
      />
    </GridToolbarContainer>
   
  );
}
const columns: GridColDef[] = [
  { field: 'id', headerName: 'Id', width: 150,
      colSpan:({row})=>{
        if(row.id==='SUM') {
          return 1
        }
        return undefined
      },
      valueGetter:({row,value})=>{
        if(row.id === 'SUM'){
          return row.label
        }
        return value
      }
},
  { field: 'col1', headerName: 'Column 1', width: 150 },
  { field: 'col2', headerName: 'Column 2', width: 150 ,
    //    valueGetter:({row,value})=>{
    //   if(row.id==='SUM'){
    //     return row.sumValue
    //   }
    //   return value
    // }
},

];
const ActionButton = (props:any)=>{
  const theme = useTheme()
  return(
    <Button {...props} variant='contained' 
    sx={{
    borderRadius:"8px",
    background:theme.palette.primary.main,
    color:'white',
    '&:hover':{
      background:'#4A9256'
    }
    }}>
      {props.children}
    </Button>
  )
}
export default function VBrowser() {
  const date = dayjs()
  const theme = useTheme()
  const {vId} = useParams()
  const navigate = useNavigate()
  const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const mediumScreen = useMediaQuery(theme.breakpoints.down('md'))
  const smallOrMedium = smallScreen||mediumScreen
  const [dateCriteria,setDateCriteria]=React.useState<string|undefined>('showAll')
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriteria(e.target.value)
  }
  const [fromDate,setFromDate] = React.useState<Dayjs | null>(null)
  const [toDate,setToDate] = React.useState<Dayjs | null>(date)

  React.useEffect(()=>{
    switch(dateCriteria){
      case 'daily':
        setFromDate(date)
        setToDate(date)
        break
      case 'weekly':
        setFromDate(date.startOf('week'))
        setToDate(date)
        break;
      case 'monthly':
         setFromDate( date.startOf('month'))
         setToDate(date)
         break;
      case 'anually':
          setFromDate(date.startOf('year'))
          setToDate(date)
          break;
      case 'atdo':
         setFromDate(null)
         setToDate(null)
         break;
      case 'cr':
         setFromDate(null)
         setToDate(null)
         break;
     case 'showAll':
          setFromDate(null)
          setToDate(null)
          break;
      default :
       return setFromDate(null)
    }
  },[dateCriteria])
  return (
    <div style={{ width: '100%' }}>
      <Box sx={{mt:1,ml:1,display:'flex',borderBottom:'1px solid black',pb:1}}>
        <Box sx={{flexGrow:1}}>
        <Vtitle title='Daily Diet Intake'/>
        </Box>
        <Box>
       <Tooltip title = 'create new daily diet intake'>
       <Button 
          sx={{mr:6,fontSize:'small',height:'32px',borderRadius:'20px'}}
          startIcon = {<AddIcon />}
          onClick={()=>navigate(`/v/${vId}/create`)} 
           >New </Button>
       </Tooltip>
        </Box>
      </Box>
      
        <Card sx={{mb:2,p:1,mt:2,}}>
          <Grid container spacing={4}>
              <Grid item xs={12} sm={3}>
                  <Stack spacing={1}>
                  <FormControl fullWidth>
  <InputLabel id="demo-simple-select-label">Dummy filter</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriteria}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    {
   
    
    dateCriterias.map((Dc,index)=>{
      const modifiedDc = {...Dc,dummy:`dummy ${index}`}
      return (
        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
      )
     
})
    }

  </Select>
</FormControl>
 
 <DatePicker
slotProps={{textField:{size:'small',fullWidth:true}}}
label={dateCriteria==='atdo'?'Date':"From"}
value={fromDate}
onChange={newValue=>setFromDate(newValue)}
disabled={dateCriteria === 'daily'||dateCriteria === 'weekly'||dateCriteria === 'monthly'||dateCriteria === 'anually'||dateCriteria==='showAll'}
/>
<DatePicker
sx={{display:dateCriteria==='atdo'?'none':''}}
slotProps={{textField:{size:'small',fullWidth:true}}}
label="To"
value={toDate}
onChange={newValue=>setToDate(newValue)}
disabled={dateCriteria === 'daily'||dateCriteria === 'weekly'||dateCriteria === 'monthly'||dateCriteria === 'anually'||dateCriteria==='showAll'}
/>
                  </Stack>
              </Grid>
              <Grid item xs={12} sm={3}>
              <Stack spacing={1}>
                 <TextField label='d code'/>
                <Autocomplete
                options={localArticles}
                renderInput={params=><TextField {...params} label='Actors' />}
                />
                <TextField label='m state'/>
              </Stack>
          </Grid>
          <Grid item xs={12} sm={3} >
            <Stack spacing={1}>
            <TextField label='cinema'/>
        <TextField label='dev'/>
        <TextField label='user'/>
            </Stack>
          </Grid>
          <Grid item xs={12} sm={3}>
              <Stack 
              // direction={smallScreen?'column':'row'} 
              spacing={.5} 
              sx={{width:smallScreen?'100%':'50%',ml:smallScreen?'':'25%'}}>
                  <ActionButton  size='small' sx={{width:"100%"}} startIcon={smallOrMedium?null:<VisibilityIcon/>}>
                    show
                  </ActionButton>
                  <ActionButton  size='small' sx={{width:"100%",}} startIcon={smallOrMedium?null:<ClearIcon/>}>
                    clear
                  </ActionButton>
                  <ActionButton  size='small' sx={{width:"100%",}} startIcon={smallOrMedium?null:<RefreshIcon/>}>
                    refresh
                  </ActionButton>
                <Tooltip title="More Activities">
                <ActionButton  size='small' sx={{width:"100%",}} startIcon={smallOrMedium?null:<MoreHorizIcon/>}>
                    Options
                  </ActionButton>
                </Tooltip>
                </Stack>
          </Grid>
          </Grid>
      </Card>
      <StyledDataGrid rows={rows} columns={columns}  
       getRowClassName={(params) => `row-style--${params.row.objectstate}`} 
      //  rowHeight={25}
      //  checkboxSelection
      // slots={{
      //     toolbar: CustomToolbar,
      //   }} 
        />
     
    </div>
  );
}
