import axios from '../../axios'
import BASE_URL from '../../apiConfig'
async function getItems({ branch, type, formulation }: { branch?: string, type?: number, formulation?: boolean }) {
    let url = `${BASE_URL}article/?gslType=${type || 1}&branch=${branch}`
    if (formulation) {
        url = `${url}&formulation=${formulation}`
    }
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getItems