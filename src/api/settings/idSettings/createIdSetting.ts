import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface idDefComponent {
    component: string,
    description: string,
    prefix: string,
    prefixSeparator: string,
    length: number,
    suffix: string,
    suffixSeparator: string,
}
interface idSetComponent {
    reference: string,
    // idDefinition: string,
    startFrom: number,
    isFlexible: boolean,
    device: string,
    organizationUnit: string,
    currentValue: number,
}
interface CreateIdSettingBody {
    idDef: idDefComponent,
    idSet: idSetComponent,
}
async function createIdSeting(payload: CreateIdSettingBody) {
    let url = `${BASE_URL}id/set_iddef_idset`
    try {
        const { data } = await axios.post(url, payload)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message)
    }
}
export default createIdSeting