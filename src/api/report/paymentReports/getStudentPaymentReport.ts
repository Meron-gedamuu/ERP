import BASE_URL from '../../apiConfig';
import axios from '../../axios';


export const ETHIOPIAN_MONTHS = [
    'Meskerem',
    'Tikimt',
    'Hidar',
    'Tahsas',
    'Tir',
    'Yekatit',
    'Megabit',
    'Miazia',
    'Ginbot',
    'Sene',
] as const;

export type EthiopianMonth = typeof ETHIOPIAN_MONTHS[number];

export type PaymentStatusFilter = 'ALL' | 'PAID' | 'UNPAID' | 'PARTIAL' | 'FULLY_PAID';

export interface StudentPaymentQueryParams {
    month?: string;
    period?: string;
    startDate?: string;
    endDate?: string;
    startDateTime?: string;
    endDateTime?: string;
    student?: string;
    searchText?: string;
    studentCode?: string;
    grade?: string;
    section?: string;
    vehicleCode?: string;
    paymentStatus?: PaymentStatusFilter | string;
    detail?: boolean;
    [key: string]: unknown;
}

export interface StudentPaymentDetailItem {
    voucherCode?: string | null;
    voucherDefinition?: string | number | null;
    documentCode?: string | null;
    receiptNumber?: string | null;
    parentReceiptCode?: string | null;
    parentPaymentCode?: string | null;
    IssuedDate?: string | null;
    date?: string | null;
    amount?: number | null;
    paymentMethod?: string | null;
    paymentReference?: string | null;
    reference?: string | null;
    description?: string | null;
    isIssued?: boolean;
    isApproved?: boolean;
    parentReceiptIssued?: boolean;
    [key: string]: unknown;
}

export interface StudentPaymentMonthInfo {
    payment: string;
    nameAm?: string;
    expectedAmount: number;
    paidAmount: number;
    approvedAmount?: number;
    left: number;
    commissioned?: boolean;
    commissionAmount?: number;
    status: 'PAID' | 'UNPAID' | 'PARTIAL' | string;
    transactions?: StudentPaymentDetailItem[];
}

export interface StudentPaymentRecord {
    personCode?: string | null;
    studentCode?: string | null;
    code?: string | null;
    id?: string | number | null;
    fullName?: string | null;
    studentName?: string | null;
    name?: string | null;
    firstName?: string | null;
    middleName?: string | null;
    lastName?: string | null;
    grade?: string | null;
    class?: string | null;
    studentClass?: string | null;
    gradeLevel?: string | null;
    section?: string | null;
    studentSection?: string | null;
    month?: string | null;
    period?: string | null;
    vehicleCode?: string | null;
    vehicleName?: string | null;
    vehicleTarga?: string | null;
    vehicle?: string | null;
    monthlyPrice?: number | null;
    paymentStatus?: string | null;
    totalExpected?: number | null;
    totalPaid?: number | null;
    totalApproved?: number | null;
    totalLeft?: number | null;
    netBalance?: number | null;
    grandTotal?: number | null;
    totalAmount?: number | null;
    expectedAmount?: number | null;
    fee?: number | null;
    paidAmount?: number | null;
    payedAmount?: number | null;
    remainingAmount?: number | null;
    balance?: number | null;
    voucherCode?: string | null;
    IssuedDate?: string | null;
    paymentMethod?: string | null;
    paymentReference?: string | null;
    paymentInfo?: StudentPaymentMonthInfo[];
    details?: StudentPaymentDetailItem[];
    transactions?: StudentPaymentDetailItem[];
    payment_info?: StudentPaymentDetailItem[];
    payments?: StudentPaymentDetailItem[];
    items?: StudentPaymentDetailItem[];
    lineItems?: StudentPaymentDetailItem[];
    [key: string]: unknown;
}

export interface StudentPaymentSummary {
    totalStudents?: number;
    totalExpected?: number;
    totalPaid?: number;
    totalApproved?: number;
    totalLeft?: number;
    netBalance?: number;
    vehicleNetAmount?: number;
    totalExpectedByVehicle?: number;
}

export interface StudentPaymentApiResponse {
    summary?: StudentPaymentSummary;
    data?: StudentPaymentRecord[];
    [key: string]: unknown;
}

export async function getStudentPaymentReport(
    params: StudentPaymentQueryParams
): Promise<unknown> {
    const {
        month,
        period,
        startDate,
        endDate,
        startDateTime,
        endDateTime,
        student,
        searchText,
        studentCode,
        grade,
        section,
        vehicleCode,
        paymentStatus,
        detail = true,
    } = params;

    let url = `${BASE_URL}voucher/report/person/payment?detail=${Boolean(detail)}`;

    const selectedMonth = month || period;
    if (selectedMonth && selectedMonth !== 'ALL') {
        url += `&month=${encodeURIComponent(selectedMonth)}&period=${encodeURIComponent(selectedMonth)}`;
    }

    const effectiveStartDate = startDate || startDateTime;
    if (effectiveStartDate) {
        url += `&startDate=${effectiveStartDate}&startDateTime=${effectiveStartDate}`;
    }

    const effectiveEndDate = endDate || endDateTime;
    if (effectiveEndDate) {
        url += `&endDate=${effectiveEndDate}&endDateTime=${effectiveEndDate}`;
    }

    const studentQuery = student || searchText || studentCode;
    if (studentQuery && String(studentQuery).trim()) {
        const trimmed = String(studentQuery).trim();
        url += `&student=${encodeURIComponent(trimmed)}&searchText=${encodeURIComponent(trimmed)}&studentCode=${encodeURIComponent(trimmed)}`;
    }

    if (grade && String(grade).trim() && grade !== 'ALL') {
        const trimmed = String(grade).trim();
        url += `&grade=${encodeURIComponent(trimmed)}&class=${encodeURIComponent(trimmed)}`;
    }

    if (section && String(section).trim() && section !== 'ALL') {
        const trimmed = String(section).trim();
        url += `&section=${encodeURIComponent(trimmed)}`;
    }

    if (vehicleCode && String(vehicleCode).trim() && vehicleCode !== 'ALL') {
        const trimmed = String(vehicleCode).trim();
        url += `&vehicleCode=${encodeURIComponent(trimmed)}&vehicle=${encodeURIComponent(trimmed)}`;
    }

    if (paymentStatus && paymentStatus !== 'ALL') {
        url += `&paymentStatus=${encodeURIComponent(paymentStatus)}`;
    }

    console.log('[getStudentPaymentReport] Request URL:', url);
    try {
        const { data } = await axios.get(url, { withCredentials: true });
        console.log('[getStudentPaymentReport] Response data:', data);
        return data;
    } catch (error: any) {
        console.error('[getStudentPaymentReport] Error fetching:', url, error);
        throw new Error(
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            error?.message ||
            'Failed to fetch student payment report'
        );
    }
}

export default getStudentPaymentReport;

