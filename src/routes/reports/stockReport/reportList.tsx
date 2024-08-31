import * as React from 'react'
import {Box,FormControl,MenuItem,InputLabel, Stack } from '@mui/material'
import Select, { SelectChangeEvent } from '@mui/material/Select';
import Divider from '@mui/material/Divider';
import BeggningBalanceReport from './reports/beggningBalanceReport';
import StockBalanceReport from './reports/stockBalanceReport';
import MinStockLevelReport from './reports/stockLevelReport';
import BinCardReport from './reports/binCardReport';
import useReactRouterQuery from '../../../Utils/hooks/useQuery';
import { useNavigate } from 'react-router-dom';
import SerialBinCardReport from './reports/serialBinCardReport';
import ExpiredItemsReport from './reports/expairedItemsReport';
// import BinCardSummrayReport from './reports/binCardSummrayReport';
const reports = [
    {
       label:'Stock Balance Report',
       key:'stockBalance'
    },
    {
       label:'Bin Card Report',
       key:'binCard'
    },
    {
       label:'Serial BinCard',
       key:'serialBinCard'
    },
    {
      label:'Expired Items',
      key:'expiredItems'
   },
    {
       label:'Min Stock Level Report',
       key:'minStockLevel'
    },
    {
       label:'Beggning Report',
       key:'beggning'
    }
   ]

const renderReports = (reportType:string)=>{
    if(reportType==='stockBalance') return <StockBalanceReport/>
    else if(reportType==='binCard') return <BinCardReport/>
    else if (reportType==='beggning') return <BeggningBalanceReport/>
    else if(reportType === 'minStockLevel') return <MinStockLevelReport/>
    else if(reportType === 'serialBinCard') return <SerialBinCardReport/>
    else if(reportType === 'expiredItems') return <ExpiredItemsReport/>
 }
function ReportList(){
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasStockReportAccess = access?.find((acc:any)=>acc.description === 'Stock Management Report')
  const query = useReactRouterQuery()
  const reportType = query.get('type')
  const navigate = useNavigate()
  const [selectedReport, setSelectedReport] = React.useState(reportType!);
  const handleReportSelectionChange = (event: SelectChangeEvent) => {
    const type = event.target.value as string
    setSelectedReport(type);
    navigate(`/stockReports?type=${type}`)
  };
React.useEffect(()=>{
  const type = query.get('type')
  if(type){
    setSelectedReport(type)
  }
},[query])
    return (
        <>
        {
          hasStockReportAccess&&(
            <Box sx={{p:2,width:'100%'}}>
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