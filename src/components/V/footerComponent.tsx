import { Box, Divider, Grid, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { forwardRef } from "react";
import getDocumentStates from "../../api/document/getDocumentStateList";
import { useParams } from "react-router-dom";
import { sampleDocuments } from "../../Utils/sampleDocuments";
interface IFooterProps {
    activity_data:any[]
}
function removeDuplicates(activityHistory:any[]) {
    const uniqueCodes:any = {};
    const result:any = [];
  
    activityHistory?.forEach(obj => {
        if (!uniqueCodes[obj.activitiyDefinition]) {
            result.push(obj);
            uniqueCodes[obj.activitiyDefinition] = true;
        }
    });
  
    return result;
  }
const PreviewFooterComponent = forwardRef((props:IFooterProps,ref)=>{
    const {activity_data} = props
    const {title:documentTitle} = useParams()
   const dId = sampleDocuments?.find((sample:any)=>sample.name === documentTitle!.replace(/-/g, ' '))?.voucherDef

    const {data:documetnSates} = useQuery({
        queryKey:['document_states',dId],
        queryFn:()=>getDocumentStates(String(dId))
       })
     
    const getIsManualStates = ()=>{
        const activityDefs = Array.from(new Set(activity_data?.map((history:any)=>history?.activitiyDefinition)))
        return documetnSates?.filter((state:any)=>!activityDefs?.includes(state.code) && state?.isManual)
      }  
  return (
    <Box sx={{m:1}} ref={ref}>
    <Box sx={{display:'flex',gap:4,mb:3,mt:2}}>
      <Grid 
      container
      spacing={2}
       >
      {
        removeDuplicates(activity_data?.filter((ah:any)=>ah.isPrint))?.map((history:any)=>(
         <Grid
         item 
         xs={12}
         sm={6}
         md={4}
         >
           <Box key={history?.id} sx={{display:'flex',gap:1}}>
          <Typography variant='body2'>
            {
              `${history?.ActivitiyDefinition_Desc?.toUpperCase()}`
            }
          </Typography>
          <Typography variant='body2'>
           By
          </Typography>
          <Typography variant='body2'>
            {
              history?.user_name
            }
          </Typography>
          </Box>
         </Grid>
        ))
      }
      {
        getIsManualStates()?.map((state:any)=>(
          <Grid
          item 
          xs={12}
          sm={6}
          md={4}
          >
         <Box
         sx={{
          display:'flex',
          alignItems:'center',
          gap:1
         }}
         >
          <Typography
          variant='body2'
          >
            {
              state?.ObjectState
            }
          </Typography>
          <Typography
          variant='body2'
          >
           By
          </Typography>
         <Box
           sx={{
            borderBottom:'1px solid black',
            width:'100%',
            // alignSelf:'flex-end'
            mt:.8
           }}
           /> 
         </Box>
          </Grid>
        ))
      }
      </Grid>
    </Box>
    <Divider
     sx={{
      marginBottom:"20px",
      "&::before, &::after": {
        border: "solid #0A2A49",
        borderWidth:'thin'
      },
    }}
    />
    <Typography variant='body2' textAlign={'right'}>
      powered by <span style={{fontWeight:'bold'}}>4loop</span> : 4loopictsolutions@gmail.com
       </Typography>
    </Box>
  )
})
export default PreviewFooterComponent