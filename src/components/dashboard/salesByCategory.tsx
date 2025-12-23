import Box from '@mui/material/Box'
import { CircularProgress, Dialog, Typography } from '@mui/material';
import { useState } from 'react';
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { BarChart } from '@mui/x-charts';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import { Transition } from './userSalesSummary';
import SalesByCategoryDetailReport from './salesByCategoryDetailReport';
interface salesByCatProps {
  data: any,
  loading: boolean,
  startDate: string,
  endDate: string,
}

export default function SalesByCategory(props: salesByCatProps) {
  const { data, loading, startDate, endDate } = props
  const [open, setOpen] = useState(false)
  const { smallScreen } = useSmallScreen();
  const [selectedCategoryDesc, setSelectedCategoryDesc] = useState('')
  const dynamicHeight = Math.max(400, data?.length * 40);
  const chartSetting = {
    xAxis: [
      {
        label: 'Sales By Category',
      },
    ],
    height: dynamicHeight,
  };
  const handleClose = () => {
    setOpen(false);
    setSelectedCategoryDesc('');
  }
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
                    Array.isArray(data) && data.length > 0 ?
                      (

                        <BarChart
                          dataset={data}
                          yAxis={[{
                            scaleType: 'band',
                            dataKey: 'articleChildDesc',
                            width: smallScreen ? 100 : 150,
                          }]}
                          series={[{ dataKey: 'totalAmount', label: 'Grand Total', color: '#02b2af', }]}
                          layout="horizontal"
                          {...chartSetting}
                          grid={{ vertical: true }}
                          onAxisClick={(event, d) => {
                            setOpen(true)
                            setSelectedCategoryDesc(d?.axisValue as string)
                          }}
                        />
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
      <Dialog
        fullScreen
        open={open}
        onClose={handleClose}
        TransitionComponent={Transition}
      >
        <SalesByCategoryDetailReport
          onClose={handleClose}
          category={data?.find((d: any) => d?.articleChildDesc === selectedCategoryDesc)?.articleChildCode || ''}
          categoryDesc={selectedCategoryDesc}
          startDate={startDate}
          endDate={endDate}
        />
      </Dialog>
    </>
  );

}

