import axios from '../../axios'
import BASE_URL from '../../apiConfig'
export interface ItemBulkUpdateData {
codes:string[],
preference?:string,
uom?:string,
isActive?:boolean
}
async function itemBulkUpdate(bulkData:ItemBulkUpdateData){
try {
    return await axios.put(
        `${BASE_URL}article/bulk`,
        {...bulkData}
    )
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default itemBulkUpdate