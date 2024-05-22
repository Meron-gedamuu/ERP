import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import getStores from "../../api/Warehouse/store/getStores";
import { useCallback, useContext, useEffect, useState } from "react";
import Autocomplete, { createFilterOptions } from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Box, Button, Dialog, DialogContent, DialogTitle, IconButton, Popover, Snackbar, Stack, Tooltip, Typography } from "@mui/material";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import {useTheme} from '@mui/material'
import getPeriodByType from "../../api/common/getPeriodByType";
import dayjs from "dayjs";
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import PeriodForm from "../period/periodForm";
import { PaperComponent } from "../v/documentPrepareForm";
import { DataGrid,GridColDef, GridRowModel, GridRowSelectionModel, GridToolbar,} from '@mui/x-data-grid';
import Alert, { AlertProps } from '@mui/material/Alert';
import getBalanceInfo from "../../api/count/getBalanceInfo";
import axios from 'axios'
import BASE_URL from "../../api/apiConfig";
import FullScreenDialog from "../../components/common/fullScreenDialog";
import { BranchContext } from "../../components/context/branchContext";
import CommitIcon from '@mui/icons-material/Commit';
import commitCount from "../../api/count/commitCount";
import CustomAlert from "../../components/common/alert";
import RemoveIcon from '@mui/icons-material/Remove';
import deleteCount from "../../api/count/deleteCount";
const columns:GridColDef[] = [
    {
        field: 'article',
        headerName: 'Item Code',
        // width:200
    },
    {
        field: 'name',
        headerName: 'Item Name',
        // width:200
        
    },
    {
        field: 'balance',
        headerName: 'Balance',
        type:'number',
        flex:1,
    },
    {
        field: 'count',
        headerName: 'Count',
        type:'number',
        editable:true,
        flex:1,
        valueGetter:(params)=>{
            return params.row.count?.at(0)?.quantity
        },
    },
    {
        field: 'diffrence',
        headerName: 'Difference',
        valueGetter:(params)=>{
            return Number(params.row.count?.at(0)?.quantity) - Number(params.row.balance)
        },
        flex:1,
    },
    {
        field: 'wac',
        headerName: 'Cost',
        editable:true,
        type:'number',
        flex:1
    },
    {
        field: 'remark',
        headerName: 'Status',
        editable:false,
        valueGetter:(params)=>{
            return params.row.remark === 'CLOSED' ? params.row.remark : Boolean(params.row.remark) ? 'OPEN':'-'
        },
        flex:0.5
    },
]
export default function InventoryCount(){
    const [store,setStore] = useState<any>(null)
    const [period,setPeriod] = useState<any>(null)
    const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
    const handleRowSelection = (newRowSelectionModel:GridRowSelectionModel)=>{
        setRowSelectionModel(newRowSelectionModel)
    }
    const [periodInputValue,setPeriodInputValue] = useState('')
    const [storeInputValue,setStoreInputValue] = useState('')
    const [openPeriodModal,setOpenPeriodModal] = useState(false)
    const queryClient = useQueryClient()
    const theme = useTheme()
    const {activeBranch} = useContext(BranchContext)
    const {data:stores} = useQuery({
        queryFn:getStores,
        queryKey:['store'],
      })
      const {data:periods} = useQuery({
        queryFn:getPeriodByType,
        queryKey:['period']
      })
    const {data:balanceInfo,refetch,isRefetching} = useQuery({
        queryKey:['balanceInfo'],
        queryFn:()=>getBalanceInfo(period?.code,store?.code),
        enabled:false
    })
    const [snackbar, setSnackbar] = useState<Pick<
    AlertProps,
    'children' | 'severity'
  > | null>(null);

  const handleCloseSnackbar = () => setSnackbar(null);
    const processRowUpdate = useCallback(
        async (newRow: GridRowModel) => {
        const data = {...newRow,store:store?.code,period:period?.code,count:[{quantity:newRow?.count,uom:newRow?.uom}]}
        await axios.put(`${BASE_URL}article/inventorycount`,data);
          setSnackbar({ children: 'successfully saved', severity: 'success' });
          return data;  
        },
        [period,store],
      );
      const handleProcessRowUpdateError = useCallback((error: any) => {
        console.log(error)
        setSnackbar({ children: error.response.data.message, severity: 'error' });
      }, [period,store]);
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] =useState(false)
  const [notificationSeverity,setNotficationSeverity] = useState<'error'|'success'|undefined>()
  const handleNotificationSnackbarClose = ()=>{
    setNotificationSnackbarOpen(false)
  }
  const [removeNotificationSnackbarOpen,setRemoveNotificationSnackbarOpen] =useState(false)
  const [removeNotificationSeverity,setRemoveNotficationSeverity] = useState<'error'|'success'|undefined>()
  const handleRemoveNotificationSnackbarClose = ()=>{
    setRemoveNotificationSnackbarOpen(false)
  }
    const {mutate:commit,error:commitError,isPending:commitPending} = useMutation({
        mutationFn:commitCount,
        mutationKey:['commit_count'],
        onSuccess:()=>{
            setNotficationSeverity('success')
            setRowSelectionModel([])
            queryClient.invalidateQueries({queryKey:['balanceInfo'],type:'all'})
            refetch();
        },
        onError:()=>{
            setNotficationSeverity('error')
        },
        onSettled:()=>{
         setNotificationSnackbarOpen(true)
        }
    })
    const {mutate:remove,error:removeError,isPending:removePending} = useMutation({
        mutationFn:deleteCount,
        mutationKey:['remove_count'],
        onSuccess:()=>{
            setRemoveNotficationSeverity('success')
            setRowSelectionModel([])
            queryClient.invalidateQueries({queryKey:['balanceInfo'],type:'all'})
            refetch();
        },
        onError:()=>{
            setRemoveNotficationSeverity('error')
        },
        onSettled:()=>{
         setRemoveNotificationSnackbarOpen(true)
        }
    })
    const handleCommit = ()=>{
        const payload = {
            article:rowSelectionModel,
            orgUnitDef:activeBranch,
            period:period?.code,
            store:store?.code,
            userId:localStorage.getItem('code')
        }
        if(commitPending){
            return;
        }
    commit(payload)
    }
    const handleRemove = ()=>{
        const removePayload = {
            article:rowSelectionModel,
            orgUnitDef:activeBranch,
            period:period?.code,
            store:store?.code,
            userId:localStorage.getItem('code')
        }
        if(removePending){
            return;
        }
    console.log(removePayload)
    remove(removePayload)
    }
    useEffect(()=>{
    if(Array.isArray(stores) && stores.length > 0){
    const firstStore = stores?.filter((store:any)=>store?.parentId === activeBranch)[0]
    if(firstStore){
        setStore(firstStore)
    }
    }
    },[activeBranch])
    useEffect(()=>{
     if(store && period){
        refetch();
     }
    },[store,period])
    return (
        <Box 
            sx={{
                display:'flex',
                flexDirection:'column',
                gap:1,
                p:1,
                pl:2
                }}>
            <Box sx={{display:'flex',justifyContent:'space-between'}}>
            <Typography
            variant="h5"
            >
        Inventory Count
        </Typography>
         
            </Box>
        <Divider sx={{mb:1}}/>
        <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
       <Box sx={{mt:.5}}>
       <Autocomplete
            options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
            value={store}
            onChange={(_,newValue:any)=>setStore(newValue)}
            inputValue={storeInputValue}
            onInputChange={(_,newValue:string)=>setStoreInputValue(newValue)}
            renderInput={(params) => <TextField {...params} label="Store" />}
            getOptionLabel={(option:any)=>option?.description}
            renderOption={(props, option, { inputValue })=>{
            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
            const descriptionParts = parse(option.description, descriptionMatches);
            return (
                
                <Box component='li' sx={{display:"flex"}} {...props} >
                    <li style={{flexGrow:1}}>
                <div>
                    {descriptionParts?.map((part:any, index:number) => (
                    <span
                        key={index}
                        style={{
                        fontWeight: part.highlight ? 700 : 400,
                        color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                    >
                        {part.text.toUpperCase()}
                    </span>
                    ))}
                </div>
                </li>
                </Box>
                
            );
            }}
            />
       </Box>
        </Grid>
        <Grid item xs={12} sm={4}>
         <Box sx={{display:'flex',alignItems:'center',gap:1,}}>
            <Autocomplete
                sx={{width:'100%'}}
                value={period}
                onChange = {(e,newValue:any)=>setPeriod(newValue)}
                // filterOptions={periodFilterOptions}
                inputValue = {periodInputValue}
                onInputChange={(e,newValue:string)=>setPeriodInputValue(newValue)}
                options={
                    periods?periods?.filter((obj:any, index:any, self:any) =>
                    index === self.findIndex((t:any) => t.periodName === obj.periodName))
                    : []
                }
                getOptionLabel={(option:any)=>option?.periodName}
                renderInput={(params) => <TextField {...params} label="Period" />}
                renderOption={(props, option, { inputValue })=>{
                    const startMatches = match(option.start, inputValue, { insideWords: true });
                    const startParts = parse(option.start, startMatches);
                    const endMatches = match(option.end, inputValue, { insideWords: true });
                    const endParts = parse(option.end, endMatches);
                    const nameMatches = match(option.periodName, inputValue, { insideWords: true });
                    const nameParts = parse(option.periodName, nameMatches);

                    return (
                    
                        <Box component='li' sx={{display:"flex"}} {...props} >
                         <li style={{flexGrow:1}}>
                        <div>
                        {nameParts.map((part:any, index:number) => (
                            <span
                            key={index}
                            style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                            }}
                            >
                             {part.text}
                            </span>
                        ))}
                        </div>
                    </li>
                      
                    </Box>
                        
                    
                    
                    );
                }}
                />
            <Tooltip title="Add New Period">
                <IconButton
                onClick={()=>setOpenPeriodModal(true)}
                >
            <AddCircleOutlinedIcon fontSize="large" color="primary"/>
            </IconButton>
            </Tooltip>
         </Box>
        </Grid>
        <Grid item xs={12} sm={4}>
            <Stack spacing={2} direction={'row'} sx={{mt:1}}>
                <Button
                size="small"
                onClick={()=>refetch()}
                sx={{display:'flex',alignItems:'center',gap:1}}>
                    <Typography variant="body1">
                        Show
                    </Typography>
                    <VisibilityIcon fontSize="small"/>
                </Button>
                {
                    rowSelectionModel?.length > 0 && (
                        <Stack
                        spacing={1}
                        direction={'row'}
                        >
                            <Button
                        disabled={commitPending}
                        onClick={handleCommit}
                        size="small"
                        sx={{display:'flex',alignItems:'center',gap:1}}>
                            <Typography variant="body1">
                                Commit
                            </Typography>
                            <CommitIcon fontSize="small"/>
                        </Button>
                        <Button
                        disabled={removePending}
                        onClick={handleRemove}
                        color="error"
                        size="small"
                        sx={{display:'flex',alignItems:'center',gap:.5}}>
                            <Typography variant="body1">
                                Remove
                            </Typography>
                            <RemoveIcon fontSize="small"/>
                        </Button>
                        </Stack>
                    )
                }
            </Stack>
        </Grid>
        </Grid>
        {
            openPeriodModal&&(
              <Dialog
               
               aria-labelledby="draggable-modal"
              //  style={{cursor:'move'}}
               onClose={()=>setOpenPeriodModal(false)}
               open={openPeriodModal}
               PaperComponent={PaperComponent}
               >
                <DialogTitle style={{ cursor: 'move' }} id='draggable-modal'>
          
        </DialogTitle>
                  <DialogContent>
                  <PeriodForm allowUpdate={false} closeForm={()=>setOpenPeriodModal(false)}/>
                  </DialogContent>
              </Dialog>
            )

          }
        <Box sx={{ height:'100vh',}}>
      <CountGrid
       data={balanceInfo && store && period
        ?
        balanceInfo
        :
        []
    }
    loading={isRefetching}
    columns={columns}
    period={period}
    processRowUpdate={processRowUpdate}
    handleProcessRowUpdateError={handleProcessRowUpdateError}
    rowSelectionModel={rowSelectionModel}
    handleRowSelction={handleRowSelection}
      />
    </Box>
    {!!snackbar && (
        <Snackbar
          open
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          onClose={handleCloseSnackbar}
          autoHideDuration={6000}
        >
          <Alert {...snackbar} onClose={handleCloseSnackbar} />
        </Snackbar>
      )}
       { 
         notificationSnackbarOpen&&(
          <CustomAlert
          open={notificationSnackbarOpen}
          handleSnackBarClose = {handleNotificationSnackbarClose}
          severity={notificationSeverity}
          errorMessage={commitError?.message}
          successMessage="Successfuly commited"
          />
         ) 
      }
       { 
         removeNotificationSnackbarOpen&&(
          <CustomAlert
          open={removeNotificationSnackbarOpen}
          handleSnackBarClose = {handleRemoveNotificationSnackbarClose}
          severity={removeNotificationSeverity}
          errorMessage={removeError?.message}
          successMessage="Successfuly Removed"
          />
         ) 
      }
        </Box>
    )
}
interface CountGridProps {
    data:any,
    loading:boolean,
    columns:any,
    processRowUpdate:any
    handleProcessRowUpdateError:any,
    period:any,
    rowSelectionModel:GridRowSelectionModel,
    handleRowSelction:(newRowSelectionModel: GridRowSelectionModel) => void
}
function CountGrid(props:CountGridProps){
const {data,loading,columns,processRowUpdate,handleProcessRowUpdateError,period,rowSelectionModel,handleRowSelction} = props
    return (
        <DataGrid
        disableColumnFilter
        disableColumnSelector
        disableDensitySelector
        disableRowSelectionOnClick   
        rowSelection
        checkboxSelection
       rows={data}
       loading={loading}
       columns={columns}
       getRowId={(row)=>row?.article}
       processRowUpdate={processRowUpdate}
       onProcessRowUpdateError={handleProcessRowUpdateError}
       slots={{ toolbar: GridToolbar }}
       rowSelectionModel={rowSelectionModel}
       onRowSelectionModelChange={handleRowSelction}
       slotProps={{
           toolbar:{
               showQuickFilter:true,
               printOptions:{
                   disableToolbarButton:true
               },
               csvOptions:{
                   utf8WithBom:true,
                   fileName:`${period?period?.periodName:"today's"} count`
               }
           
           }
       }}
       isRowSelectable={(params)=>params.row?.remark !== 'CLOSED' && Boolean(params.row?.remark)}
       isCellEditable={(params)=>params.row.remark !== 'CLOSED'}
     />
    )
}