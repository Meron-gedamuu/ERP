import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getRecordedWeightBridgeMeasurments(){
try {
    const {data} = await axios.get(
        `${BASE_URL}schedule/weightBridge `
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getRecordedWeightBridgeMeasurments