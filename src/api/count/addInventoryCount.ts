import axios from '../axios'
import BASE_URL from '../apiConfig'
export interface ICountData {
    store: string
    type: string
    period: string,
    article: string,
    wac: string,
    serial?: string,
    batch?: string,
    code?: string,
    count: {
        quantity: string
        uom: string
    }[]
}
async function addInventoryCount(countData: ICountData) {
    try {
        const { data } = await axios.put(
            `${BASE_URL}article/inventorycount`, countData
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default addInventoryCount