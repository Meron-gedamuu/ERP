import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getItems({ branch, type }: { branch?: string, type?: number }) {
    try {
        const { data } = await axios.get(
            `${BASE_URL}article/?gslType=${type || 1}&branch=${branch}`
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getItems