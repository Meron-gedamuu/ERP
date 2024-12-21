import Divider from "@mui/material/Divider";
import Grid from "@mui/material/Grid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import getStores from "../../api/Warehouse/store/getStores";
import { forwardRef, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Autocomplete, { createFilterOptions } from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import { Box, Button, Drawer, FormControl, InputLabel, MenuItem, Modal, Select, Snackbar, Stack, Switch, Typography } from "@mui/material";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import {useTheme} from '@mui/material'
import getPeriodByType from "../../api/common/getPeriodByType";
import dayjs, { Dayjs } from "dayjs";
import VisibilityIcon from '@mui/icons-material/Visibility';
import PeriodForm from "../period/periodForm";
import { PaperComponent } from "../v/documentPrepareForm";
import { DataGrid,GridColDef, GridRowModel, GridRowSelectionModel, GridToolbar,} from '@mui/x-data-grid';
import Alert, { AlertProps } from '@mui/material/Alert';
import getBalanceInfo from "../../api/count/getBalanceInfo";
import axios from 'axios'
import BASE_URL from "../../api/apiConfig";
import { BranchContext } from "../../components/context/branchContext";
import CommitIcon from '@mui/icons-material/Commit';
import commitCount from "../../api/count/commitCount";
import CustomAlert from "../../components/common/alert";
import RemoveIcon from '@mui/icons-material/Remove';
import deleteCount from "../../api/count/deleteCount";
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { styled } from '@mui/material/styles';
import { DrawerHeader } from "../root";
import SalesExtenssion from "./salesExtInfn";
import { DatePicker } from "@mui/x-date-pickers";
import utc from 'dayjs/plugin/utc'
import getConfiguration from "../../api/common/getConfigurationSetting";
import { Navigate, useNavigate } from "react-router-dom";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import ReactDataGrid from 'react-data-grid'
const types = [
    {
      name:'Item',
      code:1,
    },
    {
      name:'Product',
      code:2
    }
  ]
dayjs.extend(utc)
const Transition = forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
    '& .row-style--CLOSED': {
      color:'red',
    },
    '& .row-style--OPEN': {
      color:'green',
    },
    // '& .row-style--VOID': {
    //    color:'red',
    //    textDecoration:'line-through'
    // },
  }));
export default function InventoryCount(){
    const [store,setStore] = useState<any>(null)
    const [period,setPeriod] = useState<any>(null)
    const userDocuments = JSON.parse(localStorage.getItem('userDocuments') as string)
    const navigate = useNavigate();
    const [type,setType] = useState<1|2>(1)
    const [openPeriod,setOpenPeriod] = useState(false)
    const [openModal,setOPenModal] = useState(true)
    const [openSalesExt,setOpenSalesExt] = useState(false)
    const handleOpenSalesExt = ()=>setOpenSalesExt(true)
    const handleCloseSalesExt = ()=>setOpenSalesExt(false)
    const [priceType,setPriceType] = useState<any>(null)
    const [priceTypeInputValue,setPriceTypeInputValue] = useState('')
    const defaultDate = dayjs()
    const [date,setDate] = useState<Dayjs|null>(defaultDate)
      const handleClose = () => {
        setOPenModal(false);
        
      };
    const userAllowedCountActivites = userDocuments?.find((ud:any)=>ud?.voucherDefinition === '109')?.ActivityDefn?.map((ad:any)=>ad?.objectstateCode)
    const userHasCountPreparePrevilage = userAllowedCountActivites?.includes("OSD000000043")
    const userHasCommitPrevilage = userAllowedCountActivites?.includes("OSD000000101")
    const userHasRemoveCountPrevilage = userAllowedCountActivites?.includes("OSD000000049")  
    const userAllowedSalesActivites = userDocuments?.find((ud:any)=>ud?.voucherDefinition === '106')?.ActivityDefn?.map((ad:any)=>ad?.objectstateCode)
    const userHasSalesPreparePrevilage = userAllowedSalesActivites?.includes("OSD000000102")  
    const userAllowedSalesReturnActivites = userDocuments?.find((ud:any)=>ud?.voucherDefinition === '104')?.ActivityDefn?.map((ad:any)=>ad?.objectstateCode)
    const userHasSalesReturnEntryPrevilage = userAllowedSalesReturnActivites?.includes("OSD000000043")  
    const [salesMode, setSalesMode] = useState<boolean | undefined>((userHasSalesPreparePrevilage && !userHasCountPreparePrevilage) ? true : (!userHasSalesPreparePrevilage && userHasCountPreparePrevilage) ? false : undefined);
    const [salesType,setSalesType] = useState<'sales'|'return'>('return')
    const [includeCost,setIncludeCost] = useState(false)
    const initialColumns:GridColDef[] = 
        [
            {
                field: 'article',
                headerName: 'Item Code',
                width:150
            },
            {
                field: 'name',
                headerName: 'Item Name',
                width:150
                
            },
            {
                field: 'balance',
                headerName: 'Balance',
                type:'number',
                width:150
            },
            {
                field: 'count',
                headerName: salesMode ? (salesType === 'return' ? 'Sales Return' : 'Sales') : 'Count',
                type:'number',
                editable:true,
                width:150,
                valueGetter:(_,row)=>{
                    return row.count?.at(0)?.quantity
                },
            },
            {
                field: 'diffrence',
                headerName: salesMode ? (salesType === 'sales' ? 'Sales Return' : 'Sales') : 'Difference',
                width:150,
                valueGetter:(_,row)=>{
                    return  salesMode ? Math.abs(Number(row.count?.at(0)?.quantity) - Number(row.balance)) : Number(row.count?.at(0)?.quantity) - Number(row.balance)
                },
            },
            {
                field: 'wac',
                headerName: salesMode ? 'Price' : 'Cost',
                editable:true,
                width:150,
                type:'number',
            },
            {
                field: 'batch',
                headerName: 'Status',
                editable:false,
                width:150,
                valueGetter:(_,row)=>{
                    return row.batch === 'CLOSED' ? row.batch : row.remark ? 'OPEN' : '-'
                },
            },
        ]
    
    const [columns,setColumns] = useState<GridColDef[]>(initialColumns)
    const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
    const handleRowSelection = (newRowSelectionModel:GridRowSelectionModel)=>{
        setRowSelectionModel(newRowSelectionModel)
    }
    const [periodInputValue,setPeriodInputValue] = useState('')
    const [storeInputValue,setStoreInputValue] = useState('')
    const queryClient = useQueryClient()
    const theme = useTheme()
    const {activeBranch} = useContext(BranchContext)
    const {data:stores,isLoading:storesLoading} = useQuery({
        queryFn:()=>getStores(activeBranch),
        queryKey:['store',activeBranch],
      })
      const {data:periods,isLoading:periodLoading} = useQuery({
        queryFn:getPeriodByType,
        queryKey:['period'],
        enabled:openPeriod
      })
      const {data:configuration} = useQuery({
        queryKey:['configuration_settings'],
        queryFn:()=>getConfiguration({reference:'106',attribute:'With holding Type'}),
        enabled:Boolean(activeBranch)
       })
    const withHoldingType:'NotApplicable'|'Payable'|'Receivable' = configuration?.at(0)?.currentValue
    const {data:balanceInfo,refetch,isFetching} = useQuery({
        queryKey:['balanceInfo',salesMode],
        queryFn:()=>getBalanceInfo({
            period:dayjs.utc(date).format('YYYY-MM-DD'),
            store:store?.code,
            salesMode:salesMode as boolean,
            priceType:priceType?.storeSpecialization || undefined,
            wac:includeCost
        }),
        enabled:false
    })
    const [snackbar, setSnackbar] = useState<Pick<
    AlertProps,
    'children' | 'severity'
  > | null>(null);
  const handleCloseSnackbar = () => setSnackbar(null);
    const processRowUpdate = useCallback(
        async (newRow: GridRowModel) => {
        if((Number(newRow?.count) > Number(newRow?.balance)) && salesMode){
             throw {
                response:{
                    data:{
                        message:'Invalid entry'
                    }
                }
            }
        }
        const data:any = {
            ...newRow,
            store:store?.code,
            period:dayjs.utc(date).format('YYYY-MM-DD'),
            count:[{quantity:Array.isArray(newRow?.count) ? newRow?.count?.at(0)?.quantity : newRow?.count,uom:newRow?.uom}]}
        // if(priceType){
        //     data.type = priceType.storeSpecialization
        // }
        await axios.put(`${BASE_URL}article/inventorycount`,data);
          setSnackbar({ children: 'successfully saved', severity: 'success' });
          queryClient.invalidateQueries({queryKey:['balanceInfo']})
          return data;  
        },
        [date,store,salesMode],
      );
      const handleProcessRowUpdateError = useCallback((error: any) => {
        setSnackbar({ children: error.response.data.message, severity: 'error' });
      }, [date,store]);
  const [notificationSnackbarOpen,setNotificationSnackbarOpen] =useState(false)
  const [notificationSeverity,setNotficationSeverity] = useState<'error'|'success'|undefined>()
  const {smallScreen} = useSmallScreen();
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
            handleCloseSalesExt();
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
    const handleCommit = (priceType?:string,extenssion?:any[],withholdingAmount?:number)=>{
        const payload:any = {
            orgUnitDef:activeBranch,
            // period:period?.code,
            period:dayjs.utc(date).format('YYYY-MM-DD'),
            store:store?.code,
            userId:localStorage.getItem('code'),
            count:!salesMode
        }
      
        if(!salesMode){
            payload.article = rowSelectionModel
        }
        if(salesMode && (priceType && extenssion)){
            payload.type = priceType
            payload.voucher_extension = extenssion
            payload.sales = salesType === 'return' ? false : true
        }
        if(salesMode && typeof withholdingAmount === 'number' && withHoldingType !== 'NotApplicable'){
            payload.witholding = withholdingAmount
            payload.withHoldingType = withHoldingType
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
            // period:period?.code,
            period:dayjs.utc(date).format('YYYY-MM-DD'),
            store:store?.code,
            userId:localStorage.getItem('code')
        }
        if(removePending){
            return;
        }
    remove(removePayload)
    }
    useEffect(()=>{
    if(Array.isArray(stores) && stores.length > 0){
    const defaultStore = stores?.find((s:any)=>s?.abbriviation === 'isDefault')
    if(defaultStore){
        setStore(defaultStore)
        return;
    }
    }
    setStore(null)
    },[stores])
    useEffect(()=>{
    if(Array.isArray(balanceInfo) && balanceInfo?.length > 0){
        const b = balanceInfo[0]
        const store = b?.store
        const storeDetail = stores?.find((s:any)=>s?.code === store)
        if(store?.code !== storeDetail?.code){
            setStore(storeDetail)
        }
    }
    },[balanceInfo])
    useEffect(()=>{
     const storeSpecialization = store?.specializationType
     const defaultSpecialization = storeSpecialization?.find((s:any)=>s?.isDefault)
     if(defaultSpecialization){
        setPriceType(defaultSpecialization)
        return;
     }
     setPriceType(null)
    },[store])
    useEffect(()=>{
        if(!includeCost){
        setColumns((columns)=>columns?.filter((col)=>col?.field !== 'wac'));
        return;
        }
        setColumns(initialColumns)
    },[includeCost])
    return (
       <>
       {
        openModal && (userHasSalesPreparePrevilage && userHasCountPreparePrevilage) ? 
        (
            <Dialog
            open={openModal}
            TransitionComponent={Transition}
            keepMounted
            onClose={()=>{
                setOPenModal(false)
                navigate(-1)
            }}
            aria-describedby="count-dialog"
          >
            <DialogTitle>{"Select Your Action"}</DialogTitle>
            <DialogContent>
              <DialogContentText id="count-dialog">
               Please choose an action to proceed: You can either perform an inventory count or generate sales from sales return data
               </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button 
              onClick={()=>{
                setSalesMode(false)
                handleClose();
              }}
              >
                Count
             </Button>
              <Button 
              onClick={()=>{
                setSalesMode(true)
                handleClose();
              }}
              >
                Sales
                </Button>
            </DialogActions>
          </Dialog>
        ):
        (
            <Box 
            sx={{
                display:'flex',
                flexDirection:'column',
                gap:1,
                // p:1,
                pl:2
                }}>
            <Box sx={{display:'flex',justifyContent:'space-between'}}>
            <Typography
            variant="h5"
            >
             {
                salesMode ? (salesType === 'return' ? 'Sales Return' : 'Sales') : 'Inventory Count'
             }
            </Typography>
              <Stack
                direction={'row'}
                alignItems={'center'}
                spacing={2}
              >
              <Typography>
                {
                    salesMode ? 'Sales Mode' : 'Count Mode'
                }
             </Typography>
                {
                    salesMode && (
                        <Switch
                        checked={salesType==='sales'}
                        onChange={()=>{
                           if(salesType==='sales'){
                               setSalesType('return')
                               return;
                           }
                           setSalesType('sales')
                        }}
                      />
                    )
                }
              </Stack>
            </Box>
        <Divider sx={{mb:1}}/>
        <Grid 
            container 
            spacing={2}
            alignItems={'center'}
            >
        <Grid item xs={12} sm={3}>
       <Autocomplete
            options={stores ? stores?.filter((s:any)=>s.parentId === activeBranch):[]}
            value={store}
            loading = {storesLoading}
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
        </Grid>
        <Grid item xs={12} sm={3}>
        <FormControl fullWidth>
         <InputLabel id="type-select-label">Type</InputLabel>
         <Select
            labelId="type-select-label"
            id="type-simple-select"
            value={type}
            onChange={(e)=>setType(e.target.value as 1|2)}
            label="Type"
            fullWidth
            placeholder="Select Type"
          >
            {
              types?.map((type)=>(
                <MenuItem value={type?.code}>{type?.name}</MenuItem>
              ))
            }
          </Select>
         </FormControl>
        </Grid>
        {
            salesMode && (
                <Grid item xs={12} sm={3}>
                <Autocomplete
                    value={priceType}
                    onChange = {(e,newValue:any)=>setPriceType(newValue)}
                    inputValue = {priceTypeInputValue}
                    onInputChange={(e,newValue:string)=>setPriceTypeInputValue(newValue)}
                    options={store ? store?.specializationType : []}
                    getOptionLabel={(option:any)=>option?.storeSpecializationDescription}
                    renderInput={(params) => <TextField {...params} label="Price Type" />}
                    disabled = {store?.specializationType?.length === 1}
                />
                </Grid>
            )
        }
        <Grid item xs={12} sm={3}>
            <Autocomplete
                sx={{width:'100%'}}
                value={period}
                open={openPeriod}
                loading={periodLoading}
                onClose={()=>setOpenPeriod(false)}
                onOpen={()=>setOpenPeriod(true)}
                onChange = {(e,newValue:any)=>{
                    setPeriod(newValue)
                    setDate(dayjs.utc(newValue?.end))
                }}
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
        </Grid>
        <Grid item xs={12} sm={3}>
           <DatePicker
           value={date}
           onChange={(value)=>setDate(value)}
           />
        </Grid>
        <Grid item xs={12} sm={3}>
            <Stack spacing={2} direction={'row'} alignItems={'center'}>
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
                           {
                            userHasCommitPrevilage &&
                           ( <Button
                        disabled={commitPending}
                        onClick={()=>handleCommit()}
                        size="small"
                        sx={{display:'flex',alignItems:'center',gap:1}}>
                            <Typography variant="body2">
                                Commit
                            </Typography>
                            <CommitIcon fontSize="small" />
                        </Button>
                        )
                        }
                         {
                            userHasRemoveCountPrevilage && (
                                <Button
                                disabled={removePending}
                                onClick={handleRemove}
                                color="error"
                                size="small"
                                sx={{display:'flex',alignItems:'center',gap:.5}}
                                >
                            <Typography variant="body2">
                                Remove
                            </Typography>
                            <RemoveIcon fontSize="small"/>
                        </Button>
                            )
                         }
                        </Stack>
                    )
                }
                {
                    salesMode && userHasSalesPreparePrevilage && Array.isArray(balanceInfo) && balanceInfo?.length>0 && (
                        <Button
                        // size="small"
                        disabled={commitPending}
                        // onClick={handleCommit}
                        onClick={handleOpenSalesExt}
                        sx={{display:'flex',alignItems:'center',gap:.5}}
                        >
                            <Typography variant="body2">
                                Create Sales
                            </Typography>
                            <MonetizationOnIcon fontSize="small"/>
                        </Button>
                    )
                }
               
            </Stack>
        </Grid>
        <Grid
          item
          xs={12}
          sm={3}
        >
             <Stack
                  direction={'row'}
                  spacing={1}
                  alignItems={'center'}
                >
                <Typography>
                    {
                        `Include ${salesMode ? 'Price' : 'Cost'} ?`
                    }
                </Typography>
                <Switch
                  checked={includeCost}
                  onChange={(e)=>setIncludeCost(e.target.checked)}
                />
                </Stack>
        </Grid>
        </Grid>
        <Box sx={{ height:'100vh',}}>
       <StyledDataGrid
        disableColumnFilter
        disableColumnSelector
        disableDensitySelector
        disableRowSelectionOnClick   
        rowSelection = {!salesMode && (userHasCommitPrevilage || userHasRemoveCountPrevilage)}
        checkboxSelection = {!salesMode && (userHasCommitPrevilage || userHasRemoveCountPrevilage)}
       rows={balanceInfo && store && date
        ?
        balanceInfo
        :
        []
    }
       loading={isFetching}
       columns={columns}
       getRowId={(row)=>row?.article}
       processRowUpdate={processRowUpdate}
       onProcessRowUpdateError={handleProcessRowUpdateError}
       slots={{ toolbar: GridToolbar }}
       rowSelectionModel={rowSelectionModel}
       onRowSelectionModelChange={handleRowSelection}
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
       isRowSelectable={(params)=>params.row?.batch !== 'CLOSED' && Boolean(params.row?.remark)}
       isCellEditable={(params)=>params.row.batch !== 'CLOSED' && (userHasCountPreparePrevilage || userHasSalesReturnEntryPrevilage)}
       getRowClassName={(params) =>  `row-style--${params.row.batch}`} 
     />
     {/* <ReactDataGrid
       columns={columns?.map((col)=>({key:col?.field,name:col?.headerName as string}))}
       rows={balanceInfo && store && date
        ?
        balanceInfo
        :
        []
    }
      rowKeyGetter={(row:any)=>row?.article}
      
     /> */}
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
      {
        openSalesExt && (
            <Modal
            open={openSalesExt}
            >
                <Box
                sx={{
                    position: 'absolute',
                    left: smallScreen ? 2 : 200,
                    width: smallScreen ? '100%' : '60%',
                    bgcolor: 'background.paper',
                    p: 2,
                    pl:3,
                    pr:8,
                    display:'flex',
                    flexDirection:'column',
                    gap:1,
                    }}
                >
                <SalesExtenssion 
                handleClose={handleCloseSalesExt}
                priceTypes = {store ? store?.specializationType : []}
                onSave={handleCommit}
                savePending={commitPending}
                withholdingType={withHoldingType}
                />
                </Box>
            </Modal>
        )
      }
       </>
    )
}
