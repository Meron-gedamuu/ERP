import { Divider, FormControl, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, Typography } from "@mui/material";
import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
const reports = [
    {
        label:'Summerized Report',
        key:'summerizedSalesReport'
     },
     {
        label:'Detailed Sales Report',
        key:'detailedSalesReport'
     },
]
export default function SalesReport(){
const navigate = useNavigate()
const query = useReactRouterQuery()
const reportType = query.get('type')
const [selectedReport, setSelectedReport] = React.useState(reportType!);
const handleReportSelectionChange = (event: SelectChangeEvent) => {
  const type = event.target.value as string
  setSelectedReport(type);
  navigate(`/stockReports?type=${type}`)
};
    return (
        <Stack
        spacing={1}
        sx={{
            p:2,
        }}
        >
        <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
        >
        <Typography
            variant='h6'
            >
            Sales Report
            </Typography>
            {/* <FormControl sx={{width:220}}>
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
      </FormControl> */}
        </Stack>
            <Divider/>
            <Outlet/>
        </Stack>
    )
}