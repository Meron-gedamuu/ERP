import axios from '../axios'
import BASE_URL from '../apiConfig'
async function getConfiguraton(param: { reference: string, preference: string, branch?: string }) {
    let url = `${BASE_URL}config/get_configuration?reference=${param.reference}&preference=${param.preference}`
    if (param.branch) {
        url += `&branch=${param.branch}`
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
export default getConfiguraton