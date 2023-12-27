import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from '@mui/material/TableCell';
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { useQuery } from "@tanstack/react-query";
import getItemProfit from "../../api/report/itemProfit";
import { Dayjs } from 'dayjs';
import dayjs from "dayjs";
import CircularProgress from '@mui/material/CircularProgress';
import { Autocomplete, Button, Divider, IconButton, Stack, TextField, Tooltip, Typography,useTheme } from "@mui/material";
import { useEffect, useState } from "react";
import CloseIcon from '@mui/icons-material/Close';
import PrintIcon from '@mui/icons-material/Print'
import { useReactToPrint } from "react-to-print";
import MuiTooltip from '@mui/material/Tooltip'
import FilterAltIcon from '@mui/icons-material/FilterAlt';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import React from "react";
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getUserDetail from "../../api/User/getUserDetail";
import { DatePicker } from "@mui/x-date-pickers";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import { StyledTableCell,StyledTableRow } from "../common/tableRowAndCell";
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import {jsPDF} from 'jspdf'
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="down" ref={ref} {...props} />;
});
type profitTableProps = {
    branch:string,
    startDate:Dayjs|null,
    endDate:Dayjs|null,
    closeModal:()=>void
}
export default function ProfitTable(props:profitTableProps){
    const {branch,startDate,endDate,closeModal} = props
    const [fromDate,setFromDate] = useState<Dayjs|null>(startDate)
    const [filterBranch,setFilterBranch] = useState<any>(null)
    const [branchInputValue,setBranchInputValue] = useState('')
    const [toDate,setToDate] = useState<Dayjs|null>(endDate)  
    const [open, setOpen] = useState(false);
    const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)
    const printRef = React.useRef(null)
    // initialize printer
    const handlePrint = useReactToPrint({
      content:()=>printRef.current
    })
    const handleClickOpen = () => {
      setOpen(true);
    };
    const handleClose = () => {
      setOpen(false);
    };
    const {data:userDetail,isLoading:userDetailLoading} = useQuery({
        queryKey:['userDetail'],
        queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
      })
    const {data:itemProfit,isRefetching,isLoading,refetch} = useQuery({
        queryKey:['itemProfit',],
        queryFn:()=>getItemProfit({
          branch:filterBranch?.code,
          startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
          endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
        }),
        enabled:Boolean(filterBranch),
        refetchOnWindowFocus:false
      })
      // get company information
        const {data:companyInfo,} = useQuery({
          queryKey:['companyInfo'],
          queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
        })
        // find the selected branch and return its description
        const branchDescription = userDetail?.at(0)?.organizationunitdefinition?.find((b:any)=>b?.code === filterBranch?.code)?.branchdesc
      const theme = useTheme()
      React.useEffect(()=>{
        const providedBranch =  userDetail?.at(0)?.organizationunitdefinition?.find((b:any)=>b?.code === branch)
        if(providedBranch){
          setFilterBranch(providedBranch)
        }
        if(Array.isArray(userDetail?.at(0)?.organizationunitdefinition) && userDetail?.at(0)?.organizationunitdefinition?.length>0){
          if(userDetail?.at(0)?.organizationunitdefinition?.length>1){
            setBranchSelectionOff(false)
          }
        }
      },[userDetail,branch])
    //   const createPDF =  () => {
    //     const report = new jsPDF();
    //     report.html(document.querySelector('#pdf')).then(() => {
    //     report.save('report.pdf');
    // });
    //   };
    return (
        <Box sx={{display:'flex',flexDirection:'column'}}>
        <Box sx={{display:'flex',gap:1}}>
             <MuiTooltip title="Close">
             <IconButton
               onClick={closeModal}
               >
                 <CloseIcon/>
               </IconButton>
             </MuiTooltip>
             <MuiTooltip title="Print">
             <IconButton
               disabled={isRefetching}
               onClick={handlePrint}
             >
                 <PrintIcon/>
               </IconButton>
             </MuiTooltip>
            <Tooltip title="filter Data">
            <IconButton
             onClick={handleClickOpen}
             >
                <FilterAltIcon/>
             </IconButton>
             
            </Tooltip>
             {/* <IconButton
              edge="start"
              color="inherit"
              onClick={createPDF}
              aria-label="close"
            >
              <FileDownloadIcon />
            </IconButton> */}
              </Box>
              <Divider sx={{mb:1}}/>
            <Box ref={printRef} sx={{mt:1}} id="pdf">
            <Stack spacing={0} sx={{alignSelf:'center',mb:1}}>
            <Typography variant="body1" sx={{alignSelf:'center'}}>
                    {
                      companyInfo?.at(0)?.name
                    }
                   </Typography>
            <Typography  variant="h5" sx={{pl:2,alignSelf:'center'}}>
                    Item Profit - Loss Report
                   </Typography>
                   <Typography variant="body2" sx={{alignSelf:'center'}}>
                    {
                      `From ${fromDate?.toDate().toDateString()} to ${toDate?.toDate().toDateString()}`
                    }
                   </Typography>
                   <Typography variant="body2" sx={{alignSelf:'center'}}>
                    {
                      `Branch : ${branchDescription}`
                    }
                   </Typography>
            </Stack>
            
       {
        isRefetching || isLoading ?
        (
            <Box sx={{ display: 'flex',flexDirection:'column'}}>
            <Box sx={{alignSelf:"center"}}>
            <CircularProgress sx={{ml:3}}/>
            <Typography variant="body2">
                Loading Report...
            </Typography>
            </Box>
          </Box>
        ):
        (
            <Box sx={{display:'flex',flexDirection:'column',gap:1}}>
            <TableContainer  component={Paper} >
      <Table aria-label="simple table">
       <TableHead>
         <TableRow>
           <StyledTableCell >Item Code</StyledTableCell>
           <StyledTableCell>Item Name</StyledTableCell>
           <StyledTableCell>Cost</StyledTableCell>
           <StyledTableCell>Quantity Sold</StyledTableCell>
           <StyledTableCell>Average Price</StyledTableCell>
           <StyledTableCell>Profit</StyledTableCell>
         </TableRow>
       </TableHead>
       <TableBody>
         {
           itemProfit?.map((data:any)=>(
             <StyledTableRow>
             <StyledTableCell >{data?.article}</StyledTableCell>
             <StyledTableCell >{data?.name?.toUpperCase()}</StyledTableCell>
             <StyledTableCell >{data?.wac?.toFixed(2)}</StyledTableCell>
             <StyledTableCell >{data?.quantity?.toFixed(2)}</StyledTableCell>
             <StyledTableCell>
                {data?.avgAmt?.toFixed(2)}
             </StyledTableCell>
             <StyledTableCell >{data?.profit?.toFixed(2)}</StyledTableCell>
             
         </StyledTableRow>
           ))
         }
         <StyledTableRow>
          <TableCell>
            TOTAL
          </TableCell>
          <TableCell/>
          <TableCell>
            {
              itemProfit?.reduce((acc:number,cv:any)=>cv?.wac+acc,0)?.toFixed(2)
            }
          </TableCell>
          <TableCell>
          {
              itemProfit?.reduce((acc:number,cv:any)=>cv?.quantity + acc,0)
            }
          </TableCell>
          <TableCell>
          {
              itemProfit?.reduce((acc:number,cv:any)=>cv?.avgAmt + acc,0)?.toFixed(2)
            }
          </TableCell>
          <TableCell>
          {
              itemProfit?.reduce((acc:number,cv:any)=>cv?.profit + acc,0)?.toFixed(2)
            }
          </TableCell>
         </StyledTableRow>
       </TableBody>
      </Table>
      </TableContainer>
          </Box>
        )
       }
            </Box>
         <Dialog

        open={open}
        scroll="body"
        PaperProps={{ sx: {position:'absolute',width:700,left:1} }}
        TransitionComponent={Transition}
        keepMounted
        onClose={handleClose}
        aria-describedby="alert-dialog-slide-description"
      >
        <DialogTitle>{"Apply Filter"}</DialogTitle>
        <DialogContent>
        <Box sx={{display:'flex',flexDirection:'column',gap:2}}>
           <Box sx={{display:'flex',flexDirection:'column'}}>
            <Typography variant="body2">
                Branch
            </Typography>
           <Autocomplete
             fullWidth
              sx={{mt:1}}
              disabled = {branchSelectionOff}
              value={filterBranch}
              onChange={(event: any, newValue: any) => {
              setFilterBranch(newValue);
            }}
          inputValue={branchInputValue}
          onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
          options={userDetail?.at(0)?.organizationunitdefinition?userDetail?.at(0)?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => <TextField {...params} size='small' />}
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
           </Box>
            <Box sx={{display:'flex',flexDirection:'column',gap:1.5}}>
            <Typography variant="body2">
                Date
            </Typography>
            <Stack direction={'row'} spacing={1}>
          <DatePicker
                  disableFuture
                  value={fromDate}
                  onChange={(newValue)=>setFromDate(newValue)}
                  slotProps={{textField:{fullWidth:true}}}
                  label={"From"}

                  />  
             <DatePicker
                  disableFuture
                  value={toDate}
                  onChange={(newValue)=>setToDate(newValue)}
                  slotProps={{textField:{fullWidth:true}}}
                  label={"To"}

                  />  
          </Stack>
            </Box>
            </Box>
        </DialogContent>
        <DialogActions>
        <Button
        size="small"
        sx={{pl:1,pr:1}}
        onClick={()=>{
         refetch()
         handleClose()
        }}>Go</Button>
        <Button 
        sx={{color:'black'}}
        variant="text" onClick={handleClose}>Cancel</Button>
        </DialogActions>
      </Dialog>
       </Box>
        )
}