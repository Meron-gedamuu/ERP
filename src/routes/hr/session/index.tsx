import Add from "@mui/icons-material/Add";
import { Box, Button, Divider, Drawer, Paper, Stack, Typography } from "@mui/material";
import * as React from "react";
import HrSessionForm from "./sessionForm";
import { StyledDataGrid } from "../../../components/common/styledDataGrid";
import { GridActionsCellItem, GridColDef, GridToolbar } from "@mui/x-data-grid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import getSessions from "../../../api/hr/session/getSessions";
import {CheckBox, CloseRounded, Delete, Edit, Refresh } from "@mui/icons-material";
import { ISessionData } from "../../../api/hr/session/createSession";
import deleteSession from "../../../api/hr/session/deleteSession";
import toast, { Toaster } from "react-hot-toast";
export default function HrSession(){
    const [open,setOpen] = React.useState(false);
    const queryClient = useQueryClient();
    const {data:sessions,isFetching:sessionsLoading,refetch} = useQuery({
       queryKey:['get_sessions'],
       queryFn:()=>getSessions()
    })
    const sesstionToEditRef = React.useRef<ISessionData|null>(null)
    const handleClose = ()=>{
       sesstionToEditRef.current = null;
       setOpen(false);
    }
    const deleteSessionMutation = useMutation({
      mutationKey:['delete_session'],
      mutationFn:deleteSession,
      onSuccess:()=>{
        toast.success('Session Deleted Successfuly');
        queryClient.invalidateQueries({
          queryKey:['get_sessions']
        })
      },
      onError:(error)=>{
        toast.error(error.message)
      }
    })
    const columns:GridColDef[] = React.useMemo(()=>(
          [
        {
            field:'description',
            headerName:'Description',
            flex:1,
        },
        {
            field:'inTime',
            headerName:'In Time',
            flex:1,
            valueGetter:(value)=>{
              return new Date(value)
            },
            valueFormatter:(value)=>{
              return new Date(value).toTimeString();
            }
        },
        {
            field:'inMandatory',
            headerName:'In Mandatory',
            flex:.5,
            renderCell: (params) =>
              params.value ? (
                <CheckBox color="primary" fontSize="small" />
              ) : (
               <CloseRounded fontSize="small" color="error"/>
              )
        },

        {
            field:'outTime',
            headerName:'Out Time',
            flex:1,
             valueGetter:(value)=>{
              return new Date(value)
            },
            valueFormatter:(value)=>{
              return new Date(value).toTimeString();
            }
        },
         {
            field:'outMandatory',
            headerName:'Out Mandatory',
            flex:.5,
             renderCell: (params) =>
              params.value ? (
                <CheckBox color="primary" fontSize="small" />
              ) : (
               <CloseRounded fontSize="small" color="error"/>
              )
        },
        {
            field:'duration',
            headerName:'Duration',
            flex:.5,
        },
        {
            field:'dayPortion',
            headerName:'Day Portion',
            flex:.5,
        },
        {
            field:'isCrossDay',
            headerName:'Cross Day',
            flex:.5,
             renderCell: (params) =>
              params.value ? (
                <CheckBox color="primary" fontSize="small" />
              ) : (
               <CloseRounded fontSize="small" color="error"/>
              )
        },
        {
            field:'remark',
            headerName:'Remark',
            flex:1, 
        },
       {
          field:'actions',
          type:'actions',
          flex:.5,
          getActions:({id,row})=>{
            return [
              <GridActionsCellItem
               icon={<Edit color='primary' />}
               label="Edit"
               onClick={()=>{
                 sesstionToEditRef.current = row;
                 setOpen(true)
                }}
                />,
                <GridActionsCellItem
                 icon={
                 <Delete
                   color={
                   deleteSessionMutation.isPending ? "disabled" : "error"
                   }
                 />
                 }
                 label="Delete"
                 disabled={deleteSessionMutation.isPending}
                 onClick={()=>{
                deleteSessionMutation.mutate(row?.code);
              }}
              
              />
            ]
          }
        }

    ]
    ),[deleteSessionMutation])
    return (
      <>
        <Stack
        sx={{
            p:1,
        }}
        spacing={1}
        >
          <Paper
            sx={{
            p:1,
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between'
          }}
          >
            <Typography>
              Session
         </Typography>
          <Stack
           direction={'row'}
           alignItems={'center'}
           spacing={1}
          >
             <Button
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5,
        }}
        size='small'
        onClick={()=> refetch()}
        >
        <Refresh fontSize='small' />
        <Typography
        variant='body2'
        >
            Refresh
        </Typography>
        </Button>
        <Divider orientation="vertical" flexItem/>
         <Button
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5,
        }}
        size='small'
        onClick={()=> setOpen(true)}
        >
        <Add fontSize='small' />
        <Typography
        variant='body2'
        >
            New
        </Typography>
        </Button>
          </Stack>
          </Paper>
        <Box
         sx={{
          width:'100%',
          background:'white',
          height:'calc(100vh - 133px)',
        }}
         >
        <StyledDataGrid
          columns={columns}
          rows={sessions||[]}
          disableRowSelectionOnClick
          density="compact"
          loading={sessionsLoading}
          disableColumnFilter
          disableColumnSelector
          disableDensitySelector
          slotProps={{
          toolbar:{
              showQuickFilter:true,
              printOptions:{
                  disableToolbarButton:true
              },
              csvOptions:{
                  utf8WithBom:true,
                  fileName:`session list`
              }
          
          }
      }}
      slots={{ toolbar: GridToolbar }}
      />
        </Box>  
        </Stack>
        <Drawer
        anchor="right"
        open={open}
        onClose={handleClose}
        >
        <HrSessionForm
            mode = {sesstionToEditRef.current ? 'EDIT' : "CREATE"}
            onClose={handleClose}
            sessionToEdit={sesstionToEditRef.current as ISessionData}
        />
        </Drawer>
        <Toaster/>
      </>
    )
}