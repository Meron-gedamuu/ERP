import { DataGrid,GridColDef,GridColumnGroupingModel,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import useReactRouterQuery from "../../../../Utils/hooks/useQuery"
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import { FadingBalls } from 'react-cssfx-loading';
import { Box, Stack, Typography } from '@mui/material';
import MergeConversionData, { IConversionData } from '../../../../Utils/mergeConversionData';
const columnsWithWac: GridColDef[] = [
  { field: 'articlecode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  // {field:'uom',headerName:'UOM',width:150},
  {field:'pref',headerName:'Item Category',width:150},
  { field: 'balance', headerName: 'Balance', width: 150 ,
    valueGetter:(_,row)=>{
      return `${row?.balance} ${row?.uom}`
    }
  },
  { field: 'wac', headerName: 'Wac', width: 150,
    valueFormatter:(value)=>{
      return new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(value)
    }
  },
  { field: 'totalAmount', headerName: 'Total Amount', width: 150,
    valueGetter:((_,row)=>{
      const wac = Number(row?.wac)
      const balance = Number(row.balance)
      const total = wac * balance
      return total
    }),
    valueFormatter:(value)=>{
      return new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(value)
    }
  },
  { field: 'conversion', headerName: 'Conversion', flex: 1 ,
    valueGetter:((_,row)=>{
      const conversionData = row.conversion?.map((conv:any)=>`${conv?.balance} ${conv?.uom?.toLowerCase()} ${conv?.remaining>0 ? `and ${conv?.remaining} ${conv?.defaultUomDescription?.toLowerCase()}`:''}`)
      return conversionData?.join(',')
    })
   },
];

function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport printOptions={{disableToolbarButton:true}} />
    </GridToolbarContainer>
  );
}
export default function StockCostingGrid({data,loading,includeWac}:{data:any,loading:boolean,includeWac:boolean}){
  const navigate = useNavigate()
  const query = useReactRouterQuery();
  const selectedDate = query.get('date')
  const initialColumnWithoutWac : GridColDef[] = [
    { field: 'articlecode', headerName: 'Item Code', width: 150 },
    {field:'articleName',headerName:'Item Name',width:150},
    // {field:'uom',headerName:'UOM',width:150},
    {field:'pref',headerName:'Item Category',width:150},
    // { field: 'balance', headerName: 'Balance', width: 150 },
    // { field: 'conversion', headerName: 'Conversion', flex: 1 ,
      // valueGetter:((_,row)=>{
      //   const conversionData = row.conversion?.map((conv:any)=>`${conv?.balance} ${conv?.uom?.toLowerCase()} ${conv?.remaining>0 ? `and ${conv?.remaining} ${conv?.defaultUomDescription?.toLowerCase()}`:''}`)
      //   return conversionData?.join(',')
      // })
    //  },
  ];
  const [columnsWithoutWac,setColumnsWithoutWac] = useState(initialColumnWithoutWac)
  const [columnGroupingModel,setColumnGroupingModel] = useState<GridColumnGroupingModel>([])
  useEffect(()=>{
    if(Array.isArray(data) && data?.length>0){
      const firstEl = data[0]
      const storeInfo = firstEl?.storeInfo
      // const constructNewColumns = (oldColumns:GridColDef):GridColDef[] => {
          
      // }
      const storeColumns =  storeInfo?.map((info:any,index:number)=>(
        {
           field:`store-${index +1}`,
           width:200,
           headerName:info?.storeName,
          valueGetter:((_,row)=>{
            const balance = row?.storeInfo?.find((i:any)=>i?.store === info?.store)
            return `${balance?.balance} ${row?.uom} (${balance.conversion?.map((conv:any)=>`${conv?.balance} ${conv?.uom?.toLowerCase()} ${conv?.remaining!==0 ? `and ${conv?.remaining} ${conv?.defaultUomDescription?.toLowerCase()}`:''}`).join(',')})`
          })
      } as GridColDef
    ))
    const totalColumn  =    {
      field:`totalBalance`,
      width:200,
      headerName:'Total',
     valueGetter:((_,row)=>{
       const totalBalance = row?.storeInfo?.reduce((acc:number,cv:any)=>acc + cv?.balance,0)
       const rawTotalBalanceConverted = row?.storeInfo?.reduce((acc:any[],cv:any)=>{
        return acc.concat(cv?.conversion)
      },[])
      const mergedTotalBalanceConverted = MergeConversionData(rawTotalBalanceConverted as IConversionData[])
      return `${totalBalance} ${row?.uom} (${mergedTotalBalanceConverted?.map((conv:any)=>`${conv?.balance} ${conv?.uom?.toLowerCase()} ${conv?.remaining!==0 ? `and ${conv?.remaining} ${conv?.defaultUomDescription?.toLowerCase()}`:''}`).join(',')})`
     })
 } as GridColDef
 const newColumns = [...storeColumns,totalColumn]
      setColumnsWithoutWac(initialColumnWithoutWac.concat(newColumns))
      const storeFileds = storeInfo?.map((_:any,index:number)=>({field:`store-${index +1}`,}))
      setColumnGroupingModel([
        {
          groupId:'Balance',
          description:'',
          children:[...storeFileds,{field:'totalBalance'}],
          headerAlign:'center',
        
        }
      ])
    }
  },[data])
      return (
       <Stack
         spacing={1}
         sx={{
          p:1,
         }}
       >
         {
          loading ? 
          <Box
            sx={{alignSelf:'center'}}
          >
            <FadingBalls color="black"/>
          </Box>
          :
          (
          <Box
            sx={{
              height:400,
            }}
          >
              <DataGrid
            // loading={loading}
            rows={data?data:[]}
            getRowId={(row)=>row.articlecode}
            // columns={includeWac ? columnsWithWac : columnsWithoutWac}
            columns={columnsWithoutWac}
            density='compact'
            onRowDoubleClick={(params)=>{
              navigate(`/reports/binCard?itemCode=${params?.row?.articlecode}&store=${params?.row?.store}&date=${selectedDate || dayjs().format('YYY-MM-DD')}`)
            }}
            slots={{
              toolbar:CustomToolbar
             }}
             columnGroupingModel={columnGroupingModel}
          />
          </Box>
          )
         }
       </Stack>
      )
    }