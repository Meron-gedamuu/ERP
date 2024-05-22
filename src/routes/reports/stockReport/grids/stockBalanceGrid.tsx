import { DataGrid,GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
const columns: GridColDef[] = [
  // {field:'storeName',headerName:'Store',width:150},
  { field: 'articlecode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  {field:'uom',headerName:'UOM',width:150},
  {field:'pref',headerName:'Item Category',width:150},
  { field: 'balance', headerName: 'Balance', width: 150 ,
  // valueGetter:((params)=>{
  //   return `${params.row.balance} ${params.row.uom.toLowerCase()}`
  // })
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
export default function SBGrid({data,loading}:{data:any,loading:boolean}){
      return (
         <DataGrid
            loading={loading}
            rows={data?data:[]}
            getRowId={(row)=>row.articlecode}
            columns={columns}
            density='compact'
            slots={{
              toolbar:CustomToolbar
             }}
      />
      )
    }