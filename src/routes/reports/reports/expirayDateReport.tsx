import EDFilters from "../filters/expirayDateFilter"
import EDGrid from "../grids/expiratDateGrid"
import Box from '@mui/material/Box'
export default function ExpirayDateReport(){
    return (
       <>
       <EDFilters/>
        <Box sx={{width:'100%' ,mt:1,height:'80vh'}}>
        <EDGrid/>
        </Box>
       </>
    )
}