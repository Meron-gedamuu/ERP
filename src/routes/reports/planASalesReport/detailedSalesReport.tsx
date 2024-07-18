import { Autocomplete, Button, Divider, FormControl, Grid,Box, IconButton, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, Table, TableBody, TableContainer, TableHead, TableRow, TextField, Typography, Collapse, Drawer } from '@mui/material'
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import { styled } from '@mui/material/styles';
import { useQuery } from '@tanstack/react-query'
import getConsigneeOfDocumentDef from '../../../api/document/getConsigneeOfADocumentDef'
import { Fragment, useEffect, useState } from 'react'
import dateCriteria from '../../../Utils/dateCriteria'
import { useSearchParams } from 'react-router-dom'
import useReactRouterQuery from '../../../Utils/hooks/useQuery'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import useDate from '../../../Utils/useDate'
import { GridColDef,DataGrid, GridToolbarContainer, GridToolbarExport,GridToolbarColumnsButton } from '@mui/x-data-grid'
import dayjs from 'dayjs'
import detailedSalesReport from '../../../api/report/salesReport(plan-a)/detailedSalesReport'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { FadingBalls } from 'react-cssfx-loading'
import * as XLSX from 'xlsx';
import { DrawerHeader } from '../../root';
import DocumentPreview2 from '../../../components/V/documentPreview2';
const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
   fontWeight:'bold',
   fontFamily:'Poppins'
  },
  [`&.${tableCellClasses.body}`]: {
    fontWeight:'bold',
    backgroundColor:'#E2FDF3',
    fontFamily:'Poppins'
  },
}));
const exportTableToExcel = (tableId:string, fileName = 'table.xlsx') => {
  const table = document.getElementById(tableId);
  const workbook = XLSX.utils.table_to_book(table);
  XLSX.writeFile(workbook, fileName);
};
function formatNumber(inputNum:number){
  return new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(inputNum)
}
function sumAmounts(salesData:any[],fieldName:string,beggnning?:any){
  const amountValues = salesData?.map((data:any)=>data[fieldName])
  let sum = amountValues?.reduce((acc:number,cv:number)=>acc + cv,0)
  if(fieldName === 'remainingZ' && Boolean(beggnning)){
    sum += beggnning?.remainingZ
  }
  return formatNumber(sum)
}

const columns: GridColDef[] = [
    // { field: 'employee', headerName: 'Employee', width: 150,
    //     valueGetter:((_,row)=>{
    //         return row.consignee_info?.consigneeName;
            
    //       })
    // },
    {field:'date',headerName:'Date',width:100,
      valueGetter:((_,row)=>{
          return new Date(row?.date);
        }),
      valueFormatter:(value)=>{
        return dayjs(value).format('DD/MM/YYYY')
      }
  },
    {field:'sales',headerName:'Sales',width:100,},
    {field:'z',headerName:'Z',width:100,},
    { field: 'totalSalesDeposit', headerName: 'Deposit', width: 100,},
    { field: 'paidAmount', headerName: 'Paid Amount', width: 100,},
    { field: 'zVsGtDiference', headerName: 'Z Vs Total', width: 150,},
    { field: 'depositGtDifference', headerName: 'Deposit Vs Total', width: 150,},
    {field:'depositZDifference',headerName:'Depost Vs Z',width:200,},
    {field:'dailyOutstandingGt',headerName:'Daily Outstanding',width:200,},
    {field:'toalRemainingGt',headerName:'Outstanding',width:200,},
  ];
  interface RowProps {
    row:any,
    handleRowClick:(e: React.MouseEvent<HTMLTableRowElement>, documentInfo: {
      documentCode: string;
  } | undefined) => void
  }
  function Row(props:RowProps) {
    const { row,handleRowClick } = props;
    const [open, setOpen] = useState(false);
    return (
      <Fragment>
        <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
          <TableCell>
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => setOpen(!open)}
            >
              {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
            </IconButton>
          </TableCell>
         
          <TableCell>{row.consigneeName}</TableCell>
         
          <TableCell>
            {
              formatNumber(row?.totalPaid)
            }
          </TableCell>
          <TableCell>
            {
              formatNumber(row?.totalRemainingGt)
            }
          </TableCell>
        </TableRow>
        <TableRow>
          <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
            <Collapse in={open} timeout="auto" unmountOnExit>
              <Box sx={{ margin:1}}>
                 <Stack
                 direction={'row'}
                 alignItems={'center'}
                 justifyContent={'space-between'}
                 >
                   <Typography variant="h6" gutterBottom component="div">
                  History
                </Typography>
                <Button
                size='small'
                onClick={()=>{
                  exportTableToExcel('salesHistory',`${row?.consigneeName}.xlsx`)
                }}
                >
                  Export
                </Button>
                 </Stack>
              
                  {/* <DataGrid
             columns={columns}
             rows={
              row?.sales_report?.map((sales:any,index:number)=>({...sales,id:index})) || []
             }
             disableRowSelectionOnClick
             density='compact'
            hideFooter
            /> */}
            <TableContainer>
              <Table
              size='small'
              id="salesHistory"
              stickyHeader
              >
                <TableHead>
                  <TableRow>
                    <StyledTableCell
                    align='center'
                    colSpan={5}
                    >
                      Sales Details
                    </StyledTableCell>
                    <StyledTableCell
                    align='center'
                    colSpan={3}
                    >
                      Differences
                    </StyledTableCell>
                    <StyledTableCell
                    align='center'
                    colSpan={2}
                    >
                      OutStandings
                    </StyledTableCell>
                  </TableRow>
                  <TableRow>
                    {
                      columns?.map((column)=>(
                        <TableCell>
                          {
                            column?.headerName
                          }
                        </TableCell>
                      ))
                    }
                  </TableRow>
                </TableHead>
                <TableBody>
                  {
                    row?.beginning && (
                      <TableRow
                      sx={{
                        backgroundColor:'#EAEDED',
                      }}
                      >
                        <TableCell>
                            {
                              row?.beginning?.date
                            }
                        </TableCell>
                        <TableCell>
                          Beggnning
                        </TableCell>
                        <TableCell/>
                        <TableCell/>
                        <TableCell/>
                        <TableCell/>
                        <TableCell/>
                        <TableCell/>
                        <TableCell/>
                        <TableCell>
                          {
                            formatNumber(row?.beginning?.remainingZ)
                          }
                        </TableCell>
                      </TableRow>
                    )
                  }
                  {
                    row?.sales_report?.map((report:any)=>(
                      <TableRow
                      onClick={(e)=>handleRowClick(e,{documentCode:report?.voucher?.at(0) as string})}
                      >
                      <TableCell>
                              {
                                 dayjs(report?.date).format('DD/MM/YYYY')
                              }
                            </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.sales || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.Z || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.Deposit || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.paidAmount || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.zVsGtDiference || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.depositGtDifference || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.depositZDifference || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.remainingGt || 0)
                            }
                          </TableCell>
                          <TableCell>
                            {
                              formatNumber(report?.totalRemainingGt || 0)
                            }
                          </TableCell>
                      </TableRow>
                    ))  
                  }
                  <TableRow>
                    <StyledTableCell>
                      Sum
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'sales')
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'Z')
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'Deposit')
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'paidAmount')
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'zVsGtDiference')
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'depositGtDifference')
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'depositZDifference')
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                        sumAmounts( row?.sales_report,'remainingGt',row?.beginning)
                      }
                    </StyledTableCell>
                    <StyledTableCell>
                      {
                         formatNumber(row?.sales_report?.at(-1)?.totalRemainingGt || 0)
                      }
                    </StyledTableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
              </Box>
            </Collapse>
          </TableCell>
        </TableRow>
      </Fragment>
    );
  }
export default function DetailedSalesReport(){
    const documentDef = 106
    const [consignee,setConsignee] = useState<any>(null)
    const [consigneeInputValue,setConsigneeInputValue] = useState('')
    const query = useReactRouterQuery()
    const selectedateCriteria = query.get('dateCriteria')!
    const selectedConsignee = query.get('consignee')
    const selectedFromDate = query.get('fromDate')
    const selectedToDate = query.get('toDate')
    const [dateCriterion,setDateCriterion] = useState<string>('daily')
    const [searchParams, setSearchParams] = useSearchParams();
    const [previewOpen,setPreviewOpen] = useState(false)
    const handlePreviewClose = () => {
      setPreviewOpen(false);
    };
    const params = new URLSearchParams(searchParams.toString());  
    const addSearchParam = (name:string,value:string) => {
      params.set(name, value);
      setSearchParams(params);
    };
    const removePrams = (name:string,) => {
      params.delete(name);
      setSearchParams(params);
    };
    const [selectedRow,setSelectedRow] = useState<{
      documentCode:string,
    }>()
    const handleRowClick = (e:React.MouseEvent<HTMLTableRowElement>,documentInfo:typeof selectedRow)=>{
      if(e.detail===1){
          // setSelectedRow(rowId)
          return
      }
      setSelectedRow(documentInfo)
      console.log(documentInfo)
      setPreviewOpen(true)
      addSearchParam('detailOpen',`${true}`)
      addSearchParam('selectedDocument',`${documentInfo?.documentCode}`)
  
  }
    const handleDateCriterialChange = (e:SelectChangeEvent)=>{
        setDateCriterion(e.target.value)
        addSearchParam('dateCriteria',e.target.value)
      }
      const {
        fromDate,
        toDate,
        handleFromDate,
        handleToDate
      } = useDate(dateCriterion)
    const {data:consignees,isLoading:consigneesLoading} = useQuery({
        queryKey:['get_consignees',documentDef],
        queryFn:()=>getConsigneeOfDocumentDef(documentDef)
    })
    const {data:detailSalesReport,refetch,isLoading,isRefetching} = useQuery({
        queryKey:['detailed-sales-report',consignee],
        queryFn:()=>detailedSalesReport({
          startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
          endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
          consignee:consignee?.code 
        }),
        refetchOnWindowFocus:false
      })
    useEffect(()=>{
        if(selectedFromDate){
            handleFromDate(dayjs(selectedFromDate))
        }
        if(selectedToDate){
            handleToDate(dayjs(selectedToDate))
        }
      
    },[selectedFromDate,selectedToDate])
    useEffect(()=>{
        console.log(selectedConsignee)
        if(selectedConsignee){
            const consigneeDetail = consignees?.consignee?.find((cons:any)=>cons?.code === selectedConsignee)
            if(consigneeDetail){
                setConsignee(consigneeDetail)
            }
        }
    },[selectedConsignee,consignees])
    return (
        <Stack
        spacing={1}
        >
            <Grid
            container
            spacing={1}
            rowSpacing={2}
            sx={{
                p:1
            }}
            >
            <Grid
            item
            xs={12}
            sm={3}
            >
              <Autocomplete
                    value={consignee}
                    onChange={(e:any,newValue:any)=>{
                    setConsignee(newValue)
                    }}
                    inputValue={consigneeInputValue}
                    onInputChange={(e:any,newValue:any)=>{
                    setConsigneeInputValue(newValue)
                    }}
                    loading={consigneesLoading}
                    options={consignees?.consignee ? consignees?.consignee :[]}
                    getOptionLabel={(option:any)=>option?.name}
                    renderInput={(params) => <TextField {...params} label={consignees?.gslName}/>}
             />
            </Grid>
            <Grid
            item
            xs={12}
            sm={3}
            >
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
                    const modifiedDc = {...Dc,dummy:`dummy ${index}`}
                    return (
                        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
                    )
                    
                })
                    }

                    </Select>
                    </FormControl>
            </Grid>
            <Grid
            item
            xs={12}
            sm={3}
            >
                  <DatePicker
                    slotProps={{textField:{size:'small',fullWidth:true}}}
                    label={dateCriterion==='atdo'?'Date':"From"}
                    value={fromDate}
                    onChange={newValue=>handleFromDate(newValue)}
                    disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                    />
            </Grid>
            <Grid
            item
            xs={12}
            sm={3}
            >
                   <DatePicker
                    sx={{display:dateCriterion==='atdo'?'none':''}}
                    slotProps={{textField:{size:'small',fullWidth:true}}}
                    label="To"
                    value={toDate}
                    onChange={newValue=>handleToDate(newValue)}
                    disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                    />
            </Grid>
            <Grid
                item
                xs={12}
                sm={3}
            >
                <Button
                size='small'
                onClick={()=>{
                    refetch()
                }}
                >
                    Run Report
                </Button>
            </Grid>
            </Grid>
             {
              isLoading || isRefetching ? (
                <Box
                sx={{
                  alignSelf:'center'
                }}
                >
                  <FadingBalls color='black'/>
                </Box>
              )
              :
              (
                <TableContainer>
                <Table
                size='small'
                stickyHeader
                >
                  <TableHead>
                    <TableCell/>
                    <TableCell>
                      Employee Name
                    </TableCell>
                    <TableCell>
                      Total Paid
                    </TableCell>
                    <TableCell>
                      Total Outstanding
                    </TableCell>
                  </TableHead>
                  <TableBody>
                    {
                      detailSalesReport?.map((detailSales:any)=>(
                        <Row 
                        key={detailSales?.consignee}
                        row={detailSales}
                        handleRowClick={handleRowClick}
                        />
                      ))
                    }
                  </TableBody>
                </Table>
              </TableContainer>
              )
             }
        <Drawer
          anchor="right"
          open={previewOpen}
          onClose={handlePreviewClose}
          hideBackdrop
          >
            <DrawerHeader/>
            <DocumentPreview2
               handlePreviewClose={()=>{
                handlePreviewClose();
                removePrams('detailOpen')
                removePrams('selectedDocument')
            }}   
            
            providedDocumentName={'Sales'}
            providedDocumentCode={'106'}
            origin='sales_report'
            />
          </Drawer>
        </Stack>
    )
}