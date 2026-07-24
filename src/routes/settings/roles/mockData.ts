import type { PrivilegeSection, Role, RolePrivilegeMap } from './types';

// ── Mock Roles ─────────────────────────────────────────────────────────────────
export const MOCK_ROLES: Role[] = [
    { id: 'role-001', code: 'ADMIN', description: 'Administrator', isActive: true, userCount: 3 },
    { id: 'role-002', code: 'CASHIER', description: 'Cashier', isActive: true, userCount: 12 },
    { id: 'role-003', code: 'STORE_MGR', description: 'Store Manager', isActive: true, userCount: 5 },
    { id: 'role-004', code: 'AUDITOR', description: 'Auditor', isActive: true, userCount: 2 },
    { id: 'role-005', code: 'VIEWER', description: 'Read-Only Viewer', isActive: false, userCount: 0 },
    { id: 'role-006', code: 'PURCHASER', description: 'Purchasing Officer', isActive: true, userCount: 4 },
];

// ── Mock Privilege Sections ────────────────────────────────────────────────────
export const MOCK_PRIVILEGE_SECTIONS: PrivilegeSection[] = [
    {
        key: 'access',
        label: 'Access Privilege',
        categories: [
            {
                id: 'item',
                label: 'Item',
                items: [
                    { id: 'item.view', label: 'View', description: 'View item catalog and details' },
                    { id: 'item.formulation', label: 'Formulation', description: 'Access item formulation data' },
                    { id: 'item.value', label: 'Value', description: 'View item values and pricing' },
                    { id: 'item.create', label: 'Create', description: 'Create new inventory items' },
                    { id: 'item.edit', label: 'Edit', description: 'Modify existing items' },
                    { id: 'item.delete', label: 'Delete', description: 'Remove items from catalog' },
                ],
            },
            {
                id: 'sales',
                label: 'Sales',
                items: [
                    { id: 'sales.view', label: 'View', description: 'View sales transactions' },
                    { id: 'sales.create', label: 'Create', description: 'Create new sales orders' },
                    { id: 'sales.approve', label: 'Approve', description: 'Approve and finalize sales' },
                    { id: 'sales.void', label: 'Void', description: 'Void / reverse sales transactions' },
                    { id: 'sales.discount', label: 'Discount', description: 'Apply discounts to sales' },
                ],
            },
            {
                id: 'purchase',
                label: 'Purchase',
                items: [
                    { id: 'purchase.view', label: 'View', description: 'View purchase orders' },
                    { id: 'purchase.create', label: 'Create', description: 'Create purchase orders' },
                    { id: 'purchase.approve', label: 'Approve', description: 'Approve purchase orders' },
                    { id: 'purchase.receive', label: 'Receive', description: 'Receive goods from purchases' },
                    { id: 'purchase.void', label: 'Void', description: 'Void purchase transactions' },
                ],
            },
            {
                id: 'inventory',
                label: 'Inventory',
                items: [
                    { id: 'inv.view', label: 'View', description: 'View inventory levels' },
                    { id: 'inv.adjust', label: 'Adjust', description: 'Make inventory adjustments' },
                    { id: 'inv.transfer', label: 'Transfer', description: 'Transfer stock between locations' },
                    { id: 'inv.count', label: 'Count', description: 'Perform inventory counts' },
                ],
            },
            {
                id: 'consignees',
                label: 'Consignees',
                items: [
                    { id: 'csg.view', label: 'View', description: 'View customer/supplier records' },
                    { id: 'csg.create', label: 'Create', description: 'Add new consignees' },
                    { id: 'csg.edit', label: 'Edit', description: 'Edit consignee information' },
                    { id: 'csg.delete', label: 'Delete', description: 'Remove consignee records' },
                ],
            },
        ],
    },
    {
        key: 'activity',
        label: 'Activity Privilege',
        categories: [
            {
                id: 'workflow',
                label: 'Workflow',
                items: [
                    { id: 'wf.initiate', label: 'Initiate', description: 'Start a workflow process' },
                    { id: 'wf.approve', label: 'Approve', description: 'Approve workflow steps' },
                    { id: 'wf.reject', label: 'Reject', description: 'Reject and return workflow steps' },
                    { id: 'wf.cancel', label: 'Cancel', description: 'Cancel running workflows' },
                ],
            },
            {
                id: 'settings',
                label: 'Settings',
                items: [
                    { id: 'set.view', label: 'View Settings', description: 'Access system settings' },
                    { id: 'set.edit', label: 'Edit Settings', description: 'Modify system configuration' },
                    { id: 'set.roles', label: 'Manage Roles', description: 'Create and edit roles' },
                    { id: 'set.users', label: 'Manage Users', description: 'Create and manage user accounts' },
                ],
            },
            {
                id: 'documents',
                label: 'Documents',
                items: [
                    { id: 'doc.print', label: 'Print', description: 'Print documents and reports' },
                    { id: 'doc.export', label: 'Export', description: 'Export data to files' },
                    { id: 'doc.import', label: 'Import', description: 'Import data from files' },
                    { id: 'doc.attach', label: 'Attachments', description: 'Upload and manage attachments' },
                ],
            },
        ],
    },
    {
        key: 'report',
        label: 'Report Privilege',
        categories: [
            {
                id: 'financial',
                label: 'Financial Reports',
                items: [
                    { id: 'rpt.profit_loss', label: 'Profit & Loss', description: 'View P&L statements' },
                    { id: 'rpt.balance_sheet', label: 'Balance Sheet', description: 'View balance sheet' },
                    { id: 'rpt.cash_flow', label: 'Cash Flow', description: 'View cash flow reports' },
                    { id: 'rpt.tax', label: 'Tax Report', description: 'View tax summary reports' },
                ],
            },
            {
                id: 'operations',
                label: 'Operations Reports',
                items: [
                    { id: 'rpt.sales_summary', label: 'Sales Summary', description: 'View sales summary report' },
                    { id: 'rpt.stock_valuation', label: 'Stock Valuation', description: 'View stock value report' },
                    { id: 'rpt.purchase_summary', label: 'Purchase Summary', description: 'View purchasing reports' },
                    { id: 'rpt.inventory_aging', label: 'Inventory Aging', description: 'View aging inventory data' },
                ],
            },
            {
                id: 'audit',
                label: 'Audit & Logs',
                items: [
                    { id: 'rpt.audit_trail', label: 'Audit Trail', description: 'View full activity audit logs' },
                    { id: 'rpt.user_activity', label: 'User Activity', description: 'View per-user activity logs' },
                    { id: 'rpt.login_history', label: 'Login History', description: 'View user login records' },
                ],
            },
        ],
    },
];

// ── Default privileges per role (mock) ────────────────────────────────────────
function buildPrivState(grantedIds: string[]): Record<string, boolean> {
    const all: Record<string, boolean> = {};
    MOCK_PRIVILEGE_SECTIONS.forEach((s) =>
        s.categories.forEach((c) =>
            c.items.forEach((item) => {
                all[item.id] = grantedIds.includes(item.id);
            })
        )
    );
    return all;
}

export const MOCK_ROLE_PRIVILEGES: RolePrivilegeMap = {
    'role-001': buildPrivState([
        // admin gets everything
        ...MOCK_PRIVILEGE_SECTIONS.flatMap((s) =>
            s.categories.flatMap((c) => c.items.map((i) => i.id))
        ),
    ]),
    'role-002': buildPrivState([
        'item.view', 'sales.view', 'sales.create', 'doc.print', 'rpt.sales_summary',
    ]),
    'role-003': buildPrivState([
        'item.view', 'item.create', 'item.edit',
        'sales.view', 'sales.create', 'sales.approve', 'sales.discount',
        'purchase.view', 'purchase.approve',
        'inv.view', 'inv.adjust', 'inv.transfer', 'inv.count',
        'csg.view', 'doc.print', 'doc.export',
        'rpt.sales_summary', 'rpt.stock_valuation',
    ]),
    'role-004': buildPrivState([
        'item.view', 'sales.view', 'purchase.view', 'inv.view', 'csg.view',
        'doc.print', 'doc.export',
        'rpt.profit_loss', 'rpt.balance_sheet', 'rpt.sales_summary',
        'rpt.stock_valuation', 'rpt.purchase_summary', 'rpt.inventory_aging',
        'rpt.audit_trail', 'rpt.user_activity', 'rpt.login_history',
    ]),
    'role-005': buildPrivState([
        'item.view', 'sales.view', 'purchase.view', 'inv.view',
    ]),
    'role-006': buildPrivState([
        'item.view', 'purchase.view', 'purchase.create', 'purchase.receive',
        'csg.view', 'inv.view', 'doc.print', 'doc.export', 'doc.import',
        'rpt.purchase_summary', 'rpt.stock_valuation',
    ]),
};
