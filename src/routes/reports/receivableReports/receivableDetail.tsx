import { Autocomplete, Box, Button, Collapse, createFilterOptions, Drawer, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography, useTheme } from "@mui/material"
import { useContext } from "react"
import { BranchContext } from "../../../components/context/branchContext"
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import * as React from 'react'
import { StyledTableCell, StyledTableRow } from "../../v/documentPrepareForm"
import { useQuery } from "@tanstack/react-query"
import getARPDetailReport from "../../../api/report/payableAndReceivable/detailReport"
import dayjs,{Dayjs} from "dayjs"
import getConsigneesForDocumentBrowser from "../../../api/consignees/getConsigneesForDocumentBrowser"
import { DatePicker } from "@mui/x-date-pickers"
import match from "autosuggest-highlight/match"
import parse from "autosuggest-highlight/parse"
import { FadingBalls } from "react-cssfx-loading"
import useReactRouterQuery from "../../../Utils/hooks/useQuery"
import { DrawerHeader } from "../../root";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { useSearchParams } from "react-router-dom";
import NonLineitemPreview from "../../../components/V/preview/nonLineItemPreview";
interface RowProps {
    rowData:any,
    type:"payable" | "receivable"
}
const Row = (props:RowProps)=>{
    const {rowData:row,type} = props
      const [open,setOpen] = React.useState('')
      const query = useReactRouterQuery();
      const documentType = query.get('type')
      const handleOpen = (item:string)=>{
        setOpen(item)
      }
    const [previewOpen,setPreviewOpen] = React.useState(false)
    const handlePreviewClose = () => {  
      setPreviewOpen(false);
      removePrams('detailOpen')
      removePrams('selectedDocument')
      removePrams('type')
    };
    const [searchParams, setSearchParams] = useSearchParams();
      const params = new URLSearchParams(searchParams.toString());
      const addSearchParam = (name:string,value:string) => {
        params.set(name, value);
        setSearchParams(params);
      };
      const removePrams = (name:string,) => {
        params.delete(name);
        setSearchParams(params); 
      };
     const [selectedRow,setSelectedRow] = React.useState<{
        documentCode:string,
        documentDef:string|number,
        type:'L'|'NL'
      }>()
      const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,documentInfo:typeof selectedRow)=>{
        if(e.detail===1){
            // setSelectedRow(rowId)
            return
        }
        setSelectedRow(documentInfo)
        setPreviewOpen(true)
        addSearchParam('detailOpen',`${true}`)
        addSearchParam('type',documentInfo?.type as string)
        addSearchParam('selectedDocument',`${documentInfo?.documentCode}`)
    }
    return (
       <>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
            <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={()=>handleOpen(open===''?row?.code:'')}
            >
              {open===row?.code ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
          <TableCell>
            {
                row?.consigneeCode
            }
          </TableCell>
          <TableCell>
            {
                row?.consigneeName
            }
          </TableCell>
          <TableCell>
            {
                new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(Math.abs(row?.balance))
            }
          </TableCell>
           {
            type==='receivable' && (
              <TableCell>
              {
                new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(Math.abs(row?.creditLimit))
                
              }
            </TableCell>
            )
           }
          {
            type === 'receivable' && (
              <TableCell align="center">
              {
                row?.creditAllowedDate
              }
            </TableCell>
            )
          }
        </TableRow>
        <StyledTableRow>
         <StyledTableCell style={{border:0}} colSpan={type==='receivable' ? 6 : 4}>
            <Collapse in={open===row?.documentCode} timeout="auto" unmountOnExit>
             <Box>
             <Table size="small" aria-label="ar-transaction-table">
                  <TableHead>
                    <StyledTableRow>
                        <StyledTableCell>Date</StyledTableCell>
                        <StyledTableCell>Document Type</StyledTableCell>
                        <StyledTableCell >Document Code</StyledTableCell>
                        <StyledTableCell >Customer</StyledTableCell>
                        <StyledTableCell>Due Date</StyledTableCell>
                         {
                          type === 'receivable' && (
                            <StyledTableCell>
                            {
                             `Should be paid after (days)`
                            }
                            </StyledTableCell>
                          )
                         }
                        <StyledTableCell >Amount</StyledTableCell>
                        <StyledTableCell >Open Balance</StyledTableCell>
                    </StyledTableRow>
                    </TableHead>
                    <TableBody>
                        {
                            row?.transactions?.map((transaction:any)=>(
                                <StyledTableRow 
                                key={transaction?.id}
                                onClick={
                                  (e)=>handleRowClick(
                                    e,
                                    {
                                      documentCode:transaction?.documentCode as string,
                                      documentDef:transaction?.voucherDefinition as string|number,
                                      type:transaction?.isLineItem ? 'L' : 'NL'
                                    }
                                  )
                                }
                                >
                                    <StyledTableCell>
                                        {
                                          transaction?.date
                                        }
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {
                                          transaction?.transactionType
                                        }
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {
                                          transaction?.documentCode
                                        }
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {
                                          transaction?.consignee
                                        }
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {
                                          transaction?.dueDate
                                        }
                                    </StyledTableCell>
                                    {
                                      type === 'receivable' && (
                                        <StyledTableCell>
                                        {
                                          transaction?.dueCount
                                        }
                                    </StyledTableCell>
                                      )
                                    }
                                    <StyledTableCell>
                                        {
                                          new Intl.NumberFormat('en-Us',{maximumFractionDigits:4}).format(Math.abs(transaction?.amount))
                                        }
                                    </StyledTableCell>
                                    <StyledTableCell>
                                        {
                                          new Intl.NumberFormat('en-Us',{maximumFractionDigits:4}).format(Math.abs(transaction?.openBalance))
                                        }
                                    </StyledTableCell>
                                    
                                    
                                </StyledTableRow>
                            ))
                        }
                    </TableBody>
              </Table>
             </Box>
            </Collapse>
        </StyledTableCell>
        </StyledTableRow>
         <Drawer
            anchor="right"
            open={previewOpen}
            onClose={handlePreviewClose}
            >
              <DrawerHeader/>
               {
                documentType === 'NL' ?
                 (
                    <NonLineitemPreview
                    handlePreviewClose={handlePreviewClose}   
                      origin={'arDetail'}
                      providedDocumentCode = {selectedRow?.documentDef as string}
                      />
                 )
                 :
                 (
                  <DocumentPreview3
                  handlePreviewClose={handlePreviewClose}   
                  providedDocumentDef={selectedRow?.documentDef as string}
                  origin='arDetail'
                  />
                 )
               }
         </Drawer>
       </>
    )
}
interface IARPDetailReportProps {
  type:'payable'|'receivable'
  title:string
}
export default function ARPDetailReport(props:IARPDetailReportProps){
    const {type,title} = props
    const {companyDetail} = useContext(BranchContext)
    const [date,setDate] = React.useState<Dayjs | null>(dayjs())
    const formattedDate = date?.format('MMMM DD, YYYY')
    const theme = useTheme();
    const [consignee,setConsignee] = React.useState<any>(null)
    const query = useReactRouterQuery();
    const providedConsignee = query.get('consignee')
    console.log(providedConsignee)
    const [consigneeInputValue,setConsigneeInputValue] = React.useState('')
     const consigneeFilterOptions = createFilterOptions({
        stringify: (option:any) => option.name + option.OrganizationCode
      });
    const {data:consignees,isLoading,} = useQuery({
        queryKey:['customerList',type],
        queryFn:()=>getConsigneesForDocumentBrowser({
          gslType:type === 'payable' ? 7 : 6,
            
        }),
        // enabled:open,
    })
    const {data:arpDetail,isFetching:arpLoading,refetch} = useQuery({
      queryKey:['ARPDetail',date,type,consignee],
      queryFn:()=>getARPDetailReport({
        type,
        date:dayjs(date).format('YYYY-MM-DD'),
        consignee:consignee?.OrganizationCode,
      })
    })
    React.useEffect(()=>{
      if(providedConsignee){
        const consigneeDetail = consignees?.find((con:any)=>con?.OrganizationCode === providedConsignee)
        if(consigneeDetail){
          setConsignee(consigneeDetail)
        }
      }
    },[providedConsignee,consignees])
    return (
      <Stack
        spacing={1}
      >
          <Paper
       sx={{
        borderRadius:0,
        display:'flex',
        alignItems:'center',
        gap:2,
        p:1,
       }}
    >
   <Autocomplete
      options={consignees?consignees:[]}
      sx={{
        width:300
      }}
       renderInput={(params) => <TextField 
        {...params} 
        label={type === 'payable' ? "Suppliers" : "Customers"}
        />
        }
      loading={isLoading}
      value={consignee}
      inputValue={consigneeInputValue}
      onInputChange={(event, newInputValue) => {
        setConsigneeInputValue(newInputValue);
      }}
      filterOptions = {consigneeFilterOptions}
      onChange={(e,newValue)=>setConsignee(newValue)}
      getOptionLabel={(option:any)=> `${option.name}`}
      renderOption={(props, option, { inputValue })=>{
        const nameMatches = match(option.name, inputValue, { insideWords: true });
        const nameParts = parse(option.name, nameMatches);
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
          </Box>
        );
      }}
   />
    <DatePicker
     label="Date"
     value={date}
     onChange={(newValue)=>setDate(newValue)}
    />
    <Button
      variant="contained"
      size="small"
      onClick={()=>refetch()}
    >
        Run Report
    </Button>
    </Paper>
       {
        arpLoading ? (
          <Box
           sx={{
            p:1,
            alignSelf:'center'
           }}
          >
            <FadingBalls color="black"/>
          </Box>
        ):
        (
          <Paper
          sx={{
           borderRadius:0,
          }}
        >
          <Stack
            spacing={1}
            sx={{
               p:1,
            }}
          >
           <Stack
            sx={{
               alignSelf:'center'
            }}
           >
            <Typography
              variant="h6"
              textAlign={'center'}
            >
               {
               companyDetail?.name
               }
            </Typography>
            <Stack>
               <Typography textAlign={'center'}>
                  {title}
               </Typography>
               <Typography variant="body2" textAlign={'center'}>
                   {
                    `As of February ${formattedDate}`
                   }
               </Typography>
            </Stack>
           </Stack>
            <TableContainer
                      sx={{
                        height:'100%'
                      }}
            >
             <Table
              size="small"
             >
             <TableHead>
                  <TableRow>
                     <TableCell />
                      <TableCell>
                           Code
                      </TableCell>
                      <TableCell>
                          Customer
                      </TableCell>
                     
                        <TableCell>
                          Balance
                      </TableCell>
                        {
                          type === 'receivable' && (
                          <TableCell>
                            Credit Limit
                        </TableCell>
                          )
                        }
                       {
                        type === 'receivable' && (
                          <TableCell >
                          {
                            `Credit Period (In days)`
                          }
                      </TableCell>
                        )
                       }
                  </TableRow>
              </TableHead>
              <TableBody>
                  {
                      arpDetail?.map((row:any)=>(
                       <Row
                        rowData={row}
                        type={type}
                       />
                      ))
                  }
              </TableBody>
             </Table>
            </TableContainer>
          </Stack>
        </Paper>
        )
       }
      </Stack>
    )
}