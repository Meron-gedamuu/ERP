import { DataGrid,GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport printOptions={{disableToolbarButton:true}} />
    </GridToolbarContainer>
  );
}
const columns: GridColDef[] = [
    { field: 'articlecode', headerName: 'Item Code', width: 150 },
    {field:'articleName',headerName:'Item Name',width:150},
    // {field:'uom',headerName:'UOM',width:150},
    {field:'category',headerName:'Item Category',width:150},
    {field:'balance',headerName:'Balance',width:150},
    { field: 'minLevel', headerName: 'Min Level', width: 150 },
    {
      field:'difference',
      headerName:'Difference',
      width:150,
      renderCell:(params)=>{
        const {row} = params
        return <span style={{color:(row.balance)<(row.minLevel)?'red':'green'}}>{(row.balance)-(row.minLevel)}</span>
      }
    }
  ];
export default function MSLGrid(props:any){
    const {data,loading} = props
    console.log(data)
    return (
      <DataGrid
        loading={loading}
        columns={columns}
        rows={data?data:[]}
        getRowId={(row)=>row.articlecode}
        slots={{
          toolbar:CustomToolbar
         }}
        />
    )
}