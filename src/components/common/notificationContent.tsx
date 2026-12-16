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
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import getNotifications from "../../api/notification/getNotifications";
export default function NotificationContent(props: { notifications: any, isLoading: boolean, onClose: () => void }) {
  const { notifications, isLoading, onClose } = props
  const queryClient = useQueryClient();
  const [value, setValue] = useState('1');
  const pendingIdsRef = useRef<Set<string>>(new Set());
  const userCode = localStorage.getItem('code') || '';
  const { data: seenNotifications, isFetching: notificationsLoading } = useQuery({
    queryKey: ['get_seen_notifications'],
    queryFn: () => getNotifications({
      user: userCode,
      seen: true,
    }),
    enabled: Boolean(userCode) && value === '2'
  })
  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const notificationMutation = useMutation({
    mutationFn: updateSeen,
    mutationKey: ['update_notification_seen'],
    onSuccess: (_data, variables) => {
      const markedIds = Array.isArray(variables.notification)
        ? variables.notification.map(String)
        : [String(variables.notification)];
      const markedSet = new Set(markedIds);
      queryClient.setQueryData(['get_notifications'], (prev: any) => {
        if (!Array.isArray(prev)) return prev;
        return prev.filter((n: any) => !markedSet.has(String(n?.code)));
      });
      queryClient.invalidateQueries({
        queryKey: ['get_seen_notifications']
      });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to update notification');
    }
  })

  const clearAllMutation = useMutation({
    mutationFn: updateSeen,
    mutationKey: ['clear_all_notifications'],
    onSuccess: (_data, variables) => {
      const clearedCodes = new Set(
        (Array.isArray(variables.notification) ? variables.notification : [variables.notification]).map(String)
      );
      const previouslyUnread = Array.isArray(notifications)
        ? notifications.filter((n: any) => clearedCodes.has(String(n?.code)))
        : [];
      queryClient.setQueryData(['get_notifications'], []);
      queryClient.setQueryData(['get_seen_notifications'], (prev: any) => {
        if (!Array.isArray(prev)) return prev;
        const existingCodes = new Set(prev.map((n: any) => String(n?.code)));
        const toAdd = previouslyUnread.filter((n: any) => !existingCodes.has(String(n?.code)));
        return [...toAdd, ...prev];
      });
      queryClient.invalidateQueries({ queryKey: ['get_seen_notifications'] });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to clear notifications');
    }
  });

  const handleClearAll = () => {
    if (!userCode || clearAllMutation.isPending || !Array.isArray(notifications) || notifications.length === 0) {
      return;
    }
    const unreadCodes = notifications.map((n: any) => n?.code).filter(Boolean).map(String);
    if (unreadCodes.length === 0) return;
    clearAllMutation.mutate({
      user: userCode,
      notification: unreadCodes,
    });
  };

  const navigate = useNavigate();
  const handleNotificationNavigation = async (
    type: string,
    reference: string,
    document: string,
    date: string,
    notificationId: string,
    markSeen: boolean,
  ) => {
    if (markSeen && notificationId && userCode && !pendingIdsRef.current.has(notificationId)) {
      pendingIdsRef.current.add(notificationId);
      try {
        await notificationMutation.mutateAsync({
          user: userCode,
          notification: notificationId
        });
      } finally {
        pendingIdsRef.current.delete(notificationId);
      }
    }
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
        <Box
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <TabList onChange={handleChange} aria-label="Notification tabs">
            <Tab label="New" value="1" />
            <Tab label="Seen" value="2" />
          </TabList>
          <Button
            size="small"
            onClick={handleClearAll}
            disabled={!Array.isArray(notifications) || notifications.length === 0 || clearAllMutation.isPending}
            sx={{ textTransform: 'none', mr: 0.5 }}
          >
            {clearAllMutation.isPending ? 'Clearing...' : 'Clear All'}
          </Button>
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
                                    handleNotificationNavigation(notification?.typeDescription, notification?.reference, notification?.document, notification?.createdAt, notification?.code, true)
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
                                    handleNotificationNavigation(notification?.typeDescription, notification?.reference, notification?.document, notification?.createdAt, notification?.code, false)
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