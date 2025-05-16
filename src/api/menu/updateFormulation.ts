import axios from '../axios'
import BASE_URL from '../apiConfig'
async function updateFormulation(formulationData:any){
try {
    const {data} = await axios.put(
        `${BASE_URL}article/formulation`,
        formulationData,
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default updateFormulation