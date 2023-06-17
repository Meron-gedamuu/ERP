import {Grid,Box,Divider} from '@mui/material'
import {Typography,Paper} from '@mui/material'
import React from 'react'
import {useTheme} from '@mui/material/styles'
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import convertToWords from '../../Utils/towords'
// const StyledTableRow = styled(TableRow)(({ theme }) => ({
//   '&:nth-of-type(odd)': {
//     backgroundColor: theme.palette.action.hover,
//   },
//   // hide last border
//   '&:last-child td, &:last-child th': {
//     border: 0,
//   },
// }));
const ConsigneeAttachmentValues = [
    {
    desc:'Actor',
    value: 'Actors Name'
},  {
    desc:'Num',
    value: '0202252333'
},
{
    desc:'Address',
    value: 'Actors adress'
},
{
    desc:'ext',
    value: 'ext1,ext2'
},
{
    desc:'Remark',
    value: 'some shit about your diet'
}
]
const VoucherAttachmentValues = [
    {
    desc:'Movie No',
    value: 'Mv00001'
},  {
    desc:'Date',
    value: new Date().toLocaleDateString()
},
{
    desc:'From',
    value: 'Cinema1'
},
{
    desc:'To',
    value: 'Cinema2'
},
// {
//     desc:'Remark',
//     value: 'some shit about your diet'
// }
]
const LineItems = [
    {
    description:'spiderman no way home',
    qty:1,
    uom:'feature',
    price:100,
},   {
    description:'spiderman into the spider verse',
    qty:1,
    uom:'feature',
    price:100,
},
{
    description:'community',
    qty:6,
    uom:'series',
    price:20,
},{
  description:'jojo rabit',
  qty:4,
  uom:'series',
  price:28,
}
]
const Gt = LineItems.map((lt)=>lt.qty*lt.price).reduce((accumulator,currentValue)=>accumulator+currentValue,0)
 const Vpreview = React.forwardRef((props,ref)=>{
    const [show,setShow] = React.useState(true)
    const theme = useTheme()
   
    return(
        <Box ref = {ref} sx={{display:'flex',flexDirection:'column',gap:1,m:1}}>
          <>
                   <Grid container spacing={2} sx={{mt:1}}>
              <Grid item xs={12} sm={7} sx={{}}>
              <Typography sx={{fontSize:'16px'}} variant="h6">
                  Long Long Ass Theater Name
                  {/* Short Name */}
                  </Typography>
                  <Typography sx={{fontSize:'16px'}} variant="h6">
                  Number : 2562255445522
                  {/* Short Name */}
                  </Typography>
              </Grid>
              <Grid item xs={12} sm={5} sx={{border:'1px solid black'}}>
                <Typography sx={{fontSize:'13px'}} variant="h6">
                  Long Long Ass Theater Name
                  
                  </Typography>
                  <Typography sx={{fontSize:'13px'}} variant="h6">
                  Address1 : address value
                  
                  </Typography>
                  <Typography sx={{fontSize:'13px'}} variant="h6">
                  Address2 : address value
                  
                  </Typography>
                  <Typography sx={{fontSize:'13px'}} variant="h6">
                  Address3 : address value
                  
                  </Typography>
                  <Typography sx={{fontSize:'13px'}} variant="h6">
                  Address4 : address value
                  
                  </Typography>
              </Grid>
             
          </Grid>
              
            
  
        <Divider
        sx={{
          "&::before, &::after": {
            border: "solid #0A2A49",
            borderWidth:'thin'
          },
        }}
        textAlign='right'>
          <Typography fontWeight='bold' variant='h6'>
          Daily diet intake
          </Typography>
        </Divider>
              </>
           <Grid container spacing={2}>
              <Grid item xs={12} sm={7} sx={{}}>
                  <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),border:'1px solid black',gap:.5}}>
                      {/* consignee name */}
                         {
                          ConsigneeAttachmentValues.map((atv)=>(
                              <Box key={atv.desc} sx={{display:'flex',alignItems:'center'}}>
                            <Box sx={{width:150}}>
                            <Typography variant="body2">
                              {atv.desc}
                          </Typography>
                            </Box>
                              <Box>
                              <Typography variant="body2" >
                              {atv.value}
                          </Typography>
                              </Box>
                              </Box>
                          ))
                         }
                     </Box>
              </Grid>
              <Grid item xs={12} sm={5} sx={{}}>
              <Box sx={{display:'flex',flexDirection:'column',padding:theme.spacing(.5),border:'1px solid black',gap:.5}}>
              {
                          VoucherAttachmentValues.map((vatv)=>(
                              <Box key={vatv.desc} sx={{display:'flex',alignItems:'center',mb:.5}}>
                            <Box sx={{width:150}}>
                            <Typography variant="body2">
                              {vatv.desc}
                          </Typography>
                            </Box>
                              <Box>
                              <Typography variant="body2" >
                               {vatv.value}
                          </Typography>
                              </Box>
                              </Box>
                          ))
                         }
                  </Box> 
              </Grid>
        </Grid>
        {/* line item table bellow */}
        <TableContainer sx={{mt:2}}>
      <Table size='small' sx={{ minWidth: 650 }} aria-label="simple table">
        <TableHead>
          <TableRow>
            <TableCell>SN</TableCell>
            <TableCell>Description</TableCell>
            <TableCell align='center'>Qty</TableCell>
            <TableCell align='center'>UOM</TableCell>
            <TableCell align='center'>Unit Amount</TableCell>
            <TableCell align='center'>Total Amount</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {LineItems.map((lt,index) => (
            <TableRow
              key={`${lt.description} ${index}`}
              
            >
              <TableCell component="th" scope="row">
                {index+1}
              </TableCell>
              <TableCell >{lt.description}</TableCell>
              <TableCell align='center'>{lt.qty}</TableCell>
              <TableCell align='center'>{lt.uom}</TableCell>
              <TableCell align='center'>{lt.price}</TableCell>
              <TableCell align='center'>{lt.qty*lt.price}</TableCell>
            </TableRow>
            
          ))}
           <TableRow>
            <TableCell rowSpan={3} colSpan={3}/>
            <TableCell colSpan={2}>st</TableCell>
            <TableCell>it</TableCell>
          </TableRow>
          <TableRow>
            <TableCell>Tax</TableCell>
            <TableCell >t</TableCell>
            <TableCell >tasks</TableCell>
          </TableRow>
          <TableRow >
            <TableCell colSpan={2}>Total</TableCell>
            <TableCell>gt</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </TableContainer>
            <Box sx={{mt:1}}>
            <Typography variant='h6' fontStyle={'italic'}>
      {convertToWords(Gt)} only
    </Typography>
            </Box>
        </Box>
      )
})


export default Vpreview