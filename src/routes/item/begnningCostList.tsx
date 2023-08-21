import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import {Box,Paper} from '@mui/material'
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CloseIcon from '@mui/icons-material/Close';


export default function BList(props:any){
  const {beggningCost} = props
  console.log(beggningCost)
return (
    <Box sx={{display:'flex',flexDirection:'column'}}>

    <TableContainer component={Paper} sx={{mt:1,maxHeight:210}}>
      <Table size='small' sx={{ minWidth: 650 }} aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell>Period</TableCell>
            <TableCell>Cost</TableCell>
            <TableCell>Is Provisional</TableCell>
            <TableCell>Remark</TableCell>
          </TableRow>
        </TableHead>
       {
        Boolean(beggningCost)&&(
          <TableBody>
          {beggningCost.map((row:any) => (
            <TableRow
              key={row.id}
              sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell component="th" scope="row">
                {row.period}
              </TableCell>
              <TableCell>{row.value}</TableCell>
              <TableCell>{
              row.isProvisional?
              <CheckBoxIcon color='primary'/>:
              <CloseIcon color='error'/>
              }</TableCell>
              <TableCell>{row.remark}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        )
       }
      </Table>
    </TableContainer>
    </Box>
)
}