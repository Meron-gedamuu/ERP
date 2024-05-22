import * as React from 'react'
import Box from '@mui/material/Box'
import { Button, CircularProgress, Divider, Drawer, Grid, SelectChangeEvent, Typography } from '@mui/material'
import IconButton from '@mui/material/IconButton';
import { styled } from '@mui/material/styles';
import { Paper } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useReactToPrint } from 'react-to-print';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import Slide from '@mui/material/Slide';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { TransitionProps } from '@mui/material/transitions';
import Dialog from '@mui/material/Dialog';
import ReportHeader from './reportHeader';
import DocumentList from './documentList';
import ReportTypes from './reporTypeList';
import documentReportTypes from '../../../Utils/documentReportTypes';
import getDocumentReports from '../../../api/report/document report/getDocumentReports';
import { useQuery } from '@tanstack/react-query';
import Criteria from './reportCriteria';
import useDate from '../../../Utils/hooks/useDate';
import dayjs from 'dayjs';
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  marginTop:theme.spacing(1),
  textAlign: 'center',
  color: theme.palette.text.secondary,
}));
export default function DocumentReports(){
const access = JSON.parse(localStorage.getItem('access') as string)
// const hasStockReportAccess = access?.find((acc:any)=>acc.description === 'Voucher Report')

const hasDocumentReportAccess = access?.find((acc:any)=>acc.description === 'Voucher Report')
  const [open, setOpen] = React.useState(false);
  const printRef = React.useRef(null)
  const handleReportPrint = useReactToPrint({
    content:()=>printRef.current
  })
  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const [checked, setChecked] = React.useState<number[]>([]);

  const handleToggle = (value: number) =>{
    const alreadyExists = checked.find(c=>c===value)
    const newChecked = [...checked];
    if (alreadyExists) {
      const currentIndex = checked.indexOf(alreadyExists as number)
      newChecked.splice(currentIndex,1)
    }
    else {
      newChecked.push(value)
    }
    
    setChecked(newChecked);
  };
  const [selectedIndex, setSelectedIndex] = React.useState<number|undefined>();
  const handleListItemClick = (
    event: React.MouseEvent<HTMLDivElement, MouseEvent>,
    index: number,
  ) => {
    setSelectedIndex(index);
  };
  const selectedReportType = documentReportTypes?.find(reportType=>reportType.id === selectedIndex)

  // report criteria props
  const [dateCriterion,setDateCriterion]=React.useState<string>('daily')
const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const [item,setItem] = React.useState<any>([])
  const [itemInputValue,setItemInputValue] = React.useState('')
  const handleItemChange = (e:any,newValue:any)=>{
    setItem(newValue)
  }
  const handleItemInputValueChange = (e:any,newValue:any)=>{
    setItemInputValue(newValue)
  }
  const [itemState, setItemState] = React.useState<string[]>([]);
  const handleStateChange = (event: SelectChangeEvent) => {
    const {
      target: { value },
    } = event;
    setItemState(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const [category,setCategory] = React.useState<any>(null)
  const [categoryInputValue,setCategoryInputValue] = React.useState('')
  const handleCategoryChange = (e:any,newValue:any)=>{
    setCategory(newValue)
  }
  const handleCategoryInputValueChange = (e:any,newValue:any)=>{
    setCategoryInputValue(newValue)
  }
const [supplier,setsupplier] = React.useState<any>([])
const [supplierInputValue,setsupplierInputValue] = React.useState('')
const handlesupplierChange = (e:any,newValue:any)=>{
  
  setsupplier(newValue)
}
const handlesupplierInputChange = (e:any,newValue:any)=>{
  
  setsupplierInputValue(newValue)
}
const [user,setUser] = React.useState<any>([])
const [userInputValue,setUserInputValue] = React.useState('')
const handleUserChange = (e:any,newValue:any)=>{
  setUser(newValue)
}
const handleUserInputChange = (e:any,newValue:any)=>{
  setUserInputValue(newValue)
}
const [sourceStore,setSourceStore] = React.useState<any>([])
const [sourceStoreInputValue,setStoreInputValue] = React.useState('')
const handleSourceStoreChange = (event: any, newValue: any) => {
 setSourceStore(newValue)
}
const handleSourceStoreInputChange = (event: any, newValue: any) => {
  setStoreInputValue(newValue)
 }
const [destinationStore,setDestinationStore] = React.useState<any>([])
const [destinationStoreInputValue,setDestinatinStoreInputValue] = React.useState('')
const handleDestinationStoreChange = (event: any, newValue: any) => {
setDestinationStore(newValue)
}
const handleDestinationStoreInputChange = (event: any, newValue: any) => {
  setDestinatinStoreInputValue(newValue)
  }
  const [voidState, setVoidState] = React.useState('False');
  const handleVoidStateChange = (event: SelectChangeEvent) => {
    setVoidState(event.target.value as string);
  };
  // to open criteria in a drawer
  const [openDrawer,setOpenDrawer] = React.useState(false)
  const {data:reportData,isLoading,isRefetching} = useQuery({
    queryKey:['documentReport',selectedReportType,checked],
    queryFn:()=>getDocumentReports({
     voucherDefinition:String(checked?.join(',')),
     path:selectedReportType?.apiPath as string,
     user:user?.map((user:any)=>`'${user?.code}'`)?.join(','),
     item:item?.map((item:any)=>`'${item?.ArticleCode}'`)?.join(','),
     consignee:supplier?.map((consignee:any)=>`'${consignee?.OrganizationCode}'`),
     voidState:voidState,
     startDateTime:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
     endDateTime:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
     category:category?.code,
     itemState:itemState.length>0?`'${itemState?.join(',')}'`:'',
     sourceStore:sourceStore?.map((source:any)=>`'${source?.code}'`)?.join(','),
     destinationStore:destinationStore?.map((destination:any)=>`'${destination?.code}'`)?.join(',')
    }),
    enabled:open,
    // refetchOnWindowFocus:false,
  
  })


return (
      <>
       {
        hasDocumentReportAccess&&(
          <>
           <Box sx={{display:'flex',flexDirection:'column',gap:1}}>
    <Box sx={{ml:2,display:'flex',justifyContent:'space-between',alignItems:'center'}}>
        <h1>Document Reports</h1>
        <Button
        size='small'
        disabled={!Boolean(checked.length>0&&selectedIndex)}
        onClick={handleClickOpen}
        >
          Run Report
        </Button>
        </Box>
    <Divider/>
    <Box sx={{flexGrow:1,ml:2}}>
        <Grid container spacing={4} sx={{mt:1,p:1}}>
          <Grid item xs={12} sm={4} sx={{}}>
            <Typography>Report List</Typography>
            <Item>
            <DocumentList checked={checked} handleToggle={handleToggle}/>
            </Item>
          </Grid>
          <Grid item xs={12} sm={4} sx={{}}>
            <Typography>
              Report Types
            </Typography>
            <Item>
            <ReportTypes selectedIndex={selectedIndex} handleListItemClick={handleListItemClick}/>
            </Item>
          </Grid>
          <Grid item xs={12} sm={4}>
          <Typography>
            Report Criteria
          </Typography>
            <Item>
            <Criteria
            dateCriterion={dateCriterion}
            fromDate={fromDate}
            handleFromDate={handleFromDate}
            toDate = {toDate}
            handleToDate={handleToDate}
            handleDateCriterialChange = {handleDateCriterialChange}
            item={item}
            handleItemChange={handleItemChange}
            itemInputValue={itemInputValue}
            handleItemInputValueChange={handleItemInputValueChange}
            state={itemState}
            handleStateChange={handleStateChange}
            category={category}
            categoryInputValue = {categoryInputValue}
            handleCategoryChange = {handleCategoryChange}
            handleCategoryInputValueChange = {handleCategoryInputValueChange}
            supplier={supplier}
            handlesupplierChange = {handlesupplierChange}
            handlesupplierInputChange = {handlesupplierInputChange}
            supplierInputValue={supplierInputValue}
            user={user}
            handleUserChange={handleUserChange}
            userInputValue={userInputValue}
            handleUserInputChange={handleUserInputChange}
            sourceStore={sourceStore}
            destinationStore={destinationStore}
            sourceStoreInputValue= {sourceStoreInputValue}
            destinationStoreInputValue = {destinationStoreInputValue}
            handleSourceStoreChange = {handleSourceStoreChange}
            handleDestinationStoreChange = {handleDestinationStoreChange}
            handleSourceStoreInputChange = {handleSourceStoreInputChange}
            handleDestinationStoreInputChange = {handleDestinationStoreInputChange}
            voidState = {voidState}
            handleVoidStateChange = {handleVoidStateChange}
            />
            </Item>
          </Grid>
        </Grid>
    </Box>
        </Box>
        <Dialog
       fullScreen
       open={open}
       onClose={handleClose}
       TransitionComponent={Transition}
      >
        <Box sx={{display:'flex',flexDirection:'column',gap:2,m:1}}>
        <Box sx={{border:'1px solid black',display:'flex',alignItems:'center',gap:2,p:1}}>
        <IconButton
              edge="start"
              color="inherit"
              onClick={handleClose}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
            <IconButton
              edge="start"
              color="inherit"
              onClick={handleReportPrint}
              aria-label="close"
              disabled = {isLoading || isRefetching}
            >
              <PrintIcon />
            </IconButton>
            {/* <IconButton
              edge="start"
              color="inherit"
              onClick={()=>setOpenDrawer(true)}
              aria-label="close"
            >
              <FileDownloadIcon />
            </IconButton> */}
        </Box>
          {
            isLoading||isRefetching ?
            <Box sx={{alignSelf:'center',mt:2,display:'flex',flexDirection:'column',alignItems:'center'}}>
            <CircularProgress/>
            <span style={{marginTop:'4px'}}>Loading Report...</span>
          </Box>
            :
            <Box ref={printRef} sx={{p:1}}>
        <ReportHeader
        voidState={voidState}
        dateCriteria={dateCriterion}
        startDate={fromDate?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined}
        endDate={toDate?dayjs(toDate)?.format('YYYY-MM-DD'):undefined}
        category={category?.description}
        documentName={String(checked?.join(','))}
        />
         {
          selectedReportType?.reportComponent(reportData)
         }
        </Box>
          }
        </Box>
      </Dialog>

          </>
        )
       }
      </>
    )
}
