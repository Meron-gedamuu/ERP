import * as React from 'react';
import { DataGrid, GridRowsProp, GridColDef,GridActionsCellItem,GridToolbar,GridToolbarContainer,GridToolbarExport } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Select,{SelectChangeEvent} from '@mui/material/Select'
import { Autocomplete, FormControl, InputLabel, MenuItem,Stack,Button,TextField, Divider } from '@mui/material';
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
  ...items,{id:'SUM',label:'sum',sumValue:58522}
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
       valueGetter:({row,value})=>{
      if(row.id==='SUM'){
        return row.sumValue
      }
      return value
    }
},

];
const ActionButton = (props:any)=>{
  return(
    <Button {...props} variant='outlined' sx={{borderRadius:"8px"}}>
      {props.children}
    </Button>
  )
}
export default function VBrowser() {
  const date = dayjs()
  const theme = useTheme()
  const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const mediumScreen = useMediaQuery(theme.breakpoints.down('md'))
  const smallOrMedium = smallScreen||mediumScreen
  const [dateCriteria,setDateCriteria]=React.useState<string|undefined>()
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriteria(e.target.value)
  }
  const [fromDate,setFromDate] = React.useState<Dayjs | null>(null)
  const [toDate,setToDate] = React.useState<Dayjs | null>(dateCriteria?date:null)
  
  React.useEffect(()=>{
    switch(dateCriteria){
      case 'daily':
        setFromDate(date)
        break
      case 'weekly':
        setFromDate(date.startOf('week'))
        break;
      case 'monthly':
         setFromDate( date.startOf('month'))
         break;
      case 'anually':
          setFromDate(date.startOf('year'))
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
  console.log(dateCriteria)
  return (
    <div style={{ width: '100%' }}>
        <Card sx={{mb:2,p:1}}>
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
  >
    {
   
    
    dateCriterias.map((Dc,index)=>{
      const modifiedDc = {...Dc,dummy:`dummy ${index}`}
      return (
        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.dummy}</MenuItem>
      )
     
})
    }

  </Select>
</FormControl>
 
 <DatePicker
slotProps={{textField:{size:'small',fullWidth:true}}}
label="d1"
value={fromDate}
onChange={newValue=>setFromDate(newValue)}
disabled={dateCriteria === 'daily'||dateCriteria === 'weekly'||dateCriteria === 'monthly'||dateCriteria === 'anually'}
/>
<DatePicker
// sx={{width:200}}
slotProps={{textField:{size:'small',fullWidth:true}}}
label="d2"
value={toDate}
onChange={newValue=>setToDate(newValue)}
disabled={dateCriteria === 'daily'||dateCriteria === 'weekly'||dateCriteria === 'monthly'||dateCriteria === 'anually'}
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
              <Stack spacing={.5} sx={{width:smallScreen?'100%':'50%',ml:smallScreen?'':'25%'}}>
                  <ActionButton  size='small' sx={{width:"100%"}} startIcon={smallOrMedium?null:<VisibilityIcon/>}>
                    show
                  </ActionButton>
                  <ActionButton  size='small' sx={{width:"100%",}} startIcon={smallOrMedium?null:<ClearIcon/>}>
                    clear
                  </ActionButton>
                  <ActionButton  size='small' sx={{width:"100%",}} startIcon={smallOrMedium?null:<RefreshIcon/>}>
                    refresh
                  </ActionButton>
                  <ActionButton  size='small' sx={{width:"100%",}} startIcon={smallOrMedium?null:<MoreHorizIcon/>}>
                    Options
                  </ActionButton>
                </Stack>
          </Grid>
          </Grid>
      </Card>
      {/* <StyledDataGrid rows={rows} columns={columns}  
       getRowClassName={(params) => `row-style--${params.row.objectstate}`} 
      //  rowHeight={25}
      //  checkboxSelection
      // slots={{
      //     toolbar: CustomToolbar,
      //   }} 
        /> */}
    </div>
  );
}
