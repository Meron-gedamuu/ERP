import {
    Box,
    Chip,
    Divider,
    Stack,
    Typography,
    useTheme,
    alpha,
    Paper,
} from '@mui/material';
import { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import IdSettings from './idSettings';
import Workflows from './workflows';

// ── Icons ────────────────────────────────────────────────────────────────────
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import FingerprintOutlinedIcon from '@mui/icons-material/FingerprintOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import ChecklistOutlinedIcon from '@mui/icons-material/ChecklistOutlined';
import LinkOutlinedIcon from '@mui/icons-material/LinkOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { SettingContext } from '../settingContext';
// ── Setting category definitions ─────────────────────────────────────────────
interface SettingCategory {
    key: string;
    label: string;
    description: string;
    icon: React.ReactNode;
    badge?: string;
}

const settingCategories: SettingCategory[] = [
    {
        key: 'configurations',
        label: 'Configurations',
        description: 'Control the behaviour, visibility, and rules applied to this document type.',
        icon: <TuneOutlinedIcon />,
    },
    {
        key: 'id-settings',
        label: 'ID Settings',
        description: 'Define custom, user-controlled unique code patterns for document identification.',
        icon: <FingerprintOutlinedIcon />,
    },
    {
        key: 'workflows',
        label: 'Workflows',
        description: 'Manage the activities and approval steps that can be performed on this document.',
        icon: <AccountTreeOutlinedIcon />,
    },
    {
        key: 'requirements',
        label: 'Requirements',
        description: 'Specify the items, products, and consignees available when creating this document.',
        icon: <ChecklistOutlinedIcon />,
    },
    {
        key: 'references',
        label: 'References',
        description: 'Define relationships between this document type and other documents in the system.',
        icon: <LinkOutlinedIcon />,
    },
];

// ── Sub-component: Sidebar nav item ──────────────────────────────────────────
interface NavItemProps {
    category: SettingCategory;
    isActive: boolean;
    onClick: () => void;
}

function NavItem({ category, isActive, onClick }: NavItemProps) {
    const theme = useTheme();

    return (
        <Box
            onClick={onClick}
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 2,
                py: 1.5,
                borderRadius: '10px',
                cursor: 'pointer',
                position: 'relative',
                transition: 'all 0.2s ease',
                background: isActive
                    ? alpha(theme.palette.primary.main, 0.12)
                    : 'transparent',
                '&:hover': {
                    background: isActive
                        ? alpha(theme.palette.primary.main, 0.15)
                        : alpha(theme.palette.primary.main, 0.06),
                },
                // Active left accent bar
                '&::before': isActive
                    ? {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        top: '20%',
                        height: '60%',
                        width: '3px',
                        borderRadius: '0 3px 3px 0',
                        background: theme.palette.primary.main,
                    }
                    : {},
            }}
        >
            <Box
                sx={{
                    color: isActive
                        ? theme.palette.primary.main
                        : theme.palette.text.secondary,
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'color 0.2s ease',
                    '& .MuiSvgIcon-root': { fontSize: 20 },
                }}
            >
                {category.icon}
            </Box>
            <Typography
                variant="body2"
                fontWeight={isActive ? 600 : 400}
                sx={{
                    color: isActive
                        ? theme.palette.primary.main
                        : theme.palette.text.primary,
                    transition: 'color 0.2s ease',
                    flexGrow: 1,
                }}
            >
                {category.label}
            </Typography>
            {category.badge && (
                <Chip
                    label={category.badge}
                    size="small"
                    sx={{
                        height: 18,
                        fontSize: 10,
                        bgcolor: alpha(theme.palette.primary.main, 0.15),
                        color: theme.palette.primary.main,
                        fontWeight: 600,
                    }}
                />
            )}
        </Box>
    );
}

// ── Sub-component: Content placeholder ───────────────────────────────────────
function ContentPlaceholder({ category }: { category: SettingCategory }) {
    const theme = useTheme();

    return (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                opacity: 0.5,
                userSelect: 'none',
            }}
        >
            <Box
                sx={{
                    width: 72,
                    height: 72,
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: alpha(theme.palette.primary.main, 0.1),
                    color: theme.palette.primary.main,
                    '& .MuiSvgIcon-root': { fontSize: 36 },
                }}
            >
                {category.icon}
            </Box>
            <Stack spacing={0.5} alignItems="center">
                <Typography variant="subtitle1" fontWeight={600} color="text.secondary">
                    {category.label}
                </Typography>
                <Typography
                    variant="body2"
                    color="text.disabled"
                    textAlign="center"
                    sx={{ maxWidth: 340 }}
                >
                    {category.description}
                </Typography>
            </Stack>
            <Typography
                variant="caption"
                color="text.disabled"
                sx={{
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: '6px',
                    px: 2,
                    py: 0.5,
                }}
            >
                Content coming soon
            </Typography>
        </Box>
    );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function DocumentSetting() {
    const theme = useTheme();
    const { docDef } = useParams<{ docDef: string }>();
    const [activeKey, setActiveKey] = useState(settingCategories[0].key);
    const [docTitle, setDocTitle] = useState("-")
    const { documentList } = useContext(SettingContext)
    const activeCategory = settingCategories.find((c) => c.key === activeKey) ?? settingCategories[0];
    useEffect(() => {
        if (Array.isArray(documentList) && documentList.length > 0) {
            const docDefs = documentList?.flatMap((vdef: any) => vdef?.voucherDefinitions)
            const doc = docDefs?.find((def: any) => String(def?.code) === String(docDef))
            if (doc) {
                setDocTitle(doc?.name)
            }
        }
    }, [docDef, documentList])
    return (
        <Box
            sx={{
                height: 'calc(100vh - 73px)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                bgcolor: 'background.default',
            }}
        >
            {/* ── Page header ──────────────────────────────────────────────── */}
            <Box
                sx={{
                    px: 3,
                    py: 2,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    flexShrink: 0,
                }}
            >
                <Box
                    sx={{
                        width: 40,
                        height: 40,
                        borderRadius: '10px',
                        bgcolor: alpha(theme.palette.primary.main, 0.12),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: theme.palette.primary.main,
                    }}
                >
                    <DescriptionOutlinedIcon fontSize="small" />
                </Box>
                <Box>
                    <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2}>
                        {docTitle}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Document Settings
                    </Typography>
                </Box>
            </Box>

            {/* ── Body: sidebar + content ───────────────────────────────────── */}
            <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden' }}>
                {/* Sidebar */}
                <Paper
                    elevation={0}
                    sx={{
                        width: 230,
                        flexShrink: 0,
                        borderRight: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        bgcolor: 'background.paper',
                    }}
                >
                    {/* Sidebar header */}
                    <Box sx={{ px: 2, pt: 2.5, pb: 1.5 }}>
                        <Typography
                            variant="caption"
                            fontWeight={600}
                            color="text.disabled"
                            sx={{ letterSpacing: '0.08em', textTransform: 'uppercase' }}
                        >
                            Settings
                        </Typography>
                    </Box>

                    {/* Nav items */}
                    <Stack spacing={0.5} sx={{ px: 1, flexGrow: 1, overflowY: 'auto' }}>
                        {settingCategories.map((cat) => (
                            <NavItem
                                key={cat.key}
                                category={cat}
                                isActive={activeKey === cat.key}
                                onClick={() => setActiveKey(cat.key)}
                            />
                        ))}
                    </Stack>

                    <Divider />

                    {/* Footer hint */}
                    <Box sx={{ px: 2.5, py: 1.5 }}>
                        <Typography variant="caption" color="text.disabled">
                            {settingCategories.length} setting sections
                        </Typography>
                    </Box>
                </Paper>

                {/* Content area */}
                <Box
                    sx={{
                        flexGrow: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden',
                        bgcolor: 'background.default',
                    }}
                >
                    {/* Content header */}
                    {/* <Box
                        sx={{
                            px: 3,
                            py: 2,
                            borderBottom: '1px solid',
                            borderColor: 'divider',
                            bgcolor: 'background.paper',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            flexShrink: 0,
                        }}
                    >
                        <Box
                            sx={{
                                color: theme.palette.primary.main,
                                display: 'flex',
                                '& .MuiSvgIcon-root': { fontSize: 20 },
                            }}
                        >
                            {activeCategory.icon}
                        </Box>
                        <Box>
                            <Typography variant="subtitle2" fontWeight={700}>
                                {activeCategory.label}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {activeCategory.description}
                            </Typography>
                        </Box>
                    </Box> */}

                    {/* Content body */}
                    <Box
                        sx={{
                            flexGrow: 1,
                            overflow: 'auto',
                            p: 3,
                        }}
                    >
                        {activeKey === 'id-settings' ? (
                            <IdSettings reference={docDef ?? ''} />
                        ) : activeKey === 'workflows' ? (
                            <Workflows reference={docDef ?? ''} />
                        ) : (
                            <ContentPlaceholder category={activeCategory} />
                        )}
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}