import * as React from 'react'
import {Box,FormControl,MenuItem,InputLabel, Stack } from '@mui/material'
import Select, { SelectChangeEvent } from '@mui/material/Select';
import Divider from '@mui/material/Divider';
import BeggningBalanceReport from './reports/beggningBalanceReport';
import StockBalanceReport from './reports/stockBalanceReport';
import ExpirayDateReport from './reports/stockLevelReport';
import BinCardReport from './reports/binCardReport';
import BinCardSummrayReport from './reports/binCardSummrayReport';
const reports = [
    {
       label:'Stock Balance Report',
       key:'sb'
    },
    {
       label:'Bin Card Report',
       key:'bc'
    },
    // {
    //    label:'History 3',
    //    key:'bcs'
    // },
    {
       label:'Min Stock Level Report',
       key:'ed'
    },
    {
       label:'Beggning Report',
       key:'bg'
    }
   ]

const renderReports = (reportType:string)=>{
    if(reportType==='sb') return <StockBalanceReport/>
    else if(reportType==='bc') return <BinCardReport/>
    else if (reportType==='bg') return <BeggningBalanceReport/>
    else if(reportType === 'ed') return <ExpirayDateReport/>
    else if(reportType === 'bg') return <BeggningBalanceReport/>
    else return <h1>Not Implemented Yet</h1>
 }
function ReportList(){
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasStockReportAccess = access?.find((acc:any)=>acc.description === 'Voucher Report')
  // const hasDocumentReportAccess = access?.find((acc:any)=>acc.description === 'Stock Management Report')

    const [selectedReport, setSelectedReport] = React.useState('sb');
    const handleReportSelectionChange = (event: SelectChangeEvent) => {
      setSelectedReport(event.target.value as string);
    };

    return (
        <>
        {
          hasStockReportAccess&&(
            <Box sx={{ml:2}}>
        <Box sx={{display:'flex',alignItems:'center',justifyContent:'space-between',mr:1}}>
        <h1>Stock Reports</h1>
        <FormControl sx={{width:220}}>
        <InputLabel id="report-types">Reports</InputLabel>
        <Select
          labelId="report-types"
          value={selectedReport}
          label="History"
          onChange={handleReportSelectionChange}
        >
           
        {
            
            reports.map(h=>(
                <MenuItem key={h.key} value ={h.key}>{h.label}</MenuItem>
            ))
        }
        </Select>
      </FormControl>
        </Box>
        <Divider/>
        <Box>
            {renderReports(selectedReport)}
        </Box>
        </Box>
          )
        }
        </>
    )
}



 
  


export default ReportList