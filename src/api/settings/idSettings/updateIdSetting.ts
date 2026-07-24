import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface idDefComponent {
    code: string
    component: string,
    description: string,
    prefix: string,
    prefixSeparator: string,
    length: number,
    suffix: string,
    suffixSeparator: string,
    remark?: string
}
interface idSetComponent {
    reference: string,
    startFrom: number,
    isFlexible: boolean,
    device: string,
    organizationUnit: string,
    currentValue: number,
    remark?: string
}
interface UpdateidSettingBody {
    idDef: idDefComponent,
    idSet: idSetComponent,
}
async function updateIdSeting(payload: UpdateidSettingBody) {
    let url = `${BASE_URL}id/update_iddef_idset`
    try {
        const { data } = await axios.put(url, payload)
        return data
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response?.data?.message)
    }
}
export default updateIdSeting