import * as React from 'react';
import { DataGrid, GridRowsProp, GridColDef,GridActionsCellItem,GridToolbar,GridToolbarContainer,GridToolbarExport } from '@mui/x-data-grid';
import SecurityIcon from '@mui/icons-material/Security';
import FileCopyIcon from '@mui/icons-material/FileCopy';
import { styled } from '@mui/material/styles';
import Card from '@mui/material/Card'
import Box from '@mui/material/Box'
import Select,{SelectChangeEvent} from '@mui/material/Select'
import { Autocomplete, CardContent, FormControl, InputLabel, MenuItem,TextField } from '@mui/material';
const dateCriterias = [
  {id:'daily',label:'Daily',},
  {id:'weekly',label:'Weekly',},
  {label:'Monthly',id:'monthly'},
  {label:'Anually',id:"anually"},
  {label:'At the day of',id:'atdo'},
  {label:'Custom Range',id:'cr'},
]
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
  const [dateCriteria,setDateCriteria]=React.useState<string|undefined>()
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriteria(e.target.value)
  }
  return (
    <div style={{ width: '100%' }}>
        <Card sx={{mb:2}}>
       <CardContent>
       <FormControl sx={{width:200}}>
  <InputLabel id="demo-simple-select-label">Date criteria</InputLabel>
  <Select
    labelId="demo-simple-select-label"
    id="demo-simple-select"
    value={dateCriteria}
    label="Date criteria"
    onChange={handleDateCriterialChange}
  >
    {/* <MenuItem value={10}>Ten</MenuItem>
    <MenuItem value={20}>Twenty</MenuItem>
    <MenuItem value={30}>Thirty</MenuItem> */
    dateCriterias.map((Dc)=>(
      <MenuItem key={Dc.id} value={Dc.id}>{Dc.label}</MenuItem>
    ))
    }

  </Select>
</FormControl>
       </CardContent>
      </Card>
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
