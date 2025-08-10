import axios from '../axios';

const deleteTable = async (tableId: string): Promise<void> => {
  try {
    await axios.delete(`/restaurant/tables/${tableId}`);
  } catch (error) {
    console.error('Error deleting table:', error);
    throw error;
  }
};

export default deleteTable;

