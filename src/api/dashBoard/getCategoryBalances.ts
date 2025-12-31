import axios from '../axios'
import BASE_URL from '../apiConfig'
interface Filters {
    date: string,
    store?: string,
    branch?: string
}
interface Response {
    preferenceCode: string,
    preferenceName: string,
    totalBalance: number
}
async function getCategoryBalances(filters: Filters) {
    const { date, store, branch } = filters
    let url = `${BASE_URL}article/category/balances?gslType=1&date=${date}`
    if (store) {
        url += `&store=${store}`
    }
    if (branch) {
        url += `&branch=${branch}`
    }
    try {
        const { data } = await axios.get(
            url
        )
        return data as Response[]
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getCategoryBalances