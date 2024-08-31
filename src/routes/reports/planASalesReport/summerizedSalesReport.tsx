import { Autocomplete, Box, Button, Grid, Stack, TextField, Tooltip } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import getConsigneeOfDocumentDef from '../../../api/document/getConsigneeOfADocumentDef'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useReactRouterQuery from '../../../Utils/hooks/useQuery'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { GridColDef,DataGrid,GridToolbarContainer,GridToolbarExport, GridToolbarColumnsButton,} from '@mui/x-data-grid'
import dayjs, { Dayjs } from 'dayjs'
import summerizedSalesReport from '../../../api/report/salesReport(plan-a)/summerizedSalesReport'
function CustomToolbar() {
    return (
      <GridToolbarContainer>
        <GridToolbarColumnsButton 
        // variant='outlined'
        />
        <GridToolbarExport
          slotProps={{
            tooltip: { title: 'Export data' },
            button: { variant: 'outlined',size:'small'},
          }}
          printOptions={{disableToolbarButton:true}}
        
        />
      </GridToolbarContainer>
    );
  }
  const columns: GridColDef[] = [
    { field: 'employee', headerName: 'Employee', width: 150,
        valueGetter:((_,row)=>{
            return row.consignee_info?.consigneeName;
            
          })
    },
    {field:'totalSales',headerName:'Sales Total',width:150,
        valueGetter:((_,row)=>{
            return row.sales_report?.totalSales;
          })
    },
    {field:'totalZ',headerName:'Z Total',width:150,
        valueGetter:((_,row)=>{
            return row.sales_report?.totalZ;
          })
    },
    { field: 'totalSalesDeposit', headerName: 'Total Deposit', width: 150,
        valueGetter:((_,row)=>{
            return row.sales_report?.totalSalesDeposit;
          })
    },
    { field: 'zVsGtDiference', headerName: 'Z Vs Sales', width: 150,
        valueGetter:((_,row)=>{
            return row.sales_report?.zVsGtDiference;
          }),
        // renderHeader:(params:GridColumnHeaderParams)=>(
        //     <Tooltip
        //     title="Difference betweeen Z and Sales"
        //     >
        //         <span>
        //         Z vs Sales
        //      </span>
        //     </Tooltip>
        // )
    },
    { field: 'depositZDifference', headerName: 'Z Vs Deposit', width: 150,
        valueGetter:((_,row)=>{
            return row.sales_report?.depositZDifference;
          })
    },
    { field: 'depositGtDifference', headerName: 'Deposit Vs Sales', width: 150,
        valueGetter:((_,row)=>{
            return row.sales_report?.depositGtDifference;
          })
    },
    {field:'paidAmount',headerName:'Paid Amount',width:150,
        valueGetter:((_,row)=>{
            return row.sales_report?.paidAmount || 0;
          })
    },
   
    {field:'remainingGt',headerName:'Outstanding GT',width:150,
      valueGetter:((_,row)=>{
          return row.sales_report?.remainingGt;
        })
  },
  {field:'remainingZ',headerName:'Outstanding Z',width:150,
    valueGetter:((_,row)=>{
        return row?.sales_report?.remainingZ;
      })
},
  ];
export default function SummerizedSalesReport(){
    const documentDef = 106
    const navigate = useNavigate();
    const [consignee,setConsignee] = useState<any>(null)
    const [consigneeInputValue,setConsigneeInputValue] = useState('')
    const query = useReactRouterQuery()
    const [searchParams, setSearchParams] = useSearchParams();
    const params = new URLSearchParams(searchParams.toString());  
    const [date,setDate] = useState<Dayjs|null>(dayjs()) 
    const {data:consignees,isLoading:consigneesLoading} = useQuery({
        queryKey:['get_consignees',documentDef],
        queryFn:()=>getConsigneeOfDocumentDef(documentDef)
    })
    const {data:summerizedSales,isLoading,refetch} = useQuery({
      queryKey:['summerized-sales-report',],
      queryFn:()=>summerizedSalesReport({
        date:dayjs(date)?.format('YYYY-MM-DD'),
        consignee:consignee?.code 
      }),
    })
    return (
        <Stack
        spacing={1}
        sx={{
          p:1,
        }}
        >
            <Grid
            container
            spacing={2}
            sx={{
                p:1,
                background:'white'
            }}
            alignItems={'center'}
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
                   <DatePicker
                    slotProps={{textField:{size:'small',fullWidth:true}}}
                    label="Date"
                    value={date}
                    onChange={newValue=>setDate(newValue)}
                    disableFuture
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
            <div style={{ height: 400, width: '100%',background:'white'}}>
          <DataGrid
             loading={isLoading}
             columns={columns}
             rows={summerizedSales?.map((sales:any,index:number)=>({...sales,id:index})) || []}
             disableRowSelectionOnClick
             onRowDoubleClick={(params)=>{
                let url = `/salesReport/detailedSalesReport?consignee=${params?.row?.consignee_info?.consignee}`
                navigate(url)
             }}
            //  density='compact'
             slots={{
                toolbar:CustomToolbar
               }}
               initialState={{
                columns: {
                  columnVisibilityModel: {
                    zVsGtDiference: false,
                    remainingZ:false,
                  },
                },
              }}
            />
          </div>
        </Stack>
    )
}