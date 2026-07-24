// ── Privilege Types ────────────────────────────────────────────────────────────

export type PrivilegeSectionKey = 'access' | 'activity' | 'report';

export interface PrivilegeItem {
    id: string;
    label: string;
    description?: string;
}

export interface PrivilegeCategory {
    id: string;
    label: string;
    items: PrivilegeItem[];
}

export interface PrivilegeSection {
    key: PrivilegeSectionKey;
    label: string;
    categories: PrivilegeCategory[];
}

// ── Role Types ─────────────────────────────────────────────────────────────────

export interface Role {
    id: string;
    code: string;
    description: string;
    isActive: boolean;
    userCount?: number;
}

// ── Privilege State ────────────────────────────────────────────────────────────
// Maps privilegeItemId -> granted (true/false)
export type PrivilegeState = Record<string, boolean>;

// Maps roleId -> PrivilegeState
export type RolePrivilegeMap = Record<string, PrivilegeState>;
