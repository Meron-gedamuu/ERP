import axios from '../axios'
import BASE_URL from '../apiConfig'
interface GetRecordedWeightBridgeMeasurmentsParams {
    plateNumber?: string;
    supplier?: string;
    materialType?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
}
async function getRecordedWeightBridgeMeasurments({ plateNumber, supplier, materialType, status, startDate, endDate }: GetRecordedWeightBridgeMeasurmentsParams) {
    let url = `${BASE_URL}schedule/weightBridge?`
    if (plateNumber) {
        url += `&plateNumber=${plateNumber}`
    }
    if (supplier) {
        url += `&supplier=${supplier}`
    }
    if (materialType) {
        url += `&materialType=${materialType}`
    }
    if (status) {
        url += `&status=${status}`
    }
    if (startDate) {
        if (!endDate) {
            url += `&startDate=${startDate}&endDate=${startDate}`
        }
        url += `&startDate=${startDate}`
    }
    if (endDate) {
        if (!startDate) {
            url += `&startDate=${endDate}&endDate=${endDate}`
        }
        url += `&endDate=${endDate}`
    }
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getRecordedWeightBridgeMeasurments