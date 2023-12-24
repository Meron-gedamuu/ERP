import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import { useQuery } from "@tanstack/react-query";
import getStores from "../../api/Warehouse/store/getStores";
import { useCallback, useEffect, useState } from "react";
import Autocomplete, { createFilterOptions } from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Box, Button, Dialog, DialogContent, DialogTitle, IconButton, Snackbar, Stack, Tooltip, Typography } from "@mui/material";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import {useTheme} from '@mui/material'
import getPeriodByType from "../../api/common/getPeriodByType";
import dayjs from "dayjs";
import AddCircleOutlinedIcon from '@mui/icons-material/AddCircleOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SaveIcon from '@mui/icons-material/Save';
import PeriodForm from "../period/periodForm";
import { PaperComponent } from "../v/documentPrepareForm";
import { DataGrid, GridCellEditStopParams, GridCellEditStopReasons, GridColDef, GridRowModel, GridToolbar, GridValueFormatterParams, MuiEvent} from '@mui/x-data-grid';
import Alert, { AlertProps } from '@mui/material/Alert';
import getBalanceInfo from "../../api/count/getBalanceInfo";
import axios from 'axios'
import BASE_URL from "../../api/apiConfig";
export default function InventoryCount(){
    const [store,setStore] = useState<any>(null)
    const [period,setPeriod] = useState<any>(null)
    const columns:GridColDef[] = [
        {
            field: 'article',
            headerName: 'Item Code',
            
        },
        {
            field: 'name',
            headerName: 'Item Name',
            width:200
            
        },
        {
            field: 'balance',
            headerName: 'Balance',
            type:'number',
        },
        {
            field: 'count',
            headerName: 'Count',
            type:'number',
            editable:true
        },
        {
            field: 'diffrence',
            headerName: 'Difference',
            valueGetter:(params)=>{
                return Number(params.row.count) - Number(params.row.balance)
            }
            
        },
        {
            field: 'wac',
            headerName: 'Cost',
            editable:true,
            type:'number'
        },
    ]
    const [periodInputValue,setPeriodInputValue] = useState('')
    const [storeInputValue,setStoreInputValue] = useState('')
    const [openPeriodModal,setOpenPeriodModal] = useState(false)
    const theme = useTheme()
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
          // Make the HTTP request to save in the backend
        //   const countData = {...newRow,store:store?.code,period:period?.code}
          const response = await axios.put(`${BASE_URL}article/inventoryCount`,{...newRow});
          setSnackbar({ children: 'successfully saved', severity: 'success' });
          return response;  
        },
        [],
      );
    
      const handleProcessRowUpdateError = useCallback((error: any) => {
        console.log(error)
        setSnackbar({ children: error.response.data.message, severity: 'error' });
      }, []);
    return (
        <Box sx={{display:'flex',flexDirection:'column',gap:1}}>
        <h2>
        Inventory Count
        </h2>
        <Divider sx={{mb:1}}/>
        <Grid container spacing={2} sx={{ml:2}}>
        <Grid item xs={12} sm={4}>
       <Box sx={{mt:.5}}>
       <Autocomplete
            options={stores?stores:[]}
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
                       {/* <Box sx={{display:'flex',gap:1}}>
                       <li>
                        
                        <div>
                    {startParts.map((part:any, index:number) => (
                        <span
                        key={index}
                        style={{
                            fontWeight: part.highlight ? 700 : 400,
                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                        >
                        {dayjs(part.text).format('DD-YY-MM')==='Invalid Date'?'':dayjs(part.text).format('DD-YY-MM')}
                        
                        </span>
                    ))}
                    </div>
                    
                </li>

                    <li>
                    <div>
                    {endParts.map((part:any, index:number) => (
                        <span
                        key={index}
                        style={{
                            fontWeight: part.highlight ? 700 : 400,
                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                        >
                        
                        {dayjs(part.text).format('DD-YY-MM')==='Invalid Date'?'':dayjs(part.text).format('DD-YY-MM')}
                        </span>
                    ))}
                    </div>
                </li>
                    
                       </Box> */}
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
            <Stack spacing={1} direction={'row'} sx={{mt:1}}>
                <Button
                onClick={()=>refetch()}
                sx={{borderRadius:'8px',display:'flex',alignItems:'center',gap:1}}>
                    <Typography variant="body1">
                        Show
                    </Typography>
                    <VisibilityIcon/>
                </Button>
                {/* <Button sx={{borderRadius:'8px',display:'flex',alignItems:'center',gap:1}}>
                    <Typography variant="body1">
                        Save
                    </Typography>
                    <SaveIcon/>
                </Button> */}
            </Stack>
        </Grid>
        </Grid>
        {
            openPeriodModal&&(
              <Dialog
               
               aria-labelledby="draggable-new-consignee"
              //  style={{cursor:'move'}}
               onClose={()=>setOpenPeriodModal(false)}
               open={openPeriodModal}
               PaperComponent={PaperComponent}
               >
                <DialogTitle style={{ cursor: 'move' }} id='draggable-new-consignee'>
          
        </DialogTitle>
                  <DialogContent>
                  <PeriodForm allowUpdate={false} closeForm={()=>setOpenPeriodModal(false)}/>
                  </DialogContent>
              </Dialog>
            )

          }
        <Box sx={{ height:400,mt:1,ml:4,mr:4}}>
      <DataGrid
         disableColumnFilter
         disableColumnSelector
         disableDensitySelector
         disableRowSelectionOnClick
        rows={balanceInfo
            ?
            balanceInfo
            :
            []
        }
        loading={isRefetching}
        columns={columns}
        getRowId={(row)=>row?.article}
        processRowUpdate={processRowUpdate}
        onProcessRowUpdateError={handleProcessRowUpdateError}
        slots={{ toolbar: GridToolbar }}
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
        </Box>
    )
}