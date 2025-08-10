import axios from '../axios';
import BASE_URL from '../apiConfig';

interface DeviceData {
  name: string;
  branch: any;
  connectionType: 'LKUP000000167' | 'LKUP000000169' | 'LKUP000000166';
  assignedEmployee: any;
  deviceValue?: string;
  host?: any;
  ipAddress?: string;
  port?: string;
  deviceTypeCode: string;
}

async function updateDevice(deviceData: DeviceData, deviceCode: string) {
  try {
    // TODO: Replace with actual API endpoint when backend is ready    
    // Mock API call - replace with actual implementation
    const response = await axios.put(
      `${BASE_URL}article/device/${deviceCode}`,
      {
        deviceInfo: {
          description: deviceData.name,
          gslType: 5,
          preference: deviceData.deviceTypeCode,
          isActive: 1
        },
        organizationUnit: deviceData.branch?.code,
        device: {
          connectionType: deviceData.connectionType,
          preference: deviceData.deviceTypeCode,
          isActive: 1,
          remark: '',
          host: deviceData.host?.code,
          deviceValue:deviceData.deviceValue
        },
        ipParameter:{ip:deviceData.ipAddress,port:deviceData.port},
        userId: deviceData.assignedEmployee?.usercode ? [deviceData.assignedEmployee.usercode] : []
      }
    );
    
    return response.data;
  } catch (error: any) {
    console.log(error);
    throw new Error(error?.response?.data?.message || 'Failed to update device');
  }
}

export default updateDevice;