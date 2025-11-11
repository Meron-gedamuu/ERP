import { Box, Button, Drawer, Modal, Paper, Stack, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../../components/common/styledDataGrid";
import { GridColumnGroupingModel } from "@mui/x-data-grid";
import * as React from 'react'
import NewOtRequest from "./newOtRequest";
import { DrawerHeader } from "../../../root";
  const columns: GridColDef[] = [
    { field: "fullName", headerName: "Full Name", flex: 1, minWidth: 180 },
    { field: "date", headerName: "Date", width: 130 },
    { field: "normalLog", headerName: "Log", flex:.5, type: "number" },
    { field: "normalActual", headerName: "Actual", flex:.5, type: "number",editable:true},
    { field: "lateNightLog", headerName: "Log", flex:.5, type: "number" },
    { field: "lateNightActual", headerName: "Actual", flex:.5, type: "number",editable:true },
    { field: "weekendLog", headerName: "Log", flex:.5, type: "number" },
    { field: "weekendActual", headerName: "Actual", flex:.5, type: "number",editable:true },
    { field: "holidayLog", headerName: "Log", flex:.5, type: "number" },
    { field: "holidayActual", headerName: "Actual", flex:.5, type: "number",editable:true },
  ];
const columnGroupingModel: GridColumnGroupingModel = [
    {
    groupId: 'Basic Info',
    headerAlign:'center',
    description: '',
    children:[
      {
        field:'fullName',
      },
      {
        field:'date',
      }
    ]
  },
  {
    groupId: 'Overtime',
    headerAlign:'center',
    description: '',
    children: [
        {
            groupId:'Normal OT',
            headerAlign:'center',
            children:[
                {
                  field:'normalLog',
                },
                {
                    field:'normalActual',
                }
            ]
        },
        {
            groupId:'Late Night OT',
            headerAlign:'center',
            children:[
                {
                  field:'lateNightLog',
                },
                  {
                    field:'lateNightActual',
                }
            ]
        },
        {
            groupId:'Weekend OT',
            headerAlign:'center',
            children:[
                {
                  field:'weekendLog',
                },
                  {
                    field:'weekendActual',
                }
            ]
        },
        {
            groupId:'Holiday OT',
            headerAlign:'center',
            children:[
                {
                  field:'holidayLog',
                },
                  {
                    field:'holidayActual',
                }
            ]
        },
    ]
  },
];
  const rows = [    
    {
      id: 1,
      fullName: "John Doe",
      date: "2025-11-01",
      normalLog: 2,
      normalActual: 1.5,
      lateNightLog: 1,
      lateNightActual: 0.5,
      weekendLog: 0,
      weekendActual: 0,
      holidayLog: 3,
      holidayActual: 2.5,
    },
    {
      id: 2,
      fullName: "Jane Smith",
      date: "2025-11-02",
      normalLog: 1,
      normalActual: 1,
      lateNightLog: 2,
      lateNightActual: 1.5,
      weekendLog: 4,
      weekendActual: 3.5,
      holidayLog: 0,
      holidayActual: 0,
    },
    {
      id: 3,
      fullName: "Alex Johnson",
      date: "2025-11-03",
      normalLog: 0,
      normalActual: 0,
      lateNightLog: 0,
      lateNightActual: 0,
      weekendLog: 2,
      weekendActual: 2,
      holidayLog: 1,
      holidayActual: 0.75,
    },
  ];
export default function OT(){
const [open,setOpen] = React.useState(false)
const handleOpen = () => {
  setOpen(true)
}
const handleClose = () => {
  setOpen(false)
}
  return (
   <>
      <Stack
      spacing={1}
      sx={{
        p: 1,
      }}
    >
      <Paper
        sx={{
          p: 1,
        }}
      >
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
            <Typography>Overtime</Typography>
           <Stack
            direction={'row'}
            spacing={1}
            alignItems={'center'}
            >
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleOpen}
              >
                New
              </Button>
            </Stack>
        </Stack>
      </Paper>
      <Paper sx={{ p: 1,height:`calc(100vh - 135px)` }}>
          <StyledDataGrid
            rows={rows}
            columns={columns}
            columnGroupingModel={columnGroupingModel}
            disableRowSelectionOnClick
            density="compact"
          />
      </Paper>
    </Stack>
    <Drawer
      anchor="right"
      open={open}
      onClose={handleClose}
      // aria-labelledby="modal-modal-title"
      // aria-describedby="modal-modal-description"
    >
      <DrawerHeader/>
      {/* <Box sx={{
        position: 'absolute',
        top: '20%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: 400,
        bgcolor: 'background.paper',
        border: '1px solid #000',
        // boxShadow: 24,
        p: 2,
      }}> */}
       <NewOtRequest onClose={handleClose}/>
      </Drawer>
    {/* </Modal> */}
   </>
  );
}