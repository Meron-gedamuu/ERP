import axios from '../axios'
import BASE_URL from '../apiConfig'
interface Args {
    store:string;
}
async function getNoOfItemsInMinStock(args:Args){
    const {store} = args
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/dashboard/inventory/min?store=${store}`
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getNoOfItemsInMinStock