import { Autocomplete, Box, Grid, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, useTheme } from "@mui/material";
import React, { useContext, useEffect } from "react";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import { BranchContext } from "../../components/context/branchContext";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";
import getArticleInDocumentReport from "../../api/report/document report/articleInDocumentReport";
import dayjs from "dayjs";
import { NavLink } from "react-router-dom";
import useReactRouterQuery from "../../Utils/hooks/useQuery";
const date = dayjs();
export default function RecentTransaction(){
const [documentDef,setDocumentDef] = React.useState<any>({
    "name": "Sales ",
    "voucherDef": "106"
})
const [branchSelectionOff,setBranchSelectionOff] = React.useState(true)
const {activeBranch,companyDetail,userDetail}  = useContext(BranchContext)
const [branch,setBranch] = React.useState<any>([])
const [branchInputValue,setBranchInputValue] = React.useState('')
const theme = useTheme();
const [documentDefInputValue,setDocumentDefInputValue] = React.useState('')
const handleDocumentDefChange = (e:any,newvalue:any)=>{
    setDocumentDef(newvalue)
}
const handleDocumentDefInputChange = (e:any,newvalue:any)=>{
    setDocumentDefInputValue(newvalue)
}
const handleBranchChange = (e:any,newvalue:any)=>{
    setBranch(newvalue)
}
const handleBranchInputChange = (e:any,newvalue:any)=>{
    setBranchInputValue(newvalue)
}
const query = useReactRouterQuery()
const itemCode = query.get('selectedItem')!
const {data:reportData,isFetching} = useQuery({
    queryKey:['documentReport',documentDef],
    queryFn:()=>getArticleInDocumentReport({
     voucherDefinition:documentDef?.voucherDef,
     startDateTime:date.startOf('month').format('YYYY-MM-DD'),
     endDateTime:date.format('YYYY-MM-DD'),
     articleCode:itemCode
    }),
    enabled:true,
    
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
      sx={{
        p:1,
      }}
      >
     <Grid
     container
     columnGap={2}
     sx={{
        background:'#f8f9f9',
        p:1
     }}
     >
    <Grid
    item
    xs={12}
    sm={4}
    >
       <Autocomplete
          options={sampleDocuments ? sampleDocuments : []}
          renderInput={(params) => <TextField {...params}
          label={`Filter By`}/>}
          value={documentDef}
          inputValue={documentDefInputValue}
          onInputChange={handleDocumentDefInputChange}
          onChange={handleDocumentDefChange}
          getOptionLabel={(option:any)=> `${option.name}`}
        /> 
    </Grid>
    <Grid
     item
     xs={12}
     sm={4}
    >
    <Autocomplete
                  multiple
                  disabled = {branchSelectionOff}
                  value={branch}
                  onChange={handleBranchChange}
                inputValue={branchInputValue}
                onInputChange={handleBranchInputChange}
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
     </Grid>
      {
        isFetching ? (
            <Box
            sx={{
                alignSelf:'center'
            }}
            >
                <FadingBalls color="black"/>
            </Box>
        ):
        (
            <TableContainer  sx={{mt:1}}>
            <Table
            size='small'
            >
              <TableHead>
                <TableRow>
                  <TableCell >Date</TableCell>
                  <TableCell>Document Code</TableCell>
                  <TableCell>Quantity</TableCell>
                  <TableCell>Unit Amount</TableCell>
                  <TableCell>Total Amount</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {
                  reportData?.map((data:any)=>(
                    <TableRow>
                    <TableCell >
                      {
                        dayjs(data?.IssuedDate).format('YYYY-MM-DD')
                      }
                      </TableCell>
                    <TableCell >
                      <NavLink
                      style={()=>{
                        return {
                         textDecoration:'none',
                         color:'#0087FE'
                        }
                      }}
                      to={
                        `/document/${documentDef?.name.replace(/\s/g, '-')}/view?dateCriteria=atdo&fromDate=${dayjs(data?.IssuedDate).format('YYYY-MM-DD')}&detailOpen=${true}&selectedDocument=${data?.voucherCode}`
                      }
                      target="_blank"
                      >
                      {data?.voucherCode}
                      </NavLink>
                    </TableCell>
                    <TableCell >{data?.quantity}</TableCell>
                    <TableCell >{data?.unitAmt.toFixed(2)}</TableCell>
                    <TableCell >{(data?.totalAmount)?.toFixed(2)}</TableCell>
                </TableRow>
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