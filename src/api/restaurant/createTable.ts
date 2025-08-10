import axios from '../axios';

interface CreateTableData {
  name: string;
  capacity: number;
  location?: string;
  description?: string;
  assignedWaiter?: string;
}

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

const createTable = async (tableData: CreateTableData): Promise<Table> => {
  try {
    const response = await axios.post('/restaurant/tables', tableData);
    return response.data;
  } catch (error) {
    console.error('Error creating table:', error);
    throw error;
  }
};

export default createTable;

