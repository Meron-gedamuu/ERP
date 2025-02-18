import Box from '@mui/material/Box'
import { CircularProgress, Grid, IconButton, Table, TableBody, TableContainer, TableHead, TableRow, Typography,useTheme } from '@mui/material';
import getRandomColor from '../../Utils/generateRandomColors';
import { NotBoldRow, StyledTableCell, } from '../common/tableRowAndCell';
import { useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MuiTooltip from '@mui/material/Tooltip'
import Divider from '@mui/material/Divider';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { BarChart } from '@mui/x-charts';
interface salesByCatProps {
  data:any,
  loading:boolean
}
// function groupItemsByParentCategory(data:any){
//   let groupedItems:any = []
//   data?.forEach((item:any)=>{
//     let parentDesc = item.articleParentDesc
//     const existingIndex = groupedItems.findIndex((g:any)=>g[parentDesc])
//     const existingItem = groupedItems.find((g:any)=>g[parentDesc])
    
//     if(existingIndex !== -1) {
//       existingItem[parentDesc]?.push(item)
//       groupedItems.splice(existingIndex,1,existingItem)
//     }
//     else {
//       groupedItems.push({
//         [parentDesc]:[item]
//       })
//     }
//   })
//   return groupedItems
// }
// function constructDataForChart(salesData:any,keyData:any){
//   let tempData:any = []
//   salesData?.forEach((cs:any)=>{
//     for(let i=0;i<keyData.length;i++){
//       if(cs[keyData[i]]){
//         tempData.push({data:cs[keyData[i]]?.map((d:any)=>d?.totalAmount)})
//       }
//     }
//   })
//   return tempData 
// }
export default function SalesByCategory(props:salesByCatProps){
    const {data:data1,loading} = props
    const theme = useTheme()
    const [noOfRows,setNoOfRows] = useState<5|10|'all'>(5)
    const chartLabels = data1?.map((d:any)=>(
      d?.articleChildDesc
    ))
    const sales = data1?.map((d:any)=>(
      d?.totalAmount
    ))
    const backgroundColor = data1?.map((d:any)=>(
      getRandomColor()
    ))
    const borderColor = data1?.map((d:any)=>(
      getRandomColor()
    ))
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);
    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
      setAnchorEl(null);
    };
        const data = {
            labels: chartLabels,
            datasets: [
              {
                label: 'Sales',
                data: sales,
                backgroundColor,
                borderColor,
                borderWidth: 1,
              },
            ],
          };
          return (
           <>
            <KpiCardContainer
              title='Sales By Category'
              // cardActionButton = {
              //   <Box sx={{display:'flex',gap:1,alignItems:'center'}}>
              //   <MuiTooltip title="# of Rows">
              //   <Typography sx={{textTransform:'capitalize'}}>
              //      {noOfRows} 
              //    </Typography>
              //   </MuiTooltip>
              //   <IconButton
              //   size='small'
              //  onClick={handleClick}
              //  >
              //    <KeyboardArrowDownIcon fontSize='small'/>
              //  </IconButton>
              //   </Box>
              // }
            >
                <Box sx={{p:1,height:300,display:'flex',flexDirection:'column'}}>
              {
                loading?(
                  <Box sx={{alignSelf:'center',mt:10}}>
                    <CircularProgress/>
                  </Box>
                ):
                (
                <>
                {
                  Array.isArray(data1)&&data1.length>0?
                  (
                    
              // <ChildCategoryTable data={data1?.slice(0,noOfRows!=='all'?noOfRows:data1?.length)}/>
              <ChildGategorySalesBarChart data={data1}/>
                  ):
                  (
                    <Box sx={{alignSelf:'center',mt:10}}>
                      <Typography variant='caption'>
                        No Data in this time frame
                      </Typography>
                    </Box>
                  )
                }
                </>
                )
              }
              </Box>
            </KpiCardContainer>
           {/* <Menu
        anchorEl={anchorEl}
        id="account-menu"
        open={open}
        onClose={handleClose}
        onClick={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: 'visible',
            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
            mt: 1.5,
            '& .MuiAvatar-root': {
              width: 32,
              height: 32,
              ml: -0.5,
              mr: 1,
            },
            '&::before': {
              content: '""',
              display: 'block',
              position: 'absolute',
              top: 0,
              right: 14,
              width: 10,
              height: 10,
              bgcolor: 'background.paper',
              transform: 'translateY(-50%) rotate(45deg)',
              zIndex: 0,
            },
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem
        onClick={handleClose}>
          <Typography sx={{fontSize:'.8'}}>
           Rows to Display
          </Typography>
        </MenuItem>
       
        <Divider />
        <MenuItem
        sx={{
          color:noOfRows===5?'white':'',
          background:noOfRows===5?theme.palette.primary.main:'',
          '&:hover':{
            color:noOfRows===5?'white':'',
            background:noOfRows===5?theme.palette.primary.main:'',
            }
        }}
        onClick={()=>{
          setNoOfRows(5)
          handleClose
        }}>
          <Typography>
            5
          </Typography>
        </MenuItem>
        <MenuItem
         sx={{
          color:noOfRows===10?'white':'',
          background:noOfRows===10?theme.palette.primary.main:'',
          '&:hover':{
            color:noOfRows===10?'white':'',
            background:noOfRows===10?theme.palette.primary.main:'',
            }
        }}
        onClick={()=>{
          setNoOfRows(10)
          handleClose()
        }}>
          <Typography>
            10
          </Typography>
        </MenuItem>
        <MenuItem 
         sx={{
          color:noOfRows==='all'?'white':'',
          background:noOfRows==='all'?theme.palette.primary.main:'',
          '&:hover':{
            color:noOfRows==='all'?'white':'',
            background:noOfRows==='all'?theme.palette.primary.main:'',
            }
        }}
        onClick={()=>{
          setNoOfRows('all')
          handleClose()
        }}>
          <Typography>
            All
          </Typography>
        </MenuItem>
           </Menu> */}
           </>
          );
    
}   
function ChildGategorySalesBarChart(props:{data:any}){
  const {data} = props
  const chartSetting = {
    xAxis: [
      {
        label: 'Sales By Category',
      },
    ],
    height: 400,
  };

  return (
    <BarChart
    dataset={data}
    yAxis={[{ scaleType: 'band', dataKey: 'articleChildDesc' }]}
    series={[{ dataKey: 'totalAmount', label: 'Grand Total' }]}
    layout="horizontal"
    {...chartSetting}
    grid={{vertical:true}}
    borderRadius={10}
  />
  )
}
function ChildCategoryTable(props:{data:any}){
  const {data} = props
  console.log(data)
  return (
    <TableContainer sx={{maxHeight:300}}>
      <Table >
      <TableHead>
         <TableRow>
           <StyledTableCell >Category</StyledTableCell>
           <StyledTableCell>Qty</StyledTableCell>
           <StyledTableCell >Tax Amount</StyledTableCell>
           <StyledTableCell>Total Amount</StyledTableCell>
         </TableRow>
       </TableHead>
       <TableBody>
        {
          data?.map((d:any)=>(
            <NotBoldRow>
              <StyledTableCell>
                {
                  d?.articleChildDesc
                }
              </StyledTableCell>
              <StyledTableCell align='center'>
                {
                  d?.quantity
                }
              </StyledTableCell>
              <StyledTableCell align='center'>
                {
                  d?.taxAmount
                }
              </StyledTableCell>
              <StyledTableCell align='center'>
                {
                  d?.totalAmount
                }
              </StyledTableCell>
            </NotBoldRow>
          ))
        }
       </TableBody>
      </Table>
    </TableContainer>
  )
}