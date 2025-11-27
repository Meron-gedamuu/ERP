import BASE_URL from '../../../apiConfig';
import axios from '../../../axios';

interface UpdateOtData {
    employee:string,
    otType:string,
    workDate:string,
    adjustedOtMinutes:number,
    otMinutes:number,
    isApproved?:boolean,
    approvedBy?:string
}

const updateOtData = async (otData: UpdateOtData[]) => {
  try {
    const response = await axios.put(`${BASE_URL}/hr/ot/request`, otData);
    return response.data;
  } catch (error:any) {    
  throw new Error(error?.response.data.message)
  
  }
};

export default updateOtData;

