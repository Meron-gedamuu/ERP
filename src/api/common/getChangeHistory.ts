import axios from '../axios';
import BASE_URL from '../apiConfig';

export type HistoryCategory = 'VOUCHER' | 'ORGANIZATION' | 'PERSON' | 'ARTICLE';

export interface ScalarChange<T = string | number | boolean | null> {
  old: T;
  new: T;
  oldDescription?: string | null;
  newDescription?: string | null;
  oldName?: string | null;
  newName?: string | null;
  variance?: number | null;
}

export interface NumericVarianceChange {
  old: number | null;
  new: number | null;
  variance?: number | null;
}

export interface UnifiedOrganizationPayload {
  organizationCode: string;
  profile?: {
    tradeName?: ScalarChange<string | null>;
    brandName?: ScalarChange<string | null>;
    businessType?: ScalarChange<string | null>;
    type?: ScalarChange<number | null>;
    preference?: ScalarChange<string | null>;
    isActive?: ScalarChange<boolean | null>;
    remark?: ScalarChange<string | null>;
    tin?: ScalarChange<string | null>;
    tax?: ScalarChange<number | null>;
    objectState?: ScalarChange<string | null>;
  };
  creditLimit?: {
    value?: NumericVarianceChange;
    limitFactor?: ScalarChange<string | null>;
    remark?: ScalarChange<string | null>;
  };
  addresses?: {
    added: Array<{
      preference: string;
      preferenceName: string;
      value: string;
      remark?: string | null;
    }>;
    removed: Array<{
      preference: string;
      preferenceName: string;
      value: string;
      remark?: string | null;
    }>;
    modified: Array<{
      preference: string;
      preferenceName: string;
      changes: {
        value?: ScalarChange<string>;
        remark?: ScalarChange<string | null>;
      };
    }>;
  };
  relations?: {
    added: Array<{
      relationType: string;
      relationTypeName: string;
      targetCode: string;
      targetName: string;
      relationLevel?: string | null;
    }>;
    removed: Array<{
      relationType: string;
      relationTypeName: string;
      targetCode: string;
      targetName: string;
      relationLevel?: string | null;
    }>;
    modified: Array<{
      targetCode: string;
      targetName: string;
      changes: {
        relationType?: ScalarChange<string>;
        relationLevel?: ScalarChange<string | null>;
      };
    }>;
  };
}

export interface UnifiedPersonPayload {
  personCode: string;
  profile?: {
    firstName?: ScalarChange<string | null>;
    middleName?: ScalarChange<string | null>;
    lastName?: ScalarChange<string | null>;
    title?: ScalarChange<string | null>;
    gender?: ScalarChange<string | null>;
    maritalStatus?: ScalarChange<string | null>;
    DOB?: ScalarChange<string | null>;
    nationality?: ScalarChange<string | null>;
    religion?: ScalarChange<string | null>;
    preference?: ScalarChange<string | null>;
    type?: ScalarChange<number | null>;
    isActive?: ScalarChange<boolean | null>;
    department?: ScalarChange<string | null>;
  };
  userAccount?: {
    userCode?: string | null;
    username?: ScalarChange<string | null>;
    role?: ScalarChange<string | null>;
    isActive?: ScalarChange<boolean | null>;
    password?: {
      old: '******' | null;
      new: 'Set' | 'Updated';
    };
  };
  branches?: {
    added: Array<{
      code: string;
      name: string | null;
    }>;
    removed: Array<{
      code: string;
      name: string | null;
    }>;
  };
  objectStates?: {
    added: Array<{ code: string; name?: string | null }>;
    removed: Array<{ code: string; name?: string | null }>;
  };
  taxes?: {
    added: Array<{ tax: number; description?: string | null }>;
    removed: Array<{ tax: number; description?: string | null }>;
  };
  bankAccounts?: {
    added: Array<{
      bankCode: string | null;
      bankName?: string | null;
      accountNo: string;
      type?: string | null;
      typeName?: string | null;
      description?: string | null;
      remark?: string | null;
    }>;
    removed: Array<{
      bankCode: string | null;
      bankName?: string | null;
      accountNo: string;
      type?: string | null;
      typeName?: string | null;
      description?: string | null;
      remark?: string | null;
    }>;
    modified: Array<{
      accountNo: string;
      changes: {
        bankCode?: ScalarChange<string | null>;
        type?: ScalarChange<string | null>;
        description?: ScalarChange<string | null>;
        remark?: ScalarChange<string | null>;
      };
    }>;
  };
  identifications?: {
    added: Array<{
      type: string;
      typeName?: string | null;
      idNumber: string;
      expiryDate?: string | null;
    }>;
    removed: Array<{
      type: string;
      typeName?: string | null;
      idNumber: string;
      expiryDate?: string | null;
    }>;
    modified: Array<{
      type: string;
      typeName?: string | null;
      changes: {
        idNumber?: ScalarChange<string | null>;
        expiryDate?: ScalarChange<string | null>;
      };
    }>;
  };
  relations?: {
    added: Array<{
      relationType: string;
      relationTypeName?: string | null;
      targetCode: string;
      targetName?: string | null;
      relationLevel?: string | null;
    }>;
    removed: Array<{
      relationType: string;
      relationTypeName?: string | null;
      targetCode: string;
      targetName?: string | null;
      relationLevel?: string | null;
    }>;
    modified: Array<{
      relationType: string;
      targetCode: string;
      changes: {
        relationLevel?: ScalarChange<string | null>;
        remark?: ScalarChange<string | null>;
      };
    }>;
  };
  properties?: {
    added: Array<{ property: string; propertyName?: string | null; value: string }>;
    removed: Array<{ property: string; propertyName?: string | null; value: string }>;
    modified: Array<{
      property: string;
      propertyName?: string | null;
      changes: { value: ScalarChange<string | null> };
    }>;
  };
}

export interface UnifiedArticlePayload {
  articleCode: string;
  profile?: {
    name?: ScalarChange<string | null>;
    gslType?: ScalarChange<number | null>;
    preference?: ScalarChange<string | null>;
    uom?: ScalarChange<string | null>;
    color?: ScalarChange<string | null>;
    isActive?: ScalarChange<boolean | null>;
    remark?: ScalarChange<string | null>;
  };
  branches?: {
    added: Array<{ code: string; name: string | null }>;
    removed: Array<{ code: string; name: string | null }>;
  };
  taxes?: {
    added: Array<{ tax: number; description?: string | null }>;
    removed: Array<{ tax: number; description?: string | null }>;
  };
  objectStates?: {
    added: Array<{ code: string; name?: string | null }>;
    removed: Array<{ code: string; name?: string | null }>;
  };
  prices?: {
    added: Array<{
      branch: string | null;
      branchName?: string | null;
      currency: string;
      priceValue: number;
      isDefault?: boolean;
      priority?: number | null;
      description?: string | null;
      valueType?: string | null;
      remark?: string | null;
    }>;
    removed: Array<{
      branch: string | null;
      branchName?: string | null;
      currency: string;
      priceValue: number;
      isDefault?: boolean;
      priority?: number | null;
      description?: string | null;
      valueType?: string | null;
    }>;
    modified: Array<{
      branch: string | null;
      branchName?: string | null;
      currency: string;
      priority?: number | null;
      changes: {
        priceValue?: NumericVarianceChange;
        isDefault?: ScalarChange<boolean | null>;
        description?: ScalarChange<string | null>;
        valueType?: ScalarChange<string | null>;
        remark?: ScalarChange<string | null>;
      };
    }>;
  };
  conversions?: {
    added: Array<{
      fromUOM: string;
      fromUomName?: string | null;
      toUOM: string;
      toUomName?: string | null;
      fromQty: number;
      toQty: number;
      remark?: string | null;
    }>;
    removed: Array<{
      fromUOM: string;
      fromUomName?: string | null;
      toUOM: string;
      toUomName?: string | null;
      fromQty: number;
      toQty: number;
      remark?: string | null;
    }>;
    modified: Array<{
      fromUOM: string;
      fromUomName?: string | null;
      toUOM: string;
      toUomName?: string | null;
      changes: {
        fromQty?: ScalarChange<number | null>;
        toQty?: ScalarChange<number | null>;
        remark?: ScalarChange<string | null>;
      };
    }>;
  };
  formulations?: {
    added: Array<{
      code: string;
      description: string | null;
      plant?: string | null;
      plantName?: string | null;
      mixTime?: number | null;
      totalCost?: number | null;
      portion?: number | null;
      items?: Array<{
        article: string;
        articleName?: string | null;
        quantity: number;
        uom?: string | null;
        uomName?: string | null;
        unitCost?: number | null;
        totalCost?: number | null;
      }>;
    }>;
    removed: Array<{
      code: string;
      description: string | null;
      plant?: string | null;
      plantName?: string | null;
      mixTime?: number | null;
      totalCost?: number | null;
      portion?: number | null;
    }>;
    modified: Array<{
      code: string;
      description: string | null;
      changes: {
        description?: ScalarChange<string | null>;
        plant?: ScalarChange<string | null>;
        mixTime?: ScalarChange<number | null>;
        totalCost?: ScalarChange<number | null>;
        portion?: ScalarChange<number | null>;
        items?: {
          added: Array<{
            article: string;
            articleName?: string | null;
            quantity: number;
            uom?: string | null;
            uomName?: string | null;
            unitCost?: number | null;
            totalCost?: number | null;
          }>;
          removed: Array<{
            article: string;
            articleName?: string | null;
            quantity: number;
            uom?: string | null;
            uomName?: string | null;
          }>;
          modified: Array<{
            article: string;
            articleName?: string | null;
            changes: {
              quantity?: ScalarChange<number | null>;
              uom?: ScalarChange<string | null>;
              unitCost?: ScalarChange<number | null>;
              totalCost?: ScalarChange<number | null>;
            };
          }>;
        };
      };
    }>;
  };
  physicalDimensions?: {
    length?: ScalarChange<number | null>;
    width?: ScalarChange<number | null>;
    height?: ScalarChange<number | null>;
    weight?: ScalarChange<number | null>;
    area?: ScalarChange<number | null>;
    areaUnit?: ScalarChange<string | null>;
    unitPrice?: ScalarChange<number | null>;
    volume?: ScalarChange<number | null>;
    volumeUnit?: ScalarChange<string | null>;
  };
  replacements?: {
    added: Array<{ code: string; name?: string | null }>;
    removed: Array<{ code: string; name?: string | null }>;
  };
  stockLevels?: {
    added: Array<{
      store: string;
      storeName?: string | null;
      minLevel: number | null;
      maxLevel: number | null;
      leadTime?: number | null;
      economicOrderQty?: number | null;
    }>;
    removed: Array<{
      store: string;
      storeName?: string | null;
      minLevel: number | null;
      maxLevel: number | null;
    }>;
    modified: Array<{
      store: string;
      storeName?: string | null;
      changes: {
        minLevel?: ScalarChange<number | null>;
        maxLevel?: ScalarChange<number | null>;
        leadTime?: ScalarChange<number | null>;
        economicOrderQty?: ScalarChange<number | null>;
      };
    }>;
  };
  serialDefinitions?: {
    added: Array<{
      description: string | null;
      isMandantory?: boolean | null;
      remark?: string | null;
    }>;
    removed: Array<{
      description: string | null;
      isMandantory?: boolean | null;
    }>;
  };
  lifeTime?: {
    description?: ScalarChange<string | null>;
    factor?: ScalarChange<string | null>;
    value?: ScalarChange<number | null>;
    remark?: ScalarChange<string | null>;
  };
  packages?: {
    added: Array<{ itemCode: string; itemName?: string | null; quantity: number }>;
    removed: Array<{ itemCode: string; itemName?: string | null; quantity: number }>;
    modified: Array<{
      itemCode: string;
      itemName?: string | null;
      changes: { quantity: ScalarChange<number | null> };
    }>;
  };
  properties?: {
    added: Array<{ property: string; propertyName?: string | null; value: string }>;
    removed: Array<{ property: string; propertyName?: string | null; value: string }>;
    modified: Array<{
      property: string;
      propertyName?: string | null;
      changes: { value: ScalarChange<string | null> };
    }>;
  };
}

export interface HistoryMetadata {
  entityCode: string;
  entityType: HistoryCategory;
  branch: string | null;
  branchName: string | null;
  userCode: string | null;
  userName: string | null;
  timestamp: string;
  voucherDefinition?: string;
  voucherDefinitionName?: string;
  gslType?: number | null;
  gslTypeName?: string;
  personType?: number | null;
  personTypeName?: string;
}

export interface FormattedHistoryItem {
  id: number | string;
  code?: string;
  entityType: string;
  entityCode: string;
  action: 'CREATE' | 'CREATE_USER' | 'UPDATE' | 'PRICE_UPDATE' | 'STATUS_CHANGE' | 'VOID' | 'DELETE' | string;
  schemaVersion?: '2.0' | string;
  category?: HistoryCategory;
  metadata?: HistoryMetadata;
  data?: Record<string, any>;
  user?: {
    code: string | null;
    name: string;
  };
  userCode?: string | null;
  userName?: string | null;
  user_name?: string | null;
  branch?: string | null;
  branchName?: string | null;
  organizationUnitDefnDesc?: string | null;
  timestamp?: string;
  createdAt?: string;
  startTimStamp?: string;
  relativeTime?: string;
  summary?: string;
  description?: string;
  remark?: string;
  changes?: Record<string, any>;
}

export interface NormalizedHistoryResponse {
  entityType?: HistoryCategory;
  entityCode?: string;
  totalVersions?: number;
  items: FormattedHistoryItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type SingleEntityHistoryScope =
  | 'voucher'
  | 'article'
  | 'user'
  | 'organization'
  | 'customer'
  | 'supplier';

export type ListHistoryScope = 'all' | 'organization' | 'customer' | 'supplier';

export interface HistoryListFilters {
  entityType?: string;
  entityCode?: string;
  action?: string;
  userCode?: string;
  branch?: string;
  voucherDefinition?: string | number;
  gslType?: string | number;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

function normalizeHistoryResponse(raw: any, page = 1, limit = 20): NormalizedHistoryResponse {
  if (Array.isArray(raw)) {
    return {
      items: raw,
      total: raw.length,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(raw.length / Math.max(1, limit))),
    };
  }

  const payload = raw?.data && !Array.isArray(raw.data) ? raw.data : raw;

  const items: FormattedHistoryItem[] = Array.isArray(raw?.data?.history)
    ? raw.data.history
    : Array.isArray(raw?.data?.items)
      ? raw.data.items
      : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(raw?.history)
          ? raw.history
          : Array.isArray(raw?.items)
            ? raw.items
            : [];

  const meta = payload?.meta ?? raw?.meta ?? payload?.pagination ?? raw?.pagination;
  const total = Number(
    meta?.total ??
      payload?.total ??
      payload?.totalCount ??
      payload?.totalVersions ??
      raw?.total ??
      raw?.totalCount ??
      items.length
  );
  const resolvedPage = Number(meta?.page ?? payload?.page ?? raw?.page ?? page);
  const resolvedLimit = Number(meta?.limit ?? payload?.limit ?? raw?.limit ?? limit);
  const totalPages = Number(
    meta?.totalPages ??
      payload?.totalPages ??
      raw?.totalPages ??
      Math.max(1, Math.ceil(total / Math.max(1, resolvedLimit)))
  );

  return {
    entityType: payload?.entityType,
    entityCode: payload?.entityCode,
    totalVersions: payload?.totalVersions,
    items,
    total,
    page: resolvedPage,
    limit: resolvedLimit,
    totalPages,
  };
}

export async function getEntityHistory(
  scope: SingleEntityHistoryScope,
  code: string,
  page = 1,
  limit = 20
): Promise<NormalizedHistoryResponse> {
  try {
    const endpointMap: Record<SingleEntityHistoryScope, string> = {
      voucher: 'voucher/history',
      article: 'article/history',
      user: 'user/history',
      organization: 'organization/history',
      customer: 'organization/history',
      supplier: 'organization/history',
    };
    const { data } = await axios.get(
      `${BASE_URL}${endpointMap[scope]}/${encodeURIComponent(code)}?page=${page}&limit=${limit}`
    );
    return normalizeHistoryResponse(data, page, limit);
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error?.message || 'Failed to load change history');
  }
}

export async function getHistoryList(
  scope: ListHistoryScope,
  filters: HistoryListFilters = {}
): Promise<NormalizedHistoryResponse> {
  const { page = 1, limit = 20, ...rest } = filters;
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('limit', String(limit));

  Object.entries(rest).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      params.set(key, String(val));
    }
  });

  const endpointMap: Record<ListHistoryScope, string> = {
    all: 'history',
    organization: 'organization/history',
    customer: 'customer/history',
    supplier: 'supplier/history',
  };

  try {
    const { data } = await axios.get(`${BASE_URL}${endpointMap[scope]}?${params.toString()}`);
    return normalizeHistoryResponse(data, page, limit);
  } catch (error: any) {
    throw new Error(error?.response?.data?.message || error?.message || 'Failed to load change history');
  }
}
