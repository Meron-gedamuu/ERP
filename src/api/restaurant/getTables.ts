import axios from '../axios';

interface Table {
  id: string;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  assignedWaiter?: string;
  waiterName?: string;
  location?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

import { demoTables } from '../../Utils/restaurantDemoData';

const getTables = async (): Promise<Table[]> => {
  try {
    // For demo purposes, return mock data
    // In production, this would be: const response = await axios.get('/restaurant/tables');
    return demoTables;
  } catch (error) {
    console.error('Error fetching tables:', error);
    throw error;
  }
};

export default getTables;
