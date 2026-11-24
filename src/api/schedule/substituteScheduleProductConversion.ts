import axios from '../axios';
import BASE_URL from '../apiConfig';

export interface ScheduleSubstituteData {
  scheduleCode?: string;
  targetArticle: string;
  sourceArticle: string;
  sourceQty: string;
  targetQty?: string;
  customer?: string;
  site?: string;
}

async function substituteScheduleProductConversion(inputData: ScheduleSubstituteData) {
  const url = `${BASE_URL}schedule/conversion/substitute`;
  try {
    const { data } = await axios.post(url, inputData);
    return data;
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error?.message || 'Conversion failed');
  }
}

export default substituteScheduleProductConversion;
