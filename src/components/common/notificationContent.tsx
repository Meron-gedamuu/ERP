import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { NavLink, useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { Button, CircularProgress } from "@mui/material";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import {useMutation, useQueryClient } from "@tanstack/react-query";
import updateSeen from "../../api/Warehouse/notification/updateSeen";
export default function NotificationContent(props:{notifications:any,isLoading:boolean,onClose:()=>void}){
    const {notifications,isLoading,onClose} = props
    const queryClient = useQueryClient();
    const notificationMutation = useMutation({
      mutationFn:updateSeen,
      mutationKey:['update_notification_seen'],
      onSuccess:()=>{
        queryClient.invalidateQueries({
          queryKey:['get_notifications']
        })
      }
    })
    const navigate = useNavigate();
    const handleNotificationNavigation = async (type:string,reference:string,document:string,date:string,notificationId:string)=>{
         await notificationMutation.mutateAsync({
          user:localStorage.getItem('code') as string,
          notification:notificationId
         })
        if(type === "WorkFlow"){
          const documentDetail = sampleDocuments?.find((sample:any)=>sample?.voucherDef == reference)
          if(documentDetail?.name){
            navigate(`/document/${documentDetail.name.replace(/\s/g, '-')}/view?dateCriteria=atdo&fromDate=${date}&toDate=${date}&detailOpen=true&selectedDocument=${document}&type=${documentDetail?.isLineitem ? 'L' : 'NL'}`)
          }
        }
    }
    return (
        <>
          {
            isLoading ? (
                <Box
                sx={{
                 position:'absolute',
                 top: '50%',
                 left: '50%',
                 transform: 'translate(-50%, -50%)',
                }}
               >
                 <CircularProgress/>
                 
               </Box>
            ):
            (
                <>
                 {
                    Array.isArray(notifications) && notifications?.length > 0 ?
                    (
                        <>
                         {
                            notifications?.map((notification)=>(
                               <Stack
                                spacing={1}
                                key={notification?.code}
                               >
                                <Button
                                onClick={()=>{
                                    onClose();  
                                    handleNotificationNavigation(notification?.typeDescription,notification?.reference,notification?.document,notification?.createdAt,notification?.code)
                                }}
                                variant="text"
                                size="small"
                                sx={{
                                    textAlign:'left',
                                    color:'#464747'
                                }}
                               >
                                <Stack>
                                  <Typography>
                                  {
                                    notification?.contentEn
                                  }
                                  </Typography>
                                  <Typography
                                    sx={{
                                      alignSelf:'flex-end'
                                    }}
                                    variant='caption'
                                  >
                                    {dayjs().format(notification?.createdAt)}
                                  </Typography>
                                </Stack>
                               </Button>
                               <Divider/>
                               </Stack>
                            ))
                         }
                        </>
                    ):
                    (
                        <Box
                        sx={{
                         position:'absolute',
                         top: '50%',
                         left: '50%',
                         transform: 'translate(-50%, -50%)',
                        }}
                       >
                         <Typography>
                           No Notifications Yet ? 
                         </Typography>
                       </Box>
                    )
                 }
                </>
            )
         }
        </>
    )
}