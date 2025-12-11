import Box from '@mui/material/Box'
import { CircularProgress, Table, TableBody, TableContainer, TableHead, TableRow, Typography, useTheme } from '@mui/material';
import getRandomColor from '../../Utils/generateRandomColors';
import { NotBoldRow, StyledTableCell, } from '../common/tableRowAndCell';
import { useState } from 'react';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { BarChart } from '@mui/x-charts';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
interface salesByCatProps {
  data: any,
  loading: boolean
}

export default function SalesByCategory(props: salesByCatProps) {
  const { data: data1, loading } = props
  const chartLabels = data1?.map((d: any) => (
    d?.articleChildDesc
  ))
  const sales = data1?.map((d: any) => (
    d?.totalAmount
  ))
  const backgroundColor = data1?.map((d: any) => (
    getRandomColor()
  ))
  const borderColor = data1?.map((d: any) => (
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
      >
        <Box sx={{ p: 1, minHeight: 300, maxHeight: 800, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {
            loading ? (
              <Box sx={{ alignSelf: 'center', mt: 10 }}>
                <CircularProgress />
              </Box>
            ) :
              (
                <>
                  {
                    Array.isArray(data1) && data1.length > 0 ?
                      (

                        // <ChildCategoryTable data={data1?.slice(0,noOfRows!=='all'?noOfRows:data1?.length)}/>
                        <ChildGategorySalesBarChart data={data1} />
                      ) :
                      (
                        <Box sx={{ alignSelf: 'center', mt: 10 }}>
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

    </>
  );

}
function ChildGategorySalesBarChart(props: { data: any }) {
  const {smallScreen} = useSmallScreen();
  const { data } = props
  const dynamicHeight = Math.max(400, data.length * 40);
  const chartSetting = {
    xAxis: [
      {
        label: 'Sales By Category',
      },
    ],
    height: dynamicHeight,
    // margin: { left: 200, right: 50, top: 20, bottom: 50 },
  };

  return (
    <BarChart
      dataset={data}
      yAxis={[{
        scaleType: 'band',
        dataKey: 'articleChildDesc',
        width: smallScreen ? 100 : 150,
      }]}
      series={[{ dataKey: 'totalAmount', label: 'Grand Total',color: '#02b2af', }]}
      layout="horizontal"
      {...chartSetting}
      grid={{ vertical: true }}
    />
  )
}
