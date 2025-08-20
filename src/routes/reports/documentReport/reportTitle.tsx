import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
interface titleProps {
    title:string;
}
export default function ReportTitle(props:titleProps){
    const {title} = props
    return (
        <Box sx={{display:'flex',justifyContent:'center'}}>
        <Typography 
          fontWeight={'bold'}
        >
            {title}
        </Typography>
      </Box>
    )
}