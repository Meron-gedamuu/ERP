import { GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
import { randomId } from '@mui/x-data-grid-generator';
import { StyledDataGrid } from '../../../../components/common/styledDataGrid';
const columnsWithWac: GridColDef[] = [
  { field: 'articleCode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  {field:'uom',headerName:'UOM',width:150},
  {field:'SerialDefDes',headerName:'Serial Definition',width:150},
  { field: 'serialNumber', headerName: 'Serial Number', width: 150 },
  { field: 'prodDate', headerName: 'Production Date', width: 150,
    valueFormatter:(value)=>{
      return new Date(value)
    }
  },
  { field: 'expiryDate', headerName: 'Expiration Date', width: 150,
    valueFormatter:(value)=>{
      return new Date(value)
    }
  },
  {field:'balance',headerName:'Balance',width:150},
];

function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport printOptions={{disableToolbarButton:true}} />
    </GridToolbarContainer>
  );
}
export default function ExpiredItemsGrid({data,loading}:{data:any,loading:boolean}){
      return (
         <StyledDataGrid
            loading={loading}
            rows={data?data?.map((d:any)=>({...d,id:randomId()})):[]}
            // getRowId={(row)=>row.articleCode}
            columns={columnsWithWac}
            density='compact'
            slots={{
              toolbar:CustomToolbar
             }}
      />
      )
    }