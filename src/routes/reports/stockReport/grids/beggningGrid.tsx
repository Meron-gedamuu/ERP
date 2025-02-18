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
  
  { field: 'article', headerName: 'Item', flex:.5 },
  {field:'articleName',headerName:'Item Name',flex:1},
  // {field:'uom',headerName:'UOM',width:200},
  {field:'quantity',headerName:'Quantity',flex:1},
  { field: 'period', headerName: 'Period', flex:.5},

];
export default function BgGrid(props:any){
  const {beggningData,loading} = props
    return (
      <StyledDataGrid
        density='compact'
        loading={loading}
        columns={columns}
        rows={beggningData||[]}
        slots={{
          toolbar:CustomToolbar
         }}
    />
    )
  }