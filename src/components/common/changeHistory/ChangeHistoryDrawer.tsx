import { Box, Divider, Drawer, IconButton, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { DrawerHeader } from '../../../routes/root';
import ChangeHistoryPanel, { ChangeHistoryPanelProps } from './ChangeHistoryPanel';

export interface ChangeHistoryDrawerProps extends ChangeHistoryPanelProps {
  open: boolean;
  onClose: () => void;
  title?: string;
}

export default function ChangeHistoryDrawer({
  open,
  onClose,
  title = 'Change Detail',
  ...panelProps
}: ChangeHistoryDrawerProps) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <DrawerHeader />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          width: { xs: '100vw', sm: 480 },
          p: 1.5,
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography fontWeight="bold">{title}</Typography>
          <IconButton onClick={onClose} size="small" aria-label="Close change detail">
            <CloseIcon fontSize="small" color="error" />
          </IconButton>
        </Stack>
        <Divider />
        <ChangeHistoryPanel {...panelProps} enabled={open} />
      </Box>
    </Drawer>
  );
}
