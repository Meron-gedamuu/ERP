import BASE_URL from '../apiConfig';
import axios from '../axios';

interface SaveWeightBridgeData {
  plateNumber: string,
  weighBridge: string,
  item: string,
  supplier: string,
  firstWeight: number,
  status: string,
  recordType: string
}
const saveWeightBridgeData = async (weightBridgeData: SaveWeightBridgeData) => {
  try {
    const response = await axios.post(`${BASE_URL}schedule/weightBridge`, 
     {
         chanceNumber: weightBridgeData.plateNumber,
         weighBridge: weightBridgeData.weighBridge,
        materialType: weightBridgeData.item,
        supplierName: weightBridgeData.supplier,
        firstWeight: weightBridgeData.firstWeight,
        status: weightBridgeData.status,
        recordType: weightBridgeData.recordType
     }
    );
    return response.data;
  } catch (error:any) {    
  throw new Error(error?.response.data.message)
  }
};

export default saveWeightBridgeData;

