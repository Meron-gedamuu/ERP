import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getConversionDefn(itemCode:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}article/ConversionDefinition?article=${itemCode}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getConversionDefn