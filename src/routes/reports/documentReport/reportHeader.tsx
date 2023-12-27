import { Typography } from '@mui/material'
import Box from '@mui/material/Box'
import { useQuery } from '@tanstack/react-query'
import getConsigneesForDocumentBrowser from '../../../api/consignees/getConsigneesForDocumentBrowser'
import criteria  from '../../../Utils/dateCriteria'
import { sampleDocuments } from '../../../Utils/sampleDocuments'
type headerProps = {
  voidState?:string;
  dateCriteria?:string;
  startDate?:string;
  endDate?:string;
  itemState?:string;
  category?:string;
  documentName?:string;
}
export default function ReportHeader(props:headerProps){
  const {voidState,dateCriteria,startDate,endDate,documentName,category} = props
  const {data:companyInfo,} = useQuery({
    queryKey:['companyInfo'],
    queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
  })
  const documentNumbers = documentName?.split(',').map((n)=>Number(n))
  let documentNames:any = []
   sampleDocuments?.forEach((sd)=>{
    if(!documentNumbers?.includes(sd.voucherDef)){
     return; 
    }
    documentNames.push(sd.name)
  })
 return (
    <>
     <Box sx={{display:'flex',justifyContent:'space-between'}}>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5}}>
        <Typography
        variant='h6'
        fontWeight={'bold'}>
            {
              companyInfo?.at(0)?.name
            }
        </Typography>
        
      </Box>
      <Box sx={{display:'flex',flexDirection:'column',gap:.5}}>
        <Typography variant='body2'>
        Report Generation Date : 
        <span style={{fontWeight:'bold'}}>
            {`${new Date().toLocaleDateString()}`}
        </span>
        </Typography>
        <Typography variant='body2'>
            Selected Documents : <span style={{fontWeight:'bold'}}>{documentNames.join(',')}</span>
        </Typography>
      </Box>
      
     </Box>
    <Box sx={{display:'flex',alignItems:'center',gap:.5}}>
    <Typography variant='body2'>
      Report Filtered By {'=>'}
    </Typography>
    <Typography variant='body2'>
       {`Void State : ${voidState==='True'?'Void':'Not Void'}`}
     </Typography>
     {','}
     <Typography sx={{textTransform:'capitalize'}} variant='body2'>
       {`Date Criteria :
        ${criteria.find(d=>d.id===dateCriteria)?.label} `}
         {startDate&&endDate?(<span>{`(${startDate} - ${endDate})`}</span>):(<>{" "}{startDate&&(<span>{startDate}</span>)}</>)}
     </Typography>

      {
        category&&(
        <>
        {","}
          <Typography variant='body2'>
          {`Category : ${category}`}
        </Typography>
        </>
        )
      }
    </Box>
    </>
 )
}