import { DataGrid, GridColDef } from '@mui/x-data-grid';

const columns: GridColDef[] = [
    { field: 'articlecode', headerName: 'Item Code', width: 150 },
    {field:'articleName',headerName:'Item Name',width:150},
    // {field:'uom',headerName:'UOM',width:150},
    {field:'category',headerName:'Item Category',width:150},
    {field:'storeName',headerName:'Store',width:150},
    { field: 'minLevel', headerName: 'Min Level', width: 150 },
  
  ];
export default function EDGrid(props:any){
    const {data,loading} = props
    console.log(data)
    return (
      <DataGrid
        loading={loading}
        columns={columns}
        rows={data?data:[]}
        getRowId={(row)=>row.articlecode}
        />
    )
}