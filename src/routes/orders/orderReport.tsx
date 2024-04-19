import { Typography,IconButton, Divider, Modal,FormControl,Select,InputLabel,useTheme,MenuItem, SelectChangeEvent, TextField, Autocomplete, createFilterOptions, Button, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress } from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Close from "@mui/icons-material/Close";
import Print from "@mui/icons-material/Print";
import FilterAlt from "@mui/icons-material/FilterAlt";
import { useContext, useEffect, useRef, useState } from "react";
import dateCriteria from "../../Utils/dateCriteria";
import useDate from "../../Utils/useDate";
import { DatePicker } from "@mui/x-date-pickers";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import { useQuery } from "@tanstack/react-query";
import { Today, Tune } from "@mui/icons-material";
import getOrderDetail from "../../api/document/getOrderDetail";
import dayjs from "dayjs";
import { useReactToPrint } from "react-to-print";
import { BranchContext } from "../../components/context/branchContext";
import getUserDetail from "../../api/User/getUserDetail";
interface OrderReportProps {
    onClose:()=>void
}
export default function OrderReport (props:OrderReportProps){
const {onClose} = props
const theme = useTheme()
const [openFilter,setOpenFilter] = useState(false)
const [code,setCode] = useState('')
const componentRef = useRef(null)
const handlePrint = useReactToPrint({
  content:()=>componentRef.current
})
const [dateCriterion,setDateCriterion] = useState<string>('daily')
const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const [consignee,setConsignee] = useState<any>(null)
  const [consigneeInputValue,setConsigneeInputValue] = useState('')
  const handleConsigneeChange = (e:any,newValue:any)=>{
    setConsignee(newValue)
  }
  const handleConsigneeInputChange = (e:any,newValue:any)=>{
    setConsigneeInputValue(newValue)
  }
  const customerFilterOptions = createFilterOptions({
    stringify: (option:any) => option.name + option.PhoneNumber
  });
  const [branchSelectionOff,setBranchSelectionOff] = useState(true)
  const {activeBranch}  = useContext(BranchContext)
  const [branch,setBranch] = useState<any>([])
  const [branchInputValue,setBranchInputValue] = useState('')
  const {data:userDetail,isLoading:userDetailLoading} = useQuery({
    queryKey:['userDetail'],
    queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
  })
  const {data:consignees} = useQuery({
    queryKey:['consignees'],
    queryFn:()=>getConsigneesForDocumentBrowser({
        gslType:6
      })
  })
  const {data:lineItemDetail,isLoading,refetch,isRefetching} = useQuery({
    queryKey:['lineitem_detail',],
    queryFn:()=>getOrderDetail({
        orderCode:code,
        startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
        endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
        isVoid:0,
        customer:consignee?.OrganizationCode,
        branch:branch?.length>0?branch?.map((b:any)=>b?.code)?.join(','):userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),

    })
})
useEffect(()=>{
  if(Array.isArray(userDetail?.at(0)?.organizationunitdefinition) && userDetail?.at(0)?.organizationunitdefinition?.length>0){
    setBranch(userDetail?.at(0)?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
    if(userDetail?.at(0)?.organizationunitdefinition?.length>1){
      setBranchSelectionOff(false)
    }
  }
},[userDetail,activeBranch])
    return (
    <Box
    sx={{
        display:'flex',
        flexDirection:'column',
        gap:.5,
        p:1,
    }}
    >
    <Stack direction={'row'} alignItems={'center'} spacing={.5}>
    <IconButton
    onClick={onClose}
    >
        <Close/>
    </IconButton>
    <IconButton
    onClick={handlePrint}
    >
        <Print/>
    </IconButton>
    <IconButton
    onClick={()=>setOpenFilter(true)}
    >
        <FilterAlt/>
    </IconButton>
    </Stack>
    <Divider/>
  <Stack
  spacing={1}
  ref={componentRef}
  >
  <Stack
   sx={{
    alignSelf:'center',
    gap:.2
   }}
   >
    <Typography textAlign={'center'}>
        Sami Frame
    </Typography>
    <Typography variant="h5">
        General Order Report
    </Typography>
   
   </Stack>
   <Divider sx={{mt:.5}}/>  
    {
        isLoading || isRefetching ?
        (
            <Box
            sx={{alignSelf:'center'}}>
            <CircularProgress />
            </Box>
        ):
        (
            <TableContainer>
            <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                    Order Code
                </TableCell>
                <TableCell>
                    Customer 
                </TableCell>
                <TableCell>
                    Phone Number
                </TableCell>
                <TableCell >
                    Items
                </TableCell>
                <TableCell>
                    Qty
                </TableCell>
                <TableCell align="center">
                 Amount
                </TableCell>
                <TableCell align="center">
                    Payed Amount
                </TableCell>
                <TableCell>
                    Remaining Amount
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
                {
                    lineItemDetail?.map((detail:any)=>(
                       <>
                        <TableRow
                        sx={{
                            background:'#E6FEFE'
                        }}
                        >
                        <TableCell>
                            {
                                detail?.voucher
                            }
                        </TableCell>
                        <TableCell>
                            {
                                detail?.cosignee_info?.tradeName
                            }
                        </TableCell>
                        <TableCell>
                            {
                                detail?.cosignee_info?.phoneNumber
                            }
                        </TableCell>
                        <TableCell/>
                        <TableCell sx={{
                            fontWeight:"bold"
                        }}>
                            {
                                detail?.items?.reduce((acc:any,cv:any)=>acc+cv?.orderQty,0)
                            }
                        </TableCell>
                        <TableCell 
                        sx={{
                            fontWeight:'bold'
                        }}
                        align="center">
                            {
                                detail?.items?.reduce((acc:any,cv:any)=>acc+(cv?.unitAmt*cv?.orderQty),0)
                            }
                        </TableCell>
                        <TableCell 
                        sx={{
                            fontWeight:'bold',
                        }}
                        align="center">
                            {
                                detail?.payment_info?.reduce((acc:any,cv:any)=>acc+cv?.amount,0)
                            }
                        </TableCell>
                        <TableCell 
                        sx={{
                            fontWeight:'bold',
                        }}
                        align="center">
                            {
                           (detail?.grandTotal) - (detail?.payment_info?.reduce((acc:any,cv:any)=>acc+cv?.amount,0))
                            }
                        </TableCell>
                        <TableCell/>
                        <TableCell/>
                        </TableRow>
                         {
                            detail?.items?.map((item:any)=>(
                            <TableRow>
                                <TableCell/>
                                <TableCell/>
                                <TableCell/>
                                <TableCell>
                                    {
                                        item?.remark
                                    }
                                </TableCell>
                                <TableCell>
                                    {
                                        item?.orderQty
                                    }
                                </TableCell>
                                <TableCell align="center">
                                    {
                                        item?.unitAmt
                                    }
                                </TableCell>
                                <TableCell/>
                                <TableCell/>
                                <TableCell/>
                                <TableCell/>
                            </TableRow>
                            ))
                         }
                      
                       </>
                        
                    ))
                }
            </TableBody>
            </Table>
           </TableContainer>
        )
    }
  </Stack>
   <Modal
   open={openFilter}
   >
    <Box
     sx={{
        display:'flex',
        flexDirection:'column',
        position: 'absolute' as 'absolute',
        right:2,
        width: 400,
        bgcolor: 'background.paper',
        p: 2,
        gap:1, 
      }}
    >
      <Stack
      direction={'row'}
      alignItems={'center'}
      justifyContent={'space-between'}
      >
        <Typography>
        Filter Report
        </Typography>
        <IconButton
        onClick={()=>setOpenFilter(false)}
        >
            <Close fontSize="small"/>
        </IconButton>
      </Stack>
      <Divider/>
      <FormControl fullWidth>
  <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriterion}
    label="Date criteria"
    onChange={handleDateCriterialChange}
  >
    {
   
   dateCriteria.map((Dc,index)=>{
      return (
        <MenuItem key={Dc.id} value={Dc.id}>{Dc.label}</MenuItem>
      )
     
})
    }

  </Select>
      </FormControl>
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
    label='Code'
    />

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
    <Button
    size="small"
    onClick={()=>{
        refetch()
        setOpenFilter(false)
    }}
    sx={{
        display:'flex',
        alignItems:'center',
        gap:.5,
        alignSelf:"flex-end",
    }}
    >
        <Typography variant="body2">
            Filter
        </Typography>
        <Tune/>
    </Button>
    </Box>
   </Modal>
    </Box>
    )
}