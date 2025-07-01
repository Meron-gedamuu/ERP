import axios from '../axios'
import BASE_URL from '../apiConfig'
import constructConsignees from '../../Utils/constructConsignees'
async function getConsigneeOfDocumentDef(documentDefnCode:number){
try {
    const {data} = await axios.get(
        `${BASE_URL}voucher/headerReferenceConsignee?voucherDefinition=${documentDefnCode}`
    )
    return constructConsignees(data)
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.message)
}
}
export default getConsigneeOfDocumentDef
