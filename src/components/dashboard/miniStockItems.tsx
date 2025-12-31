import Box from '@mui/material/Box'
import { CircularProgress, Typography } from "@mui/material";
import KpiCardContainer from '../common/dashboard/kpiCardContainer';
import { BarChart } from '@mui/x-charts';
export default function MinStockItems(props: any) {
  const { data, loading } = props
  const xLabels = data?.map((d: any) => d?.article)
  const minQty = data?.map((d: any) => d?.minLevel)
  const currentBalance = data?.map((d: any) => d?.quantity)
  return (
    <>
      <KpiCardContainer
        title=' Items Reaching Their Minimum Level Today'
      >
        <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', height: 300 }}>
          {
            loading ?
              (
                <Box sx={{ alignSelf: 'center', mt: 10 }}>
                  <CircularProgress />
                </Box>
              ) :
              (
                <>
                  {
                    Array.isArray(data) && data.length > 0 ?
                      (
                        //           <ResponsiveContainer height={'100%'}>
                        //         <BarChart  data={data}>
                        //       <CartesianGrid strokeDasharray="3 3" />
                        //       <XAxis dataKey="article" />
                        //       <YAxis />
                        //       <Tooltip />
                        //       <Legend />
                        //       <Bar dataKey="quantity" fill="#FA0A0A" />
                        //       <Bar dataKey="minLevel" fill="#82ca9d" />
                        // </BarChart>
                        //     </ResponsiveContainer>
                        <BarChart
                          width={500}
                          height={300}
                          series={[
                            { data: minQty, label: 'Min Level', id: 'minLevel', color: '#239B56' },
                            { data: currentBalance, label: 'Balance', id: 'currentBalance', color: 'red' },
                          ]}
                          xAxis={[{ data: xLabels, scaleType: 'band' }]}
                        // yAxis={[{ max: 0 }]}
                        />
                      )
                      :
                      (
                        <Box sx={{ alignSelf: 'center', mt: 10 }}>
                          <Typography variant="caption">
                            No items reached bellow stock today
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
