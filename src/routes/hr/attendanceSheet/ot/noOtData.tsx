import { Box, Typography } from "@mui/material";
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';

const NoDataFound = () => (
    <Box 
        sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center', 
            p: 8, 
            textAlign: 'center',
            bgcolor: '#ffffff',
            borderRadius: '0 0 12px 12px',
        }}
    >
       
             <>
                {/* State: No data available from the source */}
                <TableChartOutlinedIcon sx={{ fontSize: 80, color: '#9ca3af', mb: 2 }} />
                <Typography variant="h5" sx={{ fontWeight: '600', color: '#1f2937', mb: 1 }}>
                    No Overtime Data Available
                </Typography>
                <Typography color="text.secondary" sx={{ mb: 3 }}>
                    The report is currently empty. Please ensure search parameters are correctly set.
                </Typography>
            </>
    </Box>
);
export default NoDataFound