import { DataGrid,GridColDef,GridToolbarContainer,GridToolbarExport} from '@mui/x-data-grid';
import { useNavigate, useSearchParams } from 'react-router-dom';
const columns: GridColDef[] = [
  { field: 'articlecode', headerName: 'Item Code', width: 150 },
  {field:'articleName',headerName:'Item Name',width:150},
  {field:'uom',headerName:'UOM',width:150},
  {field:'pref',headerName:'Item Category',width:150},
  { field: 'balance', headerName: 'Balance', width: 150 },
  { field: 'conversion', headerName: 'Conversion', flex: 1 ,
    valueGetter:((_,row)=>{
      const conversionData = row.conversion?.map((conv:any)=>`${conv?.balance} ${conv?.uom?.toLowerCase()} ${conv?.remaining!==0 ? `and ${conv?.remaining} ${conv?.defaultUomDescription?.toLowerCase()}`:''}`)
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
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const navigate = useNavigate();
  const addSearchParam = (name:string,value:string) => {
    params.set(name, value);
    setSearchParams(params);
  };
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
            onRowDoubleClick={(params)=>{
              // addSearchParam('itemCode',params?.row?.articlecode)
              // addSearchParam('type','binCard')
              navigate(`/reports/binCard?itemCode=${params?.row?.articlecode}`)
            }}
      />
      )
    }