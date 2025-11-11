import axios from '../axios'
import BASE_URL from '../apiConfig'
interface GetRecordedWeightBridgeMeasurmentsParams{
    plateNumber?:string;
    supplier?:string;
    materialType?:string;
    status?:string;
}
async function getRecordedWeightBridgeMeasurments({plateNumber,supplier,materialType,status}:GetRecordedWeightBridgeMeasurmentsParams){
let url = `${BASE_URL}schedule/weightBridge?`
if(plateNumber){
    url += `&plateNumber=${plateNumber}`
}
if(supplier){
    url += `&supplier=${supplier}`
}
if(materialType){
    url += `&materialType=${materialType}`
}
if(status){
    url += `&status=${status}`
}
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getRecordedWeightBridgeMeasurments