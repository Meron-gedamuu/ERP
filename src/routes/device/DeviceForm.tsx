import React from 'react';
import {
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Button,
  Typography,
  Divider,
  Grid,
  Stack,
  IconButton,
  CircularProgress
} from '@mui/material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import saveDevice from '../../api/device/saveDevice';
import updateDevice from '../../api/device/updateDevice';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material/styles';
import toast from 'react-hot-toast';
import getDevicesByType from '../../api/device/getDevicesByType';
import { Close } from '@mui/icons-material';
import getUsers from '../../api/User/getUsersForLogin';

interface DeviceFormProps {
  deviceType: string;
  deviceTypeCode: string;
  mode: 'CREATE' | 'EDIT';
  initialValues?: any;
  selectedBranch?: any;
  onClose?: () => void;
}

interface DeviceFormData {
  name: string;
  branch: any;
  connectionType: 'LKUP000000167' | 'LKUP000000169' | 'LKUP000000166';
  assignedEmployee: any;
  deviceValue?: string;
  host?: any;
  ipAddress?: string;
  port?: string;
}

const DeviceForm: React.FC<DeviceFormProps> = ({
  deviceType,
  deviceTypeCode,
  mode,
  initialValues,
  selectedBranch,
  onClose
}) => {
  const theme = useTheme();
  const queryClient = useQueryClient();

  // Form state
  const [formData, setFormData] = React.useState<DeviceFormData>({
    name: '',
    branch: null,
    connectionType: 'LKUP000000169',
    assignedEmployee: null,
    deviceValue: '',
    host: null,
    ipAddress: '',
    port: ''
  });
  console.log('formdata: ', formData)
  // Autocomplete states
  const [branchInputValue, setBranchInputValue] = React.useState('');
  const [employeeInputValue, setEmployeeInputValue] = React.useState('');
  const [hostInputValue, setHostInputValue] = React.useState('');
  const [openBranch, setOpenBranch] = React.useState(false);
  const [openEmployee, setOpenEmployee] = React.useState(false);
  const [openHost, setOpenHost] = React.useState(false);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data: DeviceFormData) => {
      if (mode === 'EDIT' && initialValues?.deviceInfo?.code) {
        return updateDevice({
          ...data,
          deviceTypeCode
        }, initialValues.deviceInfo.code);
      } else {
        return saveDevice({
          ...data,
          deviceTypeCode
        });
      }
    },
    onSuccess: () => {
      toast.success(mode === 'EDIT' ? 'Device updated successfully' : 'Device saved successfully');
      queryClient.invalidateQueries({ queryKey: ['devices', deviceTypeCode] });
      clearFields();
      if (onClose) onClose();
    },
    onError: (error: any) => {
      toast.error(error.message || (mode === 'EDIT' ? 'Failed to update device' : 'Failed to save device'));
      console.error('Error saving device:', error);
    }
  });

  // Fetch branches
  const { data: branches, isLoading: branchesLoading } = useQuery({
    queryKey: ['branches', openBranch],
    queryFn: () => getOrganizationDef('LKUP000000491'),
    enabled: openBranch
  });

  // Fetch employees
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => getUsers(),
    enabled: openEmployee || mode === 'EDIT'
  });

  // Fetch existing devices for host selection
  const { data: existingDevices, isLoading: devicesLoading } = useQuery({
    queryKey: ['existing_devices', openHost],
    queryFn: () => getDevicesByType('PREFE000000027'),
    enabled: openHost
  });

  // Initialize form with initial values
  React.useEffect(() => {
    if (initialValues) {
      setFormData({
        name: initialValues.deviceInfo?.description || '',
        branch: initialValues.organizationUnit ? {
          code: initialValues.organizationUnit,
          description: initialValues.organizationUnitName
        } : null,
        connectionType: initialValues.device?.connectionType || 'LKUP000000169',
        assignedEmployee: Array.isArray(initialValues.user) && initialValues.user.length > 0 ? {
          userCode: initialValues.user[0].userCode,
          fullName: initialValues.user[0].fullName,
          personCode: initialValues.user[0].personCode,
          userName: initialValues.user[0].userName
        } : null,
        deviceValue: initialValues.device?.deviceValue || '',
        host: initialValues.device?.host || null,
        ipAddress: initialValues.ipParameter?.ip || '',
        port: initialValues.ipParameter?.port || ''
      });
    } else if (selectedBranch) {
      // Pre-populate branch when creating new device with selected branch
      setFormData(prev => ({
        ...prev,
        branch: selectedBranch
      }));
    }
  }, [initialValues, selectedBranch]);

  const clearFields = () => {
    setFormData({
      name: '',
      branch: null,
      connectionType: 'LKUP000000169',
      assignedEmployee: null,
      deviceValue: '',
      host: null,
      ipAddress: '',
      port: ''
    });
    setBranchInputValue('');
    setEmployeeInputValue('');
    setHostInputValue('');
  };

  const handleSave = () => {
    saveMutation.mutate(formData);
  };

  const handleCancel = () => {
    clearFields();
    if (onClose) onClose();
  };

  return (
    <Box p={3}>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography gutterBottom>
          {mode === 'CREATE' ? 'Register New' : 'Edit'} {deviceType}
        </Typography>
        <IconButton onClick={handleCancel}>
          <Close color='error' />
        </IconButton>
      </Stack>
      <Divider sx={{ mb: 3 }} />

      <Grid container spacing={3}>
        {/* Device Name */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Device Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            disabled={saveMutation.isPending}
          />
        </Grid>

        {/* Device Value */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Device Value"
            value={formData.deviceValue}
            onChange={(e) => setFormData({ ...formData, deviceValue: e.target.value })}
            placeholder="Enter device value"
            disabled={saveMutation.isPending}
          />
        </Grid>

        {/* Host Selection */}
        <Grid item xs={12} md={6}>
          <Autocomplete
            open={openHost}
            onOpen={() => setOpenHost(true)}
            onClose={() => setOpenHost(false)}
            value={formData.host}
            onChange={(event, newValue) => {
              setFormData({ ...formData, host: newValue });
            }}
            inputValue={hostInputValue}
            onInputChange={(event, newInputValue) => {
              setHostInputValue(newInputValue);
            }}
            options={existingDevices || []}
            getOptionLabel={(option) => option.name || ''}
            loading={devicesLoading}
            disabled={saveMutation.isPending}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Host Device"
                InputProps={{
                  ...params.InputProps,
                }}
              />
            )}
            renderOption={(props, option, { inputValue }) => {
              const matches = match(option.name, inputValue, { insideWords: true });
              const parts = parse(option.name, matches);

              return (
                <li {...props}>
                  <div>
                    {parts.map((part, index) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text}
                      </span>
                    ))}
                  </div>
                </li>
              );
            }}
          />
        </Grid>

        {/* Branch Selection */}
        <Grid item xs={12} md={6}>
          <Autocomplete
            open={openBranch}
            onOpen={() => setOpenBranch(true)}
            onClose={() => setOpenBranch(false)}
            value={formData.branch}
            onChange={(event, newValue) => {
              setFormData({ ...formData, branch: newValue });
            }}
            inputValue={branchInputValue}
            onInputChange={(event, newInputValue) => {
              setBranchInputValue(newInputValue);
            }}
            options={branches || []}
            getOptionLabel={(option) => option.description || ''}
            loading={branchesLoading}
            disabled={saveMutation.isPending}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Branch"
                required
                InputProps={{
                  ...params.InputProps,
                }}
              />
            )}
            renderOption={(props, option, { inputValue }) => {
              const matches = match(option.description, inputValue, { insideWords: true });
              const parts = parse(option.description, matches);

              return (
                <li {...props}>
                  <div>
                    {parts.map((part, index) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text}
                      </span>
                    ))}
                  </div>
                </li>
              );
            }}
          />
        </Grid>

        {/* Connection Type */}
        <Grid item xs={12} md={6}>
          <FormControl fullWidth required>
            <InputLabel>Connection Type</InputLabel>
            <Select
              value={formData.connectionType}
              label="Connection Type"
              onChange={(e) => setFormData({
                ...formData,
                connectionType: e.target.value as 'LKUP000000167' | 'LKUP000000169' | 'LKUP000000166'
              })}
              disabled={saveMutation.isPending}
            >
              <MenuItem value="LKUP000000169">TCP/IP</MenuItem>
              <MenuItem value="LKUP000000167">RS232</MenuItem>
              <MenuItem value="LKUP000000166">USB</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        {/* Assigned Employee */}
        <Grid item xs={12} md={6}>
          <Autocomplete
            open={openEmployee}
            onOpen={() => setOpenEmployee(true)}
            onClose={() => setOpenEmployee(false)}
            value={formData.assignedEmployee}
            onChange={(event, newValue) => {
              setFormData({ ...formData, assignedEmployee: newValue });
            }}
            inputValue={employeeInputValue}
            onInputChange={(event, newInputValue) => {
              setEmployeeInputValue(newInputValue);
            }}
            options={users || []}
            getOptionLabel={(option) => `${option.firstName} ${option.lastName || ''}`}
            loading={usersLoading}
            disabled={saveMutation.isPending}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Assigned Employee"
                InputProps={{
                  ...params.InputProps,
                }}
              />
            )}
            renderOption={(props, option, { inputValue }) => {
              const fullName = `${option.firstName} ${option.lastName || ''}`;
              const matches = match(fullName, inputValue, { insideWords: true });
              const parts = parse(fullName, matches);

              return (
                <li {...props}>
                  <div>
                    {parts.map((part, index) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text}
                      </span>
                    ))}
                  </div>
                </li>
              );
            }}
          />
        </Grid>


        {/* IP Address */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="IP Address"
            value={formData.ipAddress}
            onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
            placeholder="192.168.1.100"
            disabled={saveMutation.isPending}
          />
        </Grid>
        {/* Port for TCP/IP */}
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Port"
            value={formData.port}
            onChange={(e) => setFormData({ ...formData, port: e.target.value })}
            disabled={saveMutation.isPending}
          />
        </Grid>
      </Grid>

      {/* Action Buttons */}
      <Box display="flex" gap={2} mt={3}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSave}
          disabled={!formData.name || !formData.branch || saveMutation.isPending}
          startIcon={saveMutation.isPending ? <CircularProgress size={16} color="inherit" /> : null}
        >
          {saveMutation.isPending ? 'Saving...' : (mode === 'CREATE' ? 'Register Device' : 'Update Device')}
        </Button>
        <Button
          variant="outlined"
          onClick={handleCancel}
          disabled={saveMutation.isPending}
        >
          Cancel
        </Button>
      </Box>
    </Box>
  );
};

export default DeviceForm; 