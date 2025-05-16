import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getBeggningReport(store:string,period:string){
const url = `${BASE_URL}voucher/stockbalancePeriodOfStore/?store=${store||''}&period=${period}&type=LKUP000000783`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getBeggningReport