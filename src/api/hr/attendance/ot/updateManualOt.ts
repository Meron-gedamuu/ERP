import BASE_URL from '../../../apiConfig';
import axios from '../../../axios';

interface UpdateManualOtData {
  employee: string;
  otType: string;
  workDate: string;
  workedHour?: number;
}

const updateManualOt = async (manualOtData: UpdateManualOtData[]) => {
  try {
    const response = await axios.put(`${BASE_URL}/hr/ot/request`, manualOtData);
    return response.data;
  } catch (error:any) {    
  throw new Error(error?.response.data.message)
  
  }
};

export default updateManualOt;

