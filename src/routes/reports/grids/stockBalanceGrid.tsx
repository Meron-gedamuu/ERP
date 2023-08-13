import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { useDemoData } from '@mui/x-data-grid-generator';

export default function SBGrid(){
    const {data} = useDemoData({
        dataSet: 'Commodity',
        rowLength: 100,
        maxColumns: 7,
    })
      return (
        <DataGrid
            //   autoPageSize
              {...data}   
              density='compact'
            hideFooter
      />
      )
    }