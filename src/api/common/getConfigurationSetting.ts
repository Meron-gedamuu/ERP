import axios from '../axios'
import BASE_URL from '../apiConfig'
interface Input {
    reference: string,
    attribute?: string,
    preference?: string
}
async function getConfiguration(args: Input) {
    const { reference, attribute, preference } = args
    let url = `${BASE_URL}organization/configuration?reference=${reference}`
    if (attribute) {
        url = `${url}&attribute=${attribute}`
    }
    if (preference) {
        url = `${url}&preference=${preference}`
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
export default getConfiguration