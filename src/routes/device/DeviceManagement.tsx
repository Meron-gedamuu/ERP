import React from 'react';
import { Box, Typography, Button, Modal, Paper, Tab, Tabs } from '@mui/material';
import { useParams } from 'react-router-dom';
import DeviceList from './DeviceList';
import DeviceForm from './DeviceForm';
import AddIcon from '@mui/icons-material/Add';
import OrderStationRouting from './orderStationRouting';
import DeviceSettings from './deviceSettings';
export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
interface DeviceManagementProps {
  deviceType?: string;
}
function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`device-tabpanel-${index}`}
      aria-labelledby={`device-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 0, }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `device-tab-${index}`,
    'aria-controls': `device-tabpanel-${index}`,
  };
}
const DeviceManagement: React.FC<DeviceManagementProps> = ({ deviceType }) => {
  const params = useParams();
  const currentDeviceType = deviceType || params.deviceType || 'rms';
  const [showForm, setShowForm] = React.useState(false);
  const [editingDevice, setEditingDevice] = React.useState<any>(null);
  const [selectedBranch, setSelectedBranch] = React.useState<any>(null);
  const [tabValue, setTabValue] = React.useState(0);
  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };
  const getDeviceTypeDisplayName = (type: string) => {
    switch (type) {
      case 'rms':
        return 'RMS Device';
      case 'order-printer':
        return 'Order Printer';
      case 'kds':
        return 'KDS Device';
      case 'attendance-machine':
        return 'Attendance Machine';
      default:
        return 'Device';
    }
  };

  const getDeviceTypeCode = (type: string) => {
    switch (type) {
      case 'rms':
        return 'PREFE000000027'; // RMS Device preference code
      case 'order-printer':
        return 'PREFE000000036'; // Order Printer preference code,
      case 'kds':
        return 'PREFE000000037'; // KDS Device preference code
      case 'attendance-machine':
        return 'PREFE000000057'; // Attendance Machine preference code
      default:
        return 'PREFE000000027';
    }
  };

  const handleAddNewDevice = () => {
    setEditingDevice(null);
    setShowForm(true);
  };

  const handleEditDevice = (device: any) => {
    setEditingDevice(device);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingDevice(null);
  };

  const handleBranchSelect = (branch: any) => {
    setSelectedBranch(branch);
  };

  return (
    <Box p={1}>
      {/* Device List Section */}
      <Box mb={1}>
        <Paper sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, p: 1 }}>
          <Typography>
            {getDeviceTypeDisplayName(currentDeviceType)}
          </Typography>
          {
            tabValue === 0 && (
              <Button
                variant="contained"
                color="primary"
                onClick={handleAddNewDevice}
                size="small"
                endIcon={<AddIcon />}
              >
                New {getDeviceTypeDisplayName(currentDeviceType)}
              </Button>
            )
          }
        </Paper>

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
            <Tab label="List" {...a11yProps(0)} />
            <Tab label="Settings" {...a11yProps(1)} />
            {
              currentDeviceType === 'rms' && (
                <Tab label="Order Station Routing" {...a11yProps(2)} />
              )
            }
          </Tabs>
        </Box>
        <CustomTabPanel value={tabValue} index={0}>
          <DeviceList
            deviceType={getDeviceTypeDisplayName(currentDeviceType)}
            deviceTypeCode={getDeviceTypeCode(currentDeviceType)}
            onEditDevice={handleEditDevice}
            onBranchSelect={handleBranchSelect}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabValue} index={1}>
          <DeviceSettings
            deviceType={getDeviceTypeDisplayName(currentDeviceType)}
            deviceTypeCode={getDeviceTypeCode(currentDeviceType)}
          />
        </CustomTabPanel>
        {
          currentDeviceType === 'rms' && (
            <CustomTabPanel value={tabValue} index={2}>
              <OrderStationRouting />
            </CustomTabPanel>
          )
        }
      </Box>

      {/* Device Form Modal */}
      <Modal
        open={showForm}
        onClose={handleCloseForm}
        aria-labelledby="device-form-modal"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 0,
            maxWidth: 800,
            width: '90%',
            maxHeight: '90vh',
            overflow: 'auto',
          }}
        >
          <DeviceForm
            deviceType={getDeviceTypeDisplayName(currentDeviceType)}
            deviceTypeCode={getDeviceTypeCode(currentDeviceType)}
            mode={editingDevice ? 'EDIT' : 'CREATE'}
            initialValues={editingDevice}
            selectedBranch={editingDevice ? null : selectedBranch}
            onClose={handleCloseForm}
          />
        </Box>
      </Modal>
    </Box>
  );
};

export default DeviceManagement; 