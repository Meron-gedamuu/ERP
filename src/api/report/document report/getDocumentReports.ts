import axios from '../../axios'
import BASE_URL from '../../apiConfig'
interface queryDataType {
    path: string,
    voucherDefinition: string;
    startDateTime?: string;
    endDateTime?: string;
    fromDate?: string;
    toDate?: string;
    branchCode?: string;
    user?: string;
    item?: string;
    consignee?: string;
    voidState?: 'False' | 'True' | 'All' | string;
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
    fsFilter?: 'nonreciept' | 'reciept' | 'all',
    gslType?: string | number,
    store?: string,
    includeReceiptInfo?: boolean
}
async function getDocumentReports(queryData: queryDataType) {
    const {
        voucherDefinition, path, startDateTime,
        endDateTime, fromDate, toDate, branchCode, user, item, consignee, voidState,
        category, itemState, sourceStore, destinationStore, priceType, branch, lastState, paymentMethod, parentCategory, referenced,
        otherConsignee, otherConsigneeType, gslType, store, includeReceiptInfo
    } = queryData
    const cleanBaseUrl = BASE_URL.replace(/\/+$/, '')
    const cleanPath = path ? path.replace(/\/+$/, '') : ''
    const isUniliverUserReport = cleanPath === 'summarizedByUser' || cleanPath === 'categorizedByUserAndSummerizedByItem'
    const endpointPath = (cleanPath === 'getDocumentReport' || cleanPath === 'summarizedDailyReport' || isUniliverUserReport) ? cleanPath : `${cleanPath}/`
    let url = isUniliverUserReport
        ? `https://uniliver-test-api.4loop.tech/api/voucher/report/${cleanPath}?voucherDefinition=${voucherDefinition}`
        : `${cleanBaseUrl}/voucher/report/${endpointPath}?voucherDefinition=${voucherDefinition}`
    if (isUniliverUserReport) {
        const isValidParam = (val?: string) =>
            Boolean(val && val.trim() !== '' && val !== 'undefined' && val !== 'null' && val !== 'Invalid Date')
        const effectiveStart = isValidParam(startDateTime) ? startDateTime : (isValidParam(endDateTime) ? endDateTime : undefined)
        const effectiveEnd = isValidParam(endDateTime) ? endDateTime : (isValidParam(startDateTime) ? startDateTime : undefined)
        if (effectiveStart) url = `${url}&startDateTime=${encodeURIComponent(effectiveStart)}`
        if (effectiveEnd) url = `${url}&endDateTime=${encodeURIComponent(effectiveEnd)}`
        if (branch) url = `${url}&branch=${encodeURIComponent(branch)}`
        if (user) url = `${url}&userCode=${encodeURIComponent(user)}`
    } else {
        if (fromDate && toDate) {
            url = `${url}&fromDate=${encodeURIComponent(fromDate)}&toDate=${encodeURIComponent(toDate)}`
        } else if (fromDate && !toDate) {
            url = `${url}&fromDate=${encodeURIComponent(fromDate)}`
        } else if (!fromDate && toDate) {
            url = `${url}&toDate=${encodeURIComponent(toDate)}`
        } else if (startDateTime && endDateTime) {
            url = `${url}&startDateTime=${startDateTime}&endDateTime=${endDateTime}`
        } else if (startDateTime && !endDateTime) {
            url = `${url}&startDateTime=${startDateTime}&endDateTime=${startDateTime}`
        } else if (!startDateTime && endDateTime) {
            url = `${url}&startDateTime=${endDateTime}&endDateTime=${endDateTime}`
        }
        if (user) url = `${url}&userCode=${user}`
        if (item) url = `${url}&articleCode=${item}`
        if (consignee) url = `${url}&consigneeCode=${consignee}`
        if (otherConsignee) url = `${url}&otherConsignee=${otherConsignee}`
        if (otherConsigneeType) url = `${url}&otherConsigneeType=${otherConsigneeType}`
        if (voidState !== undefined && voidState !== null && voidState !== '' && voidState !== 'All') url = `${url}&voidSate=${voidState}`
        if (category) url = `${url}&artChildCategory=${category}`
        if (lastState) url = `${url}&objectStateCode=${lastState}`
        if (sourceStore) url = `${url}&sourceStoreCode=${sourceStore}`
        if (destinationStore) url = `${url}&destinationStoreCode=${destinationStore}`
        if (priceType) {
            url = `${url}&type=${priceType}`
        }
        const effectiveBranchCode = branchCode || (cleanPath === 'summarizedDailyReport' ? branch : undefined)
        if (effectiveBranchCode) {
            url = `${url}&branchCode=${effectiveBranchCode}`
        } else if (branch) {
            url = `${url}&orgUnitCode=${branch}`
        }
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
        // if (fsFilter) url = `${url}&fsFilter=${fsFilter}`
        if (gslType) url = `${url}&gslType=${gslType}`
        if (store) url = `${url}&store=${store}`
        if (cleanPath === 'payment' && typeof includeReceiptInfo === 'boolean') {
            url = `${url}&includeReceiptInfo=${includeReceiptInfo}`
        }
    }
    // console.log('[getDocumentReports] Request URL:', url);
    try {
        const { data } = await axios.get(
            url
        )
        console.log('[getDocumentReports] Response data for:', path, data);
        return data
    } catch (error: any) {
        console.error('[getDocumentReports] Error fetching:', url, error);
        throw new Error(error?.response?.data?.message || error?.message || 'Error fetching report')
    }
}
export default getDocumentReports