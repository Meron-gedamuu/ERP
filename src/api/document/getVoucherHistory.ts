import axios from '../axios';
import BASE_URL from '../apiConfig';

export interface UnifiedVoucherChangeField<T = any> {
  old: T;
  new: T;
  variance?: number;
}

export interface UnifiedVoucherHeaderChanges {
  objectState?: {
    old: string;
    new: string;
    oldDescription: string;
    newDescription: string;
  };
  consignee?: {
    old: string;
    new: string;
    oldName?: string;
    newName?: string;
    role?: 'CUSTOMER' | 'VENDOR' | 'CARRIER';
  };
  sourceStore?: {
    old: string;
    new: string;
    oldName?: string;
    newName?: string;
  };
  destinationStore?: {
    old: string;
    new: string;
    oldName?: string;
    newName?: string;
  };
  issuedDate?: { old: string; new: string };
  dueDate?: { old: string | null; new: string | null };
  remark?: { old: string | null; new: string | null };
  documentNote?: { old: string | null; new: string | null };
  isVoid?: { old: boolean; new: boolean; reason?: string };
}

export interface UnifiedVoucherMetrics {
  currency: string;
  subTotal: { old: number; new: number; variance: number };
  discountAmount?: { old: number; new: number; variance: number };
  taxTotal: { old: number; new: number; variance: number };
  grandTotal: { old: number; new: number; variance: number };
}

export interface UnifiedVoucherLineItemSnapshot {
  lineCode?: string;
  articleCode: string;
  articleName: string;
  quantity: number;
  uom: string;
  unitPrice?: number;
  lineAmount?: number;
  remark?: string;
}

export interface UnifiedVoucherLines {
  added: UnifiedVoucherLineItemSnapshot[];
  removed: UnifiedVoucherLineItemSnapshot[];
  modified: Array<{
    lineCode?: string;
    articleCode: string;
    articleName: string;
    changes: Record<string, UnifiedVoucherChangeField>;
  }>;
}

export interface UnifiedVoucherTerms {
  added: Array<{
    code?: string;
    termCode: string;
    termName: string;
    value: string;
    remark?: string | null;
  }>;
  removed: Array<{
    code?: string;
    termCode: string;
    termName: string;
    value: string;
    remark?: string | null;
  }>;
  modified: Array<{
    code?: string;
    termCode: string;
    termName: string;
    changes: {
      value?: { old: string; new: string };
      remark?: { old: string | null; new: string | null };
    };
  }>;
}

export interface UnifiedVoucherPayments {
  added: Array<{
    code?: string;
    paymentMethod: string;
    paymentMethodName: string;
    amount: number;
    depositRef?: string | null;
    remark?: string | null;
  }>;
  removed: Array<{
    code?: string;
    paymentMethod: string;
    paymentMethodName: string;
    amount: number;
    depositRef?: string | null;
    remark?: string | null;
  }>;
  modified: Array<{
    code?: string;
    paymentMethod: string;
    paymentMethodName: string;
    changes: {
      amount?: { old: number; new: number; variance: number };
      depositRef?: { old: string | null; new: string | null };
    };
  }>;
}

export interface UnifiedVoucherTaxes {
  added: Array<{
    taxType: number | string;
    taxName: string;
    taxableAmount: number;
    taxAmount: number;
  }>;
  removed: Array<{
    taxType: number | string;
    taxName: string;
    taxableAmount: number;
    taxAmount: number;
  }>;
  modified: Array<{
    taxType: number | string;
    taxName: string;
    changes: {
      taxableAmount?: { old: number; new: number; variance: number };
      taxAmount?: { old: number; new: number; variance: number };
    };
  }>;
}

export interface UnifiedVoucherExtensions {
  customFields?: {
    added: Array<{
      code?: string;
      extensionCode: string;
      extensionName: string;
      value: string;
      remark?: string | null;
    }>;
    removed: Array<{
      code?: string;
      extensionCode: string;
      extensionName: string;
      value: string;
    }>;
    modified: Array<{
      code?: string;
      extensionCode: string;
      extensionName: string;
      changes: Record<string, UnifiedVoucherChangeField>;
    }>;
  };
}

export interface UnifiedVoucherPayload {
  header: UnifiedVoucherHeaderChanges;
  metrics?: UnifiedVoucherMetrics;
  lines: UnifiedVoucherLines;
  terms?: UnifiedVoucherTerms;
  payments?: UnifiedVoucherPayments;
  taxes?: UnifiedVoucherTaxes;
  extensions?: UnifiedVoucherExtensions;
}

export interface UnifiedVoucherEnvelope {
  schemaVersion: '2.0';
  category: 'VOUCHER';
  action: 'UPDATE' | 'STATUS_CHANGE' | 'VOID';
  summary: string;
  metadata: {
    entityCode: string;
    entityType: 'VOUCHER';
    voucherDefinition: string;
    voucherDefinitionName: string;
    branch: string;
    branchName: string;
    userCode: string;
    userName: string;
    timestamp: string;
  };
  data: UnifiedVoucherPayload;
}

export interface VoucherHistoryEntry extends Partial<Omit<UnifiedVoucherEnvelope, 'action'>> {
  id?: string;
  code?: string;
  action?: UnifiedVoucherEnvelope['action'] | string;
  summary?: string;
  description?: string;
  remark?: string;
  timestamp?: string;
  createdAt?: string;
  startTimStamp?: string;
  userCode?: string;
  userName?: string;
  user_name?: string;
  user?: string;
  branch?: string;
  branchName?: string;
  organizationUnitDefnDesc?: string;
  changes?: {
    headerChanges?: Record<string, Record<string, unknown>>;
    lineItemChanges?: UnifiedVoucherLines;
    [key: string]: unknown;
  };
}

export interface VoucherHistoryResponse {
  items: VoucherHistoryEntry[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

async function getVoucherHistory(
  documentCode: string,
  page = 1,
  limit = 20
): Promise<VoucherHistoryResponse> {
  try {
    const { data } = await axios.get(
      `${BASE_URL}voucher/history/${encodeURIComponent(documentCode)}?page=${page}&limit=${limit}`
    );

    if (Array.isArray(data)) {
      return {
        items: data,
        total: data.length,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(data.length / limit)),
      };
    }

    const payload = data?.data && !Array.isArray(data.data) ? data.data : data;

    const items: VoucherHistoryEntry[] = Array.isArray(data?.data?.history)
      ? data.data.history
      : Array.isArray(data?.data?.items)
        ? data.data.items
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.history)
            ? data.history
            : Array.isArray(data?.items)
              ? data.items
              : [];

    const meta = payload?.meta ?? data?.meta;
    const total = Number(
      meta?.total ??
        payload?.total ??
        payload?.totalCount ??
        payload?.pagination?.total ??
        data?.total ??
        data?.totalCount ??
        data?.pagination?.total ??
        items.length
    );
    const resolvedPage = Number(
      meta?.page ?? payload?.page ?? payload?.pagination?.page ?? data?.page ?? data?.pagination?.page ?? page
    );
    const resolvedLimit = Number(
      meta?.limit ?? payload?.limit ?? payload?.pagination?.limit ?? data?.limit ?? data?.pagination?.limit ?? limit
    );
    const totalPages = Number(
      meta?.totalPages ??
        payload?.totalPages ??
        payload?.pagination?.totalPages ??
        data?.totalPages ??
        data?.pagination?.totalPages ??
        Math.max(1, Math.ceil(total / Math.max(1, resolvedLimit)))
    );

    return {
      items,
      total,
      page: resolvedPage,
      limit: resolvedLimit,
      totalPages,
    };
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error?.message || 'Failed to load voucher history');
  }
}

export default getVoucherHistory;
