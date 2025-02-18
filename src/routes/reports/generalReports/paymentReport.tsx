import { Typography,IconButton, Divider, Modal,FormControl,Select,InputLabel,useTheme,MenuItem, SelectChangeEvent, TextField, Autocomplete, createFilterOptions, Button, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress, Grid } from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Close from "@mui/icons-material/Close";
import Print from "@mui/icons-material/Print";
import FilterAlt from "@mui/icons-material/FilterAlt";
import { useContext, useEffect, useRef, useState } from "react";
import { DatePicker } from "@mui/x-date-pickers";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
// import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import { useQuery } from "@tanstack/react-query";
import { Today, Tune } from "@mui/icons-material";
import dayjs from "dayjs";
import { useReactToPrint } from "react-to-print";
import { BranchContext } from "../../../components/context/branchContext";
import getConsigneesForDocumentBrowser from "../../../api/consignees/getConsigneesForDocumentBrowser";
import getUserDetail from "../../../api/User/getUserDetail";
import getOrderDetail from "../../../api/document/orders/getOrderDetail";
import getReferenceReport from "../../../api/report/general report/getreferenceReport";
import { sampleDocuments, userDocuments } from "../../../Utils/sampleDocuments";
import { FadingBalls } from "react-cssfx-loading";
export default function PaymentReport(){
// const {onClose} = props
const theme = useTheme()
const [openFilter,setOpenFilter] = useState(false)
const [code,setCode] = useState('')
const componentRef = useRef(null)
const [documentDef,setDocumentDef] = useState<any>(null)
const [documentDefInputValue,setDocumentDefInputValue] = useState('')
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
  const {activeBranch,companyDetail,userDetail}  = useContext(BranchContext)
  const [branch,setBranch] = useState<any>([])
  const [branchInputValue,setBranchInputValue] = useState('')
  const {data:lineItemDetail,isLoading,refetch,isFetching} = useQuery({
    queryKey:['lineitem_detail',],
    queryFn:()=>getOrderDetail({
        // orderCode:code,
        // startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
        // endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
        // isVoid:0,
        // customer:consignee?.OrganizationCode,
        branch:branch?.length>0?branch?.map((b:any)=>b?.code)?.join(','):userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),
        voucherDefinition:documentDef?.voucherDefinition
    }),
    enabled:false,
})
useEffect(()=>{
  if(Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length>0){
    setBranch(userDetail?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
    if(userDetail?.organizationunitdefinition?.length>1){
      setBranchSelectionOff(false)
    }
  }
},[userDetail,activeBranch])
    return (
  <Stack
  spacing={1}
  ref={componentRef}
  sx={{
    p:1
  }}
  >
   <Grid
   container
   spacing={1}
   alignItems={'center'}
   sx={{
    background:'white',
    p:1,
   }}
   >
    <Grid
    item
    xs={12}
    sm={3}
    >
       <Autocomplete
          options={userDocuments ? userDocuments.sort((a:any, b:any) => -b.moduleDescription.localeCompare(a.moduleDescription)) : []}
          groupBy={(option)=>option?.moduleDescription}
          renderInput={(params) => <TextField {...params}
          label={`Document`} 
            />}
            renderGroup={(params) => (
              <div key={params.key} style={{marginLeft:'8px'}}>
                <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                <ul style={{ paddingLeft: '20px', margin: 0 }}>{params.children}</ul>
              </div>
            )}
          value={documentDef}
          inputValue={documentDefInputValue}
          onInputChange={(e,newValue)=>setDocumentDefInputValue(newValue)}
          onChange={(e,newValue)=>setDocumentDef(newValue)}
          getOptionLabel={(option:any)=> `${option.name}`}
        /> 
    </Grid>
    <Grid
    item
    xs={12}
    sm={3}
    >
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
          options={userDetail?.organizationunitdefinition?userDetail?.organizationunitdefinition:[]}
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
    </Grid>
    <Grid
    item
    xs={12}
    sm={3}
    >
        <Button
        onClick={()=>refetch()}
        >
      <Typography
      variant="body2"
      >
        Run Report
      </Typography>
     </Button>
    </Grid>
    <Grid
    item
    xs={12}
    sm={3}
    >
    </Grid>
   </Grid>  
    {
        isFetching ?
        (
            <Box
            sx={{
              alignSelf:'center',
              mt:4
              }}>
            <FadingBalls color="black" />
            </Box>
        ):
        (
            <TableContainer
            sx={{
              background:'white'
            }}
            >
            <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>
                Document Code
                </TableCell>
                <TableCell>
                  Consignee 
                </TableCell>
                <TableCell align="center">
                 Total Amount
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
                       
                        <TableCell 
                        sx={{
                            fontWeight:'bold'
                        }}
                        align="center">
                            {
                               detail?.grandTotal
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
                        </TableRow>
                       </>
                        
                    ))
                }
            </TableBody>
            </Table>
           </TableContainer>
        )
    }
  </Stack>
    )
}