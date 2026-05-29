import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getItemDetail(itemCode: string, branch?: string) {
    let url = `${BASE_URL}article/detail/${itemCode}`
    if (branch) {
        url += `?branch=${branch}`
    }
    try {
        const { data } = await axios.get(url)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getItemDetail