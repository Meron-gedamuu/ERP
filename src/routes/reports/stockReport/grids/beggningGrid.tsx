import { DataGrid, GridColDef, GridToolbar } from '@mui/x-data-grid';
import { useDemoData } from '@mui/x-data-grid-generator';
const columns: GridColDef[] = [
  
  { field: 'article', headerName: 'Item', width: 200 },
  // {field:'articleName',headerName:'Item Name',width:200},
  // {field:'uom',headerName:'UOM',width:200},
  {field:'quantity',headerName:'Quantity',width:200},
  { field: 'period', headerName: 'Period', width: 200 },

];
export default function BgGrid(props:any){
  const {beggningData,loading} = props
    return (
      <DataGrid
        loading={loading}
        columns={columns}
        rows={beggningData||[]}
    />
    )
  }