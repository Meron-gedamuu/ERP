import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { useDemoData } from '@mui/x-data-grid-generator';
export default function BgGrid(){
    const {data} = useDemoData({
        dataSet: 'Employee',
        rowLength: 100,
        maxColumns: 7,
    })
    return (
      <DataGrid
     {...data}
    />
    )
  }