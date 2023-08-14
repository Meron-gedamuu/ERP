import BCFilters from "../filters/binCardFilter"
import BCGrid from "../grids/binCardGrid"
import Box from '@mui/material/Box'
export default function BinCardReport(){
    return (
       <>
       <BCFilters/>
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <BCGrid/>
        </Box>
       </>
    )
}