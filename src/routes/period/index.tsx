import { Drawer, IconButton } from "@mui/material";
import Box from "@mui/material/Box";
import AddIcon from '@mui/icons-material/Add';
import { useQuery } from "@tanstack/react-query";
import getPeriod from "../../api/period/getPeriod";
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import PeriodForm from "./periodForm";
import React from "react";
const columns:GridColDef[] = [
    {field:'periodName',headerName:'Description',width:250},
    {field:'start',headerName:'Start Date',width:250,
     renderCell:(params)=>(
      <span>
        {new Date((params.row?.start)).toLocaleDateString()}
      </span>
     )
  },
  {field:'end',headerName:'End Date',width:250,
     renderCell:(params)=>(
      <span>
        {new Date((params.row?.end)).toLocaleDateString()}
      </span>
     )
  },
  ]
export default function PeriodList(){
const [openDrawer,setOpenDrawer] = React.useState(false)
const {data:periods,isLoading} = useQuery({
    queryKey:['period'],
    queryFn:getPeriod
})
    return(
        <>
        <h2>Period</h2>
        <Box sx={{display:'flex',gap:2,p:1,border:'1px solid black'}}>
                {/* <IconButton>
                    <PrintIcon fontSize='large'/>
                </IconButton> */}
                <IconButton
                    onClick={()=>setOpenDrawer(true)}
                >
                    <AddIcon fontSize='large'/>
                </IconButton>
            </Box>
             <Box sx={{mt:2,height:300}}>
             <DataGrid
            loading={isLoading}
            columns={columns}
            rows={periods?periods:[]}
            getRowId={(row)=>row.code}
        />
             </Box>
             {
        openDrawer&&(
            <Drawer
            open={openDrawer}
            anchor='right'
            PaperProps={{
                sx:{borderRadius:'12px'}
            }}
            onClose={()=>setOpenDrawer(false)}
            >
                <PeriodForm allowUpdate closeForm={()=>setOpenDrawer(false)}/>
            </Drawer>
        )
      }
        </>
    )
}