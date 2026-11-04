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
    paymentStatus?: PaymentStatusFilter | string;
    detail?: boolean;
    student?: string;
    studentCode?: string;
    grade?: string;
    section?: string;
}

export interface VehicleCommissionTransaction {
    documentCode: string;
    date?: string | null;
    amount?: number | null;
    paymentMethod?: string | null;
    reference?: string | null;
    isIssued?: boolean;
    isApproved?: boolean;
    parentPaymentCode?: string | null;
    parentReceiptCode?: string | null;
    parentReceiptIssued?: boolean;
    voucherDefinition?: number | string | null;
    voucherDefinitionCode?: number | string | null;
    [key: string]: unknown;
}

export interface VehicleCommissionMonthInfo {
    payment: string;
    nameAm?: string;
    expectedAmount: number;
    paidAmount: number;
    approvedAmount?: number;
    left: number;
    commissioned?: boolean;
    commissionAmount?: number;
    status: 'PAID' | 'UNPAID' | 'PARTIAL' | string;
    transactions?: VehicleCommissionTransaction[];
}

export interface VehicleCommissionRecord {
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
    section?: string | null;
    studentSection?: string | null;
    month?: string | null;
    period?: string | null;
    vehicleCode?: string | null;
    vehicleName?: string | null;
    vehicleTarga?: string | null;
    vehicle?: string | null;
    driverName?: string | null;
    distanceKm?: number | null;
    monthlyPrice?: number | null;
    paymentStatus?: string | null;
    totalExpected?: number | null;
    totalPaid?: number | null;
    totalApproved?: number | null;
    totalLeft?: number | null;
    netBalance?: number | null;
    commissionAmount?: number | null;
    totalCommission?: number | null;
    paymentInfo?: VehicleCommissionMonthInfo[];
    [key: string]: unknown;
}

export interface VehicleCommissionSummary {
    totalStudents?: number;
    totalExpected?: number;
    totalPaid?: number;
    totalApproved?: number;
    totalLeft?: number;
    netBalance?: number;
    totalCommission?: number;
    totalVehicles?: number;
    commissionedMonths?: number;
}

export interface VehicleCommissionResponse {
    summary?: VehicleCommissionSummary;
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
 * Predefined list of known school vehicles.
 * Any additional vehicles returned by the backend are automatically merged and deduplicated.
 */
export const DEFAULT_VEHICLES: VehicleOption[] = [
    {
        code: 'ART-VEH-001',
        name: 'School Bus #1 (Toyota Coaster)',
        targa: '3-A99887',
        driver: 'Driver #1',
    },
    {
        code: 'CAR-001',
        name: 'ORO-3-18491 - Abera Tadese Dejene',
        targa: 'ORO-3-18491',
        driver: 'Abera Tadese',
    },
    {
        code: 'CAR-058',
        name: 'ORO-3-15737 - Semaw Bekele',
        targa: 'ORO-3-15737',
        driver: 'Semaw Bekele',
    },
];

/**
 * Fetches the Vehicle Commission Report from the backend API.
 * Endpoint: `GET /api/voucher/report/person/payment`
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
        paymentStatus,
        detail = true,
        student,
        studentCode,
        grade,
        section,
    } = params;

    let url = `${BASE_URL}voucher/report/person/payment?detail=${Boolean(detail)}`;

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

    const sCode = studentCode || student;
    if (sCode && String(sCode).trim()) {
        const trimmedStudent = String(sCode).trim();
        url += `&studentCode=${encodeURIComponent(trimmedStudent)}&student=${encodeURIComponent(trimmedStudent)}`;
    }

    if (grade && String(grade).trim()) {
        url += `&grade=${encodeURIComponent(String(grade).trim())}`;
    }

    if (section && String(section).trim()) {
        url += `&section=${encodeURIComponent(String(section).trim())}`;
    }

    try {
        const { data } = await axios.get(url);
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

