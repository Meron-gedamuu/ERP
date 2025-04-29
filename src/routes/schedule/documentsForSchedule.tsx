import { Box, Stack, Typography, useTheme} from "@mui/material";
import { useState } from "react";
interface Props {
    documentList:any,
    gslName?:string,
    selectedDocument?:string,
    handleDocumentSelect:(documentCode:string)=>void
}
export default function DocumentsForSchedule(props:Props){
    const {
        documentList,
        gslName,
        selectedDocument,
        handleDocumentSelect,
        } = props
    const theme = useTheme();
    const [hovered,setHovered] = useState({
        hovered:false,
        id:'',
    })
  
   return (
   <>
    <Stack >
    {
      documentList?.map((document:any)=>(
       
           <Box
          key={document?.code}
          sx={{
              display:'flex',
              alignItems:'center',
              justifyContent:'space-between',
              mt:2,
              border:'1px solid white',
              p:1,
              backgroundColor:document?.code === selectedDocument ? theme.palette.primary.main : '#f1f4f9',
              color:document?.code === selectedDocument ? 'white' : '#5E6161',
              cursor:'pointer',
             
          }}
            onClick={()=>handleDocumentSelect(document?.code)}
           
          >
          <Stack>
            <Typography 
            variant="body1">
                {document?.code}
            </Typography>
              <Box sx={{display:'flex',alignItems:'center',gap:1}}>
              <Typography variant="body2">
                  Date: {new Date(document?.IssuedDate).toDateString()}
              </Typography>
              <Typography variant="body2">
                  User: {document?.userName}
              </Typography>
              <Typography variant="body2">
                  {gslName||'Consignee'} : {document?.Name}
              </Typography>
              </Box>
          </Stack>
            
          </Box>     
          
      ))
    }
     </Stack>
    
   </>
   )
}