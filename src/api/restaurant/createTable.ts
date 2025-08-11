import BASE_URL from '../apiConfig';
import axios from '../axios';

interface CreateTableData {
  name: string;
  capacity: number;
  branch: string;
  description?: string;
  waiterIds?: string[];
}

const createTable = async (tableData: CreateTableData[]) => {
  try {
    const response = await axios.post(`${BASE_URL}/user/rms/table`, tableData);
    return response.data;
  } catch (error:any) {    
  throw new Error(error?.response.data.message)
  
  }
};

export default createTable;

