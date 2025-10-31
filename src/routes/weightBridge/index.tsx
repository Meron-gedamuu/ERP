import { Paper, Stack, Typography, Button, Divider, IconButton, Menu, MenuItem } from "@mui/material";
import Refresh from '@mui/icons-material/Refresh';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import React from 'react';
import { useQuery } from "@tanstack/react-query";
import getRecordedWeightBridgeMeasurments from "../../api/weighbridge/getRecordedWeightBridgeMeasurments";
import { GridColDef } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
type WeighbridgeRow = { status?: string; netWeight?: number | string | null; lastWeight?: number | string | null };
function RowActions({ row }:{ row: WeighbridgeRow }){
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleOpen = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const numeric = (v:unknown) => {
    const n = Number(v);
    return !Number.isNaN(n) ? n : 0;
  }
  const status = String(row?.status || '').toLowerCase();
  const netWeight = numeric(row?.netWeight);
  const tareWeight = numeric(row?.lastWeight);
  const canCreateGrn = netWeight > 0;
  const canWeighTare = status === 'open' && (!row?.lastWeight || tareWeight === 0);
  return (
    <>
      <IconButton size="small" onClick={handleOpen}>
        <MoreVertIcon fontSize="small"/>
      </IconButton>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose} anchorOrigin={{vertical:'bottom',horizontal:'right'}} transformOrigin={{vertical:'top',horizontal:'right'}}>
        {canCreateGrn && (
          <MenuItem onClick={handleClose}>Create GRN</MenuItem>
        )}
        {!canCreateGrn && canWeighTare && (
          <MenuItem onClick={handleClose}>Weigh Tare weight</MenuItem>
        )}
        {!canCreateGrn && !canWeighTare && (
          <MenuItem disabled>No actions</MenuItem>
        )}
      </Menu>
    </>
  )
}
const columns:GridColDef[] = [
  {
    field:'plateNumber',
    headerName:'Plate Number',
    flex:1
  }  ,
   {
    field:'materialType',
    headerName:'Item',
    flex:1
  }  ,
   {
    field:'supplier',
    headerName:'Supplier',
    width:150,
  },
   {
    field:'firstWeight',
    headerName:'Gross Weight(GW)',
    type:'number',
    flex:1
  }       ,
  {
    field:'lastWeight',
    headerName:'Tare Weight(TW)',
    type:'number',
    flex:1
  }       ,
  {
    field:'netWeight',
    headerName:'Net Weight(NW)',
    type:'number',
    flex:1
  }  ,
    {
    field:'status',
    headerName:'Status',
    width:100,
  
  }  ,
  {
    field:'actions',
    headerName:'Actions',
    width:70,
    sortable:false,
    filterable:false,
    disableColumnMenu:true,
    renderCell:({row})=> (
      <RowActions row={row}/>
    )
  }       
    
]
export default function WeightBridge(){
    const {data:weighBridgeMeasurmentsList,isFetching,refetch} = useQuery({
      queryKey:['recordedWeightBridgeMeasurments'],
      queryFn:()=>getRecordedWeightBridgeMeasurments()
    })
    return(
      <Stack
       spacing={1}
       sx={{
        p:1,
       }}
      >
        <Paper
            sx={{
                display:'flex',
                alignItems:'center',
                justifyContent:'space-between',
                p:1,
            }}
            >
                <Typography>
                  Weight Bridge
                </Typography>
                <Stack direction={'row'} spacing={1} alignItems={'center'} sx={{ml:4,mt:1}}>
                 <Button
                sx={{
                  display:'flex',
                  alignItems:'center',
                  gap:.5,
                }}
                size="small"
                onClick={()=>refetch()}
                >
                <Refresh fontSize='small'/>
                  <Typography variant='body2'>
                    Refresh
                  </Typography>
                </Button>
                <Divider flexItem orientation='vertical'/>
                 {/* <Button
                    sx={{
                      display:'flex',
                      alignItems:'center',
                      gap:.5
                    }}
                    size='small'
                    onClick={()=>navigate('/weightBridge/form')}
                    >
                      <AddIcon fontSize='small'/>
                      <Typography variant='body2'>
                        New
                      </Typography>
                    </Button> */}
                    </Stack>
            </Paper>
              <Paper
               sx={{
                p:1,
                  height:'calc(100vh - 143px)',
               }}
              >
              <StyledDataGrid
                columns={columns}
                rows={weighBridgeMeasurmentsList || []}
                checkboxSelection
                disableRowSelectionOnClick
                loading={isFetching}
                density="compact"
              />
            </Paper>          
      </Stack>
    )
}