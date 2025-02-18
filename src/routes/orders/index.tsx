import { Autocomplete, Box, Button, Dialog, Divider, FormControl, Grid, IconButton, InputLabel, Paper, Stack, TextField, Tooltip, Typography,useTheme,MenuItem, Modal, Menu, createFilterOptions } from "@mui/material";
import FilterAltRoundedIcon from '@mui/icons-material/FilterAltRounded';
import AddIcon from '@mui/icons-material/Add';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import { DataGrid, GridColDef,GridRowSelectionModel } from "@mui/x-data-grid";
import * as React from 'react'
import Drawer from '@mui/material/Drawer';
import SingleOrderDetail from "./singleOrderDetail";
import CloseIcon from '@mui/icons-material/Close'
import ModeEditOutlineIcon from '@mui/icons-material/ModeEditOutline';
import PaidIcon from '@mui/icons-material/Paid';
import PrintIcon from '@mui/icons-material/Print'
import { useReactToPrint } from "react-to-print";
import { useNavigate } from "react-router-dom";
import { DrawerHeader } from "../root";
import { useMutation, useQuery,useQueryClient} from "@tanstack/react-query";
import useDate from "../../Utils/useDate";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import getUsers from "../../api/User/getUsersForLogin";
import Select ,{SelectChangeEvent} from '@mui/material/Select'
import dayjs, { Dayjs } from 'dayjs';
import dateCriteria from "../../Utils/dateCriteria";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import getDocumentStates from "../../api/document/getDocumentStateList";
import {DatePicker } from "@mui/x-date-pickers";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import { PaymentRow, StyledTableCell, StyledTableRow,TableTextField } from "./orderForm";
import { randomId } from "@mui/x-data-grid-generator";
import HighlightOffOutlinedIcon from '@mui/icons-material/HighlightOffOutlined';
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import SaveIcon from '@mui/icons-material/Save';
import CustomAlert from "../../components/common/alert";
import { styled } from '@mui/material/styles';
import getLookups from "../../api/common/getLookups";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import getDocumentPrivelages from "../../api/document/getDocumentPrivielages";
import updateDocumentState from "../../api/document/upateDocumentState";
import MoreVertIcon from '@mui/icons-material/MoreVert';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import PreviewDialog from "../../components/common/previewDialog";
import OrderReport from "./orderReport";
import FilterListIcon from '@mui/icons-material/FilterList';
import { BranchContext } from "../../components/context/branchContext";
import getUserDetail from "../../api/User/getUserDetail";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
import getOrders from "../../api/document/orders/getOrders";
import completeOrder from "../../api/document/orders/completeOrder";
const date = dayjs()
const StyledDataGrid2 = styled(DataGrid)(({ theme }) => ({
  '& .row-style--PREPARED': {
    color:'#0182E1',
  },
  '& .row-style--DELIVERED': {
    color:'#239B56',
  },
  '& .row-style--VOID': {
     color:'red',
     textDecoration:'line-through'
  },
  '& .row-style--EDITED': {
    color:'#645C5E',
 },
 '& .row-style--TRANSFERRED': {
  color:'#FC68B2',
},
'& .row-style--RECEIVED': {
  color:'#9173F6',
},
}));
const columns: GridColDef[] = [
    { field: 'voucherCode', headerName: 'Order Code', width: 150 },
    { field: 'IssuedDate', headerName: 'Issue Date', width: 150,
       valueGetter:((_,row)=>{
           const date = new Date(row?.IssuedDate);
           return date
         }),
         valueFormatter:(value)=>{
           return dayjs.utc(value).format('ddd DD MMM YYYY HH:mm:ss')
         }  
      },
      { field: 'deliveryDate', headerName: 'Delivery Date', width: 150,
      valueGetter:((_,row)=>{
        const date = new Date(row.orderInfo?.deliverd_date ? row.orderInfo?.deliverd_date : row.orderInfo?.maturityDate).toUTCString().split(' ').slice(0, 4).join(' ');
        // return `${date.toDateString()} ${date.toTimeString()}`
        return date
      })
      },
    {field:'userName',headerName:'User',width:150},
    {field:'consigneeName',headerName:'Customer Name',width:150},
    {field:'consigneeTelephone',headerName:'Phone Number',width:150},
    { field: 'LastObjectStateDesc', headerName: 'Status', width: 100 },
    {field:'advance',headerName:'Paid Amount',width:150,type:'number',
      valueGetter:((_,row)=>{
        const advance = row.orderInfo.amountPaid
        return advance
      })
      },
    {field:'remaining',headerName:'Remaining',width:150,type:'number',
      valueGetter:((_,row)=>{
      const remaining = row.orderInfo.grandTotal - row.orderInfo.amountPaid
      return remaining
      })
    },
  ];
export default function Orders(){
  const [rowSelectionModel, setRowSelectionModel] =React.useState<GridRowSelectionModel>([]);
  const queryClient = useQueryClient()
  const [showDetail,setShowDetail] = React.useState(false)
  const navigate = useNavigate()
  const [selectedOrder,setSelectedOrder] = React.useState('') 
  const [openReport,setOpenReport] = React.useState(false)
  const theme = useTheme()
  const [branch,setBranch] = React.useState<any>([])
  const componentRef = React.useRef<HTMLElement|null>(null)
    const handlePrint = useReactToPrint({
      content:()=>componentRef.current
    })
 const [dateCriterion,setDateCriterion]=React.useState<string>('daily')
 const [consignee,setConsignee] = React.useState<any>(null)
const [consigneeInputValue,setConsigneeInputValue] = React.useState('')
const handleConsigneeChange = (e:any,newValue:any)=>{
  
  setConsignee(newValue)
}
const handleConsigneeInputChange = (e:any,newValue:any)=>{
  
  setConsigneeInputValue(newValue)
}
const [code,setCode] = React.useState('')
const [state, setState] = React.useState('');
const handleStateChange = (event: SelectChangeEvent) => {
  setState(event.target.value as string);
  }
const {
  fromDate,
  toDate,
  handleFromDate,
  handleToDate
} = useDate(dateCriterion)
 const {data:orders,isLoading,refetch,isRefetching} = useQuery({
  queryKey:['orders',branch,fromDate,toDate],
  queryFn:()=>getOrders({
    code,
    user:user?.code,
    issuedDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
    issueDateEnd:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
    ObjectStateDescription:state,
    consignee:consignee?.OrganizationCode,
    branch:branch?.length>0?branch?.map((b:any)=>b?.code)?.join(','):userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),
  })
 })
 const {data:forLoopUsers} = useQuery({
  queryKey:['4loop_users'],
  queryFn:getUsers,
})
const {data:consignees} = useQuery({
  queryKey:['consignees'],
  queryFn:()=>getConsigneesForDocumentBrowser({
      gslType:6
    })
})
const {data:documetnSates} = useQuery({
  queryKey:['documetn_states',],
  queryFn:()=>getDocumentStates('102')
 })
 const {data:paymentMethods} = useQuery({
  queryKey:['paymentMethods'],
  queryFn:()=>getLookups('Payment Methods','CoMP000000188')
})
const {data:activityPrevilages} = useQuery({
  queryKey:['documentPrevilages',],
  queryFn:()=>getDocumentPrivelages({voucherDef:'102',loggedInUserCode:localStorage.getItem('code') as string})
 })
 const bulkUpdateMutation = useMutation({
  //networkMode:'always',
  mutationFn:updateDocumentState,
  onSuccess:()=>{
    setBulkNotficationSeverity('success')
    queryClient.invalidateQueries({queryKey:['orders']})
  },
  onError:()=>{
    setBulkNotficationSeverity('error')
  },
  onSettled:()=>{
    setBulkNotificationSnackbarOpen(true)
  }
})
const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)
 const [userHasEditPrevilage,setUserHasEditPrevilage] = React.useState(false)
 const [bulkAnchorEl, setBulkAnchorEl] = React.useState<null | HTMLElement>(null);
  const bulkOpen = Boolean(bulkAnchorEl);
  const handleBulkClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setBulkAnchorEl(event.currentTarget);
  };
  const handleBulkClose = () => {
    setBulkAnchorEl(null);
    setRowSelectionModel([])
  };
  const [moreAnchorEl, setMoreAnchorEl] = React.useState<null | HTMLElement>(null);
  const moreOpen = Boolean(moreAnchorEl);
  const handleMoreClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setMoreAnchorEl(event.currentTarget);
  };
  const handleMoreClose = () => {
    setMoreAnchorEl(null);
  };

  const handleObjectstateClick = (OS:any,orderCode?:string)=>{
    if(rowSelectionModel?.length === 0 && !orderCode){
      return 
    }
    if(bulkUpdateMutation.isPending){
      return;
    }

    const updateData = {
      ids:orderCode?[orderCode]:rowSelectionModel,
      isvoid:OS?.objectstateCode==='OSD000000044'?true:false,
      // isissued:false,
      objectstate:OS?.objectstateCode,
      user:localStorage.getItem('code'),
      activitiyDefinition:OS.activityDefinition,
      orgUnitDef:activeBranch,
    }
    bulkUpdateMutation.mutate(updateData)
    handleBulkClose()
    handleMoreClose()
  }
  const {activeBranch}  = React.useContext(BranchContext)
  const [branchInputValue,setBranchInputValue] = React.useState('')
  const {data:userDetail,isLoading:userDetailLoading} = useQuery({
    queryKey:['userDetail'],
    queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
  })
const orderDetail = orders?.find((order:any)=>order.voucherCode === selectedOrder)
const paymentDue = orderDetail?.orderInfo?.grandTotal - orderDetail?.orderInfo?.amountPaid
const [user,setUser] = React.useState<any>(null)
const [userInputValue,setUserInputValue] = React.useState('')
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
const [openFilter,setOpenfilter] = React.useState(false)
const smallScreen = useSmallScreen()
const [openSettlement,setOpenSettelment] = React.useState(false)
const [deliveryDate,setDeliveryDate] = React.useState<Dayjs|null>(date)
const [paymentRows,setPaymentRows] = React.useState<PaymentRow[]>([
  {
    id:randomId(),
    method:'LKUP000000508',
    amount:`0`,
    referenceNumber:'',
    remark:'',
  }
])
const onlyOnePaymentRowLeft = paymentRows?.length === 1
  const handlePaymentRowRemove = (id:string)=>{
  if(onlyOnePaymentRowLeft){
    return;
  }
  setPaymentRows(paymentRows.filter((row:any)=>row.id !== id))
  }
  const resetPaymentRow = (rowId:string,)=>{
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row)=>row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row)=>row?.id === rowId)
    let updatedRow:any = {}
    if(rowIndexToUpdate !== -1 && rowToUpdate){
       updatedRow = {...rowToUpdate,method:'LKUP000000508',amount:'0',referenceNumber:'',remark:''}
     rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
     setPaymentRows(rowsCopy)
    }
  }
  const handlePaymentRowAdd = ()=>{
    setPaymentRows([...paymentRows,{
      id:randomId(),
      method:'LKUP000000508',
      amount:'0',
      referenceNumber:'',
      remark:'',
      
    }])
  }
  const handlePaymentRowChange = (rowId:string,name:string,value:string)=>{
    const rowsCopy = [...paymentRows]
    const rowIndexToUpdate = paymentRows?.findIndex((row)=>row?.id === rowId)
    const rowToUpdate = paymentRows?.find((row)=>row?.id === rowId)
    let updatedRow:any = {}
    
    if(rowIndexToUpdate !== -1 && rowToUpdate){
     updatedRow = {...rowToUpdate,[name]:value}
     rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
     setPaymentRows(rowsCopy)
    }
   }
   const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
   const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
   const handleNotificationSnackbarClose = ()=>{
     setNotificationSnackbarOpen(false)
   } 
   const [bulkNotificationSnackbarOpen,setBulkNotificationSnackbarOpen] = React.useState(false)
   const [bulkNotificationSeverity,setBulkNotficationSeverity] = React.useState<'error'|'success'|undefined>()
   const handleBulkNotificationSnackbarClose = ()=>{
     setBulkNotificationSnackbarOpen(false)
   } 
   const customerFilterOptions = createFilterOptions({
    stringify: (option:any) => option.name + option.PhoneNumber
  });
   const mutation = useMutation({
    mutationKey:['completePayment'],
    mutationFn:completeOrder,
    onSuccess:()=>{ 
      setNotficationSeverity('success')
      queryClient.invalidateQueries({queryKey:['orders']})
      setOpenSettelment(false)
      setPaymentRows([
        {
          id:randomId(),
          amount:'0',
          referenceNumber:'',
          remark:'0',
          method:'LKUP000000508'
        }
      ])
    },
    onError:()=>{
      setNotficationSeverity('error')
    },
    onSettled:()=>{
    setNotificationSnackbarOpen(true)
    }
   })
   React.useEffect(()=>{
    if(Array.isArray(userDetail?.at(0)?.organizationunitdefinition) && userDetail?.at(0)?.organizationunitdefinition?.length>0){
      setBranch(userDetail?.at(0)?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
      if(userDetail?.at(0)?.organizationunitdefinition?.length>1){
        setBranchSelectionOff(false)
      }
    }
  },[userDetail,activeBranch])
   const [validationErrors,setValidationErros] = React.useState<{name:string,errorDescription:string}[]>([])
   const handleValidationErrors = (...errors:typeof validationErrors)=>{
    for (const err of errors){
      const errorAlreadyExists = validationErrors.findIndex((error)=>error.name === err.name)
      if(errorAlreadyExists !== -1) {
        return;
      }
     setValidationErros([...validationErrors,err])
    }
  }
   const [showError,setShowErrors] = React.useState(false)
   React.useEffect(()=>{
   const remainingAmount = paymentRows.reduce((acc:any,cv:any)=>acc + Number(cv.amount),0)
   const paymentError = remainingAmount > paymentDue || remainingAmount < paymentDue
   if(paymentError){
    handleValidationErrors({name:'paymentError',errorDescription:'Amount can not be above or bellow due balance'})
  }
  else {
    const currentEroorStateCopy = [...validationErrors]
    const invalidItemErrorIndex = validationErrors.findIndex((error)=>error.name === 'paymentError')
    if(invalidItemErrorIndex !== -1){
    currentEroorStateCopy.splice(invalidItemErrorIndex,1)
    setValidationErros(currentEroorStateCopy)
    } 
  }
   },[paymentRows])
   const handleOrderSettlement = ()=>{
    const payload = {
      fully_deliver:true,
      code:orderDetail?.voucherCode,
      non_cash_transaction_data:paymentRows.map((payment)=>(
        {
          paymentMethod:payment.method,
          issueDate:dayjs(deliveryDate).format('YYYY-MM-DD'),
          consignee:orderDetail?.consigneeCode,
          amount:payment.amount,
          depositRef:payment.referenceNumber,

        }
      ))
    }
    if(validationErrors.length > 0){
      setShowErrors(true)
      return;
    }
    if(mutation.isPending) {
      return;
    }
    mutation.mutate(payload)
   }
   React.useEffect(()=>{
    const editPrevilage = activityPrevilages?.privilage?.find((previlage:any)=>previlage?.activityDefinition === 'AD-000000103')
    if(editPrevilage) {
      setUserHasEditPrevilage(true)
      return;
    }
   },[activityPrevilages])
   
    return(
      <Box
      sx={{
        display:'flex',
        flexDirection:'column',
        gap:1
      }}
      >
       <Stack
       spacing={1}
       sx={{
        // ml:4,
        mt:1,
       }}
       >
          <Typography 
          variant="h5"
          sx={{
            ml:1.5
          }}
          >
            Orders
        </Typography>
        <Divider/>
        <Stack
         spacing={2}
         alignItems={'center'}
         direction={'row'}
         sx={{pl:4}}
       >
       <Button
        size="small"
        id="bulk-button"
        aria-controls={bulkOpen ? 'bulk-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={bulkOpen ? 'true' : undefined}
        onClick={handleBulkClick}
        disabled={rowSelectionModel.length<=0}
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
        }}
        >
            <Typography variant="body2">
                Bulk Actions
            </Typography>
            <KeyboardArrowDownIcon fontSize="small"/>
        </Button>
        <Menu
        id="bulk-menu"
        anchorEl={bulkAnchorEl}
        open={bulkOpen}
        onClose={handleBulkClose}
        MenuListProps={{
          'aria-labelledby': 'bulk-button',
        }}
        PaperProps={{
          sx:{
            width:125,
            mt:.5,
            alignSelf:'center',
          }
        }}
        >
        {
          activityPrevilages?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.map((os:any)=>(
            <MenuItem
            key={os.activityDefinition}
            sx={{
               textTransform:'capitalize',
              '&:hover':{
                background:theme.palette.primary.main,
                color:'white'
              }
            }}
            onClick={()=>handleObjectstateClick(os)}
            >
              {os.objectstate.toLowerCase()}
            </MenuItem>
          ))
        }
      </Menu>
           <Tooltip title="Show Advanced Filter Options">
      <Button
      onClick={()=>setOpenfilter(true)}
      sx={{
        display:'flex',
        alignItems:'center',
        gap:.5,
      
      }}
      size="small"
      >
      <FilterListIcon fontSize='small'/>
        <Typography variant='body2'>
          Search Options
        </Typography>
      </Button>
      </Tooltip>
      <Button
        size="small"
        onClick={()=>setOpenReport(true)}
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
        }}
        >
            <AssessmentOutlinedIcon fontSize="small"/>
            <Typography variant="body2">
                Order Report
            </Typography>
        </Button>
        <Button
        size="small"
        onClick={()=>navigate('/createOrder')}
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
        }}
        >
            <AddCircleOutlineOutlinedIcon fontSize="small"/>
            <Typography variant="body2">
                New Order
            </Typography>
        </Button>
       </Stack>
       </Stack>
      <Box
      sx={{height:'100vh'}}
      >
      <StyledDataGrid2
       columns={columns}
       rows={orders?orders:[]}
       disableRowSelectionOnClick
       checkboxSelection
       loading={isLoading || isRefetching || bulkUpdateMutation.isPending}
       onRowSelectionModelChange={(newRowSelectionModel) => {
       setRowSelectionModel(newRowSelectionModel);
      }}
      onRowDoubleClick={(params)=>{
       setShowDetail(true)
       setSelectedOrder(params.row.voucherCode)
      }}
      getRowId={(row:any)=>row?.voucherCode}
      getRowClassName={(params) => `row-style--${params.row.LastObjectStateDesc}`}
      isRowSelectable={(params)=>(params.row?.LastObjectStateDesc !== 'VOID' && params.row?.LastObjectStateDesc !== 'DELIVERED')}
       />
      </Box>
      <Drawer
      anchor="right"
      open={showDetail}
      onClose={()=>setShowDetail}
      hideBackdrop
      >
       <>
       <DrawerHeader/>
        <Stack
        sx={{
          width:700,
          p:1
        }}
        spacing={1}>
        <Box
        sx={{
          display:'flex',
          alignItems:'center',
          justifyContent:'space-between'
        }}
        >
        <Typography variant="h6">
          {
            selectedOrder
          }
        </Typography>
        <IconButton
        onClick={()=>setShowDetail(false)}
        >
          <CloseIcon/>
        </IconButton>
        </Box>
        <Divider/>
        <Box
        sx={{display:'flex',alignItems:'center'}}
        >
        <Stack 
        spacing={1}
        direction={'row'}
        alignItems={'center'}
        sx={{
          flexGrow:1
        }}
        >
       {
        userHasEditPrevilage&&(
          <Button
          size="small"
          variant="text"
          disabled={orderDetail?.LastObjectState === 'OSD000000130' || orderDetail?.LastObjectState === 'OSD000000044'}
          onClick={()=>{
            navigate(`/editOrder/${orderDetail.voucherCode}`)
          }}
          sx={{
            display:'flex',alignItems:'center',gap:.4,color:'#535252',
            '&:hover':{
              color:theme.palette.primary.main
            }
          }}
          >
            <ModeEditOutlineIcon sx={{fontSize:'1rem'}} fontSize="small"/>
            <Typography variant="body1">
              Edit
            </Typography>
          </Button>
        )
       }
        <Divider orientation="vertical" variant="middle" flexItem />
        <Button
        onClick={handlePrint}
        size="small"
        variant="text"
        sx={{
          display:'flex',alignItems:'center',gap:.4,color:'#535252',
          '&:hover':{
            color:theme.palette.primary.main
          }
        }}
        >
          <PrintIcon sx={{fontSize:'1rem'}} fontSize="small"/>
          <Typography variant="body1">
            Print
          </Typography>
        </Button>
        <Divider orientation="vertical" variant="middle" flexItem />
        <Button
        disabled={orderDetail?.LastObjectStateDesc !== 'RECEIVED'}
        size="small"
        variant="text"
        onClick={()=>{
          setPaymentRows([
            {
              id:randomId(),
              amount:String(paymentDue),
              referenceNumber:'',
              remark:'',
              method:'LKUP000000508'
            }
          ])
          setOpenSettelment(true)
        }}
        sx={{
          display:'flex',alignItems:'center',gap:.4,color:'#535252',
          '&:hover':{
            color:theme.palette.primary.main
          }
        }}
        >
          <PaidIcon sx={{fontSize:'1rem'}} fontSize="small"/>
          <Typography variant="body1">
            Settle
          </Typography>
        </Button>
        
        </Stack>
       <Tooltip
       title="More actions"
       >
       <IconButton
        disabled={orderDetail?.LastObjectState === 'OSD000000044'}
        size="small"
        id="more-button"
        aria-controls={moreOpen ? 'more-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={moreOpen ? 'true' : undefined}
        onClick={handleMoreClick}

        >
            <MoreVertIcon
            sx={{
              '&:hover':{
                color:theme.palette.primary.main
              }
            }}
            />
          </IconButton>
       </Tooltip>
       <Menu
        id="more-menu"
        anchorEl={moreAnchorEl}
        open={moreOpen}
        onClose={handleMoreClose}
        MenuListProps={{
          'aria-labelledby': 'more-button',
        }}
        PaperProps={{
          sx:{
            // width:125,
            mt:.5,
            alignSelf:'center',
          }
        }}
        >
       {
        orderDetail?.LastObjectStateDesc === 'RECEIVED'?
        (
          <>
             {
          activityPrevilages?.activity.filter((ra:any)=>ra?.objectstateCode==='OSD000000044')?.map((os:any)=>(
            <MenuItem
            key={os.activityDefinition}
            sx={{
               textTransform:'capitalize',
              '&:hover':{
                background:theme.palette.primary.main,
                color:'white'
              }
            }}
            onClick={()=>handleObjectstateClick(os,orderDetail?.voucherCode)}
            >
              {os.objectstate.toLowerCase()}
            </MenuItem>
          ))
        }
          </>
        )
        :
        (
          <>
           {
          activityPrevilages?.activity.filter((ra:any)=>ra?.ADdescription!=='PREPARED')?.filter((ra:any)=>ra.ADdescription!=='Edit')?.map((os:any)=>(
            <MenuItem
            key={os.activityDefinition}
            sx={{
               textTransform:'capitalize',
              '&:hover':{
                background:theme.palette.primary.main,
                color:'white'
              }
            }}
            onClick={()=>handleObjectstateClick(os,orderDetail?.voucherCode)}
            >
              {os.objectstate.toLowerCase()}
            </MenuItem>
          ))
        }
          </>
        )
       }
      </Menu>
        </Box>
        <Divider/>
       <Box
       sx={{p:2,}}
       >
       <Paper
        sx={{
          p:2,
          width:'100%',
        }}
        >
        <Box
         ref={componentRef} 
         sx={{p:2,position:'relative'}}
         >
          {
          (orderDetail?.LastObjectStateDesc === 'DELIVERED'||orderDetail?.LastObjectStateDesc === 'VOID'||orderDetail?.LastObjectStateDesc === 'TRANSFERRED'|| orderDetail?.LastObjectStateDesc ==='RECEIVED')&&(
            <Box
            sx={{
              position:"absolute",
              top:0,
              left:0,
              background:orderDetail?.LastObjectStateDesc==='DELIVERED'?theme.palette.primary.main:orderDetail?.LastObjectStateDesc==='VOID'?'red':orderDetail?.LastObjectStateDesc==='TRANSFERRED'?'#FC68B2':'#9173F6',
              p:.5,
              color:'white'
            }}
            >
              <Typography variant="body2">
                {
                  orderDetail?.LastObjectStateDesc
                }
              </Typography>
            </Box>
          )
        }
        <SingleOrderDetail data={orderDetail}/>
        </Box>
        </Paper>
       </Box>
        
        </Stack>
       </>
      </Drawer>
      <Modal
      open={openFilter}
      >
        <Box
        sx={{
          position: 'absolute',
          left: 100,
          width: '85%',
          bgcolor: 'background.paper',
          p: 2,
          pl:3,
          pr:8,
          display:'flex',
          flexDirection:'column',
          gap:1,
        }}
        >
        <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
          <Typography variant="h6">
            Search in Orders
          </Typography>
          <IconButton
          onClick={()=>setOpenfilter(false)}
          >
            <CloseIcon/>
          </IconButton>
        </Stack>
        <Divider/>
        <Stack spacing={1} sx={{mt:1,}}>
        <FormControl fullWidth>
  <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriterion}
    label="Date criteria"
    onChange={handleDateCriterialChange}
    // defaultValue={'showAll'}
  >
    {
   
    
   dateCriteria.map((Dc,index)=>{
      const modifiedDc = {...Dc,dummy:`dummy ${index}`}
      return (
        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
      )
     
})
    }

  </Select>
</FormControl>
<Stack direction={'row'} spacing={1}>
 <DatePicker
slotProps={{textField:{size:'small',fullWidth:true}}}
label={dateCriterion==='atdo'?'Date':"From"}
value={fromDate}
onChange={newValue=>handleFromDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
<DatePicker
sx={{display:dateCriterion==='atdo'?'none':''}}
slotProps={{textField:{size:'small',fullWidth:true}}}
label="To"
value={toDate}
onChange={newValue=>handleToDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
                  </Stack>
                  <Autocomplete
              multiple
              disabled = {branchSelectionOff}
              value={branch}
              onChange={(event: any, newValue: any) => {
              setBranch(newValue);
            }}
          inputValue={branchInputValue}
          onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
          options={userDetail?.at(0)?.organizationunitdefinition?userDetail?.at(0)?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
          renderOption={(props, option, { inputValue })=>{
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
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
                        {part.text.toLowerCase()}
                      </span>
                    ))}
                  </div>
                </li>
                </Box>
                
              );
            }}
          />
                  <TextField
                 value={code}
                 onChange={(e)=>setCode(e.target.value)}
                 label='Code'/>
          <Autocomplete
                  options={
                    consignees?consignees?.filter((obj:any, index:any, self:any) =>
                    index === self.findIndex((t:any) => t.tradeName === obj.tradeName)):[]
                  }
                  renderInput={(params) => <TextField {...params}
                  label={`Customer`} 
                   />}
                  value={consignee}
                  inputValue={consigneeInputValue}
                  onInputChange={handleConsigneeInputChange}
                  filterOptions = {customerFilterOptions}
                  onChange={handleConsigneeChange}
                  getOptionLabel={(option:any)=> `${option?.tradeName}`}
                  renderOption={(props, option, { inputValue })=>{
                    const nameMatches = match(option.name, inputValue, { insideWords: true });
                    const nameParts = parse(option.name, nameMatches);
                    const phoneMatches = match(option.PhoneNumber?option.PhoneNumber:'', inputValue, { insideWords: true });
                    const phoneParts = parse(option.PhoneNumber, phoneMatches);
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
                              {part.text.toLowerCase()}
                            </span>
                          ))}
                        </div>
                      </li> 
                      <li >
                        <div>
                          {phoneParts?.map((part:any, index:number) => (
                            <span
                              key={index}
                              style={{
                                fontWeight: part.highlight ? 700 : 400,
                                color: part.highlight ? theme.palette.primary.main : 'inherit',
                              }}
                            >
                              {part?.text?.toLowerCase()}
                            </span>
                          ))}
                        </div>
                      </li> 
                      </Box>
                     
                    );
                  }}
                /> 
         
         <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">Status</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={state}
          label="State"
          onChange={handleStateChange}
        >
            <MenuItem value="">none</MenuItem>
            {
                documetnSates?.map((state:any)=>(
                    <MenuItem key = {state?.objectstateDefCode} value={state?.description}>
                        {state?.description}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
      <Autocomplete
             value={user}
             onChange={(e:any,newValue:any)=>{
              setUser(newValue)
             }}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Users"/>}
             />

        <Stack direction={'row'} alignItems={'center'} spacing={1} sx={{alignSelf:'center'}}>
        <Button
          size="small"
          variant="text"
          sx={{
            color:'black'
          }}
          onClick={()=>setOpenfilter(false)}
          >
            Cancel
          </Button>
          <Button
          variant="contained"
          size="small"
          onClick={()=>{
            refetch()
            setOpenfilter(false)
          }}
          >
            Search
          </Button>
        </Stack>
        </Stack>
       
        </Box>
      </Modal>
      <Drawer
      open={openSettlement}
      anchor="right"
      hideBackdrop
      >
        <Box
        sx={{
          display:'flex',
          flexDirection:'column',
          gap:1,
          width:800,
          p:1,
          justifyContent:'space-between',
        }}
        >
          <DrawerHeader/>
            {
              showError&&validationErrors.length>0&&(
                <Box
                sx={{
                 p:1,
                 pl:2,
                 background:'#feedee',
                 m:1,
                 display:'flex',
                 alignItems:'center',
                 justifyContent:'space-between'
               }}
               >
                 {
                  validationErrors.map((validationError)=>(
                    <Typography variant="body2">
                    {validationError.errorDescription}
                   </Typography>
                  ))
                 }
                 <IconButton
                 color="error"
                 onClick={()=>setShowErrors(false)}
                 size="small">
                   <CloseIcon fontSize="small"/>
                 </IconButton>
               </Box>
              )
            }
          <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
          >
            <Typography>
              Settle Order
            </Typography>
            <IconButton
            onClick={()=>setOpenSettelment(false)}
            >
              <CloseIcon/>
            </IconButton>
          </Stack>
        <Divider/>
        <Stack spacing={.5}>
            <Typography variant="body2">
              Delivered on
            </Typography>
            <DatePicker
            value={deliveryDate}
            onChange={(newValue)=>setDeliveryDate(newValue)}
            disableFuture
            />
        </Stack>
        <Stack spacing={1}>
                <Box
        sx={{
          p:1,
          mt:1,
          backgroundColor:'#ededed',
          borderTopRightRadius:'8px',
          borderTopLeftRadius:'8px'
        }}
        >
          <Typography fontWeight={'bold'} variant="subtitle1">
            Remaining Payment
          </Typography>
                </Box>
                 <TableContainer>
                  <Table>
                  <TableHead>
              <StyledTableRow>
                <StyledTableCell
                sx={{width:'35%'}}
                >
                  Payment Method
                </StyledTableCell>
                <StyledTableCell
                sx={{width:'20%'}}
                >
                  Amount
                </StyledTableCell>
                <StyledTableCell 
                sx={{width:'30%'}}
                >
                  Reference 
                </StyledTableCell>
                <StyledTableCell
                //  align="right"
                 sx={{width:'15%'}}
                 >
                  Remark
                </StyledTableCell>
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                paymentRows?.map((paymentRow)=>(
                  <StyledTableRow key={paymentRow.id}>
                  <StyledTableCell>
                  <TableTextField
                  name="method"
                   fullWidth
                   onChange={(e)=>handlePaymentRowChange(paymentRow.id,'method',e.target.value)}
                   select
                   value={paymentRow.method}  
           >
             {paymentMethods?.map((method:any) => (
               <MenuItem key={method.id} value={method.code}>
                 {method.description}
               </MenuItem>
             ))}
           </TableTextField>
                  </StyledTableCell>
                  <StyledTableCell>
                   <TableTextField 
                    fullWidth 
                    value={paymentRow.amount}
                    onChange={(e)=>handlePaymentRowChange(paymentRow.id,'amount',e.target.value)}
                    />
                  </StyledTableCell>
                  <StyledTableCell>
                   <TableTextField
                    value={paymentRow.referenceNumber} 
                    onChange={(e)=>handlePaymentRowChange(paymentRow.id,'referenceNumber',e.target.value)}
                    disabled={paymentRow.method === 'LKUP000000508'}
                    fullWidth
                    placeholder="Reference Number"/>
                  </StyledTableCell>
                  <StyledTableCell>
                   <TableTextField 
                   value={paymentRow.remark} 
                   onChange={(e)=>handlePaymentRowChange(paymentRow.id,'remark',e.target.value)}
                   placeholder="remark"/>
                  </StyledTableCell>
                  <TableCell>
                  <Stack spacing={.5} direction={'row'} alignItems={'center'}>
                  <Tooltip
                 title={onlyOnePaymentRowLeft?"":"Remove"}
                 arrow={false}
                 placement="right-end"
                 >
                 <IconButton
                 onClick={()=>{
                  handlePaymentRowRemove(paymentRow?.id)
                 }}
                 >
                    <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                  </IconButton>
                 </Tooltip>
                 <Tooltip
                 title={"Clear"}
                 arrow={false}
                 placement="right-end"
                 >
                 <IconButton
                 onClick={()=>{
                  resetPaymentRow(paymentRow?.id)
                 }}
                 >
                    <HighlightOffOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                  </IconButton>
                 </Tooltip>
                  </Stack>
                </TableCell>
                 </StyledTableRow>
                ))
              }
            </TableBody>
                  </Table>
                 </TableContainer>
                 <Button
                size="small"
                disableRipple
                onClick={handlePaymentRowAdd}
                sx={{
                  backgroundColor:'#f9f9fb',
                  color:'#212529',
                  display:'flex',
                  alignItems:'center',
                  gap:.5,
                  alignSelf:'flex-start',
                  '&:hover':{
                    backgroundColor:'#f9f9fb',
                    color:'#212529',
                  }
                }}
        >
              <AddIcon color="primary" fontSize="small"/>
              <Typography variant="body2">
                Add
              </Typography>
              </Button>
              <Divider/>

                </Stack>
                <Button
                disabled={mutation.isPending}
                sx={{
                  alignSelf:'flex-end',
                  display:'flex',
                  gap:.5,
                  mt:2
                }}
                onClick={handleOrderSettlement}
                >
                <SaveIcon/>
                <Typography>
                  Save
                </Typography>
            </Button>
        </Box>
      </Drawer>
      {
           notificationSnackbarOpen&&(
            <CustomAlert
            open={notificationSnackbarOpen}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            severity={notificationSeverity}
            errorMessage={mutation.error?.message as string}
            />
           )
          }
           {
           bulkNotificationSnackbarOpen&&(
            <CustomAlert
            open={bulkNotificationSnackbarOpen}
            handleSnackBarClose = {handleBulkNotificationSnackbarClose}
            severity={bulkNotificationSeverity}
            errorMessage={bulkUpdateMutation.error?.message as string}
            />
           )
          }
          {
            openReport&&(
              <PreviewDialog
              previewOpen={openReport}
              handlePreviewClose={()=>setOpenReport(false)}
              >
              <OrderReport onClose={()=>setOpenReport(false)}/>
              </PreviewDialog>
            )
          }
      </Box>
    )
}