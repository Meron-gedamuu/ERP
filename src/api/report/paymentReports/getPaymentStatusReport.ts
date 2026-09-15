import axios from "../../axios";
import BASE_URL from "../../apiConfig";

export interface PaymentStatusQuery {
    startDate?: string,
    endDate?: string,
    paymentStatus?: 'PAID' | 'UNPAID',
}

export interface PaymentStatusRow {
    personCode: string;
    firstName?: string | null;
    middleName?: string | null;
    lastName?: string | null;
    fullName?: string | null;
    paymentStatus: 'PAID' | 'UNPAID' | string;
    voucherCode?: string | null;
    IssuedDate?: string | null;
    voucherDefinition?: string | number | null;
    grandTotal?: number | null;
    paymentMethod?: string | null;
    paymentReference?: string | null;
}

async function getPaymentStatusReport(query: PaymentStatusQuery): Promise<PaymentStatusRow[]> {
    const { startDate, endDate, paymentStatus } = query
    let url = `${BASE_URL}voucher/report/person/payment?voucherDefinition=136`
    if (startDate) url = `${url}&startDate=${startDate}`
    if (endDate) url = `${url}&endDate=${endDate}`
    if (paymentStatus) url = `${url}&paymentStatus=${paymentStatus}`
    try {
        const { data } = await axios.get(
            url
        )
        return data
    } catch (error: unknown) {
        console.log(error)
        const axiosError = error as { response?: { data?: { error?: string } } }
        throw new Error(axiosError?.response?.data?.error || "Failed to fetch payment status report")
    }
}
export default getPaymentStatusReport