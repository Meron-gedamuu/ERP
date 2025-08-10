import axios from '../axios';

interface Waiter {
  id: string;
  name: string;
  employeeCode: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  assignedTables?: string[];
}

import { demoWaiters } from '../../Utils/restaurantDemoData';

const getWaiters = async (): Promise<Waiter[]> => {
  try {
    // For demo purposes, return mock data
    // In production, this would be: const response = await axios.get('/restaurant/waiters');
    return demoWaiters;
  } catch (error) {
    console.error('Error fetching waiters:', error);
    throw error;
  }
};

export default getWaiters;
