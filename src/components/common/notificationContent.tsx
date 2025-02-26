import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { NavLink } from "react-router-dom";
import dayjs from "dayjs";
import { Button, CircularProgress } from "@mui/material";
export default function NotificationContent(props:{notifications:any,isLoading:boolean,onClose:()=>void}){
    const {notifications,isLoading,onClose} = props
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
                               >
                                <Button
                                onClick={()=>{
                                    onClose();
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