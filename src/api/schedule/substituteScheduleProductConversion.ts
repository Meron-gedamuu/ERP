import axios from '../axios';
import BASE_URL from '../apiConfig';

export interface ScheduleSubstituteItem {
  scheduleCode?: string;
  targetArticle: string;
  sourceArticle: string;
  sourceQty: string;
  targetQty?: string;
  customer?: string;
  site?: string;
}

export type ScheduleSubstituteData =
  | ScheduleSubstituteItem
  | ScheduleSubstituteItem[]
  | { items: ScheduleSubstituteItem[] };

async function substituteScheduleProductConversion(inputData: ScheduleSubstituteData) {
  const url = `${BASE_URL}schedule/conversion/substitute`;
  try {
    const { data } = await axios.post(url, inputData);
    return data;
  } catch (error: any) {
    // If batch submission returned an error because the backend contract only accepts single item,
    // fallback gracefully to sequential/concurrent requests so conversions still succeed
    if (Array.isArray(inputData) && inputData.length > 1) {
      try {
        const results = await Promise.all(
          inputData.map((item) => axios.post(url, item).then((res) => res.data))
        );
        return results;
      } catch (fallbackError: any) {
        throw new Error(
          fallbackError?.response?.data?.message || fallbackError?.message || error?.message || 'Conversion failed'
        );
      }
    }
    throw new Error(error?.response?.data?.message || error?.message || 'Conversion failed');
  }
}

export default substituteScheduleProductConversion;
