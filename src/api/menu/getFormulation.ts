import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getFormulation(productCode:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/formulationdef/?product=${productCode}`,
    )
return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getFormulation