import { DataGrid,GridColDef} from '@mui/x-data-grid';

const columns: GridColDef[] = [
  // {field:'storeName',headerName:'Store',width:150},
  { field: 'articlecode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  {field:'uom',headerName:'UOM',width:150},
  {field:'prefCode',headerName:'Item Category',width:150},
  { field: 'balance', headerName: 'Balance', width: 150 },

];
export default function SBGrid({data,loading}:{data:any,loading:boolean}){
   
      return (
      //  <div style={{width:'100%'}}>
         <DataGrid
            loading={loading}
            rows={data?data:[]}
            getRowId={(row)=>row.articlecode}
            columns={columns}
            density='compact'
            
            // hideFooter
      />
      //  </div>
      )
    }