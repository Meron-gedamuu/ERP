import * as React from 'react';
import { DataGrid, GridRowsProp, GridColDef,GridActionsCellItem,GridToolbar,GridToolbarContainer,GridToolbarExport } from '@mui/x-data-grid';
import SecurityIcon from '@mui/icons-material/Security';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import { styled } from '@mui/material/styles';
const items = [
  { id: 1, col1: 'Hello', col2: 'World',objectstate:'prepared'},
  { id: 2, col1: 'DataGridPro', col2: 'is Awesome',objectstate:'void'},
  { id: 3, col1: 'MUI', col2: 'is Amazing',objectstate:'void' },
];
type Item = (typeof items)[number]
interface sumHeader {
  id:'SUM'
  label:string;
  sumValue:number;
}
type Row = Item|sumHeader
const rows:Row[] = [
  ...items,{id:'SUM',label:'sum',sumValue:58522}
]
const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
  '& .row-style--prepared': {
    color:'blue',
  },
  '& .row-style--void': {
    // backgroundColor:'red',
     color:'red',
     textDecoration:'line-through'
    // '&:hover': {
    //   backgroundColor: getHoverBackgroundColor(
    //     theme.palette.error.main,
    //     theme.palette.mode,
    //   ),
    // },
    // '&.Mui-selected': {
    //   backgroundColor: getSelectedBackgroundColor(
    //     theme.palette.error.main,
    //     theme.palette.mode,
    //   ),
    //   '&:hover': {
    //     backgroundColor: getSelectedHoverBackgroundColor(
    //       theme.palette.error.main,
    //       theme.palette.mode,
    //     ),
    //   },
    // },
  },
}));
function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport
        printOptions={{
          hideFooter:true,
          hideToolbar:true,
        }}
      />
    </GridToolbarContainer>
  );
}
const columns: GridColDef[] = [
  { field: 'id', headerName: 'Id', width: 150,
      colSpan:({row})=>{
        if(row.id==='SUM') {
          return 1
        }
        return undefined
      },
      valueGetter:({row,value})=>{
        if(row.id === 'SUM'){
          return row.label
        }
        return value
      }
},
  { field: 'col1', headerName: 'Column 1', width: 150 },
  { field: 'col2', headerName: 'Column 2', width: 150 ,
       valueGetter:({row,value})=>{
      if(row.id==='SUM'){
        return row.sumValue
      }
      return value
    }
},
//   {field:'actions',type:'actions',width:80 ,
    
//     getActions:({row})=>[
//       <GridActionsCellItem
//       icon={<SecurityIcon />}
//       label="Edit"
//       showInMenu
//       sx={{display:row.id==='SUM'?'none':''}}
//       />,
//       <GridActionsCellItem
//       icon={<FileCopyIcon />}
//       label="Void"
//       showInMenu
//       sx={{display:row.id==='SUM'?'none':''}}
//       />
//     ]
// }
];

export default function VBrowser() {
  return (
    <div style={{ height: 300, width: '100%' }}>
      <StyledDataGrid rows={rows} columns={columns}  
       getRowClassName={(params) => `row-style--${params.row.objectstate}`} 
      //  rowHeight={25}
       checkboxSelection
      slots={{
          toolbar: CustomToolbar,
        }} 
        />
    </div>
  );
}
