import axios from "../axios";
import BASE_URL from "../apiConfig";
interface SaveWeightBridgeData {
    plateNumber: string,
    weighBridge: string,
    item: string,
    supplier: string,
    id: string,
    recordType: string,
    store: string,
    qcStatus?: string,
    source?: string,
    mineralNumber?: string,
    transporter?: string,
    supplierDeliveryCode?: string,
}
const updateWeightBridgeData = async (weightBridgeData: SaveWeightBridgeData) => {
    try {
        const response = await axios.put(`${BASE_URL}schedule/weightBridgeData`,
            {
                plateNumber: weightBridgeData.plateNumber,
                weighBridgeIn: weightBridgeData.weighBridge,
                materialType: weightBridgeData.item,
                supplier: weightBridgeData.supplier,
                id: weightBridgeData.id,
                recordType: weightBridgeData.recordType,
                expectedWeight: 0,
                store: weightBridgeData.store,
                qcStatus: weightBridgeData.qcStatus || '',
                source: weightBridgeData.source || '',
                mineralNumber: weightBridgeData.mineralNumber || '',
                transporter: weightBridgeData.transporter || '',
                supplierDeliveryCode: weightBridgeData.supplierDeliveryCode || '',
            }
        );
        return response.data;
    } catch (error: any) {
        throw new Error(error?.response.data.message)
    }
};

export default updateWeightBridgeData;

