import { DataGrid,GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
import { StyledDataGrid } from '../../../../components/common/styledDataGrid';
function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport printOptions={{disableToolbarButton:true}} />
    </GridToolbarContainer>
  );
}
const columns: GridColDef[] = [
    { field: 'articlecode', headerName: 'Item Code', width: 150,},
    {field:'articleName',headerName:'Item Name',flex:1},
    {field:'category',headerName:'Item Category',width:150},
    {field:'balance',headerName:'Balance',flex:0.5},
    { field: 'minLevel', headerName: 'Min Level', flex:.5},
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
    return (
      <StyledDataGrid
        loading={loading}
        columns={columns}
        rows={data?data:[]}
        density='compact'
        getRowId={(row)=>row.articlecode}
        slots={{
          toolbar:CustomToolbar
         }}
        />
    )
}