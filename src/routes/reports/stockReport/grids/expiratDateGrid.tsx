import { DataGrid, GridColDef } from '@mui/x-data-grid';

const columns: GridColDef[] = [
    { field: 'articlecode', headerName: 'Item Code', width: 200 },
    {field:'articleName',headerName:'Item Name',width:200},
    // {field:'uom',headerName:'UOM',width:200},
    {field:'category',headerName:'Item Category',width:200},
    {field:'balance',headerName:'Balance',width:200},
    { field: 'minLevel', headerName: 'Min Level', width: 200 },
    {
      field:'difference',
      headerName:'Difference',
      width:200,
      renderCell:(params)=>{
        const {row} = params
        return <span style={{color:(row.balance)<(row.minLevel)?'red':'green'}}>{(row.balance)-(row.minLevel)}</span>
      }
    }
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