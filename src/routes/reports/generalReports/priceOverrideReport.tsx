import { useQuery } from "@tanstack/react-query"
import getPriceOverrideReport from "../../../api/report/general report/getPriceOverrideReport"
import {
    Typography, IconButton,
    useTheme, TextField, Autocomplete,
    Button, Table, TableHead, TableRow, TableCell,
    TableBody, Grid, Collapse, Box,
    Stack, Card, CardContent,
    Tooltip, Drawer,
} from "@mui/material";
import { useContext, useEffect, useState } from "react";
import { BranchContext } from "../../../components/context/branchContext";
import { FadingBalls } from "react-cssfx-loading";
import { DatePicker } from "@mui/x-date-pickers";
import dayjs, { Dayjs } from "dayjs";
import {
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon,
    FilterAlt,
    FilterAltOff,
    TrendingUp,
    TrendingDown,
} from '@mui/icons-material';
import { useSearchParams } from "react-router-dom";
import getConsigneesForDocumentBrowser from "../../../api/consignees/getConsigneesForDocumentBrowser";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import getUsers from "../../../api/User/getUsersForLogin";
import DocumentPreview3 from "../../../components/V/preview/documentPreview3";
import { DrawerHeader } from "../../root";

export default function PriceOverrideReport() {
    const theme = useTheme()
    const { activeBranch } = useContext(BranchContext)
    const [searchParams, setSearchParams] = useSearchParams();

    // Staging State (Used for UI inputs, doesn't trigger query refetch directly)
    const [startDate, setStartDate] = useState<Dayjs>(searchParams.get('startDate') ? dayjs(searchParams.get('startDate')) : dayjs().startOf('month'))
    const [endDate, setEndDate] = useState<Dayjs>(searchParams.get('endDate') ? dayjs(searchParams.get('endDate')) : dayjs())
    const [voucherCode, setVoucherCode] = useState(searchParams.get('voucherCode') || '')
    const [isUnitAdjustment, setIsUnitAdjustment] = useState(searchParams.get('isUnitAdjustment') === 'true')
    const [consignee, setConsignee] = useState<any>(null)
    const [user, setUser] = useState<any>(null)

    const [hideFilter, setHideFilter] = useState(false)
    const [expandedUsers, setExpandedUsers] = useState<Record<string, boolean>>({});
    const [expandedDocuments, setExpandedDocuments] = useState<Record<string, boolean>>({});
    const [selectedPreviewCode, setSelectedPreviewCode] = useState<string | null>(null);
    const [selectedPreviewDef, setSelectedPreviewDef] = useState<string | null>(null);

    // Committed State (Derived from URL parameters, triggers query refetch)
    const committedStartDate = searchParams.get('startDate')
    const committedEndDate = searchParams.get('endDate')
    const committedVoucherCode = searchParams.get('voucherCode')
    const committedConsigneeCode = searchParams.get('consignee')
    const committedUserCode = searchParams.get('userCode')
    const committedIsUnitAdjustment = searchParams.get('isUnitAdjustment') === 'true'

    // Fetch Users (using the updated API as per user manual changes)
    const { data: users, isLoading: usersLoading } = useQuery({
        queryKey: ['4loop_users',],
        queryFn: () => getUsers(),
    })

    // Fetch Consignees (GslType 6 as per user feedback)
    const { data: consignees, isLoading: consigneesLoading } = useQuery({
        queryKey: ['get_consignees_for_report', activeBranch],
        queryFn: () => getConsigneesForDocumentBrowser({ gslType: 6 }),
        enabled: Boolean(activeBranch)
    })

    // Sync Staging objects (Consignee/User) when lists load from URL params
    useEffect(() => {
        if (consignees && committedConsigneeCode && !consignee) {
            const match = consignees.find((c: any) => c.OrganizationCode === committedConsigneeCode);
            if (match) setConsignee(match);
        }
    }, [consignees, committedConsigneeCode]);

    useEffect(() => {
        if (users && committedUserCode && !user) {
            // Check both properties as per API variations
            const match = users.find((u: any) => (u.usercode || u.userCode) === committedUserCode);
            if (match) setUser(match);
        }
    }, [users, committedUserCode]);

    // Main Report Query - Depends on COMMITTED state
    const { data: reportData, isFetching: reportFetching } = useQuery({
        queryKey: ['priceOverrideReport', committedStartDate, committedEndDate, committedVoucherCode, committedConsigneeCode, committedUserCode, committedIsUnitAdjustment],
        queryFn: () => getPriceOverrideReport({
            startDate: committedStartDate!,
            endDate: committedEndDate || committedStartDate!,
            voucherCode: committedVoucherCode || undefined,
            isUnitAdjustment: committedIsUnitAdjustment,
            consignee: committedConsigneeCode || undefined,
            userCode: committedUserCode || undefined
        }),
        enabled: Boolean(committedStartDate) // Automatically fetch if startDate is in URL (e.g. refresh or link sharing)
    })

    const updateSearchParams = (newParams: Record<string, string | null>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(newParams).forEach(([key, value]) => {
            if (value === null) {
                params.delete(key);
            } else {
                params.set(key, value);
            }
        });
        setSearchParams(params, { replace: true });
    };

    const handleRunReport = () => {
        updateSearchParams({
            startDate: startDate.format('YYYY-MM-DD'),
            endDate: endDate.format('YYYY-MM-DD'),
            voucherCode: voucherCode || null,
            isUnitAdjustment: isUnitAdjustment ? 'true' : 'false',
            consignee: consignee?.OrganizationCode || null,
            userCode: user?.usercode || user?.userCode || null
        });
        // query will automatically trigger because committedState (searchParams) changed
    };

    const toggleUser = (userCode: string) => {
        setExpandedUsers(prev => ({ ...prev, [userCode]: !prev[userCode] }));
    };

    const toggleDocument = (docCode: string) => {
        setExpandedDocuments(prev => ({ ...prev, [docCode]: !prev[docCode] }));
    };

    const formatCurrency = (value: number) => {
        const absValue = Math.abs(value);
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'ETB',
            minimumFractionDigits: 2
        }).format(absValue);
    };

    const calculateUserTotal = (userData: any) => {
        return userData.documents?.reduce((docTotal: number, doc: any) => {
            return docTotal + (doc.lineItems?.reduce((lineTotal: number, item: any) => {
                return lineTotal + ((item.discount?.amount || 0) * (item.quantity || 0));
            }, 0) || 0);
        }, 0) || 0;
    };

    const calculateDocTotal = (docData: any) => {
        return docData.lineItems?.reduce((lineTotal: number, item: any) => {
            return lineTotal + ((item.discount?.amount || 0) * (item.quantity || 0));
        }, 0) || 0;
    };

    return (
        <Stack spacing={2} sx={{ height: '100%', p: 1 }}>
            <Card variant="outlined">
                <CardContent sx={{ position: 'relative', pb: hideFilter ? '16px !important' : '24px' }}>
                    <Box sx={{ display: 'flex', flexDirection: 'row-reverse', mb: hideFilter ? 0 : 2 }}>
                        <IconButton onClick={() => setHideFilter(!hideFilter)} size="small" >
                            {hideFilter ? <Tooltip title="Show Filter"><FilterAlt fontSize="small" /></Tooltip> : <Tooltip title="Hide Filter"><FilterAltOff fontSize="small" /></Tooltip>}
                        </IconButton>
                    </Box>

                    {!hideFilter && (
                        <Grid container spacing={2} alignItems="center">
                            <Grid item xs={12} sm={6} md={3}>
                                <DatePicker
                                    label="Start Date"
                                    value={startDate}
                                    onChange={(newValue) => setStartDate(newValue || dayjs())}
                                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <DatePicker
                                    label="End Date"
                                    value={endDate}
                                    onChange={(newValue) => setEndDate(newValue || dayjs())}
                                    slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Autocomplete
                                    size="small"
                                    options={consignees || []}
                                    getOptionLabel={(option: any) => `${option.tradeName}`}
                                    value={consignee}
                                    onChange={(e, newValue) => setConsignee(newValue)}
                                    // loading={consigneesLoading}
                                    renderInput={(params) => <TextField {...params} label="Consignee" />}
                                    renderOption={(props, option, { inputValue }) => {
                                        const matches = match(option.tradeName, inputValue, { insideWords: true });
                                        const parts = parse(option.tradeName, matches);
                                        return (
                                            <li {...props}>
                                                <Box>
                                                    {parts.map((part, index) => (
                                                        <span key={index} style={{ fontWeight: part.highlight ? 700 : 400 }}>
                                                            {part.text}
                                                        </span>
                                                    ))}
                                                </Box>
                                            </li>
                                        );
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Autocomplete
                                    size="small"
                                    options={users || []}
                                    getOptionLabel={(option: any) => `${option.firstName} ${option.lastName || ''}`}
                                    value={user}
                                    onChange={(e, newValue) => setUser(newValue)}
                                    loading={usersLoading}
                                    renderInput={(params) => <TextField {...params} label="User" />}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <TextField
                                    label="Voucher Code"
                                    size="small"
                                    fullWidth
                                    value={voucherCode}
                                    onChange={(e) => setVoucherCode(e.target.value)}
                                />
                            </Grid>
                            <Grid item xs={12} sm={6} md={3}>
                                <Button variant="contained" onClick={handleRunReport} fullWidth size="small" sx={{ height: 40 }}>
                                    Run Report
                                </Button>
                            </Grid>
                        </Grid>
                    )}
                </CardContent>
            </Card>

            <Card variant="outlined" sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {reportFetching ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
                        <FadingBalls color={theme.palette.primary.main} />
                    </Box>
                ) : (
                    <Box sx={{ overflow: 'auto', flex: 1, p: 1 }}>
                        {reportData && reportData.length > 0 ? (
                            reportData.map((userData: any) => {
                                const isUserExpanded = expandedUsers[userData.userCode] !== false;
                                const userTotal = calculateUserTotal(userData);
                                return (
                                    <Box key={userData.userCode} sx={{ mb: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                                        <Box
                                            sx={{
                                                p: 1.5,
                                                backgroundColor: 'action.hover',
                                                display: 'flex',
                                                alignItems: 'center',
                                                cursor: 'pointer',
                                                '&:hover': { backgroundColor: 'action.selected' }
                                            }}
                                            onClick={() => toggleUser(userData.userCode)}
                                        >
                                            <IconButton size="small" sx={{ mr: 1 }}>
                                                {isUserExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                            </IconButton>
                                            <Box sx={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Box>
                                                    <Typography variant="subtitle1" fontWeight="bold">
                                                        {userData.preparedBy}

                                                    </Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {userData.documents?.length || 0} documents with overrides
                                                    </Typography>
                                                </Box>
                                                <Typography variant="subtitle1" fontWeight="bold" color={userTotal >= 0 ? 'error.main' : 'success.main'}>
                                                    {userTotal >= 0 ? '+' : '-'}{formatCurrency(userTotal)}
                                                </Typography>
                                            </Box>
                                        </Box>

                                        <Collapse in={isUserExpanded} timeout="auto" unmountOnExit>
                                            <Box sx={{ p: 1 }}>
                                                {userData.documents?.map((doc: any) => {
                                                    const isDocExpanded = expandedDocuments[doc.code] !== false;
                                                    const docTotal = calculateDocTotal(doc);
                                                    return (
                                                        <Box key={doc.code} sx={{ mb: 1, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                                                            <Box
                                                                sx={{
                                                                    p: 1,
                                                                    backgroundColor: 'background.paper',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    cursor: 'pointer',
                                                                    '&:hover': { backgroundColor: 'action.hover' }
                                                                }}
                                                                onClick={() => toggleDocument(doc.code)}
                                                            >
                                                                <IconButton size="small" sx={{ mr: 1 }}>
                                                                    {isDocExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                                                </IconButton>
                                                                <Box sx={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pr: 2 }}>
                                                                    <Box>
                                                                        <Typography
                                                                            variant="subtitle2"
                                                                            fontWeight="bold"
                                                                            sx={{
                                                                                cursor: 'pointer',
                                                                                color: 'primary.main',
                                                                                '&:hover': { textDecoration: 'underline' }
                                                                            }}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setSelectedPreviewCode(doc.code);
                                                                                setSelectedPreviewDef(String(doc.voucherDefinition));
                                                                            }}
                                                                        >
                                                                            {doc.code}
                                                                        </Typography>
                                                                        <Typography variant="caption" color="text.secondary">
                                                                            {dayjs(doc.IssuedDate).format('MMM D, YYYY HH:mm')} • {doc.consigneeName}
                                                                        </Typography>
                                                                    </Box>
                                                                    <Box sx={{ textAlign: 'right' }}>
                                                                        <Typography variant="subtitle2" fontWeight="bold">
                                                                            Doc Total: {formatCurrency(doc.grandTotal)}
                                                                        </Typography>
                                                                        <Typography variant="caption" fontWeight="bold" sx={{ color: docTotal >= 0 ? 'error.main' : 'success.main' }}>
                                                                            Override: {docTotal >= 0 ? '+' : '-'}{formatCurrency(docTotal)}
                                                                        </Typography>
                                                                    </Box>
                                                                </Box>
                                                            </Box>

                                                            <Collapse in={isDocExpanded} timeout="auto" unmountOnExit>
                                                                <Table size="small">
                                                                    <TableHead>
                                                                        <TableRow sx={{ backgroundColor: 'action.hover' }}>
                                                                            <TableCell><Typography variant="caption" fontWeight="bold">Item</Typography></TableCell>
                                                                            <TableCell align="right"><Typography variant="caption" fontWeight="bold">Qty</Typography></TableCell>
                                                                            <TableCell align="right"><Typography variant="caption" fontWeight="bold">Orig. Price</Typography></TableCell>
                                                                            <TableCell align="right"><Typography variant="caption" fontWeight="bold">Override Price</Typography></TableCell>
                                                                            <TableCell align="right"><Typography variant="caption" fontWeight="bold">Diff/Unit</Typography></TableCell>
                                                                            <TableCell align="right"><Typography variant="caption" fontWeight="bold">Total Override</Typography></TableCell>
                                                                        </TableRow>
                                                                    </TableHead>
                                                                    <TableBody>
                                                                        {doc.lineItems?.map((item: any, idx: number) => {
                                                                            const diffPerUnit = item.unitAmt - item.discount?.basePrice;
                                                                            const totalItemOverride = diffPerUnit * (item.quantity || 0);
                                                                            const isAddition = diffPerUnit >= 0;
                                                                            return (
                                                                                <TableRow key={idx}>
                                                                                    <TableCell>
                                                                                        <Typography variant="body2">{item.articleDescription}</Typography>
                                                                                        <Typography variant="caption" color="text.secondary">{item.article}</Typography>
                                                                                    </TableCell>
                                                                                    <TableCell align="right">{item.quantity} {item.uomDescription}</TableCell>
                                                                                    <TableCell align="right">{formatCurrency(item.discount?.basePrice)}</TableCell>
                                                                                    <TableCell align="right" sx={{ fontWeight: 'bold' }}>
                                                                                        {formatCurrency(item.unitAmt)}
                                                                                    </TableCell>
                                                                                    <TableCell align="right">
                                                                                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: isAddition ? 'error.main' : 'success.main' }}>
                                                                                            {isAddition ? <TrendingUp fontSize="inherit" /> : <TrendingDown fontSize="inherit" />}
                                                                                            <Typography variant="body2" sx={{ fontWeight: 'medium', color: 'inherit' }}>
                                                                                                {isAddition ? '+' : '-'}{formatCurrency(diffPerUnit)}
                                                                                            </Typography>
                                                                                        </Box>
                                                                                    </TableCell>
                                                                                    <TableCell align="right" sx={{ fontWeight: 'bold', color: isAddition ? 'error.main' : 'success.main' }}>
                                                                                        {isAddition ? '+' : '-'}{formatCurrency(totalItemOverride)}
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            );
                                                                        })}
                                                                    </TableBody>
                                                                </Table>
                                                            </Collapse>
                                                        </Box>
                                                    );
                                                })}
                                            </Box>
                                        </Collapse>
                                    </Box>
                                );
                            })
                        ) : (
                            <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                                <Typography variant="body1">No price override data found for the selected filters.</Typography>
                                <Typography variant="caption">Please adjust your filters and click "Run Report".</Typography>
                            </Box>
                        )}
                    </Box>
                )}
            </Card>

            <Drawer
                anchor="right"
                open={Boolean(selectedPreviewCode)}
                onClose={() => {
                    setSelectedPreviewCode(null);
                    setSelectedPreviewDef(null);
                }}
            >
                <DrawerHeader />
                <Box sx={{ width: { xs: '100vw', sm: 800 } }}>
                    {selectedPreviewCode && (
                        <DocumentPreview3
                            providedDocumentCode={selectedPreviewCode}
                            providedDocumentDef={selectedPreviewDef || ''}
                            handlePreviewClose={() => {
                                setSelectedPreviewCode(null);
                                setSelectedPreviewDef(null);
                            }}
                            type="L"
                            origin="reference"
                        />
                    )}
                </Box>
            </Drawer>
        </Stack>
    )
}