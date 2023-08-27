import BgFilters from "../filters/beggningFilter"
import BgGrid from "../grids/beggningGrid"
import Box from '@mui/material/Box'
export default function BeggningBalanceReport(){
    return (
       <>
       <BgFilters/>
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <BgGrid/>
        </Box>
       </>
    )
}