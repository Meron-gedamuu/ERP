import getConfiguration from '../api/common/getConfigurationSetting';
import getConsigneesForDocumentBrowser from '../api/consignees/getConsigneesForDocumentBrowser';
import getUserDetail from '../api/User/getUserDetail';

interface RoutePermissionRule {
  path: string;
  aliases: string[];
  requiredAccess?: string[];
  requiresDocumentDef?: string;
}

const STATIC_ROUTE_RULES: RoutePermissionRule[] = [
  { path: '/', aliases: ['dashboard', '/'] },
  { path: '/uom', aliases: ['uom'] },
  { path: '/items', aliases: ['items', 'item'], requiredAccess: ['Item General Tab'] },
  { path: '/items/category', aliases: ['item category', 'items category'], requiredAccess: ['Item Category'] },
  { path: '/sets', aliases: ['sets'], requiredAccess: ['Item Category'] },
  { path: '/set/category', aliases: ['set category'] },
  { path: '/properties', aliases: ['properties', 'property'], requiredAccess: ['Property Access'] },
  { path: '/properties/category', aliases: ['property category'], requiredAccess: ['Property Category'] },
  { path: '/products', aliases: ['products', 'product'], requiredAccess: ['Product General Tab'] },
  { path: '/products/category', aliases: ['product category', 'products category'], requiredAccess: ['Product Category'] },
  { path: '/device/rms', aliases: ['rms device', 'rms'], requiredAccess: ['RMS Device'] },
  { path: '/device/order-printer', aliases: ['order printer'], requiredAccess: ['Order Printer'] },
  { path: '/device/kds', aliases: ['kds'] },
  { path: '/device/attendance-machine', aliases: ['attendance machine'], requiredAccess: ['Attendance Machine'] },
  { path: '/restaurant/tables', aliases: ['table management', 'tables'], requiredAccess: ['Table Management'] },
  { path: '/reswaiters', aliases: ['waiter management', 'waiters'] },
  { path: '/hr/hrItems', aliases: ['hr items'], requiredAccess: ['Hr Items'] },
  { path: '/hr/session', aliases: ['session', 'hr session'], requiredAccess: ['Session'] },
  { path: '/hr/shift', aliases: ['shift', 'hr shift'], requiredAccess: ['Shift'] },
  { path: '/hr/hrRules', aliases: ['hr rules'], requiredAccess: ['Hr Rules'] },
  { path: '/hr/attendance/attendanceLog', aliases: ['attendance log'], requiredAccess: ['Attendance Log'] },
  {
    path: '/hr/attendance/attendanceAnalysis',
    aliases: ['analysis detail', 'attendance analysis'],
    requiredAccess: ['Attendance Analysis Summary'],
  },
  {
    path: '/hr/attendance/attendanceAnalysisSummary',
    aliases: ['analysis summary', 'attendance analysis summary'],
    requiredAccess: ['Attendance Analysis Detail'],
  },
  { path: '/hr/attendance/ot/mgmt', aliases: ['ot managment', 'ot management'] },
  { path: '/hr/attendance/ot/report', aliases: ['ot report'] },
  { path: '/suppliers', aliases: ['suppliers', 'supplier'], requiredAccess: ['Supplier General Tab'] },
  { path: '/customers', aliases: ['customers', 'customer'], requiredAccess: ['Customer General Tab'] },
  { path: '/employees', aliases: ['employees', 'employee'], requiredAccess: ['Employee General Tab'] },
  { path: '/tenants', aliases: ['tenants', 'tenant'], requiredAccess: ['Tenant Access'] },
  { path: '/weightBridge', aliases: ['weigh bridge', 'weight bridge', 'weighbridge'], requiredAccess: ['Weigh Bridge'] },
  { path: '/orders', aliases: ['orders', 'order'], requiresDocumentDef: '102' },
  {
    path: '/reports',
    aliases: ['reports', 'report'],
    requiredAccess: ['Stock Management Report', 'Voucher Report'],
  },
  { path: '/count', aliases: ['inventory count', 'count'], requiredAccess: ['Item Stock Balance Tab'] },
  { path: '/schedule', aliases: ['production schedule', 'schedule'], requiredAccess: ['Service General Tab'] },
  { path: '/stores', aliases: ['stores', 'store'] },
  { path: '/settings', aliases: ['settings', 'setting'] },
  { path: '/accountSettings', aliases: ['account settings', 'account'] },
];

function safeParseArray(key: string): any[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function hasAccessPermission(requiredAccess: string[] | undefined, accessList: any[]): boolean {
  if (!requiredAccess || requiredAccess.length === 0) return true;
  return requiredAccess.some((desc) =>
    accessList.some((acc: any) => acc?.description === desc)
  );
}

function buildDocumentViewUrl(doc: any): string {
  if (String(doc?.voucherDefinition) === '102') {
    return '/orders';
  }
  const slug = String(doc?.name || '').trim().replace(/\s+/g, '-');
  const defaultCriteria = String(doc?.voucherDefinition) === '103' ? 'showall' : 'daily';
  const dateCriteria = doc?.documentFilterCriteria?.toLowerCase() || defaultCriteria;
  const type = doc?.isLineitem ? 'L' : 'NL';
  return `/document/${slug}/view?dateCriteria=${dateCriteria}&type=${type}`;
}

function normalizeLabel(value: string): string {
  return value.trim().toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ');
}

/**
 * Maps a Landing Page configuration `currentValue` (either a route path or a display name)
 * to an accessible frontend route, preserving user permissions from localStorage.
 * Returns '/' when no valid/accessible route matches.
 */
export function resolveLandingPageRoute(currentValue: unknown): string {
  if (typeof currentValue !== 'string') return '/';
  const rawTrimmed = currentValue.trim();
  if (!rawTrimmed || rawTrimmed === '/') return '/';

  let trimmed = rawTrimmed;
  if (/^https?:\/\//i.test(rawTrimmed)) {
    try {
      const parsedUrl = new URL(rawTrimmed);
      trimmed = `${parsedUrl.pathname || '/'}${parsedUrl.search || ''}`;
    } catch {
      return '/';
    }
  }
  if (!trimmed || trimmed === '/') return '/';

  const accessList = safeParseArray('access');
  const userDocuments = safeParseArray('userDocuments');

  // 1. Direct route path handling (e.g. "/orders", "/items", "/document/Sales-Invoice/view?...")
  if (trimmed.startsWith('/')) {
    const [rawPathname, rawSearch] = trimmed.split('?');
    const pathname = rawPathname.replace(/\/+$/, '') || '/';
    const searchSuffix = rawSearch ? `?${rawSearch}` : '';

    // Check document browser routes: /document/:title/view
    const docViewMatch = pathname.match(/^\/document\/([^/]+)\/view$/i);
    if (docViewMatch) {
      const targetSlug = decodeURIComponent(docViewMatch[1]).toLowerCase();
      const matchedDoc = userDocuments.find(
        (doc: any) => String(doc?.name || '').trim().replace(/\s+/g, '-').toLowerCase() === targetSlug
      );
      if (!matchedDoc) return '/';
      return searchSuffix ? `${pathname}${searchSuffix}` : buildDocumentViewUrl(matchedDoc);
    }

    // Check document create/edit/reference routes: /document/:docTitle/...
    const docActionMatch = pathname.match(/^\/document\/([^/]+)\//i);
    if (docActionMatch) {
      const targetSlug = decodeURIComponent(docActionMatch[1]).toLowerCase();
      const matchedDoc = userDocuments.find(
        (doc: any) => String(doc?.name || '').trim().replace(/\s+/g, '-').toLowerCase() === targetSlug
      );
      return matchedDoc ? `${pathname}${searchSuffix}` : '/';
    }

    // Check static route rules
    const matchedStatic = STATIC_ROUTE_RULES.find(
      (rule) => rule.path.toLowerCase() === pathname.toLowerCase()
    );
    if (matchedStatic) {
      if (matchedStatic.requiresDocumentDef) {
        const hasDoc = userDocuments.some(
          (doc: any) => String(doc?.voucherDefinition) === matchedStatic.requiresDocumentDef
        );
        return hasDoc ? `${matchedStatic.path}${searchSuffix}` : '/';
      }
      if (!hasAccessPermission(matchedStatic.requiredAccess, accessList)) {
        return '/';
      }
      return `${matchedStatic.path}${searchSuffix}`;
    }

    // Allow nested known routes like /reports/:reportType if user has report access
    if (pathname.toLowerCase().startsWith('/reports/')) {
      const requiredReportAccess =
        pathname.toLowerCase() === '/reports/studentpaymentreport'
          ? ['Student Payment Report', 'Stock Management Report', 'Voucher Report']
          : ['Stock Management Report', 'Voucher Report'];
      const hasReportAccess = hasAccessPermission(requiredReportAccess, accessList);
      return hasReportAccess ? `${pathname}${searchSuffix}` : '/';
    }

    return '/';
  }

  // 2. Display name / module name / document name handling
  const normalized = normalizeLabel(trimmed);

  const matchedStaticByName = STATIC_ROUTE_RULES.find((rule) =>
    rule.aliases.some((alias) => normalizeLabel(alias) === normalized)
  );
  if (matchedStaticByName) {
    if (matchedStaticByName.requiresDocumentDef) {
      const hasDoc = userDocuments.some(
        (doc: any) => String(doc?.voucherDefinition) === matchedStaticByName.requiresDocumentDef
      );
      return hasDoc ? matchedStaticByName.path : '/';
    }
    if (!hasAccessPermission(matchedStaticByName.requiredAccess, accessList)) {
      return '/';
    }
    return matchedStaticByName.path;
  }

  // Match against user's permitted documents by name
  const matchedDocByName = userDocuments.find(
    (doc: any) => normalizeLabel(String(doc?.name || '')) === normalized
  );
  if (matchedDocByName) {
    return buildDocumentViewUrl(matchedDocByName);
  }

  return '/';
}

async function fetchLandingPageValueForReference(reference?: string | null): Promise<string | null> {
  if (!reference) return null;
  try {
    const data = await getConfiguration({
      reference: String(reference),
      attribute: 'Landing Page',
    });
    const configList = Array.isArray(data)
      ? data
      : Array.isArray(data?.configuration)
        ? data.configuration
        : data && typeof data === 'object' && data?.attribute === 'Landing Page'
          ? [data]
          : [];
    if (configList.length > 0) {
      const entry =
        configList.find(
          (item: any) =>
            item?.attribute === 'Landing Page' &&
            (!item?.reference || String(item.reference) === String(reference))
        ) ??
        configList.find((item: any) => item?.attribute === 'Landing Page') ??
        configList[0];
      const value = entry?.currentValue;
      if (typeof value === 'string' && value.trim().length > 0) {
        return value.trim();
      }
    }
  } catch {
    // Ignore errors for individual fallback scopes so auth/navigation never breaks
  }
  return null;
}

export interface LandingPageContext {
  userCode?: string | null;
  roleCode?: string | null;
  companyCode?: string | null;
}

/**
 * Fetches the configured `Landing Page` attribute (without `preference`)
 * checking user, role, and organization reference scopes in order,
 * and resolves it to an accessible frontend route.
 */
export async function getConfiguredLandingPage(context?: LandingPageContext): Promise<string> {
  const userCode = context?.userCode ?? localStorage.getItem('code');
  if (!userCode) return '/';

  // 1. User-level reference
  const userLanding = await fetchLandingPageValueForReference(userCode);
  if (userLanding) {
    return resolveLandingPageRoute(userLanding);
  }

  // 2. Role-level reference
  let roleCode = context?.roleCode ?? null;
  if (!roleCode) {
    try {
      const detail = await getUserDetail({ userCode });
      const userObj = Array.isArray(detail) ? detail[0] : detail;
      const rawRole = userObj?.role;
      roleCode = typeof rawRole === 'string' ? rawRole : rawRole?.code ?? null;
    } catch {
      roleCode = null;
    }
  }
  const roleLanding = await fetchLandingPageValueForReference(roleCode);
  if (roleLanding) {
    return resolveLandingPageRoute(roleLanding);
  }

  // 3. Organization/company-level reference
  let companyCode = context?.companyCode ?? null;
  if (!companyCode) {
    try {
      const companyInfo = await getConsigneesForDocumentBrowser({ gslType: 0 });
      const companyObj = Array.isArray(companyInfo) ? companyInfo[0] : companyInfo;
      companyCode = companyObj?.code ?? null;
    } catch {
      companyCode = null;
    }
  }
  const companyLanding = await fetchLandingPageValueForReference(companyCode);
  if (companyLanding) {
    return resolveLandingPageRoute(companyLanding);
  }

  return '/';
}
