import { Box } from "@mui/material"
import { forwardRef } from "react"

interface FormulationToPrintProps {
    items:any[]
}
const  FormulationToPrint = forwardRef((props:FormulationToPrintProps,ref)=>{
    const {items} = props
    return(
    <Box
    sx={{
         display:'flex',
        flexDirection:'column',
        px:1,
        gap:2,
    }}    
    ref={ref}
    >

    </Box>
    )
})