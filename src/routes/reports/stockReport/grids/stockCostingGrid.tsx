import { DataGrid,GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import useReactRouterQuery from "../../../../Utils/hooks/useQuery"
import dayjs from 'dayjs';
const columnsWithWac: GridColDef[] = [
  { field: 'articlecode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  {field:'uom',headerName:'UOM',width:150},
  {field:'pref',headerName:'Item Category',width:150},
  { field: 'balance', headerName: 'Balance', width: 150 },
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
      return total === -0 ? 0 : total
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
const columnsWithoutWac: GridColDef[] = [
  { field: 'articlecode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  {field:'uom',headerName:'UOM',width:150},
  {field:'pref',headerName:'Item Category',width:150},
  { field: 'balance', headerName: 'Balance', width: 150 },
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
      return (
         <DataGrid
            loading={loading}
            rows={data?data:[]}
            getRowId={(row)=>row.articlecode}
            columns={includeWac ? columnsWithWac : columnsWithoutWac}
            density='compact'
            onRowDoubleClick={(params)=>{
              navigate(`/reports/binCard?itemCode=${params?.row?.articlecode}&store=${params?.row?.store}&date=${selectedDate || dayjs().format('YYY-MM-DD')}`)
            }}
            slots={{
              toolbar:CustomToolbar
             }}
          />
      )
    }