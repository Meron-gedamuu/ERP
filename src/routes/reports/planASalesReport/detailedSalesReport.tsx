import { Autocomplete, Button, Divider, FormControl, Grid, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, TextField, Typography } from '@mui/material'
import sampleData from './detailedSample.json'
import { useQuery } from '@tanstack/react-query'
import getConsigneeOfDocumentDef from '../../../api/document/getConsigneeOfADocumentDef'
import { useEffect, useState } from 'react'
import dateCriteria from '../../../Utils/dateCriteria'
import { useSearchParams } from 'react-router-dom'
import useReactRouterQuery from '../../../Utils/hooks/useQuery'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import useDate from '../../../Utils/useDate'
import { GridColDef,DataGrid, GridToolbarContainer, GridToolbarExport } from '@mui/x-data-grid'
import dayjs from 'dayjs'
function CustomToolbar() {
    return (
      <GridToolbarContainer>
        <GridToolbarExport 
        printOptions={{disableToolbarButton:true}} 
        csvOptions={{
            fileName:'Detailed sales report'
        }}
        />
      </GridToolbarContainer>
    );
  }
const columns: GridColDef[] = [
    { field: 'employee', headerName: 'Employee', width: 150,
        valueGetter:((params)=>{
            return params.row.consignee_info?.consigneeName;
            
          })
    },
    {field:'salesAmount',headerName:'Sales',width:100,
        valueGetter:((params)=>{
            return params.row.sales_report?.salesAmount;
          })
    },
    {field:'zAmount',headerName:'Z',width:100,
        valueGetter:((params)=>{
            return params.row.sales_report?.zAmount;
          })
    },
    { field: 'depositAmount', headerName: 'Deposit', width: 100,
        valueGetter:((params)=>{
            return params.row.sales_report?.depositAmount;
          })
    },
    { field: 'zVsGtDiference', headerName: 'Z & Total Diff', width: 150,
        valueGetter:((params)=>{
            return params.row.sales_report?.zVsGtDiference;
          })
    },
    { field: 'depositVsGtDifference', headerName: 'Deposit & Total Diff', width: 150,
        valueGetter:((params)=>{
            return params.row.sales_report?.depositVsGtDifference;
          })
    },
    {field:'outstandingDepositedAmount',headerName:'Outstanding Deposit',width:200,
        valueGetter:((params)=>{
            return params.row.sales_report?.outstandingDepositedAmount;
          })
    },
    {field:'outstandingBalance',headerName:'Outstanding Balance',width:200,
        valueGetter:((params)=>{
            return params.row.sales_report?.outstandingBalance;
          })
    },
  ];
export default function DetailedSalesReport(){
    const documentDef = 106
    const [consignee,setConsignee] = useState<any>(null)
    const [consigneeInputValue,setConsigneeInputValue] = useState('')
    const query = useReactRouterQuery()
    const selectedateCriteria = query.get('dateCriteria')!
    const selectedConsignee = query.get('consignee')
    const selectedFromDate = query.get('fromDate')
    const selectedToDate = query.get('toDate')
    const [dateCriterion,setDateCriterion] = useState<string>(selectedateCriteria)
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
        <>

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
                >
                    Run Report
                </Button>
            </Grid>
            </Grid>
            <DataGrid
             columns={columns}
             rows={sampleData}
             disableRowSelectionOnClick
             density='compact'
             slots={{
                toolbar:CustomToolbar
               }}
            />
        </>
    )
}