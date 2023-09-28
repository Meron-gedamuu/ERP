import dummyBegnningData from '../../Utils/reportData.json'
import * as React from 'react'
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Collapse from '@mui/material/Collapse';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import {Box,CircularProgress,IconButton, Typography} from '@mui/material'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
const stores = [
  {
    name:'store 1',
    code:'sc1'
  },
  {
    name:'store 2',
    code:'sc2'
  },
  {
    name:'store 3',
    code:'sc3'
  },
  {
    name:'store 4',
    code:'sc4'
  }
]
function ProcessData(data:typeof dummyBegnningData){
  const categorizedItems:any = [];
  
  data.forEach((item) => {
    const category = item.catName;
    const existingCategory = categorizedItems.find((cat:any) => cat.category === category);
    
    if (existingCategory) {
      existingCategory.items.push(item);
    } else {
      categorizedItems.push({ category, items: [item] });
    }
  });
  
  return categorizedItems;
}
export default function Test(){
  const data = ProcessData(dummyBegnningData)
  const storeWithBalance = Array.from(new Set(dummyBegnningData.map((dd)=>dd.store)))
  return (
    <>
    <h2>Test</h2>
    <TableContainer component={Paper}>
        <Table size='small'>
        <TableHead>
                 <TableRow>
                   <TableCell />
                   <TableCell>Code</TableCell>
                   <TableCell>Name</TableCell>
                   <TableCell >UOM</TableCell>
                   <TableCell >Cost</TableCell>
                   
                    {
                      stores?.filter((store)=>storeWithBalance?.includes(store.code))?.map((store)=>(
                        <TableCell>
                          {store.name}
                        </TableCell>
                      ))
                    }
                   <TableCell >Qty</TableCell>
                   <TableCell >Total</TableCell>
                 </TableRow>
   
               </TableHead>
               <TableBody>
                   {
                    data?.map((row:any)=>(
                      <React.Fragment>
                    
                    <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
                      <TableCell>
                        <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                        <IconButton
                          aria-label="expand row"
                          size="small"
                          // onClick={()=>handleOpen(open===''?row?.code:'')}
                        >
                          {true ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
                        </IconButton>
                        <Typography>
                        {row?.category?.toUpperCase()}
                        </Typography>
                        </Box>
                      </TableCell>
                      
                      {/* <TableCell>{row.name}</TableCell>
                      <TableCell>{row.uom}</TableCell> */}
                      {/* <TableCell>{balance}</TableCell> */}
                    </TableRow>
                    <TableRow>
                      <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={6}>
                        <Collapse in={true} timeout="auto" unmountOnExit>
                          <TableCell>test1</TableCell>
                          <TableCell>test2</TableCell>
                        </Collapse>
                      </TableCell>
                    </TableRow>
                  </React.Fragment> 
                    ))
                   }
               </TableBody>
        </Table>
       </TableContainer>
    </>
  )
}