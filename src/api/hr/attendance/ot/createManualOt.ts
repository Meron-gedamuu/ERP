import BASE_URL from '../../../apiConfig';
import axios from '../../../axios';

interface CreateManualOtData {
  employee: string;
  otType: string;
  workDate: string;
  workedHour?: number;
}

const createManualOt = async (manualOtData: CreateManualOtData[]) => {
  try {
    const response = await axios.post(`${BASE_URL}/hr/ot/request`, manualOtData);
    return response.data;
  } catch (error:any) {    
  throw new Error(error?.response.data.message)
  
  }
};

export default createManualOt;

