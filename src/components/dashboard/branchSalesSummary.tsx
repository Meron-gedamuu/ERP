import Box from '@mui/material/Box'
import { Typography, CircularProgress, Grid, TableContainer, Table, TableHead, TableBody, IconButton, Dialog, Slide, } from '@mui/material';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { DefaultizedPieValueType } from '@mui/x-charts/models';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';
import formatToBirr from '../../Utils/formatInBirr';
import { StyledTableCell, StyledTableRow } from '../../routes/v/documentPrepareForm';
import { Launch } from '@mui/icons-material';
import React from 'react';
import { TransitionProps } from '@mui/material/transitions';
import BranchSalesDetailReport from './branchSalesDetailReport';
interface IBranchSaleProps {
  isLoading: boolean,
  branchSalesData: any,
}
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
export default function BranchSalesSummary(props: IBranchSaleProps) {
  const { isLoading, branchSalesData } = props
  const [open, setOpen] = React.useState(false)
  const [selectedBranch, setSelectedBranch] = React.useState('');
  const [selectedBranchName, setSelectedBranchName] = React.useState('');
  const state = {
    series: branchSalesData?.result?.map((data: any) => data?.amount),
    options: {
      chart: {
        width: 380,
        type: 'pie',
      },
      labels: branchSalesData?.result?.map((data: any) => data?.branchName),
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
  const pieChartData = branchSalesData?.result ?
    branchSalesData?.result?.map((data: any) => (
      {
        label: data?.branchName,
        value: data?.amount
      }
    )) : []
  const sizing = {
    margin: { right: 5 },
    width: 250,
    height: 250,
    legend: { hidden: true },
  };
  const TOTAL = pieChartData.map((item: any) => item.value).reduce((a: number, b: number) => a + b, 0);
  const getArcLabel = (params: DefaultizedPieValueType) => {
    const percent = params.value / TOTAL;
    return `${(percent * 100).toFixed(2)}%`;
  };
  return (
    <>
      <KpiCardContainer
        title={"Branch Sales"}
      >
        <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
          {
            isLoading ?
              (
                <Box sx={{ alignSelf: 'center', }}>
                  <CircularProgress color='primary' />

                </Box>
              ) :
              (
                <>
                  {
                    (Array.isArray(branchSalesData?.result) && branchSalesData?.result?.length > 0)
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
                                        fontWeight: 'bold'
                                      }}
                                    >
                                      Branch
                                    </StyledTableCell>
                                    <StyledTableCell
                                      sx={{
                                        fontWeight: 'bold'
                                      }}
                                    >
                                      # Of Sales Documents
                                    </StyledTableCell>
                                    <StyledTableCell
                                      sx={{
                                        fontWeight: 'bold'
                                      }}
                                    >
                                      Total Amount
                                    </StyledTableCell>
                                    <StyledTableCell
                                      sx={{
                                        fontWeight: 'bold'
                                      }}
                                    >
                                      Percentage
                                    </StyledTableCell>
                                    <StyledTableCell />
                                  </StyledTableRow>
                                </TableHead>
                                <TableBody>
                                  {
                                    branchSalesData?.result?.map((data: any) => (
                                      <StyledTableRow key={data?.branch}>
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
                                            new Intl.NumberFormat('en-Us', { maximumFractionDigits: 3 }).format(data?.amount)
                                          }
                                        </StyledTableCell>
                                        <StyledTableCell>
                                          {
                                            `${((data?.amount / TOTAL) * 100).toFixed(2)}%`
                                          }
                                        </StyledTableCell>
                                        <StyledTableCell>
                                          <IconButton size='small' onClick={() => {
                                            setSelectedBranch(data?.branch);
                                            setSelectedBranchName(data?.branchName);
                                            setOpen(true)
                                          }}>
                                            <Launch fontSize='small' />
                                          </IconButton>
                                        </StyledTableCell>
                                      </StyledTableRow>
                                    ))
                                  }
                                  <StyledTableRow>
                                    <StyledTableCell />
                                    <StyledTableCell />
                                    <StyledTableCell>
                                      <Typography
                                        fontWeight={'bold'}
                                      >
                                        {
                                          formatToBirr(TOTAL)
                                        }
                                      </Typography>
                                    </StyledTableCell>
                                    <StyledTableCell />
                                    <StyledTableCell>
                                      <IconButton size='small' onClick={() => {
                                        setSelectedBranch('');
                                        setSelectedBranchName(
                                          branchSalesData?.result?.map((data: any) => data?.branchName).join(', ')
                                        );
                                        setOpen(true)
                                      }}>
                                        <Launch fontSize='small' />
                                      </IconButton>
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
                                  data: pieChartData,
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
                      ) :
                      (
                        <Box sx={{ alignSelf: 'center', }}>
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
      <Dialog
        fullScreen
        open={open}
        onClose={() => setOpen(false)}
        TransitionComponent={Transition}
      >
        <BranchSalesDetailReport
          onClose={() => setOpen(false)}
          branch={selectedBranch}
          startDate={branchSalesData?.filter?.startDate}
          endDate={branchSalesData?.filter?.endDate}
          branchName={selectedBranchName}
        />
      </Dialog>
    </>
  )
}