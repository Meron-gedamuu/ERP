import * as React from 'react';
import { useState } from 'react';
import {
    Box,
    Typography,
    Stack,
    Tabs,
    Tab,
    Checkbox,
    FormControlLabel,
    Grid,
    Paper,
    Divider,
    TextField,
    InputAdornment,
    Button,
    alpha,
    useTheme,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import type { PrivilegeSection, PrivilegeState, PrivilegeSectionKey } from './types';

interface PrivilegeManagerProps {
    sections: PrivilegeSection[];
    privileges: PrivilegeState;
    onChange: (updatedPrivileges: PrivilegeState) => void;
    roleName: string;
}

export default function PrivilegeManager({
    sections,
    privileges,
    onChange,
    roleName,
}: PrivilegeManagerProps) {
    const theme = useTheme();
    const [activeTab, setActiveTab] = useState<number>(0);
    const [searchQuery, setSearchQuery] = useState('');

    const currentSection = sections[activeTab];

    const handleToggleItem = (itemId: string) => {
        const next = { ...privileges };
        next[itemId] = !next[itemId];
        onChange(next);
    };

    // Toggle entire category
    const handleToggleCategory = (categoryItems: string[], grantAll: boolean) => {
        const next = { ...privileges };
        categoryItems.forEach((id) => {
            next[id] = grantAll;
        });
        onChange(next);
    };

    // Toggle entire active tab section
    const handleToggleSection = (grantAll: boolean) => {
        const next = { ...privileges };
        currentSection.categories.forEach((cat) => {
            cat.items.forEach((item) => {
                next[item.id] = grantAll;
            });
        });
        onChange(next);
    };

    const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
        setActiveTab(newValue);
    };

    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
            {/* Header bar */}
            <Box
                sx={{
                    px: 3,
                    py: 2,
                    bgcolor: 'background.paper',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 2,
                }}
            >
                <Box>
                    <Typography variant="subtitle1" >
                        Permissions configuration for: <Typography component="span" variant="subtitle1" color="primary">{roleName}</Typography>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                        Configure what pages, tasks, and reports this role can access.
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1.5} alignItems="center">
                    <TextField
                        placeholder="Search permissions..."
                        size="small"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon sx={{ fontSize: 16, color: 'text.disabled' }} />
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            width: 220,
                            '& .MuiOutlinedInput-root': {
                                borderRadius: '8px',
                                fontSize: 13,
                            },
                        }}
                    />

                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<CheckCircleOutlineIcon />}
                        onClick={() => handleToggleSection(true)}
                        sx={{ textTransform: 'none', borderRadius: '8px', fontSize: 12 }}
                    >
                        Grant All
                    </Button>
                    <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        startIcon={<RemoveCircleOutlineIcon />}
                        onClick={() => handleToggleSection(false)}
                        sx={{ textTransform: 'none', borderRadius: '8px', fontSize: 12 }}
                    >
                        Revoke All
                    </Button>
                </Stack>
            </Box>

            {/* Navigation Tabs */}
            <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', px: 2 }}>
                <Tabs
                    value={activeTab}
                    onChange={handleTabChange}
                    textColor="primary"
                    indicatorColor="primary"
                    variant="scrollable"
                    scrollButtons="auto"
                >
                    {sections.map((sec, idx) => (
                        <Tab
                            key={sec.key}
                            label={sec.label}
                            sx={{
                                fontSize: 13,
                                px: 3,
                                py: 2,
                            }}
                        />
                    ))}
                </Tabs>
            </Box>

            {/* Permissions Grid */}
            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 3 }}>
                <Grid container spacing={3}>
                    {currentSection.categories.map((cat) => {
                        const filteredItems = cat.items.filter(
                            (i) =>
                                i.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                (i.description && i.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
                                cat.label.toLowerCase().includes(searchQuery.toLowerCase())
                        );

                        if (filteredItems.length === 0) return null;

                        const categoryItemIds = filteredItems.map((item) => item.id);
                        const allChecked = categoryItemIds.every((id) => !!privileges[id]);
                        const someChecked = categoryItemIds.some((id) => !!privileges[id]) && !allChecked;

                        return (
                            <Grid item xs={12} md={6} key={cat.id}>
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 2.5,
                                        borderRadius: '12px',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        bgcolor: 'background.paper',
                                        transition: 'all 0.2s',
                                        '&:hover': {
                                            borderColor: alpha(theme.palette.primary.main, 0.2),
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.02)',
                                        },
                                    }}
                                >
                                    {/* Category Header */}
                                    <Stack
                                        direction="row"
                                        justifyContent="space-between"
                                        alignItems="center"
                                        sx={{ mb: 1.5 }}
                                    >
                                        <Typography variant="subtitle2" color="text.primary">
                                            {cat.label}
                                        </Typography>

                                        <FormControlLabel
                                            control={
                                                <Checkbox
                                                    size="small"
                                                    checked={allChecked}
                                                    indeterminate={someChecked}
                                                    onChange={(e) =>
                                                        handleToggleCategory(categoryItemIds, e.target.checked)
                                                    }
                                                />
                                            }
                                            label={
                                                <Typography variant="caption" color="text.secondary">
                                                    Select All
                                                </Typography>
                                            }
                                            sx={{ mr: 0 }}
                                        />
                                    </Stack>

                                    <Divider sx={{ mb: 2 }} />

                                    {/* Category Items */}
                                    <Grid container spacing={1.5}>
                                        {filteredItems.map((item) => (
                                            <Grid item xs={12} sm={6} key={item.id}>
                                                <Box
                                                    onClick={() => handleToggleItem(item.id)}
                                                    sx={{
                                                        p: 1,
                                                        borderRadius: '8px',
                                                        border: '1px solid',
                                                        borderColor: privileges[item.id]
                                                            ? alpha(theme.palette.primary.main, 0.25)
                                                            : 'transparent',
                                                        bgcolor: privileges[item.id]
                                                            ? alpha(theme.palette.primary.main, 0.04)
                                                            : 'transparent',
                                                        cursor: 'pointer',
                                                        transition: 'all 0.15s ease',
                                                        '&:hover': {
                                                            bgcolor: privileges[item.id]
                                                                ? alpha(theme.palette.primary.main, 0.08)
                                                                : alpha(theme.palette.action.hover, 0.05),
                                                        },
                                                    }}
                                                >
                                                    <Stack direction="row" spacing={1} alignItems="flex-start">
                                                        <Checkbox
                                                            size="small"
                                                            checked={!!privileges[item.id]}
                                                            onClick={(e) => e.stopPropagation()}
                                                            onChange={() => handleToggleItem(item.id)}
                                                            sx={{ p: 0.25, mt: 0.25 }}
                                                        />
                                                        <Box>
                                                            <Typography variant="body2" color="text.primary">
                                                                {item.label}
                                                            </Typography>
                                                            {item.description && (
                                                                <Typography
                                                                    variant="caption"
                                                                    color="text.secondary"
                                                                    sx={{
                                                                        display: '-webkit-box',
                                                                        WebkitLineClamp: 2,
                                                                        WebkitBoxOrient: 'vertical',
                                                                        overflow: 'hidden',
                                                                        lineHeight: 1.25,
                                                                        mt: 0.25,
                                                                    }}
                                                                >
                                                                    {item.description}
                                                                </Typography>
                                                            )}
                                                        </Box>
                                                    </Stack>
                                                </Box>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </Paper>
                            </Grid>
                        );
                    })}
                </Grid>
            </Box>
        </Box>
    );
}
