import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useNavigate } from "react-router-dom";
import dayjs from "dayjs";
import { Button, CircularProgress } from "@mui/material";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import updateSeen from "../../api/notification/updateSeen";
import { useState } from "react";
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import getNotifications from "../../api/notification/getNotifications";
export default function NotificationContent(props: { notifications: any, isLoading: boolean, onClose: () => void }) {
  const { notifications, isLoading, onClose } = props
  const queryClient = useQueryClient();
  const [value, setValue] = useState('1');
  const { data: seenNotifications, isFetching: notificationsLoading } = useQuery({
    queryKey: ['get_seen_notifications', value],
    queryFn: () => getNotifications({
      user: localStorage.getItem('code') as string,
      seen: value === '1' ? false : true,
    }),
    enabled: Boolean(localStorage.getItem('code'))
  })
  const handleChange = (event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const notificationMutation = useMutation({
    mutationFn: updateSeen,
    mutationKey: ['update_notification_seen'],
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['get_notifications']
      })
    }
  })
  const navigate = useNavigate();
  const handleNotificationNavigation = async (type: string, reference: string, document: string, date: string, notificationId: string) => {
    await notificationMutation.mutateAsync({
      user: localStorage.getItem('code') as string,
      notification: notificationId
    })
    if (type === "WorkFlow") {
      const documentDetail = sampleDocuments?.find((sample: any) => sample?.voucherDef == reference)
      if (documentDetail?.name) {
        navigate(`/document/${documentDetail.name.replace(/\s/g, '-')}/view?dateCriteria=atdo&fromDate=${date}&toDate=${date}&detailOpen=true&selectedDocument=${document}&type=${documentDetail?.isLineitem ? 'L' : 'NL'}`)
      }
      return;
    }
    if (document === 'report') {
      navigate(reference)
    }

  }
  return (
    <>
      <TabContext value={value}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <TabList onChange={handleChange} aria-label="lab API tabs example">
            <Tab label="New" value="1" />
            <Tab label="Seen" value="2" />
          </TabList>
        </Box>
        <TabPanel value="1">
          {
            isLoading ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <CircularProgress />

              </Box>
            ) :
              (
                <>
                  {
                    Array.isArray(notifications) && notifications?.length > 0 ?
                      (
                        <>
                          {
                            notifications?.map((notification) => (
                              <Stack
                                spacing={1}
                                key={notification?.code}
                              >
                                <Button
                                  onClick={() => {
                                    onClose();
                                    handleNotificationNavigation(notification?.typeDescription, notification?.reference, notification?.document, notification?.createdAt, notification?.code)
                                  }}
                                  variant="text"
                                  size="small"
                                  sx={{
                                    textAlign: 'left',
                                    color: '#464747'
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
                                        alignSelf: 'flex-end'
                                      }}
                                      variant='caption'
                                    >
                                      {dayjs(notification?.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                                    </Typography>
                                  </Stack>
                                </Button>
                                <Divider />
                              </Stack>
                            ))
                          }
                        </>
                      ) :
                      (
                        <Box
                          sx={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                          }}
                        >
                          <Typography>
                            No Notifications Yet
                          </Typography>
                        </Box>
                      )
                  }
                </>
              )
          }
        </TabPanel>
        <TabPanel value="2">
          {
            notificationsLoading ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <CircularProgress />
              </Box>
            ) :
              (
                <>
                  {
                    Array.isArray(seenNotifications) && seenNotifications?.length > 0 ?
                      (
                        <>
                          {
                            seenNotifications?.map((notification) => (
                              <Stack
                                spacing={1}
                                key={notification?.code}
                              >
                                <Button
                                  onClick={() => {
                                    onClose();
                                    handleNotificationNavigation(notification?.typeDescription, notification?.reference, notification?.document, notification?.createdAt, notification?.code)
                                  }}
                                  variant="text"
                                  size="small"
                                  sx={{
                                    textAlign: 'left',
                                    color: '#464747'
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
                                        alignSelf: 'flex-end'
                                      }}
                                      variant='caption'
                                    >
                                      {dayjs(notification?.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                                    </Typography>
                                  </Stack>
                                </Button>
                                <Divider />
                              </Stack>
                            ))
                          }
                        </>
                      ) :
                      (
                        null
                      )
                  }
                </>
              )
          }
        </TabPanel>
      </TabContext>
    </>
  )
}