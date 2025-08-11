import BASE_URL from '../apiConfig';
import axios from '../axios';

interface UpdateTableData {
  name: string;
  capacity: number;
  branch: string;
  description?: string;
  waiterIds?: string[];
}

const updateTable = async (tableId: string, tableData: UpdateTableData) => {
  try {
    const response = await axios.put(`${BASE_URL}/user/rms/table/${tableId}`, tableData);
    return response.data;
  } catch (error) {
    console.error('Error updating table:', error);
    throw error;
  }
};

export default updateTable;

