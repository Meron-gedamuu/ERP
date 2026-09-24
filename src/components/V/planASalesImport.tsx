import React, { useState } from 'react';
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
    createFilterOptions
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
import { parsePeachtreeExcel, PeachtreeRecord } from '../../Utils/parsePeachtreeExcel';
import { randomId } from '@mui/x-data-grid-generator';
import dayjs from 'dayjs';
import importSalesPlanA from '../../api/consumption/importSalesPlanA';
import { formatNumber } from '../../Utils/formatNumber';

interface PlanAImportProps {
    onClose: () => void,
    documentDef: string,
    documentTitle: string,
}
interface PlanAImportRows {
    id: string,
    invoiceDate: string
    van: string
    skuCode: string
    skuName: string
    totalQuantityInPcs: number
    netAmount: number,
}
export default function PlanAImport(props: PlanAImportProps) {
    const { onClose, documentDef, documentTitle } = props
    const theme = useTheme();
    const [hideFilterSection, setHideFilterSection] = React.useState(false)
    const { activeBranch, userDetail } = React.useContext(BranchContext)
    const [rows, setRows] = useState<PlanAImportRows[]>([]);
    const [error, setError] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
    const [csvData, setCsvData] = useState<string | null>(null);
    const [fsRange, setFsRange] = useState('')
    const [branch, setBranch] = useState<any>(null)
    const [branchInputValue, setBranchInputValue] = useState('');
    const [branchSelectionOff, setBranchSelectionOff] = React.useState(true)
    const supplierFilterOptions = createFilterOptions({
        stringify: (option: any) => option.name + option.code
    });
    const [consignee, setConsignee] = React.useState<any>(null)
    const [consigneeInputValue, setConsigneeInputValue] = React.useState('')
    const handleConsigneeChange = (e: any, newValue: any) => {

        setConsignee(newValue)
    }
    const handleConsigneeInputChange = (e: any, newValue: any) => {

        setConsigneeInputValue(newValue)
    }
    const { data: consignees } = useQuery({
        queryKey: ['get_consignees', 106, branch?.id],
        queryFn: () => getConsigneeOfDocumentDef(Number(documentDef), branch?.code),
    })
    // --- Column Definitions for DataGrid with Type ---
    const columns: GridColDef[] = [
        { field: 'invoiceDate', headerName: 'Invoice Date', flex: 1, },
        { field: 'van', headerName: 'Van', flex: 1, },
        { field: 'skuCode', headerName: 'SKU Code', flex: 1, },
        { field: 'skuName', headerName: 'SKU Name', flex: 1, },
        { field: 'totalQuantityInPcs', headerName: 'Total Qty In Pcs', type: 'number', flex: 1, },
        { field: 'netAmount', headerName: 'Net Amount', type: 'number', flex: 1, },
        { field: 'destination', headerName: 'Destination', flex: 1, },
    ];
    const convertToCSV = (data: any[]): string => {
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
            row['Invoice Date'],
            row['VAN'],
            row['SKU Code'],
            row['SKU Name'],
            row['Total No. of PCs'],
            row['Net Amount'],
            row['Destination']
        ]);
        return [header, ...rows].map(r => r.join(',')).join('\n');
    };
    const total = rows.reduce((acc, cv) => acc + (Number(cv?.netAmount) || 0), 0)
    const subTotal = total / 1.15
    const taxAmount = total - subTotal
    // --- File Validation and Processing Logic with Type-Safety ---
    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (file) {
            setFileName(file?.name);
            setRows([]);
            setError('');
            const extractedData = await parsePeachtreeExcel(file);
            if (!extractedData.length) {
                setError('The file is missing required headers or contains no valid data.');
                return;
            }
            setRows(extractedData?.map((row: PeachtreeRecord) => {
                return {
                    id: randomId(),
                    invoiceDate: dayjs(row['Invoice Date']).format('M/D/YY') as string,
                    van: row['VAN'] as string,
                    skuCode: `${row['SKU Code']}` as string,
                    skuName: row['SKU Name'] as string,
                    totalQuantityInPcs: row['Total No. of PCs'] as number,
                    netAmount: row['Net Amount'] as number,
                    destination: row['Destination'] as string,
                }
            }))
            const csv = convertToCSV(extractedData?.map((row: PeachtreeRecord) => {
                return {
                    ...row,
                    'Invoice Date': dayjs(row['Invoice Date']).format('M/D/YYYY') as string,
                }
            }));
            setCsvData(csv);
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
        if (!consignee) {
            toast.error('Please select a consignee')
            return
        }
        if (!fsRange) {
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
    return (
        <Box sx={{ backgroundColor: '#ebedef', p: 1, height: '100vh', display: 'flex', flexDirection: 'column', gap: 1, }}>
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
                            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr 1fr' }, gap: 3, alignItems: 'center' }}>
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
                                    options={consignees?.consignee ? consignees?.consignee : []}
                                    getOptionLabel={(option: any) => option?.name}
                                    renderInput={(params) => <TextField {...params} label={consignees?.gslName ? consignees?.gslName : 'Consignee'} />}
                                    value={consignee}
                                    inputValue={consigneeInputValue}
                                    onInputChange={handleConsigneeInputChange}
                                    filterOptions={supplierFilterOptions}
                                    onChange={handleConsigneeChange}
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
                                />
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
                                            accept=".xlsx, .csv"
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
        </Box>
    );
}
