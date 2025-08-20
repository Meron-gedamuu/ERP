import axios from '../axios'
import BASE_URL from '../apiConfig'
interface IDeleteData {
    posDevice:string,
    stationDevice:string,
}
async function deleteOrderStation(data:IDeleteData){
    const {posDevice,stationDevice} = data
try {
    return await axios.delete(
        `${BASE_URL}orderStation?posDevice=${posDevice}&stationDevice=${stationDevice}`,
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}   
export default deleteOrderStation