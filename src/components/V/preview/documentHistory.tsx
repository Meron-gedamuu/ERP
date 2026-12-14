import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  Pagination,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import TaskIcon from '@mui/icons-material/Task';
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc';
import getVoucherHistory, {
  VoucherHistoryEntry,
} from "../../../api/document/getVoucherHistory";
import VoucherHistoryViewer from "../../common/changeHistory/VoucherHistoryViewer";
import { getActionChipColor } from "../../common/changeHistory/ChangeHistoryPrimitives";

dayjs.extend(utc);

const PAGE_SIZE = 20;

interface HistoryProps {
  close: () => void;
  data: any;
  documentCode?: string;
  open?: boolean;
}

type HistoryTab = 'history' | 'changeDetails';

function ChangeEntryCard({ entry }: { entry: VoucherHistoryEntry }) {
  const [expanded, setExpanded] = useState(false);
  const { metadata, data, changes } = entry;

  const timestamp = metadata?.timestamp ?? entry.timestamp ?? entry.createdAt ?? entry.startTimStamp;
  const userName = metadata?.userName ?? entry.userName ?? entry.user_name ?? entry.user;
  const branchName = metadata?.branchName ?? entry.branchName ?? entry.organizationUnitDefnDesc;
  const actionLabel = entry.action || 'UPDATE';
  const summaryText = entry.summary || entry.description || entry.remark || '';
  const actorLine = [userName, branchName].filter(Boolean).join(' • ');

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1,
        p: 1.25,
        bgcolor: 'background.paper',
      }}
    >
      <Stack
        direction="row"
        alignItems="flex-start"
        justifyContent="space-between"
        spacing={1}
        onClick={() => setExpanded((prev) => !prev)}
        sx={{ cursor: 'pointer' }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap" sx={{ mb: 0.5 }}>
            <Chip
              label={actionLabel}
              size="small"
              color={getActionChipColor(actionLabel)}
              sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700 }}
            />
            <Typography variant="caption" color="text.secondary">
              {timestamp ? dayjs.utc(timestamp).format('ddd DD MMM YYYY HH:mm:ss') : '—'}
            </Typography>
          </Stack>
          {summaryText && (
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {summaryText}
            </Typography>
          )}
          {actorLine && (
            <Typography variant="caption" color="text.secondary" display="block">
              {actorLine}
            </Typography>
          )}
        </Box>
        <IconButton size="small" aria-label={expanded ? 'Collapse change details' : 'Expand change details'}>
          {expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
        </IconButton>
      </Stack>

      <Collapse in={expanded} unmountOnExit>
        <Box sx={{ mt: 1 }}>
          <VoucherHistoryViewer data={data} changes={changes} />
        </Box>
      </Collapse>
    </Box>
  );
}

export default function DocumentHistory(props: HistoryProps) {
  const { close, data, documentCode, open } = props;
  const [activeTab, setActiveTab] = useState<HistoryTab>('history');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [documentCode]);

  const {
    data: changeHistory,
    isFetching: isLoadingChanges,
    isError: isChangesError,
    error: changesError,
    refetch: refetchChanges,
  } = useQuery({
    queryKey: ['voucher_history', documentCode, page, PAGE_SIZE],
    queryFn: () => getVoucherHistory(documentCode as string, page, PAGE_SIZE),
    enabled: Boolean(documentCode) && Boolean(open) && activeTab === 'changeDetails',
  });

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        width: activeTab === 'changeDetails' ? { xs: '100vw', sm: 460 } : 400,
        p: 1,
      }}
    >
      <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Typography fontWeight={'bold'}>
          Document History
        </Typography>
        <IconButton
          onClick={close}
        >
          <CloseIcon fontSize="small" color="error" />
        </IconButton>
      </Stack>
      <Divider />
      <Tabs
        value={activeTab}
        onChange={(_, nextTab: HistoryTab) => setActiveTab(nextTab)}
        variant="fullWidth"
        sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36, py: 0.5, textTransform: 'none', fontWeight: 600 } }}
      >
        <Tab label="Activity" value="history" />
        <Tab label="Change Detail" value="changeDetails" />
      </Tabs>
      <Divider />

      {activeTab === 'history' && (
        <>
          {
            data?.map((history: any, index: number) => (
              <Timeline
                key={history?.code || history?.id || index}
                position="alternate"
              >
                <TimelineItem>
                  <TimelineOppositeContent
                    sx={{ m: 'auto 0' }}
                    align="right"
                    variant="body2"
                    color="text.secondary"
                  >
                    {
                      dayjs.utc(history?.startTimStamp).format('ddd DD MMM YYYY HH:mm:ss')
                    }
                  </TimelineOppositeContent>
                  <TimelineSeparator>
                    <TimelineDot>
                      <TaskIcon />
                    </TimelineDot>
                    {
                      (index !== data?.length - 1) && (<TimelineConnector />)
                    }
                  </TimelineSeparator>
                  <TimelineContent>
                    <Typography fontWeight={'bold'}>
                      {history?.user_name}
                    </Typography>
                    <Stack
                      direction={'row'}
                      spacing={.5}
                    >
                      <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                        {
                          `${history?.ActivitiyDefinition_Desc?.toLowerCase()}`
                        }
                      </Typography>
                      {
                        history?.remark && (
                          <Typography variant="body2" color={'primary'} sx={{ textTransform: 'lowercase' }}>
                            {
                              `${history?.remark || ''}`
                            }
                          </Typography>
                        )
                      }
                    </Stack>
                    <Typography>
                      {
                        `${history?.reference} on ${history?.DeviceName || ''} @ ${history?.organizationUnitDefnDesc}`
                      }
                    </Typography>
                  </TimelineContent>
                </TimelineItem>
              </Timeline>
            ))
          }
        </>
      )}

      {activeTab === 'changeDetails' && (
        <Stack spacing={1.25} sx={{ pt: 0.5 }}>
          {!documentCode ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
              No voucher code selected.
            </Typography>
          ) : isLoadingChanges ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
              <CircularProgress size={24} />
            </Box>
          ) : isChangesError ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={() => refetchChanges()}>
                  Retry
                </Button>
              }
            >
              {(changesError as Error)?.message || 'Failed to load change details.'}
            </Alert>
          ) : !changeHistory?.items?.length ? (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
              No change details found for this voucher.
            </Typography>
          ) : (
            <>
              <Stack spacing={1}>
                {changeHistory.items.map((entry, idx) => (
                  <ChangeEntryCard
                    key={
                      entry.id ||
                      entry.code ||
                      `${entry.metadata?.timestamp ?? entry.timestamp ?? idx}-${entry.metadata?.userCode ?? entry.userCode ?? idx}-${idx}`
                    }
                    entry={entry}
                  />
                ))}
              </Stack>
              {changeHistory.totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
                  <Pagination
                    count={changeHistory.totalPages}
                    page={page}
                    onChange={(_, value) => setPage(value)}
                    size="small"
                  />
                </Box>
              )}
            </>
          )}
        </Stack>
      )}
    </Box>
  );
}
