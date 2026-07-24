import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Box,
    Typography,
    TextField,
    Stack,
    Skeleton,
    Chip,
    Divider,
    Tooltip
} from '@mui/material';
import checkWarantyPeriod from '../../api/document/getWarantyPeriod';
import dayjs from 'dayjs';

const numberWords: { [key: number]: string } = {
    1: 'a',
    2: 'two',
    3: 'three',
    4: 'four',
    5: 'five',
    6: 'six',
    7: 'seven',
    8: 'eight',
    9: 'nine',
    10: 'ten',
    11: 'eleven',
    12: 'twelve'
};

const formatNumber = (num: number): string => {
    return numberWords[num] || num.toString();
};

const getRelativeWarrantyStatus = (endDateString: string) => {
    if (!endDateString) return { text: 'No warranty date details', isValid: false };
    const end = new Date(endDateString);
    const now = new Date();

    // Normalize to midnight
    const endMidnight = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const diffTime = endMidnight.getTime() - nowMidnight.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        const absDays = Math.abs(diffDays);
        if (absDays === 1) {
            return { text: 'warranty expired yesterday', isValid: false };
        }
        if (absDays < 30) {
            return { text: `warranty expired ${formatNumber(absDays)} days ago`, isValid: false };
        }
        const diffMonths = Math.round(absDays / 30.44);
        if (diffMonths < 12) {
            return { text: `warranty expired ${diffMonths === 1 ? 'a month' : `${formatNumber(diffMonths)} months`} ago`, isValid: false };
        }
        const diffYears = Math.round(absDays / 365.25);
        return { text: `warranty expired ${diffYears === 1 ? 'a year' : `${formatNumber(diffYears)} years`} ago`, isValid: false };
    } else {
        if (diffDays === 0) {
            return { text: 'warranty expires today', isValid: true };
        }
        if (diffDays === 1) {
            return { text: 'warranty valid for one day', isValid: true };
        }
        if (diffDays < 30) {
            return { text: `warranty valid for ${formatNumber(diffDays)} days`, isValid: true };
        }
        const diffMonths = Math.round(diffDays / 30.44);
        if (diffMonths < 12) {
            return { text: `warranty valid for ${diffMonths === 1 ? 'a month' : `${formatNumber(diffMonths)} months`}`, isValid: true };
        }
        const diffYears = Math.round(diffDays / 365.25);
        return { text: `warranty valid for ${diffYears === 1 ? 'a year' : `${formatNumber(diffYears)} years`}`, isValid: true };
    }
};

const WarrantyLookup: React.FC = () => {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = React.useState('');
    const inputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        // Focus search input on mount
        setTimeout(() => {
            inputRef.current?.focus();
        }, 100);
    }, []);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const { data: warrantyData, isLoading, isError, error } = useQuery({
        queryKey: ['checkWarantyPeriod', debouncedSearchQuery],
        queryFn: () => checkWarantyPeriod(debouncedSearchQuery),
        enabled: debouncedSearchQuery.trim().length > 0,
        retry: false,
    });

    const items = React.useMemo(() => (Array.isArray(warrantyData) ? warrantyData : []), [warrantyData]);

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{
                background: (t) => t.palette.primary.main,
                px: 2,
                py: 1.5,
            }}>
                <Typography variant='subtitle1' fontWeight='bold' color='white'>
                    Warranty Period Lookup
                </Typography>
                <Typography variant='caption' color='rgba(255,255,255,0.8)'>
                    Search warranty details by serial number
                </Typography>
            </Box>

            {/* Search field */}
            <Box sx={{ px: 2, pt: 2, pb: 1 }}>
                <TextField
                    inputRef={inputRef}
                    autoFocus
                    fullWidth
                    size='small'
                    placeholder='e.g. 1000'
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    InputProps={{
                        sx: { borderRadius: '8px' }
                    }}
                />
            </Box>

            {/* Results area */}
            <Box
                sx={{
                    px: 2,
                    pb: 2,
                    maxHeight: 400,
                    overflowY: 'auto',
                    minHeight: 80,
                    position: 'relative',
                }}
            >
                {/* Loading state */}
                {isLoading ? (
                    <Stack spacing={1} mt={1}>
                        {[1, 2].map((i) => (
                            <Skeleton key={i} variant='rounded' height={90} animation='wave' sx={{ borderRadius: '10px' }} />
                        ))}
                    </Stack>
                ) : (
                    <>
                        {/* Error state */}
                        {isError ? (
                            <Box sx={{
                                mt: 1,
                                p: 2,
                                borderRadius: '10px',
                                background: (t) => t.palette.error.light + '22',
                                border: (t) => `1px solid ${t.palette.error.light}`,
                            }}>
                                <Typography variant='body2' color='error'>
                                    {(error as Error)?.message || 'An error occurred while looking up warranty details.'}
                                </Typography>
                            </Box>
                        ) : (
                            <>
                                {/* Empty / no results */}
                                {debouncedSearchQuery.trim().length > 0 && items.length === 0 ? (
                                    <Box sx={{
                                        mt: 1,
                                        p: 2,
                                        borderRadius: '10px',
                                        background: (t) => t.palette.grey[100],
                                        textAlign: 'center',
                                    }}>
                                        <Typography variant='body2' color='text.secondary'>
                                            No records found for &ldquo;<strong>{debouncedSearchQuery}</strong>&rdquo;
                                        </Typography>
                                    </Box>
                                ) : (
                                    <>
                                        {/* Prompt when search is empty */}
                                        {debouncedSearchQuery.trim().length === 0 ? (
                                            <Box sx={{
                                                mt: 1,
                                                p: 2,
                                                borderRadius: '10px',
                                                textAlign: 'center',
                                            }}>
                                                <Typography variant='body2' color='text.secondary'>
                                                    Type a serial number to search
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <Stack spacing={1.5} mt={1}>
                                                {items.map((item: any, index: number) => {
                                                    const status = getRelativeWarrantyStatus(item.warrantyEndDate);
                                                    return (
                                                        <Box
                                                            key={index}
                                                            sx={{
                                                                borderRadius: '10px',
                                                                border: (t) => `1px solid ${t.palette.divider}`,
                                                                p: 1.5,
                                                                background: (t) => t.palette.background.paper,
                                                                transition: 'box-shadow 0.2s, border-color 0.2s',
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                gap: 1,
                                                                // Prevent the card itself from overflowing the popover
                                                                overflow: 'hidden',
                                                                '&:hover': {
                                                                    boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                                                                }
                                                            }}
                                                        >
                                                            {/* Article Name row */}
                                                            <Box sx={{
                                                                display: 'flex',
                                                                alignItems: 'flex-start',
                                                                gap: 1,
                                                                // minWidth:0 lets flex children shrink below their content size
                                                                minWidth: 0,
                                                            }}>
                                                                <Box sx={{ minWidth: 0, flex: 1 }}>
                                                                    <Tooltip title={item.articleName || 'Unknown Item'} placement='top' arrow>
                                                                        <Typography
                                                                            variant='subtitle2'
                                                                            fontWeight='bold'
                                                                            sx={{
                                                                                overflow: 'hidden',
                                                                                textOverflow: 'ellipsis',
                                                                                whiteSpace: 'nowrap',
                                                                                cursor: 'default',
                                                                            }}
                                                                        >
                                                                            {item.articleName || 'Unknown Item'}
                                                                        </Typography>
                                                                    </Tooltip>
                                                                    <Typography
                                                                        variant='caption'
                                                                        color='text.secondary'
                                                                        sx={{
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis',
                                                                            whiteSpace: 'nowrap',
                                                                            display: 'block',
                                                                        }}
                                                                    >
                                                                        Code: {item.article}
                                                                    </Typography>
                                                                </Box>
                                                                {item.warrantyType && (
                                                                    <Chip
                                                                        label={item.warrantyType}
                                                                        size='small'
                                                                        variant='outlined'
                                                                        sx={{ fontSize: '10px', height: '20px', flexShrink: 0 }}
                                                                    />
                                                                )}
                                                            </Box>

                                                            <Divider sx={{ borderStyle: 'dashed' }} />

                                                            {/* Serial Number & Warranty Dates */}
                                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                    <Typography variant='caption' color='text.secondary'>
                                                                        Serial Number:
                                                                    </Typography>
                                                                    <Typography variant='caption' fontWeight='bold'>
                                                                        {item.serialNumber}
                                                                    </Typography>
                                                                </Box>
                                                                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                                                    <Typography variant='caption' color='text.secondary'>
                                                                        End Date:
                                                                    </Typography>
                                                                    <Typography variant='caption' fontWeight='bold'>
                                                                        {item.warrantyEndDate ? dayjs(item.warrantyEndDate).format('MMM DD, YYYY') : '-'}
                                                                    </Typography>
                                                                </Box>
                                                            </Box>

                                                            {/* Relative Warranty Statement */}
                                                            <Box
                                                                sx={{
                                                                    mt: 0.5,
                                                                    p: 1,
                                                                    borderRadius: '6px',
                                                                    backgroundColor: status.isValid ? 'success.light' : 'error.light',
                                                                    opacity: 0.9,
                                                                    color: 'white',
                                                                    textAlign: 'center',
                                                                }}
                                                            >
                                                                <Typography variant='caption' fontWeight='bold' sx={{ textTransform: 'capitalize' }}>
                                                                    {status.text}
                                                                </Typography>
                                                            </Box>
                                                        </Box>
                                                    );
                                                })}
                                            </Stack>
                                        )}
                                    </>
                                )}
                            </>
                        )}
                    </>
                )}
            </Box>
        </Box>
    );
};

export default WarrantyLookup;
