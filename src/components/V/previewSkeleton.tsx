import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton';
export default function PreviewSkeleton(){
return (
    <Box sx={{display:'flex',flexDirection:'column',gap:4}}>
      <Box sx={{display:'flex',justifyContent:'space-between'}}>
      <Skeleton variant="rectangular" width={210} height={60} />
      <Skeleton variant="rectangular" width={210} height={60} />
      </Box>
      <Box>
        
        </Box>
        <Box>
        
        </Box>
    </Box>
)
}