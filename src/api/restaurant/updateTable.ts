import axios from '../axios';

interface UpdateTableData {
  name?: string;
  capacity?: number;
  location?: string;
  description?: string;
  assignedWaiter?: string;
  status?: 'available' | 'occupied' | 'reserved' | 'cleaning';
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

const updateTable = async (tableId: string, tableData: UpdateTableData): Promise<Table> => {
  try {
    const response = await axios.put(`/restaurant/tables/${tableId}`, tableData);
    return response.data;
  } catch (error) {
    console.error('Error updating table:', error);
    throw error;
  }
};

export default updateTable;

