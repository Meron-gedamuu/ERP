import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
    Box,
    Typography,
    TextField,
    Stack,
    Skeleton,
} from '@mui/material';
import { useVirtualizer } from '@tanstack/react-virtual';
import checkPaymentReference from '../../api/document/checkPaymentReference';

interface PaymentReferenceLookupProps {
    onCardClick: (item: any) => void;
}

const ITEM_HEIGHT = 104; // Height of each row in pixels

const PaymentReferenceLookup: React.FC<PaymentReferenceLookupProps> = ({ onCardClick }) => {
    const [payRefSearch, setPayRefSearch] = React.useState('');
    const [debouncedPayRefSearch, setDebouncedPayRefSearch] = React.useState('');
    const parentRef = React.useRef<HTMLDivElement>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        // More reliable focus on mount
        setTimeout(() => {
            inputRef.current?.focus();
        }, 100);
    }, []);
    React.useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedPayRefSearch(payRefSearch);
        }, 400);
        return () => clearTimeout(timer);
    }, [payRefSearch]);

    const { data: payRefData, isLoading: payRefLoading, isError: payRefError, error: payRefErrorObj } = useQuery({
        queryKey: ['checkPaymentReference', debouncedPayRefSearch],
        queryFn: () => checkPaymentReference(debouncedPayRefSearch),
        enabled: debouncedPayRefSearch.trim().length > 0,
        retry: false,
    });

    const items = React.useMemo(() => (Array.isArray(payRefData) ? payRefData : []), [payRefData]);

    const rowVirtualizer = useVirtualizer({
        count: items.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => ITEM_HEIGHT,
        overscan: 5,
    });

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <Box sx={{
                background: (t) => t.palette.primary.main,
                px: 2,
                py: 1.5,
            }}>
                <Typography variant='subtitle1' fontWeight='bold' color='white'>
                    Payment Reference Lookup
                </Typography>
                <Typography variant='caption' color='rgba(255,255,255,0.8)'>
                    Search by reference number
                </Typography>
            </Box>

            {/* Search field */}
            <Box sx={{ px: 2, pt: 2, pb: 1 }}>
                <TextField
                    inputRef={inputRef}
                    autoFocus
                    fullWidth
                    size='small'
                    placeholder='e.g. FT250606SDJ4'
                    value={payRefSearch}
                    onChange={(e) => setPayRefSearch(e.target.value)}
                    InputProps={{
                        sx: { borderRadius: '8px' }
                    }}
                />
            </Box>

            {/* Results area */}
            <Box
                ref={parentRef}
                sx={{
                    px: 2,
                    pb: 2,
                    maxHeight: 400,
                    overflowY: 'auto',
                    minHeight: 80,
                    position: 'relative', // Need this for absolute positioning of virtual items
                }}
            >
                {/* Loading skeletons */}
                {payRefLoading ? (
                    <Stack spacing={1} mt={1}>
                        {[1, 2, 3].map((i) => (
                            <Skeleton key={i} variant='rounded' height={ITEM_HEIGHT - 12} animation='wave' sx={{ borderRadius: '10px' }} />
                        ))}
                    </Stack>
                ) : (
                    <>
                        {/* Error state */}
                        {payRefError ? (
                            <Box sx={{
                                mt: 1,
                                p: 2,
                                borderRadius: '10px',
                                background: (t) => t.palette.error.light + '22',
                                border: (t) => `1px solid ${t.palette.error.light}`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1,
                            }}>
                                <Typography variant='body2' color='error'>
                                    {(payRefErrorObj as Error)?.message || 'An error occurred while looking up the reference.'}
                                </Typography>
                            </Box>
                        ) : (
                            <>
                                {/* Empty / no results */}
                                {payRefSearch.trim().length > 0 && items.length === 0 ? (
                                    <Box sx={{
                                        mt: 1,
                                        p: 2,
                                        borderRadius: '10px',
                                        background: (t) => t.palette.grey[100],
                                        textAlign: 'center',
                                    }}>
                                        <Typography variant='body2' color='text.secondary'>
                                            No records found for &ldquo;<strong>{payRefSearch}</strong>&rdquo;
                                        </Typography>
                                    </Box>
                                ) : (
                                    <>
                                        {/* Prompt when search is empty */}
                                        {payRefSearch.trim().length === 0 ? (
                                            <Box sx={{
                                                mt: 1,
                                                p: 2,
                                                borderRadius: '10px',
                                                textAlign: 'center',
                                            }}>
                                                <Typography variant='body2' color='text.secondary'>
                                                    Type a reference number to search
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <>
                                                {/* Results list - Virtualized with TanStack Virtual */}
                                                {items.length > 0 && (
                                                    <Box
                                                        sx={{
                                                            height: `${rowVirtualizer.getTotalSize()}px`,
                                                            width: '100%',
                                                            position: 'relative',
                                                            mt: 1
                                                        }}
                                                    >
                                                        {rowVirtualizer.getVirtualItems().map((virtualItem) => {
                                                            const item = items[virtualItem.index];
                                                            return (
                                                                <Box
                                                                    key={String(virtualItem.key)}
                                                                    onClick={() => onCardClick(item)}
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        top: 0,
                                                                        left: 0,
                                                                        width: '100%',
                                                                        height: `${virtualItem.size - 12}px`, // Subtract gap
                                                                        transform: `translateY(${virtualItem.start}px)`,
                                                                        borderRadius: '10px',
                                                                        border: (t) => `1px solid ${t.palette.divider}`,
                                                                        p: 1.5,
                                                                        background: (t) => t.palette.background.paper,
                                                                        transition: 'box-shadow 0.2s, border-color 0.2s',
                                                                        cursor: 'pointer',
                                                                        display: 'flex',
                                                                        flexDirection: 'column',
                                                                        justifyContent: 'center',
                                                                        '&:hover': {
                                                                            boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
                                                                            borderColor: 'primary.main',
                                                                        }
                                                                    }}
                                                                >
                                                                    {/* Reference */}
                                                                    <Typography variant='subtitle2' fontWeight='bold' color='primary' mb={0.5} noWrap>
                                                                        {item.reference}
                                                                    </Typography>

                                                                    {/* Voucher */}
                                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                                                                        <Typography variant='caption' color='text.secondary'>Voucher:</Typography>
                                                                        <Typography variant='caption' fontWeight='600' noWrap>{item.voucher}</Typography>
                                                                    </Box>

                                                                    {/* Branch & Date */}
                                                                    <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                                                            <Typography variant='caption' color='text.secondary'>Branch:</Typography>
                                                                            <Typography variant='caption' fontWeight='600' noWrap>{item.branch}</Typography>
                                                                        </Box>
                                                                        <Typography variant='caption' color='text.secondary'>
                                                                            {item.date}
                                                                        </Typography>
                                                                    </Stack>
                                                                </Box>
                                                            );
                                                        })}
                                                    </Box>
                                                )}
                                            </>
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

export default PaymentReferenceLookup;
