import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getActiveProductionMachines(){
const url = `${BASE_URL}schedule/machine?status=active`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    throw new Error(error?.response.data.message)
}
}
export default getActiveProductionMachines