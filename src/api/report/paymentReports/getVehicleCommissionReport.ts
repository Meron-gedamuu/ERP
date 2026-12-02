import axios from '../../axios';
import BASE_URL from '../../apiConfig';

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

export interface VehicleCommissionQueryParams {
    vehicleCode?: string;
    vehicle?: string;
    month?: EthiopianMonth | string;
    period?: EthiopianMonth | string;
    startDate?: string;
    endDate?: string;
    detail?: boolean;
    paymentStatus?: PaymentStatusFilter | string;
    searchText?: string;
    page?: number;
    limit?: number;
    [key: string]: unknown;
}

export interface VehicleCommissionTransaction {
    documentCode: string;
    voucherDefinition?: number | string | null;
    definitionName?: string | null;
    documentType?: string | null;
    studentCode?: string | null;
    studentName?: string | null;
    amount?: number | null;
    date?: string | null;
    isIssued?: boolean;
    isApproved?: boolean;
    parentReceiptCode?: string | null;
    parentReceiptIssued?: boolean;
    reference?: string | null;
    [key: string]: unknown;
}

export interface VehicleCommissionMonthInfo {
    month?: string;
    payment?: string;
    nameAm?: string;
    period?: string;
    totalExpectedCommissionAmount?: number;
    totalAmountPaidForVehicle?: number;
    approvedAmountPaidForVehicle?: number;
    commissionAmount?: number;
    approvedCommissionAmount?: number;
    totalAmount?: number;
    totalApprovedAmount?: number;
    studentCount?: number;
    paidStudentCount?: number;
    transactions?: VehicleCommissionTransaction[];
}

export interface VehicleCommissionRecord {
    vehicleCode: string;
    vehicleName: string;
    vehicleTarga?: string | null;
    driverName?: string | null;
    totalExpectedCommissionAmount?: number | null;
    schoolCommissionRate?: number | null;
    totalAmountPaidForVehicle?: number | null;
    approvedAmountPaidForVehicle?: number | null;
    commissionAmount?: number | null;
    totalCommissionAmount?: number | null;
    totalRemainingCommission?: number | null;
    approvedCommissionAmount?: number | null;
    totalApprovedCommissionAmount?: number | null;
    totalAmount?: number | null;
    totalApprovedAmount?: number | null;
    studentCount?: number | null;
    paidStudentCount?: number | null;
    paymentInfo?: VehicleCommissionMonthInfo[];
    transactions?: VehicleCommissionTransaction[];
    [key: string]: unknown;
}

export interface VehicleCommissionSummary {
    totalVehicles?: number;
    activeVehiclesWithTransactions?: number;
    totalStudents?: number;
    totalExpectedAmount?: number;
    totalExpectedCommissionAmount?: number;
    totalVehicleAmount?: number;
    totalApprovedVehicleAmount?: number;
    totalCommissionAmount?: number;
    totalApprovedCommissionAmount?: number;
    totalAmount?: number;
    totalApprovedAmount?: number;
    recordCount?: number;
    [key: string]: unknown;
}

export interface VehicleCommissionPagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}

export interface VehicleCommissionResponse {
    summary?: VehicleCommissionSummary;
    pagination?: VehicleCommissionPagination;
    data?: VehicleCommissionRecord[];
}

export interface VehicleOption {
    code: string;
    name: string;
    targa: string;
    driver?: string;
    studentCount?: number;
    [key: string]: unknown;
}

/**
 * Fetches the Vehicle Commission Report from the backend API.
 * Endpoint: `GET /api/voucher/report/transport/vehicle-commission`
 * Supports: `vehicleCode`, `month`/`period`, `startDate`, `endDate`, and `detail=true`
 * (including transactions for document definitions 342 and 343).
 */
export async function getVehicleCommissionReport(
    params: VehicleCommissionQueryParams = {}
): Promise<VehicleCommissionResponse> {
    const {
        vehicleCode,
        vehicle,
        month,
        period,
        startDate,
        endDate,
        detail = true,
        paymentStatus,
        page,
        limit,
    } = params;

    let url = `${BASE_URL}voucher/report/transport/vehicle-commission?detail=${Boolean(detail)}`;

    const vCode = vehicleCode || vehicle;
    if (vCode && String(vCode).trim() && vCode !== 'ALL') {
        const trimmed = String(vCode).trim();
        url += `&vehicleCode=${encodeURIComponent(trimmed)}&vehicle=${encodeURIComponent(trimmed)}`;
    }

    const m = month || period;
    if (m && m !== 'ALL') {
        const trimmedMonth = String(m).trim();
        url += `&month=${encodeURIComponent(trimmedMonth)}&period=${encodeURIComponent(trimmedMonth)}`;
    }

    if (startDate) {
        url += `&startDate=${encodeURIComponent(startDate)}`;
    }
    if (endDate) {
        url += `&endDate=${encodeURIComponent(endDate)}`;
    }

    if (paymentStatus && paymentStatus !== 'ALL') {
        url += `&paymentStatus=${encodeURIComponent(paymentStatus)}`;
    }

    if (page !== undefined) url += `&page=${page}`;
    if (limit !== undefined) url += `&limit=${limit}`;

    try {
        const { data } = await axios.get(url, { withCredentials: true });
        return data;
    } catch (error: unknown) {
        console.error('Error fetching vehicle commission report:', error);
        const axiosError = error as { response?: { data?: { message?: string; error?: string } }; message?: string };
        const msg =
            axiosError?.response?.data?.message ||
            axiosError?.response?.data?.error ||
            axiosError?.message ||
            'Failed to fetch vehicle commission report';
        throw new Error(msg);
    }
}

export default getVehicleCommissionReport;
export * from './payVehicleCommission';
