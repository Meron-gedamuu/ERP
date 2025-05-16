import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getFieldFormat(reference:string){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/fieldFormat?reference=${reference}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getFieldFormat