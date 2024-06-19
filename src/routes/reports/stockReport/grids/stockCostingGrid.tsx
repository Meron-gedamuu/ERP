import { DataGrid,GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
const columnsWithWac: GridColDef[] = [
  { field: 'articlecode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  {field:'uom',headerName:'UOM',width:150},
  {field:'pref',headerName:'Item Category',width:150},
  { field: 'balance', headerName: 'Balance', width: 150 },
  { field: 'wac', headerName: 'Wac', width: 150,
    valueFormatter:({value})=>{
      return new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(value)
    }
  },
  { field: 'totalAmount', headerName: 'Total Amount', width: 150,
    valueGetter:((params)=>{
      const wac = Number(params.row?.wac)
      const balance = Number(params.row.balance)
      const total = wac * balance
      return total === -0 ? 0 : total
    }),
    valueFormatter:({value})=>{
      return new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(value)
    }
  },
  { field: 'conversion', headerName: 'Conversion', flex: 1 ,
    valueGetter:((params)=>{
      const conversionData = params.row.conversion?.map((conv:any)=>`${conv?.balance} ${conv?.uom?.toLowerCase()} ${conv?.remaining>0 ? `and ${conv?.remaining} ${conv?.defaultUomDescription?.toLowerCase()}`:''}`)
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
export default function StockCostingGrid({data,loading}:{data:any,loading:boolean}){
      return (
         <DataGrid
            loading={loading}
            rows={data?data:[]}
            getRowId={(row)=>row.articlecode}
            columns={columnsWithWac}
            density='compact'
            slots={{
              toolbar:CustomToolbar
             }}
      />
      )
    }