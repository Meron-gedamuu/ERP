import { Close, FilterAlt, ExpandMore } from "@mui/icons-material";
import { Box, Divider, IconButton, Stack, Typography, Paper, Modal, Button, Grid, Autocomplete, TextField, createFilterOptions, useTheme, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import { GridColDef } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { useNavigate } from "react-router-dom";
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
interface OrderMgmtProps {
    handleClose?: () => void
}
interface Order {
    id: string | number
    OrderNumber: string
    Customer: string
    project?: string,
    site?: string,
    product: string,
    batchStartTime: string
    batchEndTime: string
    orderQuantity: number,
    thisQuantity: number,
    remainingQuantity: number,
    plant: string
    vehiclePlateNumber: string
    driverName?: string
}

const sampleOrders: Order[] = [
    {
        id: 1,
        OrderNumber: "ORD-001",
        Customer: "Abyssinia Construction",
        project: "Bridge Project B1",
        site: "Site A",
        product: "C-25 Concrete",
        batchStartTime: "2026-01-13 08:00",
        batchEndTime: "2026-01-13 10:00",
        orderQuantity: 100,
        thisQuantity: 20,
        remainingQuantity: 80,
        plant: "Plant 01",
        vehiclePlateNumber: "ETH-12345",
        driverName: "Abebe Kebede"
    },
    {
        id: 2,
        OrderNumber: "ORD-002",
        Customer: "Sunshine Real Estate",
        project: "Apartment complex",
        site: "Site C",
        product: "C-30 Concrete",
        batchStartTime: "2026-01-13 09:30",
        batchEndTime: "2026-01-13 11:30",
        orderQuantity: 50,
        thisQuantity: 15,
        remainingQuantity: 35,
        plant: "Plant 02",
        vehiclePlateNumber: "ETH-67890",
        driverName: "Mulugeta Tesfaye"
    },
    {
        id: 3,
        OrderNumber: "ORD-003",
        Customer: "Federal Roads Authority",
        project: "Highway Expansion",
        site: "KM 45",
        product: "C-20 Concrete",
        batchStartTime: "2026-01-13 13:00",
        batchEndTime: "2026-01-13 15:00",
        orderQuantity: 200,
        thisQuantity: 50,
        remainingQuantity: 150,
        plant: "Plant 01",
        vehiclePlateNumber: "ETH-54321",
        driverName: "Tewodros Kassahun"
    },
    {
        id: 4,
        OrderNumber: "ORD-004",
        Customer: "Sunshine Real Estate",
        project: "Villas at CMC",
        site: "Block 5",
        product: "C-25 Concrete",
        batchStartTime: "2026-01-13 14:00",
        batchEndTime: "2026-01-13 16:00",
        orderQuantity: 80,
        thisQuantity: 30,
        remainingQuantity: 50,
        plant: "Plant 01",
        vehiclePlateNumber: "ETH-99887",
        driverName: "Kassahun Desta"
    },
    {
        id: 5,
        OrderNumber: "ORD-005",
        Customer: "Abyssinia Construction",
        project: "Warehouse Addis",
        site: "Kality",
        product: "C-30 Concrete",
        batchStartTime: "2026-01-13 15:30",
        batchEndTime: "2026-01-13 17:30",
        orderQuantity: 120,
        thisQuantity: 40,
        remainingQuantity: 80,
        plant: "Plant 02",
        vehiclePlateNumber: "ETH-77665",
        driverName: "Selamawit Tadesse"
    },
    {
        id: 6,
        OrderNumber: "ORD-006",
        Customer: "Midroc Construction",
        project: "HQ Tower",
        site: "Mexico",
        product: "C-35 Concrete",
        batchStartTime: "2026-01-13 08:30",
        batchEndTime: "2026-01-13 10:30",
        orderQuantity: 300,
        thisQuantity: 60,
        remainingQuantity: 240,
        plant: "Plant 01",
        vehiclePlateNumber: "ETH-22334",
        driverName: "Yonas Mekonnen"
    },
    {
        id: 7,
        OrderNumber: "ORD-007",
        Customer: "Yotek Construction",
        project: "Road Resurfacing",
        site: "Bole",
        product: "C-20 Concrete",
        batchStartTime: "2026-01-13 10:00",
        batchEndTime: "2026-01-13 12:00",
        orderQuantity: 150,
        thisQuantity: 45,
        remainingQuantity: 105,
        plant: "Plant 02",
        vehiclePlateNumber: "ETH-44556",
        driverName: "Berhanu Girma"
    },
    {
        id: 8,
        OrderNumber: "ORD-008",
        Customer: "Midroc Construction",
        project: "HQ Tower",
        site: "Mexico",
        product: "C-35 Concrete",
        batchStartTime: "2026-01-13 11:00",
        batchEndTime: "2026-01-13 13:00",
        orderQuantity: 300,
        thisQuantity: 50,
        remainingQuantity: 190,
        plant: "Plant 01",
        vehiclePlateNumber: "ETH-55667",
        driverName: "Samuel Alemu"
    },
    {
        id: 9,
        OrderNumber: "ORD-009",
        Customer: "Sunshine Real Estate",
        project: "Apartment complex",
        site: "Site C",
        product: "C-30 Concrete",
        batchStartTime: "2026-01-13 13:30",
        batchEndTime: "2026-01-13 15:30",
        orderQuantity: 50,
        thisQuantity: 10,
        remainingQuantity: 25,
        plant: "Plant 02",
        vehiclePlateNumber: "ETH-66778",
        driverName: "Daniel Teshome"
    },
    {
        id: 10,
        OrderNumber: "ORD-010",
        Customer: "Abyssinia Construction",
        project: "Bridge Project B1",
        site: "Site A",
        product: "C-25 Concrete",
        batchStartTime: "2026-01-13 16:00",
        batchEndTime: "2026-01-13 18:00",
        orderQuantity: 100,
        thisQuantity: 15,
        remainingQuantity: 65,
        plant: "Plant 01",
        vehiclePlateNumber: "ETH-88990",
        driverName: "Elias Haile"
    },
    {
        id: 11,
        OrderNumber: "ORD-011",
        Customer: "Yotek Construction",
        project: "Road Resurfacing",
        site: "Bole",
        product: "C-20 Concrete",
        batchStartTime: "2026-01-13 14:30",
        batchEndTime: "2026-01-13 16:30",
        orderQuantity: 150,
        thisQuantity: 30,
        remainingQuantity: 75,
        plant: "Plant 02",
        vehiclePlateNumber: "ETH-11223",
        driverName: "Fitsum Gebre"
    },
    {
        id: 12,
        OrderNumber: "ORD-012",
        Customer: "Federal Roads Authority",
        project: "Highway Expansion",
        site: "KM 45",
        product: "C-20 Concrete",
        batchStartTime: "2026-01-13 17:00",
        batchEndTime: "2026-01-13 19:00",
        orderQuantity: 200,
        thisQuantity: 40,
        remainingQuantity: 110,
        plant: "Plant 01",
        vehiclePlateNumber: "ETH-33445",
        driverName: "Habtamu Zeleke"
    }
];

const columns: GridColDef[] = [
    { field: 'OrderNumber', headerName: 'Order #', width: 100 },
    { field: 'Customer', headerName: 'Customer', flex: 1, },
    { field: 'project', headerName: 'Project', flex: .5 },
    { field: 'site', headerName: 'Site', flex: .5 },
    { field: 'product', headerName: 'Product', flex: 1 },
    { field: 'batchStartTime', headerName: 'Batch Start', flex: 1 },
    { field: 'batchEndTime', headerName: 'Batch End', flex: 1 },
    { field: 'orderQuantity', headerName: 'Order Qty', width: 100, type: 'number' },
    { field: 'thisQuantity', headerName: 'This Qty', width: 100, type: 'number' },
    { field: 'remainingQuantity', headerName: 'Remaining Qty', width: 100, type: 'number' },
    { field: 'plant', headerName: 'Plant', flex: .5 },
    { field: 'vehiclePlateNumber', headerName: 'Plate #', flex: 1, },
    { field: 'driverName', headerName: 'Driver', flex: .5 },
];

export default function OrderMgmt({ handleClose }: OrderMgmtProps) {
    // Group orders by customer
    const groupedOrders = sampleOrders.reduce((acc, order) => {
        if (!acc[order.Customer]) {
            acc[order.Customer] = [];
        }
        acc[order.Customer].push(order);
        return acc;
    }, {} as Record<string, Order[]>);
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
    const handleProductChagne = (newValue: any) => {
        setProduct(newValue)
    }

    const handleProductInputChagne = (newValue: string) => {
        setProductInputValue(newValue)
    }
    const handleCustomerChagne = (newValue: any) => {
        setCustomer(newValue)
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
                    <Stack spacing={1}>
                        {Object.entries(groupedOrders).map(([customer, orders]) => (
                            <Accordion
                                key={customer}
                                elevation={0}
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
                                        {customer}
                                    </Typography>
                                    <Typography variant="caption" sx={{ ml: 2, color: 'text.secondary' }}>
                                        ({orders.length} {orders.length === 1 ? 'Order' : 'Orders'})
                                    </Typography>
                                </AccordionSummary>
                                <AccordionDetails sx={{ p: 0 }}>
                                    <Box sx={{ width: '100%' }}>
                                        <StyledDataGrid
                                            rows={orders}
                                            columns={columns}
                                            density="compact"
                                            disableRowSelectionOnClick
                                            hideFooter
                                            autoHeight
                                            initialState={{
                                                columns: {
                                                    columnVisibilityModel: {
                                                        id: smallScreen ? false : true,
                                                        OrderNumber: smallScreen ? false : true,
                                                        Customer: true,
                                                        project: smallScreen ? false : true,
                                                        site: smallScreen ? false : true,
                                                        product: true,
                                                        batchStartTime: smallScreen ? false : true,
                                                        batchEndTime: smallScreen ? false : true,
                                                        orderQuantity: smallScreen ? false : true,
                                                        thisQuantity: true,
                                                        remainingQuantity: smallScreen ? false : true,
                                                        plant: smallScreen ? false : true,
                                                        vehiclePlateNumber: true,
                                                        driverName: smallScreen ? false : true
                                                    }
                                                }
                                            }}
                                        />
                                    </Box>
                                </AccordionDetails>
                            </Accordion>
                        ))}
                    </Stack>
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
                                    setOpenFilter(false)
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
