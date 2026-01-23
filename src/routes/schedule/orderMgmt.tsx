import { Close, FilterAlt, ExpandMore } from "@mui/icons-material";
import { Box, Divider, IconButton, Stack, Typography, Paper, Modal, Button, Grid, Autocomplete, TextField, createFilterOptions, useTheme, Accordion, AccordionSummary, AccordionDetails, Alert } from "@mui/material";
import { FadingBalls } from "react-cssfx-loading";

import { GridColDef } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useContext, useState } from "react";
import { DateTimePicker } from "@mui/x-date-pickers";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { BranchContext } from "../../components/context/branchContext";
import { useQuery } from "@tanstack/react-query";
import getItems from "../../api/Warehouse/item/getItems";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import getActiveProductionMachines from "../../api/schedule/getActiveProductionMachines";
import { Dayjs } from "dayjs";
import React from "react";
import getOrderMgmtReport from "../../api/schedule/getOrderMgmtReport";
import useReactRouterQuery from "../../Utils/hooks/useQuery";
interface OrderMgmtProps {
    handleClose?: () => void
}
interface ApiDelivery {
    order: string | null;
    customer: string;
    customerName: string;
    project: string | null;
    site: string | null;
    product: string | null;
    productName: string | null;
    batchStart: string | null;
    batchEnd: string | null;
    plateNumber: string | null;
    customerPhoneNumber: string | null;
    orderedQuantity: number;
    deliveredQuantity: number;
    producedQuantity: number;
    remainingQuantity: number;
    plant: string | null;
    driver: string | null;
}

interface ApiOrder {
    orderNumber: string | null;
    totalOrderedQuantity: number;
    totalProducedQuantity: number;
    totalDeliveredQuantity: number;
    remainingQuantity: number;
    completionPercentage: number;
    deliveryCount: number;
    data: ApiDelivery[];
}

interface ApiCustomerRecord {
    customer: string;
    customerName: string;
    totalOrderedQuantity: number;
    totalProducedQuantity: number;
    totalDeliveredQuantity: number;
    totalRemainingQuantity: number;
    completionPercentage: number;
    orderCount: number;
    deliveryCount: number;
    orders: ApiOrder[];
}
const columns: GridColDef[] = [
    { field: 'order', headerName: 'Order #', width: 100, valueFormatter: (value) => value || 'N/A' },
    { field: 'customerName', headerName: 'Customer', flex: 1, },
    { field: 'project', headerName: 'Project', flex: .5, valueFormatter: (value) => value || 'N/A' },
    { field: 'site', headerName: 'Site', flex: .5, valueFormatter: (value) => value || 'N/A' },
    { field: 'productName', headerName: 'Product', flex: 1, valueFormatter: (value) => value || 'N/A' },
    { field: 'batchStart', headerName: 'Batch Start', flex: 1, valueFormatter: (value) => value || 'N/A' },
    { field: 'batchEnd', headerName: 'Batch End', flex: 1, valueFormatter: (value) => value || 'N/A' },
    { field: 'orderedQuantity', headerName: 'Order Qty', width: 100, type: 'number' },
    { field: 'deliveredQuantity', headerName: 'Delivered Qty', width: 110, type: 'number' },
    { field: 'producedQuantity', headerName: 'Produced Qty', width: 110, type: 'number' },
    { field: 'remainingQuantity', headerName: 'Remaining Qty', width: 120, type: 'number' },
    { field: 'plant', headerName: 'Plant', flex: .5, valueFormatter: (value) => value || 'N/A' },
    { field: 'plateNumber', headerName: 'Plate #', flex: 1, valueFormatter: (value) => value || 'N/A' },
    { field: 'driver', headerName: 'Driver', flex: .5, valueFormatter: (value) => value || 'N/A' },
];


export default function OrderMgmt({ handleClose }: OrderMgmtProps) {
    const query = useReactRouterQuery();
    const providedCustomer = query.get('customer')
    const providedSchedule = query.get('schedule')
    const { smallScreen } = useSmallScreen()
    const navigate = useNavigate()
    const [openFilter, setOpenFilter] = useState(false)
    const articleFilterOptions = createFilterOptions({
        stringify: (option: any) => option.ArticleName + option.ArticleCode
    });
    const customerFilterOptions = createFilterOptions({
        stringify: (option: any) => option.name + option.OrganizationCode
    });
    const { activeBranch } = useContext(BranchContext)
    const [openProduct, setOpenProduct] = useState(false)
    const theme = useTheme();
    const [product, setProduct] = React.useState<any>(null)
    const [proudctInputValue, setProductInputValue] = React.useState('')
    const [customer, setCustomer] = React.useState<any>(null)
    const [customerInputValue, setCustomerInputValue] = React.useState('')
    const [machine, setMachine] = React.useState<any>(null)
    const [machineInputValue, setMachineInputValue] = React.useState('')
    const [startTime, setStartTime] = React.useState<Dayjs | null>(null)
    const [endTime, setEndTime] = React.useState<Dayjs | null>(null)
    const [plateNumber, setPlateNumber] = React.useState('')
    const [orderNumber, setOrderNumber] = React.useState('')
    const [expanded, setExpanded] = React.useState<string | false>(providedCustomer || false)

    React.useEffect(() => {
        if (providedCustomer) {
            setExpanded(providedCustomer)
        }
    }, [providedCustomer])

    const handleAccordionChange = (panel: string) => (_: React.SyntheticEvent, isExpanded: boolean) => {
        setExpanded(isExpanded ? panel : false);
    };
    const handleProductChagne = (newValue: any) => {
        setProduct(newValue)
    }

    const handleProductInputChagne = (newValue: string) => {
        setProductInputValue(newValue)
    }
    const handleCustomerChagne = (newValue: any) => {
        setCustomer(newValue)
        if (newValue?.OrganizationCode) {
            setExpanded(newValue.OrganizationCode)
        }
    }
    const handleCustomerInputChagne = (newValue: string) => {
        setCustomerInputValue(newValue)
    }
    const handleMachineChagne = (newValue: any) => {
        setMachine(newValue)
    }
    const handleMachineInputChagne = (newValue: string) => {
        setMachineInputValue(newValue)
    }

    const handleStartTimeChange = (newValue: Dayjs | null) => {
        setStartTime(newValue)
    }
    const handleEndTimeChange = (newValue: Dayjs | null) => {
        setEndTime(newValue)
    }
    const [searchParams, setSearchParams] = useSearchParams();
    const params = new URLSearchParams(searchParams.toString());
    const addSearchParam = (name: string, value: string) => {
        params.set(name, value);
        setSearchParams(params);
    };
    const removePrams = (name: string,) => {
        params.delete(name);
        setSearchParams(params);
    };
    const { data: products, isLoading: productsLoading } = useQuery({
        queryKey: ['get_Products', activeBranch],
        queryFn: () => getItems({ branch: activeBranch, type: 2 }),
        enabled: openProduct
    })

    const { data: consigneeList } = useQuery({
        queryKey: ['consigneeList'],
        queryFn: () => getConsigneesForDocumentBrowser({
            gslType: 6,
        })
    })
    const { data: productionMachines } = useQuery({
        queryKey: ['get_production_machines'],
        queryFn: () => getActiveProductionMachines(),
    })
    const { data: getOrderMgmtReportData, isLoading: getOrderMgmtReportLoading, isError: getOrderMgmtReportError, error: getOrderMgmtReportErrorInfo, refetch } = useQuery({
        queryKey: ['get_order_mgmt_report', query],
        queryFn: () => getOrderMgmtReport({
            customer: providedCustomer ? providedCustomer : customer ? customer?.OrganizationCode : undefined,
        }),
    })

    const handleFilterChange = () => {
        refetch()
        setOpenFilter(false)
    }
    return (
        <>
            <Stack spacing={1} sx={{ p: 1, height: 'calc(100vh - 80px)', backgroundColor: 'white', m: 1, }}>
                <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                >
                    <Typography variant='h6' fontWeight="bold">
                        Order Management
                    </Typography>

                    <Stack spacing={1} direction={'row'} alignItems={'center'}>
                        <IconButton onClick={() => setOpenFilter(true)}>
                            <FilterAlt color="primary" />
                        </IconButton>
                        <Divider orientation="vertical" flexItem />
                        <IconButton onClick={() => {
                            if (handleClose) {
                                handleClose()
                            }
                            else {
                                navigate(-1)
                            }
                        }}>
                            <Close color="error" />
                        </IconButton>
                    </Stack>
                </Stack>
                <Divider />
                <Box sx={{ flex: 1, overflowY: 'auto', mt: 1 }}>
                    {getOrderMgmtReportLoading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                            <FadingBalls color={theme.palette.primary.main} />
                        </Box>
                    ) : getOrderMgmtReportError ? (
                        <Box sx={{ p: 2 }}>
                            <Alert severity="error">
                                {(getOrderMgmtReportErrorInfo as any)?.message || "Failed to load order management report"}
                            </Alert>
                        </Box>
                    ) : getOrderMgmtReportData?.length === 0 ? (
                        <Box sx={{ p: 2 }}>
                            <Alert severity="info" variant="outlined">
                                No orders or deliveries found for the selected criteria.
                            </Alert>
                        </Box>
                    ) : (
                        <Stack spacing={1}>

                            {((getOrderMgmtReportData && Array.isArray(getOrderMgmtReportData)) ? (getOrderMgmtReportData as ApiCustomerRecord[]) : []).map((customerRecord) => {
                                const flattenedDeliveries = customerRecord.orders.flatMap((order, orderIdx) =>
                                    order.data.map((delivery, deliveryIdx) => ({
                                        ...delivery,
                                        id: `${customerRecord.customer}-${orderIdx}-${deliveryIdx}`
                                    }))
                                );

                                return (
                                    <Accordion
                                        key={customerRecord.customer}
                                        elevation={0}
                                        expanded={expanded === customerRecord.customer}
                                        onChange={handleAccordionChange(customerRecord.customer)}
                                        sx={{
                                            border: '1px solid #e0e0e0',
                                            '&:before': { display: 'none' },
                                            mb: 1
                                        }}
                                    >
                                        <AccordionSummary
                                            expandIcon={<ExpandMore />}
                                            sx={{
                                                bgcolor: '#f5f5f5',
                                                borderLeft: '5px solid #1976d2',
                                                '& .MuiAccordionSummary-content': {
                                                    alignItems: 'center'
                                                }
                                            }}
                                        >
                                            <Typography variant="subtitle1" fontWeight="bold" color="primary">
                                                {customerRecord.customerName}
                                            </Typography>
                                            <Typography variant="caption" sx={{ ml: 2, color: 'text.secondary' }}>
                                                ({customerRecord.orderCount} {customerRecord.orderCount === 1 ? 'Order' : 'Orders'}, {customerRecord.deliveryCount} Deliveries)
                                            </Typography>
                                        </AccordionSummary>
                                        <AccordionDetails sx={{ p: 0 }}>
                                            <Box sx={{ width: '100%' }}>
                                                <StyledDataGrid
                                                    rows={flattenedDeliveries}
                                                    columns={columns}
                                                    getRowClassName={(params) => params.row.order === providedSchedule ? 'row-style--highlighted' : ''}
                                                    density="compact"
                                                    disableRowSelectionOnClick
                                                    hideFooter
                                                    autoHeight
                                                    initialState={{
                                                        columns: {
                                                            columnVisibilityModel: {
                                                                id: false,
                                                                order: smallScreen ? false : true,
                                                                customerName: false,
                                                                project: smallScreen ? false : true,
                                                                site: smallScreen ? false : true,
                                                                productName: true,
                                                                batchStart: smallScreen ? false : true,
                                                                batchEnd: smallScreen ? false : true,
                                                                orderedQuantity: smallScreen ? false : true,
                                                                deliveredQuantity: true,
                                                                producedQuantity: smallScreen ? false : true,
                                                                remainingQuantity: smallScreen ? false : true,
                                                                plant: smallScreen ? false : true,
                                                                plateNumber: true,
                                                                driver: smallScreen ? false : true
                                                            }
                                                        }
                                                    }}
                                                />
                                            </Box>
                                        </AccordionDetails>
                                    </Accordion>
                                )
                            })}
                        </Stack>
                    )}
                </Box>


            </Stack>
            <Modal open={openFilter} onClose={() => setOpenFilter(false)}>
                <Box
                    sx={{
                        position: 'absolute',
                        left: smallScreen ? 1 : 100,
                        width: smallScreen ? '100%' : '85%',
                        bgcolor: 'background.paper',
                        p: smallScreen ? 1 : 2,
                        pl: smallScreen ? 1 : 3,
                        pr: smallScreen ? 3 : 8,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                        top: smallScreen ? 1 : 10,
                    }}
                >
                    <Stack
                        spacing={1}
                        sx={{
                            p: 1,
                        }}
                    >
                        <Stack
                            direction={'row'}
                            alignItems={'center'}
                            justifyContent={'space-between'}
                        >
                            <Typography>
                                Filter Orders
                            </Typography>
                            <IconButton onClick={() => setOpenFilter(false)}>
                                <Close color="error" />
                            </IconButton>
                        </Stack>
                        <Divider />
                        <Grid
                            container
                            spacing={2}

                        >
                            <Grid
                                item
                                xs={12}
                                sm={4}
                            >
                                <Autocomplete
                                    options={
                                        products || []
                                    }
                                    renderInput={(params) => <TextField {...params}
                                        label={`Product`}
                                    />}
                                    sx={{
                                        width: '100%',
                                    }}
                                    open={openProduct}
                                    loading={productsLoading}
                                    onOpen={() => setOpenProduct(true)}
                                    onClose={() => setOpenProduct(false)}
                                    value={product}
                                    inputValue={proudctInputValue}
                                    onInputChange={(_, newValue) => (
                                        handleProductInputChagne(newValue)
                                    )}
                                    filterOptions={articleFilterOptions}
                                    onChange={(_, newValue) => {
                                        handleProductChagne(newValue)
                                    }}
                                    getOptionLabel={(option: any) => `${option.ArticleName}`}
                                    renderOption={(props, option, { inputValue }) => {
                                        const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                                        const nameParts = parse(option.ArticleName, nameMatches);
                                        const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                                        const codeParts = parse(option.ArticleCode, codeMatches);
                                        return (

                                            <Box component='li' sx={{ display: "flex" }} {...props} >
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
                            </Grid>

                            <Grid
                                item
                                xs={12}
                                sm={4}
                            >
                                <Autocomplete
                                    options={consigneeList ? consigneeList : []}
                                    renderInput={(params) => <TextField {...params}
                                        label={
                                            'Customer'
                                        }
                                    />}
                                    value={customer}
                                    inputValue={customerInputValue}
                                    onInputChange={(event, newInputValue) => {
                                        handleCustomerInputChagne(newInputValue);
                                    }}
                                    filterOptions={customerFilterOptions}
                                    onChange={(event, newValue) => {
                                        removePrams('customer')
                                        handleCustomerChagne(newValue)
                                    }}
                                    getOptionLabel={(option: any) => `${option.OrganizationCode}`}
                                    renderOption={(props, option, { inputValue }) => {
                                        const nameMatches = match(option.name, inputValue, { insideWords: true });
                                        const nameParts = parse(option.name, nameMatches);
                                        const codeMatches = match(option.OrganizationCode, inputValue, { insideWords: true });
                                        const codeParts = parse(option.OrganizationCode, codeMatches);
                                        return (
                                            <Box component='li' sx={{ display: "flex" }} {...props} >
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
                            </Grid>
                            <Grid
                                item
                                xs={12}
                                sm={4}
                            >
                                <Autocomplete
                                    options={productionMachines || []}
                                    renderInput={(params) => <TextField {...params} label="Machine" />}
                                    getOptionLabel={(option: any) => `${option?.name}`}
                                    value={machine}
                                    inputValue={machineInputValue}
                                    onInputChange={(event, newInputValue) => {
                                        handleMachineInputChagne(newInputValue);
                                    }}
                                    isOptionEqualToValue={(option, value) => option?.id === value?.id}
                                    onChange={(event, newValue) => {
                                        handleMachineChagne(newValue)
                                    }}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <DateTimePicker
                                    label="Start Date & Time"
                                    sx={{
                                        width: '100%'
                                    }}
                                    value={startTime}
                                    onChange={(value) => handleStartTimeChange(value)}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <DateTimePicker
                                    label="End Date & Time"
                                    sx={{
                                        width: '100%'
                                    }}
                                    value={endTime}
                                    onChange={(value) => handleEndTimeChange(value)}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Order #"
                                    sx={{
                                        width: '100%'
                                    }}
                                    value={orderNumber}
                                    onChange={(e) => setOrderNumber(e.target.value)}
                                />
                            </Grid>
                            <Grid item xs={12} sm={4}>
                                <TextField
                                    label="Plate #"
                                    sx={{
                                        width: '100%'
                                    }}
                                    value={plateNumber}
                                    onChange={(e) => setPlateNumber(e.target.value)}
                                />
                            </Grid>
                        </Grid>
                        <Divider />
                        <Stack
                            alignSelf={smallScreen ? 'center' : 'flex-end'}
                            direction={'row'}
                            alignItems={'center'}
                            spacing={1}
                        >
                            <Button
                                size="small"
                                onClick={() => {
                                    handleFilterChange()
                                }}
                            >
                                Search
                            </Button>
                            <Button
                                variant="text"
                                size="small"
                                onClick={() => setOpenFilter(false)}
                            >
                                Cancel
                            </Button>
                        </Stack>
                    </Stack>
                </Box>
            </Modal>
        </>
    )
}
