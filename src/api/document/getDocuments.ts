import axios from '../axios'
import BASE_URL from '../apiConfig'
interface queryDataType {
    voucherDefnition: string
    code?: string,
    issuedDate?: string,
    consignee?: string,
    issueDateEnd?: string
    user?: string
    ObjectStateDescription?: string
    Source?: string
    Destination?: string,
    branch?: string,
    pageSize?: number,
    page?: number,
    otherConsignee?: string,
    otherConsigneeType?: string,
    vehicle?: string,
    month?: string
}
async function getDocuments(queryData: queryDataType) {
    const {
        voucherDefnition,
        code,
        issuedDate,
        issueDateEnd,
        user,
        ObjectStateDescription,
        Source,
        Destination,
        consignee,
        branch,
        pageSize,
        page,
        otherConsignee,
        otherConsigneeType,
        vehicle,
        month
    } = queryData
    let url = `${BASE_URL}voucher/lightvoucher/?voucherDefnition=${voucherDefnition}`
    if (code) url = `${url}&code=${code}`
    if (issuedDate && !issueDateEnd) url = `${url}&issuedDate=${issuedDate}&issueDateEnd=${issuedDate}`
    if (issueDateEnd && issuedDate) url = `${url}&issueDateEnd=${issueDateEnd}&issuedDate=${issuedDate}`
    if (user) url = `${url}&user=${user}`
    if (ObjectStateDescription) url = `${url}&ObjectStateDescription=${ObjectStateDescription}`
    if (Source) url = `${url}&Source=${Source}`
    if (Destination) url = `${url}&Destination=${Destination}`
    if (consignee) url = `${url}&consignee=${consignee}`
    if (otherConsignee) url = `${url}&otherConsignee=${otherConsignee}`
    if (otherConsigneeType) url = `${url}&otherConsigneeType=${otherConsigneeType}`
    if (vehicle) url = `${url}&vehicle=${encodeURIComponent(vehicle)}`
    if (month) url = `${url}&month=${encodeURIComponent(month)}`
    if (branch) url = `${url}&branch=${branch}`
    if (pageSize) url = `${url}&pageSize=${pageSize}`
    if (page) url = `${url}&page=${page}`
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
export default getDocuments