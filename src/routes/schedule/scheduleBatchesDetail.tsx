import React from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { Visibility } from '@mui/icons-material';
import dayjs from 'dayjs';

export interface IScheduleBatchesDetailProps {
  schedule: any;
  onPreviewBatch: (batch: any) => void;
}

export default function ScheduleBatchesDetail({
  schedule,
  onPreviewBatch,
}: IScheduleBatchesDetailProps) {
  const theme = useTheme();
  const batches: any[] = Array.isArray(schedule?.productionDocuments)
    ? schedule.productionDocuments
    : [];

  if (batches.length === 0) {
    return null;
  }

  const totalBatchQty = batches.reduce(
    (acc, curr) => acc + (Number(curr?.quantity) || 0),
    0
  );

  return (
    <Box
      sx={{
        py: 1.5,
        px: 3,
        backgroundColor: alpha(theme.palette.primary.main, 0.02),
        borderLeft: `4px solid ${theme.palette.primary.main}`,
        boxShadow: `inset 0 1px 3px ${alpha(theme.palette.common.black, 0.03)}`,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1,
          flexWrap: 'wrap',
          gap: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 700,
              fontSize: '0.8rem',
              color: theme.palette.text.primary,
            }}
          >
            Batches ({batches.length})
          </Typography>
          <Chip
            size="small"
            label={`Total Batch Qty: ${totalBatchQty} / Scheduled: ${schedule?.quantity ?? 0}`}
            sx={{
              height: 20,
              fontSize: '0.7rem',
              fontWeight: 600,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
            }}
          />
        </Box>
      </Box>

      <Table
        size="small"
        sx={{
          backgroundColor: theme.palette.background.paper,
          borderRadius: 1,
          border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
          overflow: 'hidden',
        }}
      >
        <TableHead>
          <TableRow sx={{ backgroundColor: alpha(theme.palette.action.hover, 0.06) }}>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              BATCH VOUCHER #
            </TableCell>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              QUANTITY
            </TableCell>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              STATUS
            </TableCell>
            <TableCell sx={{ fontWeight: 800, fontSize: '0.72rem', py: 0.75 }}>
              ISSUED DATE
            </TableCell>
            <TableCell
              sx={{
                fontWeight: 800,
                fontSize: '0.72rem',
                py: 0.75,
                width: 80,
                textAlign: 'center',
              }}
            >
              ACTIONS
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {batches.map((batch: any, index: number) => {
            const statusDesc = batch?.objectStateDescription || 'UNKNOWN';
            const statusColor =
              statusDesc === 'APPROVED'
                ? 'success'
                : statusDesc === 'PREPARED'
                  ? 'info'
                  : statusDesc === 'VOID'
                    ? 'error'
                    : 'default';

            return (
              <TableRow
                key={batch?.voucherCode || index}
                sx={{
                  '&:last-child td': { borderBottom: 0 },
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.03),
                  },
                }}
              >
                <TableCell sx={{ py: 0.5 }}>
                  <Button
                    size="small"
                    variant="text"
                    sx={{
                      color: 'primary.main',
                      textDecoration: 'underline',
                      p: 0,
                      minWidth: 0,
                      fontWeight: 600,
                      fontSize: '0.8rem',
                    }}
                    onClick={() => onPreviewBatch(batch)}
                  >
                    {batch?.voucherCode}
                  </Button>
                </TableCell>
                <TableCell
                  sx={{ py: 0.5, fontSize: '0.8rem', fontWeight: 600 }}
                >
                  {batch?.quantity ?? 0}
                </TableCell>
                <TableCell sx={{ py: 0.5 }}>
                  <Chip
                    size="small"
                    label={statusDesc}
                    color={statusColor as any}
                    sx={{ height: 20, fontSize: '0.7rem', fontWeight: 600 }}
                  />
                </TableCell>
                <TableCell
                  sx={{
                    py: 0.5,
                    fontSize: '0.8rem',
                    color: 'text.secondary',
                  }}
                >
                  {batch?.issuedDate && dayjs(batch.issuedDate).isValid()
                    ? dayjs(batch.issuedDate).format('YYYY-MM-DD HH:mm')
                    : batch?.issuedDate || '-'}
                </TableCell>
                <TableCell sx={{ py: 0.5, textAlign: 'center' }}>
                  <Tooltip title="Preview Document">
                    <IconButton
                      size="small"
                      onClick={() => onPreviewBatch(batch)}
                    >
                      <Visibility fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
}
