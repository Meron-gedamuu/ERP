import { Box, Divider, Typography } from '@mui/material'
import * as React from 'react'
type AMOUNTS = {
    subT:number
    taxableAmnt:number
    taxAmnt:number
    additionalCharge:number
    discount:number,
    grandTotal:number
  }
export default function AmountInfo(props:AMOUNTS){
    return (
      <Box sx={{p:1}}>
            <React.Fragment>
            <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
            <Box sx={{flexGrow:1}}>
              <Typography >
              Subtotal
              </Typography>
            </Box>
            <Box sx={{mr:1}}>
            <Typography fontWeight={'bold'}>
              {props.subT?.toLocaleString('en-US')}
              </Typography>
            </Box>
         </Box>
         <Divider/>
         <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
            <Box sx={{flexGrow:1}}>
              <Typography >
              Additional Carge
              </Typography>
            </Box>
            <Box sx={{mr:1}}>
            <Typography fontWeight={'bold'}>
              {props.additionalCharge.toLocaleString('en-US')}
              </Typography>
            </Box>
         </Box>
         <Divider/>
         <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
            <Box sx={{flexGrow:1}}>
              <Typography >
              Discount
              </Typography>
            </Box>
            <Box sx={{mr:1}}>
            <Typography fontWeight={'bold'}>
              {props.discount.toLocaleString('en-US')}
              </Typography>
            </Box>
         </Box>
         <Divider/>
         <Box sx={{mb:.5,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <Box >
              <Typography >
              Tax
              </Typography>
            </Box>
             <Box>
             <Typography fontWeight={'bold'}>
                  {props?.taxableAmnt?.toLocaleString('en-US')}
                </Typography>
             </Box>
            <Box sx={{mr:1}}>
              <Typography fontWeight={'bold'}>
              {props?.taxAmnt?.toLocaleString('en-US')}
              </Typography>
            </Box>
         </Box>
         <Divider/>
         <Box sx={{mb:.5,display:'flex',alignItems:'center'}}>
            <Box sx={{flexGrow:1}}>
              <Typography >
              Grand total
              </Typography>
            </Box>
            <Box sx={{mr:1}}>
            <Typography fontWeight={'bold'}>
              {/* {new Intl.NumberFormat('en-US',{style:'currency',currency:"ETB"}).format(props.grandTotal)} */}
              {props?.grandTotal?.toLocaleString('en-US')}
              </Typography>
            </Box>
         </Box>
            </React.Fragment>   
      </Box>
    )
  }