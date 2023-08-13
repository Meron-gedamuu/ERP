import * as React from 'react'
import {Box,FormControl,MenuItem,InputLabel, Stack } from '@mui/material'
import Select, { SelectChangeEvent } from '@mui/material/Select';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import IconButton from '@mui/material/IconButton';
import Divider from '@mui/material/Divider';
import SBFilters from './filters/stockBalanceFilter';
import BCFilters from './filters/binCardFilter';
import BCSFilters from './filters/binCardSummrayFilter';
import BgFilters from './filters/beggningFilter';
import EDFilters from './filters/expirayDateFilter';
import SBGrid from './grids/stockBalanceGrid';
import BgGrid from './grids/beggningGrid';
import BCGrid from './grids/binCardGrid';
import EDGrid from './grids/expiratDateGrid';
const histories = [
    {
       label:'History 1',
       key:'sb'
    },
    {
       label:'History 2',
       key:'bc'
    },
    // {
    //    label:'History 3',
    //    key:'bcs'
    // },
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
  //  else if (reportType==='bcs') return <BCSFilters/>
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



 
  


export default ReportList