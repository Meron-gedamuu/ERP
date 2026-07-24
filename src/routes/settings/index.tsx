import {
  Box,
  Button,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
  useTheme,
  alpha,
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import LocalMallOutlinedIcon from '@mui/icons-material/LocalMallOutlined';
import WarehouseOutlinedIcon from '@mui/icons-material/WarehouseOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import { useContext } from "react";
import { SettingContext } from "./settingContext";
import { useNavigate } from "react-router-dom";

// Mapping setting description to custom premium icons
const getSettingIcon = (description: string) => {
  const desc = description.toLowerCase();
  if (desc.includes("organization")) return <BusinessOutlinedIcon fontSize="small" />;
  if (desc.includes("item") || desc.includes("product")) return <Inventory2OutlinedIcon fontSize="small" />;
  if (desc.includes("consignee") || desc.includes("customer") || desc.includes("supplier")) return <PeopleAltOutlinedIcon fontSize="small" />;
  if (desc.includes("users") || desc.includes("roles")) return <ManageAccountsOutlinedIcon fontSize="small" />;
  if (desc.includes("sales")) return <ReceiptLongOutlinedIcon fontSize="small" />;
  if (desc.includes("purchase")) return <LocalMallOutlinedIcon fontSize="small" />;
  if (desc.includes("inventory") || desc.includes("warehouse")) return <WarehouseOutlinedIcon fontSize="small" />;
  return <SettingsOutlinedIcon fontSize="small" />;
};

export default function Index() {
  const navigate = useNavigate();
  const theme = useTheme();
  const { allSettings } = useContext(SettingContext);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        bgcolor: 'background.default',
      }}
    >
      {/* Premium Header */}
      <Box
        sx={{
          px: 3,
          py: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          flexShrink: 0,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={2} sx={{ p: 1, }}>

          <Box>
            <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
              All Settings
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Configure system preferences, user roles, and document configurations
            </Typography>
          </Box>
        </Stack>
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          endIcon={<CloseIcon fontSize="small" color="error" />}
          onClick={() => navigate(-1)}
          sx={{
            borderRadius: '8px',
            borderColor: 'divider',
            color: 'text.primary',
            textTransform: 'none',
            px: 2,
            py: 0.75,
            '&:hover': {
              borderColor: 'text.secondary',
              bgcolor: alpha(theme.palette.action.hover, 0.05),
            }
          }}
        >
          Close Settings
        </Button>
      </Box>

      {/* Main Grid View */}
      <Box
        sx={{
          p: 3,
          flexGrow: 1,
          overflowY: 'auto',
        }}
      >
        <Grid container spacing={3}>
          {allSettings?.map((setting) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={setting.description}>
              <Paper
                elevation={0}
                sx={{
                  height: 350,
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: '16px',
                  border: '1px solid',
                  borderColor: 'divider',
                  overflow: 'hidden',
                  bgcolor: 'background.paper',
                  transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.palette.mode === 'dark'
                      ? '0 12px 28px rgba(0,0,0,0.5)'
                      : '0 12px 28px rgba(0,0,0,0.06)',
                    borderColor: alpha(theme.palette.primary.main, 0.4),
                  },
                }}
              >
                {/* Card Header with category icon */}
                <Box
                  sx={{
                    p: 2,
                    pb: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: alpha(theme.palette.action.hover, 0.02),
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '8px',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {getSettingIcon(setting.description)}
                  </Box>
                  <Box sx={{ overflow: 'hidden' }}>
                    <Typography
                      variant="body1"
                      fontWeight={'bold'}
                      sx={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {setting.description}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {setting.children?.length || 0} {setting.children?.length === 1 ? 'option' : 'options'}
                    </Typography>
                  </Box>
                </Box>

                {/* Option list with sleek micro-interactions */}
                <Box
                  sx={{
                    flexGrow: 1,
                    overflowY: 'auto',
                    p: 1.5,
                  }}
                >
                  <List disablePadding>
                    {setting?.children?.map((s) => (
                      <ListItemButton
                        key={s?.label}
                        onClick={() => navigate(`/settings/${setting?.description}/${s?.path}`)}
                        sx={{
                          borderRadius: '8px',
                          mb: 0.5,
                          py: 1,
                          px: 1.5,
                          transition: 'all 0.15s ease',
                          '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.06),
                            '& .chevron-icon': {
                              transform: 'translateX(4px)',
                              color: theme.palette.primary.main,
                            },
                          },
                        }}
                      >
                        <ListItemText
                          primary={s?.label}
                          primaryTypographyProps={{
                            fontSize: 14.5,
                            // fontWeight: 500,
                          }}
                        />
                        <ChevronRightIcon
                          className="chevron-icon"
                          fontSize="small"
                          sx={{
                            fontSize: 16,
                            color: 'text.disabled',
                            transition: 'all 0.15s ease',
                          }}
                        />
                      </ListItemButton>
                    ))}
                  </List>
                </Box>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}