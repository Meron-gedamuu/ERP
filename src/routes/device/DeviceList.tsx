import React from 'react';
import { 
  Box, 
  Grid, 
  IconButton, 
  List,
  ListItemText,
  Paper,
  ListItemButton,       
} from '@mui/material';
import {  GridColDef, } from '@mui/x-data-grid';
import { Edit, Delete } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import { StyledDataGrid } from '../../components/common/styledDataGrid';
import getDeviceList from '../../api/device/getDeviceList';
import { FadingBalls } from 'react-cssfx-loading';

interface DeviceListProps {     
  deviceType: string;
  deviceTypeCode: string;
  onEditDevice?: (device: any) => void;
  onBranchSelect?: (branch: any) => void;
}

interface Device {
  code: string;
  name: string;
  organizationUnit?: string;
  connectionType?: string;
  assignedEmployee?: string;
  deviceValue?: string;
  host?: string;
  ipAddress?: string;
  port?: string;
}

interface Branch {
  code: string;
  description: string;
}

const DeviceList: React.FC<DeviceListProps> = ({ deviceType, deviceTypeCode, onEditDevice, onBranchSelect }) => {
  const [selectedBranch, setSelectedBranch] = React.useState<string | null>(null);
  // Fetch devices by type
  const { data: devices, isLoading: devicesLoading } = useQuery({
    enabled: !!deviceTypeCode,
    queryKey: ['devices', deviceTypeCode,selectedBranch],
    queryFn: () => getDeviceList({branch:selectedBranch||'',preference:deviceTypeCode}),
  });

  // Fetch branches
  const { data: branches, isLoading: branchesLoading } = useQuery({
    queryKey: ['branches'],
    queryFn: () => getOrganizationDef('LKUP000000491'),
  });

  const getConnectionTypeDisplay = (connectionType?: string) => {
    switch (connectionType) {
      case 'LKUP000000169':
        return 'TCP/IP';
      case 'LKUP000000167':
        return 'RS232';
      case 'LKUP000000166':
        return 'USB';
      default:
        return 'Unknown';
    }
  };

  const handleEditDevice = (device: Device) => {
    if (onEditDevice) {
      onEditDevice(device);
    }
  };

  const handleBranchSelect = (branchCode: string) => {
    const newSelectedBranch = selectedBranch === branchCode ? null : branchCode;
    setSelectedBranch(newSelectedBranch);
    
    // Call the parent callback with the selected branch object
    if (onBranchSelect) {
      if (newSelectedBranch === null) {
        onBranchSelect(null);
      } else {
        const branchObject = branches?.find((branch: Branch) => branch.code === newSelectedBranch);
        onBranchSelect(branchObject);
      }
    }
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Device Name',
      flex: 1,
      valueGetter: (_,row) => 
        row?.deviceInfo?.description || '-',
    },
    {
      field: 'connectionType',
      headerName: 'Connection Type',
      width: 120,
      valueGetter: (_,row) => 
        getConnectionTypeDisplay(row?.device?.connectionType),
    },
    {
      field: 'deviceValue',
      headerName: 'Device Value',
      flex:1,
      valueGetter: (_,row) => 
        row?.device?.deviceValue || '-',
    },
    {
      field: 'host',
      headerName: 'Host Device',
      width:120,
      valueGetter: (_,row) => 
        row?.deviceValue?.host || '-',
    },
    {
      field: 'user',
      headerName: 'Assigned Employee',
      width: 120,
      valueGetter: (_,row) => 
        row?.user?.at(0)?.fullName||''
    },
    {
      field: 'ipAddress',
      headerName: 'IP Address',
      width: 140,
      valueGetter: (_,row) => 
        row?.ipParameter?.ip || '-',
    },
    {
      field: 'port',
      headerName: 'Port',
      width: 100,
      valueGetter: (_,row) => 
        row?.port || '-',
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex:1,
      sortable: false,
      renderCell: (params) => (
        <Box>
          <IconButton 
            size="small" 
            color="primary"
            onClick={() => handleEditDevice(params.row)}
          >
            <Edit fontSize='small' />
          </IconButton>
          <IconButton size="small" color="error">
            <Delete fontSize='small' />
          </IconButton>
        </Box>
      ),
    },
  ];

  if (branchesLoading) {
    return (
      <Box p={2} sx={{display:'flex',flexDirection:'column'}}>
        <Box sx={{alignSelf:'center'}}>
            <FadingBalls color="black"/>
        </Box>
      </Box>
    );
  }

  return (
   <Box sx={{height:'calc(100vh - 183px)'}}>
     <Grid container spacing={2}>
      {/* Branch Filter Sidebar */}
      <Grid item xs={2}>
        <Paper sx={{overflow: 'auto',height:'calc(100vh - 183px)' }}>
          <Box p={1}>
            <List dense>
              <ListItemButton
                selected={selectedBranch === null}
                onClick={() => handleBranchSelect('')}
              >
                <ListItemText 
                  primary="All Branches" 
                  secondary={selectedBranch === null ? `${devices?.length || 0} devices`: ''}
                />
              </ListItemButton>
              {branches?.map((branch: Branch) => {
                const branchDevices = devices?.filter((device: Device) => device.organizationUnit === branch.code) || [];
                return (
                  <ListItemButton
                    key={branch.code}
                    selected={selectedBranch === branch.code}
                    onClick={() => handleBranchSelect(branch.code)}
                  >
                    <ListItemText 
                      primary={branch?.description}
                      secondary={`${branchDevices.length} devices`}
                    />
                  </ListItemButton>
                );
              })}
            </List>
          </Box>
        </Paper>
      </Grid>

      {/* DataGrid */}
      <Grid item xs={10}>
        <Paper sx={{height:'calc(100vh - 183px)',}}>
          <StyledDataGrid
            rows={devices || []}
            columns={columns}
            getRowId={(row) => row?.device?.code}
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 25 },
              },
            }}
            disableRowSelectionOnClick
            density='compact'
            loading={devicesLoading}
          />
        </Paper>
      </Grid>
    </Grid>
   </Box>
  );
};

export default DeviceList; 