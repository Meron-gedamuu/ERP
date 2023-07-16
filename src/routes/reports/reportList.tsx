import * as React from 'react'
import {Grid,Autocomplete,TextField, Box,FormControl,MenuItem,InputLabel, Stack } from '@mui/material'
import Select, { SelectChangeEvent } from '@mui/material/Select';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { useDemoData } from '@mui/x-data-grid-generator';
import Collapse from '@mui/material/Collapse';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
const histories = [
    {
       label:'History 1',
       key:'sb'
    },
    {
       label:'History 2',
       key:'bc'
    },
    {
       label:'History 3',
       key:'bcs'
    },
    {
       label:'History 4',
       key:'ed'
    },
    {
       label:'History 5',
       key:'bg'
    }
   ]
const renderFilter = (reportType:string)=>{
   if(reportType==='sb') return <SBFilters/>
   else if(reportType==='bc') return <BCFilters/>
   else if (reportType==='bcs') return <BCSFilters/>
   else if(reportType === 'ed') return <EDFilters/>
   else return <BgFilters/>
}
const renderDataGrids = (reportType:string)=>{
    if(reportType==='sb') return <SBGrid/>
    else if(reportType==='bc') return <BCGrid/>
    else if (reportType==='bg') return <BgGrid/>
    else if(reportType === 'ed') return <EDGrid/>
    else return <h1>Not Implemented Yet</h1>
 }
function ReportList(){
    const [selectedReport, setSelectedReport] = React.useState('sb');

    const handleReportSelectionChange = (event: SelectChangeEvent) => {
      setSelectedReport(event.target.value as string);
    };

    return (
        <Box sx={{ml:2}}>
        <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',mr:1}}>
        <h1>History</h1>
        <FormControl sx={{width:220}}>
        <InputLabel id="report-types">Histories</InputLabel>
        <Select
          labelId="report-types"
          value={selectedReport}
          label="History"
          onChange={handleReportSelectionChange}
        >
           
        {
            
            histories.map(h=>(
                <MenuItem key={h.key} value ={h.key}>{h.label}</MenuItem>
            ))
        }
        </Select>
      </FormControl>
        </Box>
        
        <Box sx={{display:'flex',gap:5,mt:1,mb:2}}>
        
        <Stack direction={'row'} spacing={1}>
            <IconButton>
            <VisibilityIcon fontSize='large'/>
            </IconButton>
            <IconButton>
            <FileDownloadIcon fontSize='large'/>
            </IconButton>
            <IconButton>
            <PrintIcon fontSize='large'/>
            </IconButton>
        </Stack>
        <Divider orientation="vertical" flexItem />
            {renderFilter(selectedReport)}
        </Box>
        <Divider/>
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
            {renderDataGrids(selectedReport)}
        </Box>
        </Box>
    )
}
const SBFilters = ()=>{
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]
    return (
       
       
        <Grid container spacing={2}>
        <Grid xs={12} sm={3}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        // sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid xs={12} sm={3}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid xs={12} sm={3}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid xs={12} sm={3}>
        <DatePicker sx={{ml:1}}/>
        </Grid>
       </Grid>
       
    )
}
const BCFilters = ()=>{
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]
    const [dateCriteria,setDateCriteria] = React.useState('atdo')
    const handleDateCriterialChange = (e:SelectChangeEvent)=>{
        setDateCriteria(e.target.value)
      }
    return (
       
       
        <Grid container spacing={2}>
        <Grid item xs={12} sm={2.5}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        // sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={2.5}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={2.5}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4.5}>
        
      <Stack gap={1}>
      <FormControl fullWidth>
  <InputLabel id="bcdf">Dummy filter</InputLabel>
  <Select
    labelId="bcdf"
    value={dateCriteria}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    <MenuItem value="atdo">Specific Date</MenuItem>
    <MenuItem value="dr">Date Range</MenuItem>
  </Select>
</FormControl>
      <Stack gap={1} direction={'row'}>
      {dateCriteria==='atdo'?<span style={{fontSize:'small',marginTop:'10px'}}>Inquiry Date</span>:<DatePicker label="From"/>}
{dateCriteria!=='atdo'&&(<Typography variant='h6' >-</Typography>)}
<DatePicker  label={dateCriteria==='atdo'?"Date":'To'}/>
      </Stack>
      </Stack>

        
        </Grid>

       </Grid>
       
    )
}
const BCSFilters = ()=>{
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]
    const [dateCriteria,setDateCriteria] = React.useState('atdo')
    const handleDateCriterialChange = (e:SelectChangeEvent)=>{
        setDateCriteria(e.target.value)
      }
    return (
       
       
        <Grid container spacing={2}>
        {/* <Grid item xs={12} sm={3}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        // sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid> */}
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4}>
          <Stack gap={1}>
          <FormControl fullWidth>
  <InputLabel id="bcdf">Dummy filter</InputLabel>
  <Select
    labelId="bcdf"
    value={dateCriteria}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    <MenuItem value="atdo">Specific Date</MenuItem>
    <MenuItem value="dr">Date Range</MenuItem>
  </Select>
</FormControl>
        <Stack gap={1} direction={'row'}>
          {dateCriteria==='atdo'?<span style={{fontSize:'small'}}>Inquiry Date</span>:<DatePicker label="From"/>}
        <DatePicker  label={dateCriteria==='atdo'?"Date":'To'}/>
          </Stack>
          </Stack>
         
        </Grid>
       </Grid>
       
    )
}
const EDFilters = ()=>{
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]

    return (
       
       
        <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        // sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>
        <Grid item xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Grid>


       </Grid>
       
    )
}
const BgFilters = ()=>{
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]

    return (
       
       
        
        <Box sx={{ml:16}}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ width: 300 }}
        renderInput={(params) => <TextField {...params} label="Movie" />}
      />
        </Box>
     
    )
}
const SBGrid = ()=>{
const {data} = useDemoData({
    dataSet: 'Commodity',
    rowLength: 100,
    maxColumns: 7,
})
  return (
    <DataGrid
        //   autoPageSize
          {...data}   
          density='compact'
        hideFooter
  />
  )
}
const EDGrid = ()=>{
    const {data} = useDemoData({
        dataSet: 'Commodity',
        rowLength: 100,
        maxColumns: 6,
    })
    return (
      <DataGrid
     {...data}
    />
    )
  }
  const BgGrid = ()=>{
    const {data} = useDemoData({
        dataSet: 'Employee',
        rowLength: 100,
        maxColumns: 7,
    })
    return (
      <DataGrid
     {...data}
    />
    )
  }
  type BCHeader = {
    code:string,
    name:string,
    uom:string
  }
  function Row(props:{row:BCHeader}) {
    const { row } = props;
    const [open, setOpen] = React.useState(false);
  
    return (
      <React.Fragment>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpen(!open)}
            >
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell component="th" scope="row">
            {row.code}
          </TableCell>
          <TableCell>{row.name}</TableCell>
          <TableCell>{row.uom}</TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin: 1 }}>
                <Typography variant="h6" gutterBottom component="div">
                  Details
                </Typography>
                <Table size="small" aria-label="purchases">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell align="right">Amount</TableCell>
                      <TableCell align="right">Total price ($)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {
                     [
                        {
                          date: '2020-01-05',
                          customerId: '11091700',
                          amount: 3,
                        },
                        {
                          date: '2020-01-02',
                          customerId: 'Anonymous',
                          amount: 1,
                        },
                      ]
                    .map((historyRow) => (
                      <TableRow key={historyRow.date}>
                        <TableCell component="th" scope="row">
                          {historyRow.date}
                        </TableCell>
                        <TableCell>{historyRow.customerId}</TableCell>
                        <TableCell align="right">{historyRow.amount}</TableCell>
                        <TableCell align="right">
                          {Math.round(historyRow.amount * 200 * 100) / 100}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </React.Fragment>
    );
  }

const BCGrid = ()=>{
return (
    <TableContainer component={Paper}>
 <Table>
 <TableHead>
          <TableRow>
            <TableCell />
            <TableCell>Code</TableCell>
            <TableCell>Name</TableCell>
            <TableCell >UOM</TableCell>
          </TableRow>
          <TableBody>

          </TableBody>
        </TableHead>
        <TableBody>
            {
                [1,2,3,4].map(num=>({name:`Name ${num}`,code:`Code ${num}`,uom:`UOM ${num}`})).map(row=>(
                    <Row row={row}/>
                ))
            }
        </TableBody>
 </Table>
</TableContainer>
)
}
export default ReportList