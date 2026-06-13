import axios from '../axios'
import BASE_URL from '../apiConfig'
import constructConsignees from '../../Utils/constructConsignees'
async function getConsigneeOfDocumentDef(documentDefnCode: number, branch?: string) {
    let url = `${BASE_URL}voucher/headerReferenceConsignee?voucherDefinition=${documentDefnCode}`
    if (branch) {
        url = `${url}&branch=${branch}`
    }
    try {
        const { data } = await axios.get(
            url
        )
        return constructConsignees(data)
    } catch (error: any) {
        console.log(error)
        throw new Error(error?.response.data.message)
    }
}
export default getConsigneeOfDocumentDef
