import BCSFilters from "../filters/binCardSummrayFilter"
import BCSGrid from "../grids/binCardSummaryGrid"
import Box from '@mui/material/Box'
export default function BinCardSummrayReport(){
    return (
       <>
       <BCSFilters/>
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <BCSGrid/>
        </Box>
       </>
    )
}