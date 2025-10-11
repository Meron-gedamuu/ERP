// import { Typography,IconButton, Divider, Modal,FormControl,Select,InputLabel,useTheme,MenuItem, SelectChangeEvent, TextField, Autocomplete, createFilterOptions, Button, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress, Grid } from "@mui/material";
// import Box from "@mui/material/Box";
// import Stack from "@mui/material/Stack";
// import { useContext, useEffect, useRef, useState } from "react";
// import match from "autosuggest-highlight/match";
// import parse from "autosuggest-highlight/parse";
// // import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
// import { useQuery } from "@tanstack/react-query";
// import { BranchContext } from "../../../components/context/branchContext";
// import getReferenceReport from "../../../api/report/general report/getreferenceReport";
// import {userDocuments } from "../../../Utils/sampleDocuments";
// import { FadingBalls } from "react-cssfx-loading";
// import { DatePicker } from "@mui/x-date-pickers";
// import dayjs,{Dayjs} from "dayjs";
// import getConsigneeOfDocumentDef from "../../../api/document/getConsigneeOfADocumentDef";
// export default function ReferenceReport(){
// // const {onClose} = props
// const theme = useTheme()
// const [openFilter,setOpenFilter] = useState(false)
// const [code,setCode] = useState('')
// const componentRef = useRef(null)
// const [startDate,setStartDate] = useState(dayjs())
// const [endDate,setEndDate] = useState(dayjs())
// const [documentDef,setDocumentDef] = useState<any>(null)
// const [documentDefInputValue,setDocumentDefInputValue] = useState('')
// const [referingDocumentDefs,setReferingDocumentDefs] = useState<any>([])
// const [referingDocumentDefInputValue,setReferingDocumentDefInputValue] = useState('')
// const handleReferingDocumentDefChange = (e:any,newvalue:any)=>{
//   setReferingDocumentDefs(newvalue)
// }
// const handleReferingDocumentDefInputChange = (e:any,newvalue:any)=>{
//   setReferingDocumentDefInputValue(newvalue)
// }
//   const [consignee,setConsignee] = useState<any>(null)
//   const [consigneeInputValue,setConsigneeInputValue] = useState('')
//   const handleConsigneeChange = (e:any,newValue:any)=>{
//     setConsignee(newValue)
//   }
//   const handleConsigneeInputChange = (e:any,newValue:any)=>{
//     setConsigneeInputValue(newValue)
//   }
//   const customerFilterOptions = createFilterOptions({
//     stringify: (option:any) => option.name + option.PhoneNumber
//   });
//   const [branchSelectionOff,setBranchSelectionOff] = useState(true)
//   const {activeBranch,userDetail}  = useContext(BranchContext)
//   const [branch,setBranch] = useState<any>([])
//   const [branchInputValue,setBranchInputValue] = useState('')
//    const consigneeFilterOptions = createFilterOptions({
//           stringify: (option:any) => option.name + option.code
//         });
// const {data:remainingReferenceData,isFetching:remainingFetching,refetch} = useQuery({
//   queryKey:['get_remaining_reference'],
//   queryFn:()=>getReferenceReport({
//     relationalStates:'OSD000000043',
//     branch:branch?.length > 0 ? branch.map((b:any)=>b?.code).join(',') : undefined,
//     voucherDefinition:documentDef?.voucherDefinition,
//     referingDocumentDefs:referingDocumentDefs?.map((def:any)=>def?.voucherDefinition)?.join(','),
//     startDate:startDate.format('YYYY-MM-DD'),
//     endDate:endDate.format('YYYY-MM-DD'),
//     consignee:consignee?.code,
//   }),
//   enabled:false
// }
// )
//  const {data:consignees,isLoading:consigneesLoading} = useQuery({
//         queryKey:['get_consignees',documentDef],
//         queryFn:()=>getConsigneeOfDocumentDef(Number(documentDef?.voucherDefinition)),
//         enabled:Boolean(documentDef)
//       })
// useEffect(()=>{
//   if(Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length>0){
//     setBranch(userDetail?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
//     if(userDetail?.organizationunitdefinition?.length>1){
//       setBranchSelectionOff(false)
//     }
//   }
// },[userDetail,activeBranch])
//     return (
//   <Stack
//   spacing={1}
//   ref={componentRef}
//   sx={{
//     p:1
//   }}
//   >
//    <Grid
//    container
//    spacing={1}
//    alignItems={'center'}
//    sx={{
//     background:'white',
//     p:1,
//    }}
//    >
//     <Grid
//     item
//     xs={12}
//     sm={3}
//     >
//        <Autocomplete
//           options={userDocuments ? userDocuments.sort((a:any, b:any) => -b.moduleDescription.localeCompare(a.moduleDescription)) : []}
//           groupBy={(option)=>option?.moduleDescription}
//           renderInput={(params) => <TextField {...params}
//           label={`Document`} 
//             />}
//             renderGroup={(params) => (
//               <div key={params.key} style={{marginLeft:'8px'}}>
//                 <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
//                 <ul style={{ paddingLeft: '20px', margin: 0 }}>{params.children}</ul>
//               </div>
//             )}
//           value={documentDef}
//           inputValue={documentDefInputValue}
//           onInputChange={(e,newValue)=>setDocumentDefInputValue(newValue)}
//           onChange={(e,newValue)=>setDocumentDef(newValue)}
//           getOptionLabel={(option:any)=> `${option.name}`}
//         /> 
//     </Grid>
//     <Grid
//     item
//     xs={12}
//     sm={3}
//     >
//        <Autocomplete
//           options={userDocuments ? userDocuments.sort((a:any, b:any) => -b.moduleDescription.localeCompare(a.moduleDescription)) : []}
//           groupBy={(option)=>option?.moduleDescription}
//           renderInput={(params) => <TextField {...params}
//           label={`Refering Document`}/>}
//           multiple
//           value={referingDocumentDefs}
//           inputValue={referingDocumentDefInputValue}
//           onInputChange={handleReferingDocumentDefInputChange}
//           onChange={handleReferingDocumentDefChange}
//           getOptionLabel={(option:any)=> `${option.name}`}
//           renderGroup={(params) => (
//             <div key={params.key} style={{marginLeft:'8px'}}>
//               <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
//               <ul style={{ paddingLeft: '20px', margin: 0 }}>{params.children}</ul>
//             </div>
//           )}
//         /> 
//     </Grid>
//     <Grid
//     item
//     xs={12}
//     sm={3}
//     >
//          <Autocomplete
//               multiple
//               disabled = {branchSelectionOff}
//               value={branch}
//               onChange={(event: any, newValue: any) => {
//               setBranch(newValue);
//             }}
//           inputValue={branchInputValue}
//           onInputChange={(event, newInputValue) => {
//               setBranchInputValue(newInputValue);
//             }}
//           options={userDetail?.organizationunitdefinition?userDetail?.organizationunitdefinition:[]}
//           getOptionLabel={(option:any)=>option?.branchdesc}
//           renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
//           renderOption={(props, option, { inputValue })=>{
//               const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
//               const descriptionParts = parse(option.branchdesc, descriptionMatches);
//               return (
                
//                 <Box component='li' sx={{display:"flex"}} {...props} >
//                     <li style={{flexGrow:1}}>
//                   <div>
//                     {descriptionParts?.map((part:any, index:number) => (
//                       <span
//                         key={index}
//                         style={{
//                           fontWeight: part.highlight ? 700 : 400,
//                           color: part.highlight ? theme.palette.primary.main : 'inherit',
//                         }}
//                       >
//                         {part.text.toLowerCase()}
//                       </span>
//                     ))}
//                   </div>
//                 </li>
//                 </Box>
                
//               );
//             }}
//           />
//     </Grid>
//   <Grid
//     item
//     xs={12}
//     sm={3}
//   >
//  <Autocomplete
//           options={consignees?.consignee ? consignees?.consignee :[]}
//           renderInput={(params) => <TextField {...params} label={consignees?.gslName ? consignees?.gslName : 'Consignee'}/>}
//           value={consignee}
//           inputValue={consigneeInputValue}
//           onInputChange={handleConsigneeInputChange}
//           filterOptions = {consigneeFilterOptions}
//           onChange={handleConsigneeChange}
//           getOptionLabel={(option:any)=> `${option?.name}`}
//           renderOption={(props, option, { inputValue })=>{
//             const nameMatches = match(option?.name, inputValue, { insideWords: true });
//             const nameParts = parse(option?.name, nameMatches);
//             const codeMatches = match(option?.code, inputValue, { insideWords: true });
//             const codeParts = parse(option?.code, codeMatches);
//             return (
//               <Box component='li' sx={{display:"flex"}} {...props} >
//                   <li style={{flexGrow:1}}>
//                 <div>
//                   {nameParts.map((part:any, index:number) => (
//                     <span
//                       key={index}
//                       style={{
//                         fontWeight: part.highlight ? 700 : 400,
//                         color: part.highlight ? theme.palette.primary.main : 'inherit',
//                       }}
//                     >
//                       {part.text.toLowerCase()}
//                     </span>
//                   ))}
//                 </div>
//               </li>

//                   <li>
//                 <div>
//                   {codeParts.map((part:any, index:number) => (
//                     <span
//                       key={index}
//                       style={{
//                         fontWeight: part.highlight ? 700 : 400,
//                         color: part.highlight ? theme.palette.primary.main : 'inherit',
//                       }}
//                     >
//                       {part.text}
//                     </span>
//                   ))}
//                 </div>
//               </li>
                
//               </Box>
              
//             );
//           }}
//         /> 
//   </Grid>
//    <Grid
//      item
//      xs={12}
//      sm={3}
//    >
//      <DatePicker
//     slotProps={{textField:{size:'small',fullWidth:true}}}
//     label={"Start Date"}
//     value={startDate}
//     onChange={newValue=>setStartDate(newValue as Dayjs)}
//     />
//    </Grid>
//    <Grid
//      item
//      xs={12}
//      sm={3}
//    >
//     <DatePicker
//     slotProps={{textField:{size:'small',fullWidth:true}}}
//     label={"End Date"}
//     value={endDate}
//     onChange={newValue=>setEndDate(newValue as Dayjs)}
//     />
//    </Grid>
//     <Grid
//     item
//     xs={12}
//     sm={3}
//     >
//         <Button
//         onClick={()=>refetch()}
//         >
//       <Typography
//       variant="body2"
//       >
//         Run Report
//       </Typography>
//      </Button>
//     </Grid>
//     <Grid
//     item
//     xs={12}
//     sm={3}
//     >
//     </Grid>
//    </Grid>  
//     {
//         remainingFetching ?
//         (
//             <Box
//             sx={{
//               alignSelf:'center',
//               mt:4
//               }}>
//             <FadingBalls color="black" />
//             </Box>
//         ):
//         (
//             <TableContainer
//             sx={{
//               background:'white'
//             }}
//             >
//             <Table size="small">
//             <TableHead>
//               <TableRow>
//                 <TableCell>
//                     Document Code
//                 </TableCell>
//                 <TableCell>
//                     Consignee 
//                 </TableCell>
//                 <TableCell >
//                     Items
//                 </TableCell>
//                 <TableCell>
//                     Qty
//                 </TableCell>
//                 <TableCell align="center">
//                     Consumed Qty
//                 </TableCell>
//                 <TableCell align="center">
//                     Remaining Qty
//                 </TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//                 {
//                     remainingReferenceData?.map((remaining:any)=>(
//                        <>
//                         <TableRow
//                         sx={{
//                             background:'#E6FEFE'
//                         }}
//                         >
//                         <TableCell>
//                             {
//                                 remaining?.voucher
//                             }
//                         </TableCell>
//                         <TableCell>
//                             {
//                                 remaining?.consigneeName
//                             }
//                         </TableCell>
//                          <TableCell/>  
//                         <TableCell sx={{
//                             fontWeight:"bold"
//                         }}>
//                             {
//                                 remaining?.items?.reduce((acc:any,cv:any)=>acc+cv?.quantity,0)
//                             }
//                         </TableCell>
//                         <TableCell 
//                         sx={{
//                             fontWeight:'bold'
//                         }}
//                         align="center">
//                             {
//                                 remaining?.items?.reduce((acc:any,cv:any)=>acc + cv?.qtyConsumed,0)
//                             }
//                         </TableCell>
//                         <TableCell 
//                         sx={{
//                             fontWeight:'bold',
//                         }}
//                         align="center">
//                             {
//                                 remaining?.items?.reduce((acc:any,cv:any)=>acc+cv?.qtyDue,0)
//                             }
//                         </TableCell>
//                         </TableRow>
//                          {
//                             remaining?.items?.map((item:any)=>(
//                             <TableRow>
//                                 <TableCell/>
//                                 <TableCell/>
//                                 <TableCell>
//                                     {
//                                         item?.name
//                                     }
//                                 </TableCell>
//                                 <TableCell>
//                                     {
//                                         item?.quantity
//                                     }
//                                 </TableCell>
//                                 <TableCell align="center">
//                                     {
//                                         item?.qtyConsumed
//                                     }
//                                 </TableCell>
//                                 <TableCell align="center">
//                                   {
//                                     item?.qtyDue
//                                   }
//                                 </TableCell>
//                             </TableRow>
//                             ))
//                          }
                      
//                        </>
                        
//                     ))
//                 }
//             </TableBody>
//             </Table>
//            </TableContainer>
//         )
//     }
//   </Stack>
//     )
// }

import { 
  Typography, IconButton, Divider, Modal, FormControl, Select, InputLabel, 
  useTheme, MenuItem, TextField, Autocomplete, createFilterOptions, 
  Button, TableContainer, Table, TableHead, TableRow, TableCell, 
  TableBody, CircularProgress, Grid, Paper, Chip, Collapse, Box, 
  Stack, Tooltip, useMediaQuery, Tabs, Tab, Badge, Avatar, Card, CardContent,
  } from "@mui/material";
import { styled } from '@mui/material/styles';
import { useContext, useEffect, useRef, useState } from "react";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useQuery } from "@tanstack/react-query";
import { BranchContext } from "../../../components/context/branchContext";
import getReferenceReport from "../../../api/report/general report/getreferenceReport";
import { userDocuments } from "../../../Utils/sampleDocuments";
import { FadingBalls } from "react-cssfx-loading";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import getConsigneeOfDocumentDef from "../../../api/document/getConsigneeOfADocumentDef";
import { 
  ExpandMore as ExpandMoreIcon, 
  ExpandLess as ExpandLessIcon,
  FilterAlt as FilterIcon,
  Refresh as RefreshIcon,
  FileDownload as ExportIcon
} from '@mui/icons-material';

export default function ReferenceReport(){
// const {onClose} = props
const theme = useTheme()
const [openFilter,setOpenFilter] = useState(false)
const [code,setCode] = useState('')
const componentRef = useRef(null)
const [startDate,setStartDate] = useState(dayjs())
const [endDate,setEndDate] = useState(dayjs())
const [documentDef,setDocumentDef] = useState<any>(null)
const [documentDefInputValue,setDocumentDefInputValue] = useState('')
const [referingDocumentDefs,setReferingDocumentDefs] = useState<any>([])
const [referingDocumentDefInputValue,setReferingDocumentDefInputValue] = useState('')
const handleReferingDocumentDefChange = (e:any,newvalue:any)=>{
  setReferingDocumentDefs(newvalue)
}
const handleReferingDocumentDefInputChange = (e:any,newvalue:any)=>{
  setReferingDocumentDefInputValue(newvalue)
}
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
  const {activeBranch,userDetail}  = useContext(BranchContext)
  const [branch,setBranch] = useState<any>([])
  const [branchInputValue,setBranchInputValue] = useState('')
   const consigneeFilterOptions = createFilterOptions({
          stringify: (option:any) => option.name + option.code
        });
const {data:remainingReferenceData,isFetching:remainingFetching,refetch} = useQuery({
  queryKey:['get_remaining_reference'],
  queryFn:()=>getReferenceReport({
    relationalStates:'OSD000000043',
    branch:branch?.length > 0 ? branch.map((b:any)=>b?.code).join(',') : undefined,
    voucherDefinition:documentDef?.voucherDefinition,
    referingDocumentDefs:referingDocumentDefs?.map((def:any)=>def?.voucherDefinition)?.join(','),
    startDate:startDate.format('YYYY-MM-DD'),
    endDate:endDate.format('YYYY-MM-DD'),
    consignee:consignee?.code,
  }),
  enabled:false
}
)
 const {data:consignees,isLoading:consigneesLoading} = useQuery({
        queryKey:['get_consignees',documentDef],
        queryFn:()=>getConsigneeOfDocumentDef(Number(documentDef?.voucherDefinition)),
        enabled:Boolean(documentDef)
      })
useEffect(()=>{
  if(Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length>0){
    setBranch(userDetail?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
    if(userDetail?.organizationunitdefinition?.length>1){
      setBranchSelectionOff(false)
    }
  }
},[userDetail,activeBranch])
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('md'));
  const [expandedConsignees, setExpandedConsignees] = useState<Record<string, boolean>>({});
  const [expandedDocuments, setExpandedDocuments] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState(0);

  const toggleConsignee = (consigneeId: string) => {
    setExpandedConsignees(prev => ({
      ...prev,
      [consigneeId]: !prev[consigneeId]
    }));
  };

  const toggleDocument = (docId: string) => {
    setExpandedDocuments(prev => ({
      ...prev,
      [docId]: !prev[docId]
    }));
  };

  const StyledTableRow = styled(TableRow)(({ theme }) => ({
    '&:nth-of-type(odd)': {
      backgroundColor: theme.palette.action.hover,
    },
    '&:last-child td, &:last-child th': {
      border: 0,
    },
  }));

  const StatusChip = ({ isReferenced }: { isReferenced: boolean }) => (
    <Chip 
      label={isReferenced ? 'Referenced' : 'Unreferenced'} 
      color={isReferenced ? 'success' : 'default'}
      size="small"
      variant="outlined"
    />
  );

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
      minimumFractionDigits: 2
    }).format(value);
  };

  const getTotalAmount = (items: any[]) => {
    return items.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
  };

  const getTotalQty = (items: any[]) => {
    return items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  const getConsumedQty = (items: any[]) => {
    return items.reduce((sum, item) => sum + (item.qtyConsumed || 0), 0);
  };

  const getRemainingQty = (items: any[]) => {
    return items.reduce((sum, item) => sum + (item.qtyDue || 0), 0);
  };

  const isDocumentReferenced = (document: any) => {
    return document.refering && document.refering.length > 0;
  };

  return (
    <Stack 
     spacing={1}
      sx={{ 
        height: '100%',
      }}
      ref={componentRef}
    >
      <Card variant="outlined">
        <CardContent>
          <Grid container spacing={2} alignItems="center">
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
                options={userDocuments ? userDocuments.sort((a:any, b:any) => -b.moduleDescription.localeCompare(a.moduleDescription)) : []}
                groupBy={(option)=>option?.moduleDescription}
                renderInput={(params) => <TextField {...params}
                label={`Refering Document`}/>}
                multiple
                value={referingDocumentDefs}
                inputValue={referingDocumentDefInputValue}
                onInputChange={handleReferingDocumentDefInputChange}
                onChange={handleReferingDocumentDefChange}
                getOptionLabel={(option:any)=> `${option.name}`}
                renderGroup={(params) => (
                  <div key={params.key} style={{marginLeft:'8px'}}>
                    <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                    <ul style={{ paddingLeft: '20px', margin: 0 }}>{params.children}</ul>
                  </div>
                )}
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
              <Autocomplete
                options={consignees?.consignee ? consignees?.consignee :[]}
                renderInput={(params) => <TextField {...params} label={consignees?.gslName ? consignees?.gslName : 'Consignee'}/>}
                value={consignee}
                inputValue={consigneeInputValue}
                onInputChange={handleConsigneeInputChange}
                filterOptions = {consigneeFilterOptions}
                onChange={handleConsigneeChange}
                getOptionLabel={(option:any)=> `${option?.name}`}
                renderOption={(props, option, { inputValue })=>{
                  const nameMatches = match(option?.name, inputValue, { insideWords: true });
                  const nameParts = parse(option?.name, nameMatches);
                  const codeMatches = match(option?.code, inputValue, { insideWords: true });
                  const codeParts = parse(option?.code, codeMatches);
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

                        <li>
                      <div>
                        {codeParts.map((part:any, index:number) => (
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
          <Grid
            item
            xs={12}
            sm={3}
          >
            <DatePicker
              slotProps={{textField:{size:'small',fullWidth:true}}}
              label={"Start Date"}
              value={startDate}
              onChange={newValue=>setStartDate(newValue as Dayjs)}
            />
          </Grid>
          <Grid
            item
            xs={12}
            sm={3}
          >
            <DatePicker
              slotProps={{textField:{size:'small',fullWidth:true}}}
              label={"End Date"}
              value={endDate}
              onChange={newValue=>setEndDate(newValue as Dayjs)}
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
        </Grid>
      </CardContent>
    </Card>

    <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        p: 2,
        borderBottom: 1,
        borderColor: 'divider',
        flexWrap: 'wrap',
        gap: 2
      }}>
        {/* <Tabs 
          value={activeTab} 
          onChange={(e, newValue) => setActiveTab(newValue)}
          textColor="primary"
          indicatorColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="All" />
          <Tab label="Referenced" />
          <Tab label="Unreferenced" />
        </Tabs> */}
        {/* <Box sx={{ display: 'flex', gap: 1 }}>
          <Button 
            variant="outlined" 
            startIcon={<RefreshIcon />}
            onClick={() => refetch()}
            size={isSmallScreen ? 'small' : 'medium'}
          >
            Refresh
          </Button>
          <Button 
            variant="contained" 
            startIcon={<ExportIcon />}
            size={isSmallScreen ? 'small' : 'medium'}
          >
            Export
          </Button>
        </Box> */}
      </Box>

      {remainingFetching ? (
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          flex: 1,
          minHeight: 300
        }}>
          <FadingBalls color={theme.palette.primary.main} />
        </Box>
      ) : (
        <Box sx={{ overflow: 'auto', flex: 1 }}>
          {remainingReferenceData?.map((consigneeData: any) => {
            const isConsigneeExpanded = expandedConsignees[consigneeData.consignee] !== false;
            
            return (
              <Box key={consigneeData.consignee} sx={{ mb: 2 }}>
                <Box 
                  sx={{ 
                    p: 2, 
                    backgroundColor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: 'action.selected' }
                  }}
                  onClick={() => toggleConsignee(consigneeData.consignee)}
                >
                  <IconButton size="small" sx={{ mr: 1 }}>
                    {isConsigneeExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </IconButton>
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" fontWeight="bold">
                      {consigneeData.consigneeName}
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                        {consigneeData.consignee}
                      </Typography>
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {consigneeData.douments?.length || 0} documents • 
                      {getTotalQty(consigneeData.douments?.flatMap((d: any) => d.items) || [])} total items •
                      
                    </Typography>
                  </Box>
                </Box>
                
                <Collapse in={isConsigneeExpanded} timeout="auto" unmountOnExit>
                  <Box sx={{ pl: 4, pr: 2, py: 1 }}>
                    {consigneeData?.douments?.map((document: any) => {
                      const isDocumentExpanded = expandedDocuments[document.voucher] !== false;
                      const isReferenced = isDocumentReferenced(document);
                      const totalQty = getTotalQty(document.items || []);
                      const totalAmount = getTotalAmount(document.items || []);
                      
                      // Filter based on active tab
                      // if ((activeTab === 1 && !isReferenced) || (activeTab === 2 && isReferenced)) {
                      //   return null;
                      // }
                      
                      return (
                        <Box key={document.voucher} sx={{ mb: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                          <Box 
                            sx={{ 
                              p: 1.5, 
                              backgroundColor: 'background.paper',
                              display: 'flex',
                              alignItems: 'center',
                              cursor: 'pointer',
                              '&:hover': { backgroundColor: 'action.hover' }
                            }}
                            onClick={() => toggleDocument(document.voucher)}
                          >
                            <IconButton size="small" sx={{ mr: 1 }}>
                              {isDocumentExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                            </IconButton>
                            <Box sx={{ flex: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Typography variant="subtitle2" fontWeight="bold">
                                  {document.voucher}
                                </Typography>
                                <StatusChip isReferenced={isReferenced} />
                                {isReferenced && (
                                  <Chip 
                                    label={`${document.refering.length} reference${document.refering.length !== 1 ? 's' : ''}`}
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                  />
                                )}
                              </Box>
                              <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                                <Typography variant="caption" color="text.secondary">
                                  {document.items?.length || 0} items • {totalQty} total qty
                                </Typography>
                                <Typography variant="caption" color="text.secondary" fontWeight="medium">
                                  {formatCurrency(totalAmount)}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                          
                          <Collapse in={isDocumentExpanded} timeout="auto" unmountOnExit>
                            <Box sx={{ p: 1, backgroundColor: 'background.default' }}>
                              {/* Document Items */}
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Item</TableCell>
                                    <TableCell align="right">Qty</TableCell>
                                    <TableCell align="right">Unit Amnt</TableCell>
                                    <TableCell align="right">Total Amnt</TableCell>
                                    <TableCell align="right">Consumed</TableCell>
                                    <TableCell align="right">Remaining</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {document.items?.map((item: any, idx: number) => (
                                    <TableRow key={`${document.voucher}-item-${idx}`}>
                                      <TableCell>
                                        <Box>
                                          <Typography variant="body2">{item.name}</Typography>
                                          <Typography variant="caption" color="text.secondary">
                                            {item.article} • {item.category}
                                          </Typography>
                                        </Box>
                                      </TableCell>
                                      <TableCell align="right">{item.quantity} {item.uom}</TableCell>
                                      <TableCell align="right">{formatCurrency(item.unitAmt)}</TableCell>
                                      <TableCell align="right">{formatCurrency(item.totalAmount)}</TableCell>
                                      <TableCell align="right">
                                        <Typography 
                                          color={item.qtyConsumed > 0 ? 'success.main' : 'text.secondary'}
                                          fontWeight={item.qtyConsumed > 0 ? 'bold' : 'normal'}
                                        >
                                          {item.qtyConsumed}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="right">
                                        <Typography 
                                          color={item.qtyDue > 0 ? 'warning.main' : 'text.secondary'}
                                          fontWeight={item.qtyDue > 0 ? 'bold' : 'normal'}
                                        >
                                          {item.qtyDue}
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                              
                              {/* References */}
                              {isReferenced && (
                                <Box mt={2}>
                                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                    Referenced By:
                                  </Typography>
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                    {document.refering.map((ref: any, idx: number) => (
                                      <Chip 
                                        key={idx}
                                        label={`${ref.referening}`}
                                        size="small"
                                        variant="outlined"
                                        color="primary"
                                        onClick={() => {
                                          // Handle reference click
                                          console.log('Reference clicked:', ref);
                                        }}
                                      />
                                    ))}
                                  </Box>
                                </Box>
                              )}
                            </Box>
                          </Collapse>
                        </Box>
                      );
                    })}
                    
                    {(!consigneeData.douments || consigneeData.douments.length === 0) && (
                      <Box sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                        No documents found for this consignee
                      </Box>
                    )}
                  </Box>
                </Collapse>
              </Box>
            );
          })}
          
          {!remainingFetching && (!remainingReferenceData || remainingReferenceData.length === 0) && (
            <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
              <Typography variant="body1" gutterBottom>
                No data available
              </Typography>
              <Button 
                variant="outlined" 
                startIcon={<RefreshIcon />}
                onClick={() => refetch()}
                sx={{ mt: 1 }}
              >
                Refresh Data
              </Button>
            </Box>
          )}
        </Box>
      )}
    </Card>
  </Stack>
  );
}