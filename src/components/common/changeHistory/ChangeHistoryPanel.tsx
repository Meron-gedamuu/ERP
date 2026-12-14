import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Pagination,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineOppositeContent from '@mui/lab/TimelineOppositeContent';
import TaskIcon from '@mui/icons-material/Task';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import {
  FormattedHistoryItem,
  getEntityHistory,
  getHistoryList,
  HistoryCategory,
  HistoryListFilters,
  ListHistoryScope,
  SingleEntityHistoryScope,
  UnifiedArticlePayload,
  UnifiedOrganizationPayload,
  UnifiedPersonPayload,
} from '../../../api/common/getChangeHistory';
import { ChangeEntryShell, LegacyHistoryFallback } from './ChangeHistoryPrimitives';
import OrganizationHistoryViewer from './OrganizationHistoryViewer';
import PersonHistoryViewer from './PersonHistoryViewer';
import ArticleHistoryViewer from './ArticleHistoryViewer';
import VoucherHistoryViewer from './VoucherHistoryViewer';
import { UnifiedVoucherPayload } from '../../../api/document/getVoucherHistory';

dayjs.extend(utc);

const PAGE_SIZE = 20;

export type HistoryPanelTab = 'activity' | 'changeDetail';

export interface ChangeHistoryPanelProps {
  scope?: SingleEntityHistoryScope;
  code?: string;
  listScope?: ListHistoryScope;
  listFilters?: HistoryListFilters;
  enabled?: boolean;
  showTabs?: boolean;
  defaultTab?: HistoryPanelTab;
  emptyMessage?: string;
}

export function ChangeHistoryRow({
  item,
  defaultCategory,
}: {
  item: FormattedHistoryItem;
  defaultCategory?: HistoryCategory;
}) {
  const category = item.category || defaultCategory;

  const renderBody = () => {
    const isVoucherEntry =
      category === 'VOUCHER' ||
      Boolean(item.changes?.headerChanges || item.changes?.lineItemChanges);

    if (isVoucherEntry && (item.data || item.changes)) {
      return (
        <VoucherHistoryViewer
          data={item.data as UnifiedVoucherPayload}
          changes={item.changes}
          summary={item.summary}
        />
      );
    }

    if (item.schemaVersion !== '2.0' || !item.data) {
      return (
        <LegacyHistoryFallback
          summary={item.summary}
          changes={item.changes}
          data={item.data}
        />
      );
    }

    switch (category) {
      case 'ORGANIZATION':
        return <OrganizationHistoryViewer data={item.data as UnifiedOrganizationPayload} />;
      case 'PERSON':
        return <PersonHistoryViewer data={item.data as UnifiedPersonPayload} />;
      case 'ARTICLE':
        return <ArticleHistoryViewer data={item.data as UnifiedArticlePayload} />;
      case 'VOUCHER':
        return (
          <VoucherHistoryViewer
            data={item.data as UnifiedVoucherPayload}
            changes={item.changes}
            summary={item.summary}
          />
        );
      default:
        return (
          <LegacyHistoryFallback
            summary={item.summary}
            changes={item.changes}
            data={item.data}
          />
        );
    }
  };

  return <ChangeEntryShell entry={item}>{renderBody()}</ChangeEntryShell>;
}

function ActivityTimelineList({ items }: { items: FormattedHistoryItem[] }) {
  return (
    <Box>
      {items.map((item, index) => {
        const timestamp =
          item.metadata?.timestamp ?? item.timestamp ?? item.createdAt ?? item.startTimStamp;
        const actor =
          item.metadata?.userName ?? item.user?.name ?? item.userName ?? item.user_name ?? 'System';
        const branch =
          item.metadata?.branchName ?? item.branchName ?? item.organizationUnitDefnDesc ?? '';
        const actionText = item.action ? item.action.replace(/_/g, ' ').toLowerCase() : 'updated';

        return (
          <Timeline
            key={item.id || item.code || `${timestamp || 'ts'}-${index}`}
            position="alternate"
            sx={{ my: 0, py: 0 }}
          >
            <TimelineItem>
              <TimelineOppositeContent
                sx={{ m: 'auto 0' }}
                align="right"
                variant="body2"
                color="text.secondary"
              >
                {timestamp ? dayjs.utc(timestamp).format('ddd DD MMM YYYY HH:mm:ss') : '—'}
              </TimelineOppositeContent>
              <TimelineSeparator>
                <TimelineDot>
                  <TaskIcon />
                </TimelineDot>
                {index !== items.length - 1 && <TimelineConnector />}
              </TimelineSeparator>
              <TimelineContent>
                <Typography fontWeight="bold">{actor}</Typography>
                <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                  {actionText}
                </Typography>
                {item.summary && (
                  <Typography variant="caption" color="text.secondary" display="block">
                    {item.summary}
                  </Typography>
                )}
                {(item.entityCode || branch) && (
                  <Typography variant="caption" color="primary" display="block">
                    {[item.entityCode, branch].filter(Boolean).join(' @ ')}
                  </Typography>
                )}
              </TimelineContent>
            </TimelineItem>
          </Timeline>
        );
      })}
    </Box>
  );
}

export default function ChangeHistoryPanel({
  scope,
  code,
  listScope,
  listFilters,
  enabled = true,
  showTabs = false,
  defaultTab = 'activity',
  emptyMessage = 'No change details found.',
}: ChangeHistoryPanelProps) {
  const [activeTab, setActiveTab] = useState<HistoryPanelTab>(
    showTabs ? defaultTab : 'changeDetail'
  );
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [scope, code, listScope, JSON.stringify(listFilters)]);

  const isSingleEntity = Boolean(scope && code);
  const isListMode = Boolean(listScope && !code);
  const canFetch = Boolean(enabled) && (isSingleEntity || isListMode);

  const {
    data: historyResponse,
    isFetching,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: [
      'change_history',
      scope ?? null,
      code ?? null,
      listScope ?? null,
      listFilters ?? null,
      page,
      PAGE_SIZE,
    ],
    queryFn: () => {
      if (scope && code) {
        return getEntityHistory(scope, code, page, PAGE_SIZE);
      }
      return getHistoryList(listScope || 'all', {
        ...(listFilters || {}),
        page,
        limit: PAGE_SIZE,
      });
    },
    enabled: canFetch,
  });

  const defaultCategory: HistoryCategory | undefined =
    historyResponse?.entityType ??
    (scope === 'article'
      ? 'ARTICLE'
      : scope === 'user'
        ? 'PERSON'
        : scope === 'organization' ||
            scope === 'customer' ||
            scope === 'supplier' ||
            listScope === 'organization' ||
            listScope === 'customer' ||
            listScope === 'supplier'
          ? 'ORGANIZATION'
          : scope === 'voucher'
            ? 'VOUCHER'
            : undefined);

  return (
    <Stack spacing={1.25}>
      {showTabs && (
        <>
          <Tabs
            value={activeTab}
            onChange={(_, nextTab: HistoryPanelTab) => setActiveTab(nextTab)}
            variant="fullWidth"
            sx={{
              minHeight: 36,
              '& .MuiTab-root': {
                minHeight: 36,
                py: 0.5,
                textTransform: 'none',
                fontWeight: 600,
              },
            }}
          >
            <Tab label="Activity" value="activity" />
            <Tab label="Change Detail" value="changeDetail" />
          </Tabs>
          <Divider />
        </>
      )}

      {!isSingleEntity && !isListMode ? (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
          No record selected.
        </Typography>
      ) : isFetching ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={24} />
        </Box>
      ) : isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          {(error as Error)?.message || 'Failed to load change details.'}
        </Alert>
      ) : !historyResponse?.items?.length ? (
        <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
          {emptyMessage}
        </Typography>
      ) : (
        <>
          {showTabs && activeTab === 'activity' ? (
            <ActivityTimelineList items={historyResponse.items} />
          ) : (
            <Stack spacing={1}>
              {historyResponse.items.map((entry, idx) => (
                <ChangeHistoryRow
                  key={
                    entry.id ||
                    entry.code ||
                    `${entry.metadata?.timestamp ?? entry.timestamp ?? idx}-${
                      entry.metadata?.userCode ?? entry.userCode ?? idx
                    }-${idx}`
                  }
                  item={entry}
                  defaultCategory={defaultCategory}
                />
              ))}
            </Stack>
          )}

          {historyResponse.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
              <Pagination
                count={historyResponse.totalPages}
                page={page}
                onChange={(_, value) => setPage(value)}
                size="small"
              />
            </Box>
          )}
        </>
      )}
    </Stack>
  );
}
