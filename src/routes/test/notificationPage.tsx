import { Box, Stack } from "@mui/material";
import PreviewBody from "../../components/V/preview/previewBody";
import * as React from 'react'
import PreviewFooterComponent from "../../components/V/preview/footerComponent";
import { useParams } from "react-router-dom";
import getDocumentInfoByCode from "../../api/document/getDocumentInfoBycode";
import { useQuery } from "@tanstack/react-query";
import { BranchContext } from "../../components/context/branchContext";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
export default function NotificationAttachment(){
const mainContentRef = React.useRef<null|HTMLElement>(null)
const footerRef = React.useRef<null|HTMLElement>(null)
const {dId,documentCode} = useParams();
const [companyDetail,setCompanyDetail] = React.useState()
 const {data:documentAttachmentInfo,isFetching} = useQuery({
      queryKey:['document_info',documentCode,dId],
      queryFn:()=>getDocumentInfoByCode(documentCode as string),
      enabled:Boolean(documentCode)
})
 const {data:companyInfo,isLoading} = useQuery({
    queryKey:['companyInfo'],
    queryFn:()=>getConsigneesForDocumentBrowser({gslType:0}),
    enabled:!companyDetail
  })
React.useEffect(()=>{
  if(Array.isArray(companyInfo) && companyInfo?.length > 0) {
    if(setCompanyDetail){
      setCompanyDetail(companyInfo?.at(0))
    }
  }
},[companyInfo])
return (
    <Box
     bgcolor={'white'}
    >
    <Stack
        sx={{
            position:'relative',
            flex:1,
            p:1,
        }}
       >
        <PreviewBody
            companyInfo={companyDetail} 
            documentAttachment={documentAttachmentInfo}
            isFromPreparation={false}
            printValues={'UnitAmountOnly'}
            ref={mainContentRef}
            showGrandTotalInfo={true}
            />
       </Stack> 
        <PreviewFooterComponent
        activity_data={documentAttachmentInfo?.activity_data}
        documentDef={dId as string}
        ref={footerRef}
        />
    </Box>
    )
}