import React, { useEffect, useState } from 'react';
import {
    Typography,
    Box,
    Button,
    Autocomplete,
    TextField,
    Paper,
    Alert,
    Stack,
    IconButton,
    Divider,
    useTheme,
    createFilterOptions,
    MenuItem
} from '@mui/material';
import { GridColDef } from '@mui/x-data-grid';
import { StyledDataGrid } from '../common/styledDataGrid';
import { Close, FilterAlt, FilterAltOff } from '@mui/icons-material';
import { BranchContext } from '../context/branchContext';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import getConsigneeOfDocumentDef from '../../api/document/getConsigneeOfADocumentDef';
import { parsePeachtreeExcel, PeachtreeRecord, Template2Record } from '../../Utils/parsePeachtreeExcel';
import { randomId } from '@mui/x-data-grid-generator';
import dayjs from 'dayjs';
import importSalesPlanA from '../../api/consumption/importSalesPlanA';
import { formatNumber } from '../../Utils/formatNumber';
import getConfiguration from '../../api/common/getConfigurationSetting';
import { FadingBalls } from 'react-cssfx-loading';
import constructConsignees from '../../Utils/constructConsignees';

interface PlanAImportProps {
    onClose: () => void,
    documentDef: string,
    documentTitle: string,
}

interface Template1ImportRow {
    id: string;
    invoiceDate: string;
    van: string;
    skuCode: string;
    skuName: string;
    totalQuantityInPcs: number;
    netAmount: number;
    destination: string;
}

interface Template2ImportRow {
    id: string;
    documentNo: string;
    customerName: string;
    tin: string;
    bankAccountId?: string;
    fsInvoiceNo: string;
    mrcNo: string;
    salesDate: string;
    itemDescription: string;
    quantity: number;
    salesUnitPrice: number;
    totalBeforeTax: number;
    totalTax: number;
    grandTotal: number;
}

type PlanAImportRows = Template1ImportRow | Template2ImportRow;

export default function PlanAImport(props: PlanAImportProps) {
    const { onClose, documentDef, documentTitle } = props;
    const theme = useTheme();
    const [hideFilterSection, setHideFilterSection] = React.useState(false);
    const { activeBranch, userDetail } = React.useContext(BranchContext);
    const [selectedTemplate, setSelectedTemplate] = useState<'template1' | 'template2'>('template1');
    const [rows, setRows] = useState<PlanAImportRows[]>([]);
    const [error, setError] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
    const [csvData, setCsvData] = useState<string | null>(null);
    const [fsRange, setFsRange] = useState('');
    const [branch, setBranch] = useState<any>(null);
    const [branchInputValue, setBranchInputValue] = useState('');
    const [branchSelectionOff, setBranchSelectionOff] = React.useState(true);
    const supplierFilterOptions = createFilterOptions({
        stringify: (option: any) => option.name + option.code
    });
    const [consignee, setConsignee] = React.useState<any>(null);
    const [consigneeInputValue, setConsigneeInputValue] = React.useState('');
    const handleConsigneeChange = (e: any, newValue: any) => {
        setConsignee(newValue);
    };
    const handleConsigneeInputChange = (e: any, newValue: any) => {
        setConsigneeInputValue(newValue);
    };

    const handleTemplateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedTemplate(event.target.value as 'template1' | 'template2');
        setRows([]);
        setCsvData(null);
        setFileName('');
        setError('');
    };

    const { data: consignees } = useQuery({
        queryKey: ['get_consignees', 106, branch?.id],
        queryFn: () => getConsigneeOfDocumentDef(Number(documentDef), branch?.code),
    });
    const { data: importTemplateSetting, isLoading: importTemplateLoading, } = useQuery({
        queryKey: ['import_template_settings', documentDef],
        queryFn: () => getConfiguration({ reference: String(documentDef), attribute: 'Import Template' }),
        enabled: Boolean(activeBranch) && Boolean(documentDef)
    })
    // --- Column Definitions for DataGrid with Type ---
    const template1Columns: GridColDef[] = [
        { field: 'invoiceDate', headerName: 'Invoice Date', flex: 1, minWidth: 120 },
        { field: 'van', headerName: 'Van', flex: 1, minWidth: 100 },
        { field: 'skuCode', headerName: 'SKU Code', flex: 1, minWidth: 120 },
        { field: 'skuName', headerName: 'SKU Name', flex: 1, minWidth: 150 },
        { field: 'totalQuantityInPcs', headerName: 'Total Qty In Pcs', type: 'number', flex: 1, minWidth: 120 },
        { field: 'netAmount', headerName: 'Net Amount', type: 'number', flex: 1, minWidth: 120 },
        { field: 'destination', headerName: 'Destination', flex: 1, minWidth: 120 },
    ];

    const template2Columns: GridColDef[] = [
        { field: 'documentNo', headerName: 'Document No', flex: 1, minWidth: 130 },
        { field: 'customerName', headerName: 'Customer Name', flex: 1, minWidth: 160 },
        { field: 'tin', headerName: 'TIN', flex: 1, minWidth: 110 },
        { field: 'bankAccountId', headerName: 'Bank Account ID', flex: 1, minWidth: 140 },
        { field: 'fsInvoiceNo', headerName: 'FS Invoice No', flex: 1, minWidth: 130 },
        { field: 'mrcNo', headerName: 'MRC No', flex: 1, minWidth: 110 },
        { field: 'salesDate', headerName: 'Sales Date', flex: 1, minWidth: 110 },
        { field: 'itemDescription', headerName: 'Item Description', flex: 1, minWidth: 160 },
        { field: 'quantity', headerName: 'Quantity', type: 'number', flex: 1, minWidth: 100 },
        { field: 'salesUnitPrice', headerName: 'Sales Unit Price', type: 'number', flex: 1, minWidth: 130 },
        { field: 'totalBeforeTax', headerName: 'Total Before Tax', type: 'number', flex: 1, minWidth: 130 },
        { field: 'totalTax', headerName: 'Total Tax', type: 'number', flex: 1, minWidth: 110 },
        { field: 'grandTotal', headerName: 'Grand Total', type: 'number', flex: 1, minWidth: 120 },
    ];

    const columns: GridColDef[] = selectedTemplate === 'template1' ? template1Columns : template2Columns;

    const escapeCsvValue = (val: any): string => {
        if (val === null || val === undefined) return '';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    };

    const convertToCSVTemplate1 = (data: any[]): string => {
        const header = [
            'Invoice Date',
            'VAN',
            'SKU Code',
            'SKU Name',
            'Total No. of PCs',
            'Net Amount',
            'Destination'
        ];
        const rows = data.map(row => [
            row['Invoice Date'] ? (dayjs(row['Invoice Date']).isValid() ? dayjs(row['Invoice Date']).format('M/D/YYYY') : row['Invoice Date']) : '',
            row['VAN'] ?? '',
            row['SKU Code'] ?? '',
            row['SKU Name'] ?? '',
            row['Total No. of PCs'] ?? '',
            row['Net Amount'] ?? '',
            row['Destination'] ?? ''
        ]);
        return [header.map(escapeCsvValue), ...rows.map(r => r.map(escapeCsvValue))].map(r => r.join(',')).join('\n');
    };

    const convertToCSVTemplate2 = (data: any[]): string => {
        const header = [
            'Document No',
            'Customer Name',
            'TIN',
            'Bank Account ID',
            'FS Invoice No',
            'MRC No',
            'Sales Date',
            'Item Description',
            'Quantity',
            'Sales Unit Price',
            'Total Before Tax',
            'Total Tax',
            'Grand Total'
        ];
        const rows = data.map(row => [
            row['Document No'] ?? '',
            row['Customer Name'] ?? '',
            row['TIN'] ?? '',
            row['Bank Account ID'] ?? row['Bank Account Id'] ?? row['bank account id'] ?? row['Bank'] ?? row['bank'] ?? '',
            row['FS Invoice No'] ?? '',
            row['MRC No'] ?? '',
            row['Sales Date'] ? (dayjs(row['Sales Date']).isValid() ? dayjs(row['Sales Date']).format('M/D/YYYY') : row['Sales Date']) : '',
            row['Item Description'] ?? '',
            row['Quantity'] ?? '',
            row['Sales Unit Price'] ?? '',
            row['Total Before Tax'] ?? '',
            row['Total Tax'] ?? '',
            row['Grand Total'] ?? ''
        ]);
        return [header.map(escapeCsvValue), ...rows.map(r => r.map(escapeCsvValue))].map(r => r.join(',')).join('\n');
    };

    const calculateTotals = () => {
        if (selectedTemplate === 'template1') {
            const tot = rows.reduce((acc, cv: any) => acc + (Number(cv?.netAmount) || 0), 0);
            const sub = tot / 1.15;
            const tax = tot - sub;
            return { subTotal: sub, taxAmount: tax, total: tot };
        } else {
            const sub = rows.reduce((acc, cv: any) => acc + (Number(cv?.totalBeforeTax) || 0), 0);
            const tax = rows.reduce((acc, cv: any) => acc + (Number(cv?.totalTax) || 0), 0);
            const tot = rows.reduce((acc, cv: any) => acc + (Number(cv?.grandTotal) || 0), 0);
            return { subTotal: sub, taxAmount: tax, total: tot };
        }
    };

    const { subTotal, taxAmount, total } = calculateTotals();

    // --- File Validation and Processing Logic with Type-Safety ---
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileName(file?.name);
            setRows([]);
            setError('');
            try {
                const rawData = await parsePeachtreeExcel(file);
                if (!rawData || !rawData.length) {
                    setError('The file is missing required headers or contains no valid data.');
                    return;
                }

                // Normalize column keys by trimming whitespace
                const extractedData = rawData.map((row: any) => {
                    const normalized: any = {};
                    for (const key of Object.keys(row)) {
                        normalized[key.trim()] = row[key];
                    }
                    return normalized;
                });

                const firstRow = extractedData[0];

                if (selectedTemplate === 'template1') {
                    const requiredHeaders = ['Invoice Date', 'SKU Code', 'SKU Name', 'Total No. of PCs'];
                    const missing = requiredHeaders.filter(h => !(h in firstRow));
                    if (missing.length > 0) {
                        setError(`The uploaded file does not match Template 1. Missing columns: ${missing.join(', ')}`);
                        return;
                    }

                    setRows(extractedData.map((row: any) => ({
                        id: randomId(),
                        invoiceDate: row['Invoice Date'] ? (dayjs(row['Invoice Date']).isValid() ? dayjs(row['Invoice Date']).format('M/D/YY') : String(row['Invoice Date'])) : '',
                        van: row['VAN'] != null ? String(row['VAN']) : '',
                        skuCode: row['SKU Code'] != null ? String(row['SKU Code']) : '',
                        skuName: row['SKU Name'] != null ? String(row['SKU Name']) : '',
                        totalQuantityInPcs: Number(row['Total No. of PCs']) || 0,
                        netAmount: Number(row['Net Amount']) || 0,
                        destination: row['Destination'] != null ? String(row['Destination']) : '',
                    })));

                    const csv = convertToCSVTemplate1(extractedData);
                    setCsvData(csv);
                } else {
                    const requiredHeaders = [
                        'Document No',
                        'Customer Name',
                        'TIN',
                        'FS Invoice No',
                        'MRC No',
                        'Sales Date',
                        'Item Description',
                        'Quantity',
                        'Sales Unit Price',
                        'Total Before Tax',
                        'Total Tax',
                        'Grand Total'
                    ];
                    const missing = requiredHeaders.filter(h => !(h in firstRow));
                    if (missing.length > 0) {
                        setError(`The uploaded file does not match Template 2. Missing columns: ${missing.join(', ')}`);
                        return;
                    }

                    setRows(extractedData.map((row: any) => ({
                        id: randomId(),
                        documentNo: row['Document No'] != null ? String(row['Document No']) : '',
                        customerName: row['Customer Name'] != null ? String(row['Customer Name']) : '',
                        tin: row['TIN'] != null ? String(row['TIN']) : '',
                        bankAccountId: row['Bank Account ID'] != null
                            ? String(row['Bank Account ID'])
                            : (row['Bank Account Id'] != null
                                ? String(row['Bank Account Id'])
                                : (row['bank account id'] != null
                                    ? String(row['bank account id'])
                                    : (row['Bank'] != null
                                        ? String(row['Bank'])
                                        : (row['bank'] != null ? String(row['bank']) : '')))),
                        fsInvoiceNo: row['FS Invoice No'] != null ? String(row['FS Invoice No']) : '',
                        mrcNo: row['MRC No'] != null ? String(row['MRC No']) : '',
                        salesDate: row['Sales Date'] ? (dayjs(row['Sales Date']).isValid() ? dayjs(row['Sales Date']).format('M/D/YY') : String(row['Sales Date'])) : '',
                        itemDescription: row['Item Description'] != null ? String(row['Item Description']) : '',
                        quantity: Number(row['Quantity']) || 0,
                        salesUnitPrice: Number(row['Sales Unit Price']) || 0,
                        totalBeforeTax: Number(row['Total Before Tax']) || 0,
                        totalTax: Number(row['Total Tax']) || 0,
                        grandTotal: Number(row['Grand Total']) || 0,
                    })));

                    const csv = convertToCSVTemplate2(extractedData);
                    setCsvData(csv);
                }
            } catch (err: any) {
                setError(err?.message || 'Failed to parse Excel file.');
            } finally {
                event.target.value = '';
            }
        }
    };
    const importSalesPlanAMutation = useMutation({
        mutationFn: importSalesPlanA,
        mutationKey: ['importSalesPlanAMutation'],
        onSuccess: () => {
            toast.success(`${documentTitle} Imported Successfully`)
            onClose()
        },
        onError: (error) => {
            toast.error(error.message)
        }
    })
    const handleSalesImport = () => {
        if (!branch) {
            toast.error('Please select a branch')
            return
        }
        if (!consignee && selectedTemplate === 'template1') {
            toast.error('Please select a consignee')
            return
        }
        if (!fsRange && selectedTemplate === 'template1') {
            toast.error('Please enter fs# range')
            return
        }
        if (!csvData) {
            toast.error('Please upload a file')
            return
        }
        const formData = new FormData()
        formData.append('branch', branch?.code)
        formData.append('consignee', consignee?.code)
        formData.append('code', fsRange)
        formData.append('voucherDef', documentDef)
        formData.append('template', selectedTemplate)
        const csvBlob = new Blob([csvData], { type: 'text/csv' });
        formData.append('csvFileReport', csvBlob,)
        const activity_data = {
            orgUnitDef: branch?.code,
            device: null,
            user: localStorage.getItem('code'),
            activitiyDefinition: 'AD-000000049',
        }
        const activityData = JSON.stringify(activity_data)
        formData.append('activity_data', activityData)
        importSalesPlanAMutation.mutate(formData)
    }
    const handleClose = () => {
        setRows([])
        setCsvData(null)
        setFileName('')
        setFsRange('')
        // setSelectedTemplate('template1')
        setBranch(null)
        setBranchInputValue('')
        setConsignee(null)
        setConsigneeInputValue('')
        setError('')
        onClose()
    }
    React.useEffect(() => {
        if (Array.isArray(userDetail?.organizationunitdefinition) && userDetail?.organizationunitdefinition?.length > 0) {
            setBranch(userDetail?.organizationunitdefinition?.find((b: any) => b?.code === activeBranch))
            if (userDetail?.organizationunitdefinition?.length > 1) {
                setBranchSelectionOff(false)
            }
        }
    }, [userDetail, activeBranch])
    // --- Render Method ---

    useEffect(() => {
        if (Array.isArray(importTemplateSetting) && importTemplateSetting.length > 0) {
            const conf = importTemplateSetting[0]
            if (conf?.currentValue) {
                setSelectedTemplate(conf?.currentValue)
            }
        }
    }, [importTemplateSetting])
    return (
        <Box sx={{ backgroundColor: '#ebedef', p: 1, height: '100vh', display: 'flex', flexDirection: 'column', gap: 1, }}>
            {
                importTemplateLoading ? (
                    <Box sx={{ alignSelf: 'center' }}>
                        <FadingBalls color='black' />
                    </Box>
                ) :
                    (
                        <>
                            <Paper elevation={3} sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 1, }}>
                                <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    justifyContent={'space-between'}
                                >
                                    <Typography>
                                        {
                                            `Import ${documentTitle}`
                                        }
                                    </Typography>
                                    <Stack direction='row' alignItems='center' gap={1}>
                                        <IconButton onClick={() => setHideFilterSection(prev => !prev)}>
                                            {hideFilterSection ? <FilterAlt /> : <FilterAltOff />}
                                        </IconButton>
                                        <Divider orientation='vertical' flexItem />
                                        <IconButton onClick={handleClose}>
                                            <Close color='error' />
                                        </IconButton>
                                    </Stack>
                                </Stack>
                                <Divider />
                                {
                                    !hideFilterSection && (
                                        <>
                                            {/* --- Controls Section --- */}
                                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 2, alignItems: 'center' }}>
                                                <Autocomplete
                                                    disabled={branchSelectionOff}
                                                    value={branch}
                                                    onChange={(event: any, newValue: any) => {
                                                        setBranch(newValue);
                                                    }}
                                                    inputValue={branchInputValue}
                                                    disableClearable
                                                    onInputChange={(event, newInputValue) => {
                                                        setBranchInputValue(newInputValue);
                                                    }}
                                                    options={userDetail?.organizationunitdefinition ? userDetail?.organizationunitdefinition : []}
                                                    getOptionLabel={(option: any) => option?.branchdesc}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            label="Branch"
                                                        />
                                                    )}
                                                    renderOption={(props, option, { inputValue }) => {
                                                        const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
                                                        const descriptionParts = parse(option.branchdesc, descriptionMatches);
                                                        return (

                                                            <Box component='li' sx={{ display: "flex" }} {...props} >
                                                                <li style={{ flexGrow: 1 }}>
                                                                    <div>
                                                                        {descriptionParts?.map((part: any, index: number) => (
                                                                            <span
                                                                                key={index}
                                                                                style={{
                                                                                    fontWeight: part.highlight ? 700 : 400,
                                                                                    color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                                                }}
                                                                            >
                                                                                {part.text.toLowerCase()}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </li>
                                                            </Box>

                                                        );
                                                    }}
                                                />
                                                <Autocomplete
                                                    disableCloseOnSelect
                                                    options={constructConsignees(consignees || [])?.consignee || []}
                                                    getOptionLabel={(option: any) => option?.name}
                                                    renderInput={(params) => <TextField {...params} label={constructConsignees(consignees || [])?.gslName ? constructConsignees(consignees || [])?.gslName : 'Consignee'} />}
                                                    value={consignee}
                                                    inputValue={consigneeInputValue}
                                                    onInputChange={handleConsigneeInputChange}
                                                    filterOptions={supplierFilterOptions}
                                                    onChange={handleConsigneeChange}
                                                    disabled={selectedTemplate === 'template2'}
                                                    renderOption={(props, option, { selected, inputValue }) => {
                                                        const { key, ...restProps } = props as any;
                                                        const nameMatches = match(option?.name, inputValue, { insideWords: true });
                                                        const nameParts = parse(option?.name, nameMatches);
                                                        const codeMatches = match(option?.code, inputValue, { insideWords: true });
                                                        const codeParts = parse(option?.code, codeMatches);
                                                        return (
                                                            <Box key={option.code} component='li' sx={{ display: "flex" }} {...restProps} >
                                                                <li style={{ flexGrow: 1 }}>
                                                                    <div>
                                                                        {nameParts.map((part: any, index: number) => (
                                                                            <span
                                                                                key={index}
                                                                                style={{
                                                                                    fontWeight: part.highlight ? 700 : 400,
                                                                                    color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                                                }}
                                                                            >
                                                                                {part.text.toLowerCase()}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </li>

                                                                <li>
                                                                    <div>
                                                                        {codeParts.map((part: any, index: number) => (
                                                                            <span
                                                                                key={index}
                                                                                style={{
                                                                                    fontWeight: part.highlight ? 700 : 400,
                                                                                    color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                                                }}
                                                                            >
                                                                                {part.text}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </li>

                                                            </Box>

                                                        );
                                                    }}
                                                />
                                                <TextField
                                                    label="Custom Code"
                                                    value={fsRange}
                                                    onChange={(e) => setFsRange(e.target.value)}
                                                    disabled={selectedTemplate === 'template2'}
                                                />
                                                {/* <TextField
                                                    select
                                                    label="Template"
                                                    value={selectedTemplate}
                                                    onChange={handleTemplateChange}
                                                    disabled
                                                >
                                                    <MenuItem value="template1">Template 1</MenuItem>
                                                    <MenuItem value="template2">Template 2</MenuItem>
                                                </TextField> */}
                                                <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                                                    <Button
                                                        variant="contained"
                                                        component="label"
                                                        color="primary"
                                                    >
                                                        Import Excel File
                                                        <input
                                                            type="file"
                                                            hidden
                                                            accept=".xlsx, .csv, .xls"
                                                            onChange={handleFileUpload}
                                                        />
                                                    </Button>

                                                </Stack>
                                            </Box>

                                            {/* --- File Name and Error Display --- */}
                                            {fileName && (
                                                <Typography variant="body1">
                                                    <strong>File:</strong> {fileName}
                                                </Typography>
                                            )}

                                        </>
                                    )
                                }
                                {error && (
                                    <Alert severity="error" sx={{ mb: 2 }}>
                                        {error}
                                    </Alert>
                                )}

                                {/* --- Data Grid Section --- */}

                            </Paper>

                            <Box sx={{ width: '100%', backgroundColor: 'white', p: 1 }}>
                                <Typography gutterBottom sx={{ mb: 2, color: 'text.secondary' }}>
                                    Imported Data Preview
                                </Typography>
                                <Box sx={{ height: `calc(100vh - ${rows.length === 0 ? hideFilterSection ? '200px' : '245px' : hideFilterSection ? '240px' : '320px'})` }}>
                                    <StyledDataGrid
                                        rows={rows}
                                        columns={columns}
                                        disableRowSelectionOnClick
                                        density='compact'
                                    />
                                </Box>
                            </Box>

                            {
                                rows.length > 0 && (
                                    <Paper sx={{ p: 1 }}>
                                        <Stack spacing={.5} alignItems={'center'} direction={'row'} justifyContent={'flex-end'}>
                                            <Typography variant='body2'>
                                                Sub Total - <Box component='span' fontWeight={'bold'} sx={{ textDecoration: 'underline' }}>
                                                    {formatNumber(subTotal)}
                                                </Box>
                                            </Typography>
                                            <Typography variant='body2'>
                                                Tax Amount - <Box component='span' fontWeight={'bold'} sx={{ textDecoration: 'underline' }}>
                                                    {formatNumber(taxAmount)}
                                                </Box>
                                            </Typography>
                                            <Typography variant='body2'>
                                                Total - <Box component='span' fontWeight={'bold'} sx={{ textDecoration: 'underline' }}>
                                                    {formatNumber(total)}
                                                </Box>
                                            </Typography>
                                        </Stack>
                                    </Paper>
                                )
                            }
                            <Paper elevation={3} sx={{ p: 1, display: 'flex', flexDirection: 'row', gap: 1, }}>
                                <Stack
                                    direction={'row'}
                                    alignItems={'center'}
                                    spacing={1}
                                >
                                    <Button
                                        size='small'
                                        disabled={rows.length === 0 || importSalesPlanAMutation.isPending}
                                        onClick={handleSalesImport}
                                    >
                                        Save
                                    </Button>
                                    <Button
                                        variant='text'
                                        size='small'
                                        onClick={handleClose}
                                    >
                                        Cancel
                                    </Button>
                                </Stack>
                                <Divider />
                            </Paper>
                        </>
                    )
            }
        </Box>
    );
}
