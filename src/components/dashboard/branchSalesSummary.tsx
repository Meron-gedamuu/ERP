import Box from '@mui/material/Box'
import {Typography,CircularProgress, Grid, TableContainer, Table, TableHead, TableBody, } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { DefaultizedPieValueType } from '@mui/x-charts/models';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';
import { StyledTableCell, StyledTableRow } from '../../routes/v/documentPrepareForm';
import formatToBirr from '../../Utils/formatInBirr';
import ReactApexChart from 'react-apexcharts';
interface IBranchSaleProps {
    isLoading:boolean,
    branchSalesData:any[],
}

export default function BranchSalesSummary(props:IBranchSaleProps){
const {isLoading,branchSalesData} = props
const state = {
  series: branchSalesData?.map((data:any)=>data?.amount),
  options: {
    chart: {
      width: 380,
      type: 'pie',
    },
    labels: branchSalesData?.map((data:any)=>data?.branchName),
    responsive: [{
      breakpoint: 480,
      options: {
        chart: {
          width: 200
        },
        legend: {
          position: 'bottom'
        }
      }
    }]
  },
}
const pieChartData = branchSalesData ? 
        branchSalesData?.map((data:any)=>(
          {
              label:data?.branchName,
              value:data?.amount
          }
      )) : []
const sizing = {
    margin: { right: 5 },
    width: 250,
    height: 250,
    legend: { hidden: true },
  };
  const TOTAL = pieChartData.map((item) => item.value).reduce((a, b) => a + b, 0);
  const getArcLabel = (params: DefaultizedPieValueType) => {
    const percent = params.value / TOTAL;
    return `${(percent * 100).toFixed(2)}%`;
  };
 return (
        <>
        <KpiCardContainer
         title={"Branch Sales"}
         >
           <Box sx={{p:1,display:'flex',flexDirection:'column',height:'fit-content'}}>
                {
                  isLoading ?
                  (
                    <Box sx={{alignSelf:'center',}}>
                    <CircularProgress color='primary'/>
  
                    </Box>
                  ):
                  (
                  <>
                      {
            (Array.isArray(branchSalesData) && branchSalesData?.length > 0 )
            ? (
              <Grid
               container
               spacing={2}
               alignItems={'center'}
              >
              <Grid
                item
                xs={12}
                md={8}
              >
            <TableContainer>
                <Table
                  size='small'
                >
                <TableHead>
                  <StyledTableRow>
                  <StyledTableCell
                   sx={{
                    fontWeight:'bold'
                   }}
                  >
                        Branch
                    </StyledTableCell>
                    <StyledTableCell
                       sx={{
                        fontWeight:'bold'
                       }}
                    >
                        # Of Sales Documents
                    </StyledTableCell>
                    <StyledTableCell
                       sx={{
                        fontWeight:'bold'
                       }}
                    >
                        Total Amount
                    </StyledTableCell>
                  </StyledTableRow>
                </TableHead>
                <TableBody>
                    {
                        branchSalesData?.map((data:any)=>(
                            <StyledTableRow>
                                <StyledTableCell>
                                    {
                                        data?.branchName
                                    }
                                </StyledTableCell>
                                <StyledTableCell>
                                    {
                                        data?.salesCount
                                    }
                                </StyledTableCell>
                                <StyledTableCell>
                                    {
                                        new Intl.NumberFormat('en-Us',{maximumFractionDigits:3}).format(data?.amount)
                                    }
                                </StyledTableCell>
                            </StyledTableRow>
                        ))
                    }
                    <StyledTableRow>
                        <StyledTableCell/>
                        <StyledTableCell/>
                        <StyledTableCell>
                         <Typography
                           fontWeight={'bold'}
                           >
                            {
                                formatToBirr(TOTAL)
                            }
                         </Typography>
                        </StyledTableCell>
                    </StyledTableRow>
                </TableBody>
                </Table>
            </TableContainer>
              </Grid>
              <Grid
                item
                xs={12}
                md={4}
              >
                 <PieChart
                    series={[
                    {
                        outerRadius: 100,
                        data:pieChartData,
                        arcLabel: getArcLabel,
                        arcLabelMinAngle: 25,
                        arcLabelRadius: '60%',
                    },
                    ]}
                    sx={{
                        [`& .${pieArcLabelClasses.root}`]: {
                        fill: 'white',
                        fontSize: 10,
                        },
                    }}
                    {...sizing}
                    />
                {/* <ReactApexChart options={state.options} series={state.series} type="pie" width={380} /> */}
              </Grid>
              </Grid>
              ):
                    (
                      <Box sx={{alignSelf:'center',}}>
                      <Typography variant='caption'>
                       {
                         `No sales were made in this time frame`
                       }
                     </Typography>
                    </Box>
                    )
                  }
                    </>
                  )
                }
                
               </Box>
        </KpiCardContainer>
        </>
    )
}