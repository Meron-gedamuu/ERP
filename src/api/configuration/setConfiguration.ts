import axios from '../axios'
import BASE_URL from '../apiConfig'
interface setConfigurationParam {
    reference: string;
    remark: string;
    branch: string;
    attributeDefinition: string;
    currentValue: string;
}
async function setConfiguraton(payload: setConfigurationParam[]) {
    let url = `${BASE_URL}config/set_config`
    try {
        const { data } = await axios.post(url, payload)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message)
    }
}
export default setConfiguraton