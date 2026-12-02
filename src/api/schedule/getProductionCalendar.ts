import axios from '../axios';

const PRODUCTION_CALENDAR_BASE_URL = 'http://153.92.209.128:5004/api/';

export interface ProductionCalendarDateExtension {
  date?: string | null;
  dateExtensionDefinitionCode?: string | null;
  definitionCode?: string | null;
  code?: string | null;
  type?: string | null;
  description?: string | null;
  [key: string]: unknown;
}

export interface ProductionCalendarLineItem {
  code?: string | null;
  articleName?: string | null;
  quantity?: number | null;
  color?: string | null;
  uomDescription?: string | null;
  [key: string]: unknown;
}

export interface ProductionCalendarVoucher {
  voucherCode?: string | null;
  objectStateDescription?: string | null;
  lineItems?: ProductionCalendarLineItem[] | null;
  dateExtension?: ProductionCalendarDateExtension[] | null;
  [key: string]: unknown;
}

export interface ProductionCalendarParams {
  branch: string;
  startDate: string;
  endDate: string;
}

/**
 * Fetches production calendar vouchers for a branch and date range.
 * Endpoint: GET /api/schedule/production-calander
 * Returns a top-level array of vouchers.
 */
export async function getProductionCalendar(
  params: ProductionCalendarParams
): Promise<ProductionCalendarVoucher[]> {
  const { branch, startDate, endDate } = params;

  try {
    const response = await axios.get<ProductionCalendarVoucher[]>(
      `${PRODUCTION_CALENDAR_BASE_URL}schedule/production-calander`,
      {
        params: {
          branch,
          startDate,
          endDate,
        },
      }
    );

    if (!Array.isArray(response.data)) {
      throw new Error('Unexpected response format from production calendar endpoint.');
    }

    return response.data;
  } catch (error: any) {
    const status = error?.response?.status;
    const serverMessage =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      error?.message;

    if (status === 404) {
      throw new Error(
        serverMessage
          ? `Production calendar endpoint not found (404): ${serverMessage}`
          : 'Production calendar endpoint not found (404).'
      );
    }

    throw new Error(serverMessage || 'Failed to fetch production calendar.');
  }
}

export default getProductionCalendar;
