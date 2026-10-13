import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface queryDataType {
    path: string,
    voucherDefinition: string;
    startDateTime?: string;
    endDateTime?: string;
    user?: string;
    item?: string;
    consignee?: string;
    voidState?: string;
    category?: string;
    itemState?: string;
    sourceStore?: string;
    destinationStore?: string;
    priceType?: string,
    branch?: string,
    lastState?: string,
    paymentMethod?: string,
    parentCategory?: string,
    referenced?: string,
    otherConsignee?: string,
    otherConsigneeType?: string,
    fsFilter?: 'nonreciept' | 'reciept' | 'all'
}
async function getDocumentReports(queryData: queryDataType) {
    const {
        voucherDefinition, path, startDateTime,
        endDateTime, user, item, consignee, voidState,
        category, itemState, sourceStore, destinationStore, priceType, branch, lastState, paymentMethod, parentCategory, referenced,
        otherConsignee, otherConsigneeType, fsFilter
    } = queryData
    let url = `${BASE_URL}voucher/report/${path}/?voucherDefinition=${voucherDefinition}`
    if (startDateTime && endDateTime) url = `${url}&startDateTime=${startDateTime}&endDateTime=${endDateTime}`
    if (startDateTime && !endDateTime) url = `${url}&startDateTime=${startDateTime}&endDateTime=${startDateTime}`
    if (user) url = `${url}&userCode=${user}`
    if (item) url = `${url}&articleCode=${item}`
    if (consignee) url = `${url}&consigneeCode=${consignee}`
    if (otherConsignee) url = `${url}&otherConsignee=${otherConsignee}`
    if (otherConsigneeType) url = `${url}&otherConsigneeType=${otherConsigneeType}`
    if (voidState) url = `${url}&voidSate=${voidState}`
    if (category) url = `${url}&artChildCategory=${category}`
    if (lastState) url = `${url}&objectStateCode=${lastState}`
    if (sourceStore) url = `${url}&sourceStoreCode=${sourceStore}`
    if (destinationStore) url = `${url}&destinationStoreCode=${destinationStore}`
    if (priceType) url = `${url}&type=${priceType}`
    if (branch) url = `${url}&orgUnitCode=${branch}`
    if (itemState) url = `${url}&articleStateCode=${itemState}`
    if (parentCategory) url = `${url}&artParentCategory=${parentCategory}`
    if (paymentMethod) {
        if (path === 'payment') {
            url = `${url}&type=${paymentMethod}`
        }
        else {
            url = `${url}&transTypeCode=${paymentMethod}`
        }
    }
    if (referenced) url = `${url}&referenced=${referenced}`
    if (fsFilter) url = `${url}&fsFilter=${fsFilter}`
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
export default getDocumentReports