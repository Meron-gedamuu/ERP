import axios from '../axios'
import BASE_URL from '../apiConfig'
interface PlantChangeData {
    plantId:number,
    quantity:number,
    scheduleId:string,
    scheduledBy:string,
    formulation:string,
}
async function changePlant(inputData:PlantChangeData){
const url = `${BASE_URL}schedule/plant`
try {
    const {data} = await axios.put(
        url,
        inputData,
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default changePlant