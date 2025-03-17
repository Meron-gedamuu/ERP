import { Typography,IconButton, Divider, Modal,FormControl,Select,InputLabel,useTheme,MenuItem, SelectChangeEvent, TextField, Autocomplete, createFilterOptions, Button, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress, Grid } from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { useContext, useEffect, useRef, useState } from "react";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
// import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import { useQuery } from "@tanstack/react-query";
import { BranchContext } from "../../../components/context/branchContext";
import getReferenceReport from "../../../api/report/general report/getreferenceReport";
import {userDocuments } from "../../../Utils/sampleDocuments";
import { FadingBalls } from "react-cssfx-loading";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs,{Dayjs} from "dayjs";
import getConsigneeOfDocumentDef from "../../../api/document/getConsigneeOfADocumentDef";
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
    <Grid
    item
    xs={12}
    sm={3}
    >
    </Grid>
   </Grid>  
    {
        remainingFetching ?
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
                <TableCell >
                    Items
                </TableCell>
                <TableCell>
                    Qty
                </TableCell>
                <TableCell align="center">
                    Consumed Qty
                </TableCell>
                <TableCell align="center">
                    Remaining Qty
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
                {
                    remainingReferenceData?.map((remaining:any)=>(
                       <>
                        <TableRow
                        sx={{
                            background:'#E6FEFE'
                        }}
                        >
                        <TableCell>
                            {
                                remaining?.voucher
                            }
                        </TableCell>
                        <TableCell>
                            {
                                remaining?.consigneeName
                            }
                        </TableCell>
                         <TableCell/>  
                        <TableCell sx={{
                            fontWeight:"bold"
                        }}>
                            {
                                remaining?.items?.reduce((acc:any,cv:any)=>acc+cv?.quantity,0)
                            }
                        </TableCell>
                        <TableCell 
                        sx={{
                            fontWeight:'bold'
                        }}
                        align="center">
                            {
                                remaining?.items?.reduce((acc:any,cv:any)=>acc + cv?.qtyConsumed,0)
                            }
                        </TableCell>
                        <TableCell 
                        sx={{
                            fontWeight:'bold',
                        }}
                        align="center">
                            {
                                remaining?.items?.reduce((acc:any,cv:any)=>acc+cv?.qtyDue,0)
                            }
                        </TableCell>
                        </TableRow>
                         {
                            remaining?.items?.map((item:any)=>(
                            <TableRow>
                                <TableCell/>
                                <TableCell/>
                                <TableCell>
                                    {
                                        item?.article
                                    }
                                </TableCell>
                                <TableCell>
                                    {
                                        item?.quantity
                                    }
                                </TableCell>
                                <TableCell align="center">
                                    {
                                        item?.qtyConsumed
                                    }
                                </TableCell>
                                <TableCell align="center">
                                  {
                                    item?.qtyDue
                                  }
                                </TableCell>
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
    )
}