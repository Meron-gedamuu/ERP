import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function createCategoryValue(priceData:{
    preference:string,
    value:number,
    branch:string
}){
try {
    return await axios.post(`${BASE_URL}preference/price`,priceData)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default createCategoryValue