import BASE_URL from '../../../apiConfig';
import axios from '../../../axios';

interface CreateManualOtData {
  employeeCode: string;
  otType: string;
  date: string;
  workedHour?: number;
}

const createManualOt = async (manualOtData: CreateManualOtData[]) => {
  try {
    const response = await axios.post(`${BASE_URL}/hr/attendance/ot`, manualOtData);
    return response.data;
  } catch (error:any) {    
  throw new Error(error?.response.data.message)
  
  }
};

export default createManualOt;

