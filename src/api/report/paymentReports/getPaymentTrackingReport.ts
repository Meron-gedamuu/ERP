import axios from '../../axios'
import BASE_URL from '../../apiConfig'

export type PaymentDueStatus = 'UPCOMING' | 'OVERDUE'

export interface PaymentTrackingQuery {
    referenceDate?: string,
    consignee?: string,
    branch?: string,
    dueStatus?: PaymentDueStatus
}

export interface PaymentTrackingLineItem {
    id: string
    voucher: string
    article: string
    name: string
    unitAmt: number
    quantity: number
    UOMCode: string
    UOM: string
    totalAmount: number
    taxAmount: number
    tax: number
    taxableAmount: number
    calculatedCost: number
}

export interface PaymentTrackingRow {
    voucherCode: string
    voucherDefinition: number
    consigneeCode: string
    consigneeName: string
    grandTotal: number
    currentState: string
    definitionName: string
    definitionDescription: string
    targetDate: string
    effectiveFireDate: string
    extensionStatus: string
    occurrencesCount: number
    lastFiredAt: string | null
    selectionValue: string | number | null
    selectionValueType: string | null
    lineItem: PaymentTrackingLineItem[]
    daysUntilDue: number
    dueStatus: PaymentDueStatus
}

export interface PaymentTrackingResponse {
    status: string
    count: number
    data: PaymentTrackingRow[]
}
async function getPaymentTrackingReport(query: PaymentTrackingQuery): Promise<PaymentTrackingResponse> {
const {referenceDate,consignee,branch,dueStatus} = query
let url = `${BASE_URL}voucher/report/dateExtension?dateExtensionDefinitionCode=DEF_NEXT_PAY`
if(referenceDate) url = `${url}&referenceDate=${referenceDate}`
if(consignee) url = `${url}&consignee=${consignee}`
if(branch) url = `${url}&branch=${branch}`
if(dueStatus) url = `${url}&dueStatus=${dueStatus}`
try {
    const {data} = await axios.get(
        url
    )
    return data
} catch (error:any) {
    console.log(error)
    throw new Error(error?.response.data.error)
}
}
export default getPaymentTrackingReport