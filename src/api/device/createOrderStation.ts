import axios from '../axios';
import BASE_URL from '../apiConfig';

interface OrderStationData {
  posDevice: string;
  preference: string[];
  stationDevice: string;
}

async function createOrderStation(stationData: OrderStationData) {
  try {
    // TODO: Replace with actual API endpoint when backend is ready    
    // Mock API call - replace with actual implementation
    const response = await axios.post(
      `${BASE_URL}orderStation`,
      stationData
    );

    return response.data;
  } catch (error: any) {
    console.log(error);
    throw new Error(error?.response?.data?.message || 'Failed to create order station');
  }
}

export default createOrderStation; 