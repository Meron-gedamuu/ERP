import axios from '../axios'
import BASE_URL from '../apiConfig'
interface EstimatedTimeData {
    machineId:number,
    productId:string,
    quantity:number,
}
async function getEstimatedTime(inputData:EstimatedTimeData){
const {machineId, productId, quantity} = inputData
const url = `${BASE_URL}schedule/estimatedTime?machineId=${machineId}&productId=${productId}&quantity=${quantity}`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getEstimatedTime