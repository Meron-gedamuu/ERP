import {
    Stack,
    Typography,
    IconButton,
    Button,
    Paper,
    Fade,
    CircularProgress,
    Box,
    Grid,
    Card,
    CardContent,
    Avatar,
    Drawer,
    MenuItem
} from "@mui/material";
import CloseIcon from '@mui/icons-material/Close';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React, { useEffect, useState } from 'react';
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import { useTheme } from '@mui/material';
import {
    Scale, CheckCircle,
    Inventory, Business, DirectionsCar,
    AddCircleOutline,
    FireTruckSharp
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from 'react-hot-toast'
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import ConsigneeForm from "../consignee/consigneeForm";
import getStores from "../../api/Warehouse/store/getStores";
import getItemsWithBalance from "../../api/Warehouse/item/getItemWithBalances";
import updateWeightBridgeData from "../../api/weighbridge/updateWeighBridgeRecord";
interface WeightBridgeFormProps {
    updateData: any,
    onClose: () => void,
}
export default function WeightBridgeForm(props: WeightBridgeFormProps) {
    const { updateData, onClose } = props
    const theme = useTheme()
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [openSuppliers, setOpenSuppliers] = useState(false)
    const [openTransporters, setOpenTransporters] = useState(false)
    const articleFilterOptions = createFilterOptions({
        stringify: (option: any) => option.name + option.article
    });
    const { data: suppliers, isLoading: suppliersLoading } = useQuery({
        queryKey: ['suppliers', updateData],
        queryFn: () => getConsigneesForDocumentBrowser({ gslType: 7 }),
        enabled: openSuppliers || Boolean(updateData?.supplier)
    })
    const { data: transporters, isLoading: transportersLoading } = useQuery({
        queryKey: ['transporters', updateData],
        queryFn: () => getConsigneesForDocumentBrowser({ gslType: 8 }),
        enabled: openTransporters || Boolean(updateData?.transporter)
    })
    const [openNewSupplier, setOpenNewSupplier] = useState(false);
    const [consigneeType, setConsigneeType] = useState<7 | 8>(7)
    const [item, setItem] = React.useState<any>(null);
    const [itemTestValue, setItemTestValue] = React.useState('');
    const [itemInputValue, setItemInputValue] = React.useState('');
    const [supplier, setSupplier] = React.useState<any>(null);
    const [supplierInputValue, setSupplierInputValue] = React.useState('');
    const [transporter, setTransporter] = React.useState<any>(null);
    const [transporterInputValue, setTransporterInputValue] = React.useState('');
    const handleItemValueChange = (_: any, newValue: any) => {
        setItem(newValue);
    };
    const handleItemInputValueChange = (_: any, newInputValue: any) => {
        setItemInputValue(newInputValue);
    };
    const [VehicleType, setVeichleType] = useState('')
    const [plateNumber, setPlateNumber] = React.useState('');
    const [inWeight, setInWeight] = React.useState('');
    const [outWeight, setOutWeight] = React.useState('');
    const netWeight = inWeight && outWeight ? Math.abs(Number(inWeight) - Number(outWeight)) : 0;
    const [store, setStore] = React.useState<any>(null);
    const [supplierDeliveryCode, setSupplierDeliveryCode] = React.useState('');
    const [storeInputValue, setStoreInputValue] = React.useState('');
    const [mineralNumber, setMineralNumber] = useState('')
    const [source, setSource] = useState('')

    const { data: stores } = useQuery({
        queryFn: () => getStores(),
        queryKey: ['store'],
    })
    const { data: items, isLoading: itemsLoading } = useQuery({
        queryKey: ['allItems', location, store],
        queryFn: () => getItemsWithBalance({ store: store?.code || '' }),
        enabled: Boolean(store)
    })

    const weightBridgeUpdateMutation = useMutation({
        mutationFn: updateWeightBridgeData,
        onSuccess: () => {
            toast.success('Weight Bridge Data Saved Successfully')
            queryClient.invalidateQueries({ queryKey: ['recordedWeightBridgeMeasurments'] })
        },
        onError: (error) => {
            toast.error(error.message)
        }
    })

    const handleUpdate = () => {
        if (weightBridgeUpdateMutation.isPending) {
            return;
        }

        const payload = {
            plateNumber,
            weighBridge: 'bridge-1',
            item: item?.article,
            supplier: supplier ? supplier?.OrganizationCode : null,
            recordType: 'Inbound',
            store: store?.code,
            qcStatus: itemTestValue,
            source: source,
            mineralNumber: mineralNumber,
            transporter: transporter?.OrganizationCode,
            supplierDeliveryCode: supplierDeliveryCode,
            id: updateData?.id
        }
        weightBridgeUpdateMutation.mutate(payload)
    }
    useEffect(() => {
        if (updateData) {
            setPlateNumber(updateData?.plateNumber)
        }
    }, [updateData])
    useEffect(() => {
        if (updateData) {
            if (updateData?.firstWeight) {
                setInWeight(String(updateData?.firstWeight))
            }
            if (updateData?.lastWeight) {
                setOutWeight(String(updateData?.lastWeight))
            }
        }
    }, [updateData])
    useEffect(() => {
        if (updateData?.materialType) {
            const selectedItem = items?.find((item: any) => item.article === updateData?.materialType)
            if (selectedItem) {
                setItem(selectedItem)
            }
        }
    }, [items, updateData])
    useEffect(() => {
        if (updateData?.supplier) {
            const selectedSupplier = suppliers?.find((supplier: any) => supplier.OrganizationCode === updateData?.supplier)
            if (selectedSupplier) {
                setSupplier(selectedSupplier)
            }
        }
    }, [suppliers, updateData])
    useEffect(() => {
        if (updateData?.store) {
            const selectedStore = stores?.find((store: any) => store.code === updateData?.store)
            if (selectedStore) {
                setStore(selectedStore)
            }
        }
    }, [stores, updateData])
    useEffect(() => {
        if (updateData) {
            if (updateData?.source) {
                setSource(updateData?.source)
            }
            if (updateData?.supplierDeliveryCode) {
                setSupplierDeliveryCode(updateData?.supplierDeliveryCode)
            }
            if (updateData?.mineralNumber) {
                setMineralNumber(updateData?.mineralNumber)
            }
            if (updateData?.vehicleType) {
                setVeichleType(updateData?.vehicleType)
            }
        }
    }, [updateData])
    useEffect(() => {
        if (updateData?.transporter) {
            const selectedTransporter = transporters?.find((transporter: any) => transporter.OrganizationCode === updateData?.transporter)
            if (selectedTransporter) {
                setTransporter(selectedTransporter)
            }
        }
    }, [transporters, updateData])
    return (
        <>
            <Box sx={{ overflowY: 'auto', width: 900 }}>
                {/* Header */}
                <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ p: 1 }}>
                    <Stack direction="row" alignItems="center">
                        <Box>
                            <Typography >
                                Update Weigh Bridge Record
                            </Typography>
                        </Box>
                    </Stack>
                    <IconButton
                        onClick={onClose}
                        sx={{
                            bgcolor: 'rgba(255,255,255,0.1)',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' }
                        }}
                        color="error"
                    >
                        <CloseIcon />
                    </IconButton>
                </Stack>
                {/* Main Content */}
                <Box sx={{ p: 1, height: 'calc(100vh - 180px)', overflowY: 'auto' }}>
                    <Grid container spacing={3}>
                        <Grid
                            item
                            xs={12}
                            sm={6}
                        >
                            <Card elevation={3} sx={{ height: '100%' }}>
                                <CardContent sx={{ p: 2 }}>
                                    <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                        <Avatar sx={{ bgcolor: theme.palette.warning.main }}>
                                            <Inventory />
                                        </Avatar>
                                        <Typography variant="h6" fontWeight="bold">
                                            Cargo Information
                                        </Typography>
                                    </Stack>

                                    <Stack spacing={3}>
                                        <Autocomplete
                                            options={stores || []}
                                            value={store}
                                            onChange={(_, newValue: any) => setStore(newValue)}
                                            inputValue={storeInputValue}
                                            onInputChange={(_, newInputValue: any) => setStoreInputValue(newInputValue)}
                                            renderInput={(params) => <TextField {...params} label="Store" />}
                                            getOptionLabel={(option: any) => option?.description}
                                        />
                                        <Autocomplete
                                            options={items?.filter((obj: any, index: any, self: any) =>
                                                index === self.findIndex((t: any) => t.article === obj.article)) || []}
                                            renderInput={(params) =>
                                                <TextField
                                                    {...params}
                                                    label="Select Item/Material"
                                                    variant="outlined"
                                                    InputProps={{
                                                        ...params.InputProps,
                                                        startAdornment: <Inventory sx={{ mr: 1, color: 'action.active' }} />
                                                    }}
                                                />
                                            }
                                            value={item}
                                            loading={itemsLoading}
                                            inputValue={itemInputValue}
                                            onInputChange={handleItemInputValueChange}
                                            filterOptions={articleFilterOptions}
                                            onChange={handleItemValueChange}
                                            getOptionLabel={(option: any) => `${option.name}`}
                                        />
                                        {/* <TextField
                                      name="item_test_value"
                                      label="Item Test Value"
                                      value={itemTestValue}
                                      onChange={(e) => setItemTestValue(e.target.value)}
                                      fullWidth
                                      variant="outlined"
                                    /> */}
                                        <Stack
                                            direction={'row'}
                                            alignItems={'center'}
                                            spacing={1}
                                        >
                                            <Autocomplete
                                                options={suppliers || []}
                                                open={openSuppliers}
                                                onOpen={() => setOpenSuppliers(true)}
                                                onClose={() => setOpenSuppliers(false)}
                                                loading={suppliersLoading}
                                                renderInput={(params) =>
                                                    <TextField
                                                        {...params}
                                                        label="Select Supplier"
                                                        variant="outlined"
                                                        InputProps={{
                                                            ...params.InputProps,
                                                            startAdornment: <Business sx={{ mr: 1, color: 'action.active' }} />
                                                        }}
                                                    />
                                                }
                                                value={supplier}
                                                inputValue={supplierInputValue}
                                                onInputChange={(_, newInputValue) => setSupplierInputValue(newInputValue)}
                                                onChange={(_, newValue) => setSupplier(newValue)}
                                                getOptionLabel={(option: any) => `${option?.tradeName}`}
                                                sx={{ flexGrow: 1, }}
                                            />
                                            <IconButton
                                                color="primary"
                                                onClick={() => {
                                                    setConsigneeType(7)
                                                    setOpenNewSupplier(true)
                                                }}
                                            >
                                                <AddCircleOutline />
                                            </IconButton>
                                        </Stack>
                                        <TextField
                                            name="supplier_deliver_code"
                                            label="Supplier Delivery Code"
                                            value={supplierDeliveryCode}
                                            onChange={(e) => setSupplierDeliveryCode(e.target.value)}
                                            fullWidth
                                            variant="outlined"
                                        />
                                        <TextField
                                            name="mineral_number"
                                            label="Mineral Number"
                                            value={mineralNumber}
                                            onChange={(e) => setMineralNumber(e.target.value)}
                                            fullWidth
                                            variant="outlined"
                                        />
                                        <TextField
                                            name="source"
                                            label="Source"
                                            value={source}
                                            onChange={(e) => setSource(e.target.value)}
                                            fullWidth
                                            variant="outlined"
                                        />
                                        <Stack
                                            direction={'row'}
                                            alignItems={'center'}
                                            spacing={1}
                                        >
                                            <Autocomplete
                                                options={transporters || []}
                                                open={openTransporters}
                                                onOpen={() => setOpenTransporters(true)}
                                                onClose={() => setOpenTransporters(false)}
                                                loading={transportersLoading}
                                                renderInput={(params) =>
                                                    <TextField
                                                        {...params}
                                                        label="Select Transporter"
                                                        variant="outlined"
                                                        InputProps={{
                                                            ...params.InputProps,
                                                            startAdornment: <Business sx={{ mr: 1, color: 'action.active' }} />
                                                        }}
                                                    />
                                                }
                                                value={transporter}
                                                inputValue={transporterInputValue}
                                                onInputChange={(_, newInputValue) => setTransporterInputValue(newInputValue)}
                                                onChange={(_, newValue) => setTransporter(newValue)}
                                                getOptionLabel={(option: any) => `${option?.tradeName}`}
                                                sx={{ flexGrow: 1, }}
                                            />
                                            <IconButton
                                                color="primary"
                                                onClick={() => {
                                                    setConsigneeType(8)
                                                    setOpenNewSupplier(true)
                                                }}
                                            >
                                                <AddCircleOutline />
                                            </IconButton>
                                        </Stack>
                                        <TextField
                                            select
                                            label="Vehicle Type"
                                            value={VehicleType}
                                            onChange={(e) => setVeichleType(e.target.value)}
                                            fullWidth
                                            variant="outlined"
                                            InputProps={{
                                                startAdornment: <FireTruckSharp sx={{ mr: 1, color: 'action.active' }} />
                                            }}
                                        >
                                            {['Sino Truck', 'Isuzu', 'Low Bed', 'Tanker', 'Pick up', 'Other'].map((type) => (
                                                <MenuItem key={type} value={type}>
                                                    {type}
                                                </MenuItem>
                                            ))}
                                        </TextField>
                                        <TextField
                                            label="Vehicle Plate Number"
                                            value={plateNumber}
                                            onChange={(e) => setPlateNumber(e.target.value)}
                                            fullWidth
                                            variant="outlined"
                                            placeholder="e.g., ABC-1234"
                                            InputProps={{
                                                startAdornment: <DirectionsCar sx={{ mr: 1, color: 'action.active' }} />
                                            }}
                                        />
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Weight Measurement */}
                        <Grid
                            item
                            xs={12}
                            sm={6}
                        >
                            <Card elevation={3} sx={{ height: '100%' }}>
                                <CardContent sx={{ p: 2 }}>
                                    <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                                        <Avatar sx={{ bgcolor: theme.palette.success.main }}>
                                            <Scale />
                                        </Avatar>
                                        <Typography variant="h6" fontWeight="bold">
                                            Weight Measurements
                                        </Typography>
                                    </Stack>

                                    <Stack spacing={3}>
                                        {/* Gross Weight (In) */}
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                p: 2,
                                                borderRadius: 2,
                                                bgColor: 'background.paper',
                                            }}
                                        >
                                            <Stack direction="row" alignItems="center" justifyContent="space-between">
                                                <Stack spacing={0.5}>
                                                    <Typography variant="body2" color="primary">
                                                        Gross Weight
                                                    </Typography>
                                                    <Typography variant="h3" fontWeight={800}>
                                                        {inWeight ? `${Number(inWeight).toLocaleString()} kg` : '--'}
                                                    </Typography>
                                                    {inWeight && Number(inWeight) >= 1000 && (
                                                        <Typography variant="h6" color="text.secondary" fontWeight={600}>
                                                            {`${(Number(inWeight) / 1000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} tons`}
                                                        </Typography>
                                                    )}
                                                </Stack>

                                            </Stack>
                                        </Paper>

                                        {/* Tare Weight (Out) */}
                                        <Paper
                                            variant="outlined"
                                            sx={{
                                                p: 2,
                                                borderRadius: 2,
                                                bgcolor: 'background.paper'
                                            }}
                                        >
                                            <Stack direction="row" alignItems="center" justifyContent="space-between">
                                                <Stack spacing={0.5}>
                                                    <Typography variant="body2" color="primary">
                                                        Tare Weight
                                                    </Typography>
                                                    <Typography variant="h3" fontWeight={800}>
                                                        {outWeight ? `${Number(outWeight).toLocaleString()} kg` : '--'}
                                                    </Typography>
                                                    {outWeight && Number(outWeight) >= 1000 && (
                                                        <Typography variant="h6" color="text.secondary" fontWeight={600}>
                                                            {`${(Number(outWeight) / 1000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} tons`}
                                                        </Typography>
                                                    )}
                                                </Stack>
                                            </Stack>
                                        </Paper>

                                        {/* Net Weight Display */}
                                        {netWeight > 0 && (
                                            <Paper
                                                sx={{
                                                    p: 3,
                                                    borderRadius: 2,
                                                    bgcolor: theme.palette.success.light,
                                                    border: `2px solid ${theme.palette.success.main}`
                                                }}
                                            >
                                                <Stack direction="row" alignItems="center" justifyContent="space-between">
                                                    <Stack direction="row" alignItems="center" spacing={2}>
                                                        <CheckCircle color="success" />
                                                        <Typography variant="h6" fontWeight="bold">
                                                            Net Weight
                                                        </Typography>
                                                    </Stack>
                                                    <Stack spacing={0.5} sx={{ textAlign: 'right' }}>
                                                        <Typography variant="h3" fontWeight={800}>
                                                            {`${netWeight.toLocaleString()} kg`}
                                                        </Typography>
                                                        {netWeight >= 1000 && (
                                                            <Typography variant="h6" color="success.dark" fontWeight={600}>
                                                                {`${(netWeight / 1000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} tons`}
                                                            </Typography>
                                                        )}
                                                    </Stack>
                                                </Stack>
                                            </Paper>
                                        )}
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Box>
                {/* Action Footer */}
                <TrapFocus open disableAutoFocus disableEnforceFocus>
                    <Fade appear={false} in>
                        <Paper
                            role="dialog"
                            aria-modal="false"
                            aria-label="Cookie banner"
                            square
                            variant="outlined"
                            tabIndex={-1}
                            sx={{
                                position: 'fixed',
                                bottom: 0,
                                left: 'calc(100vw - 900px)',
                                right: 0,
                                m: 0,
                                p: 2,
                                borderWidth: 0,
                                borderTopWidth: 1,
                                height: 40,
                                pb: 5,

                            }}
                        >
                            <Stack
                                gap={2}
                                direction={{
                                    xs: 'row-reverse',
                                    sm: 'row',
                                }}
                                sx={{
                                    flexShrink: 0,
                                    alignSelf: { xs: 'flex-end', sm: 'center' },
                                }}
                            >
                                <Button
                                    size="small" variant="contained"
                                    onClick={() => {
                                        handleUpdate()
                                    }}
                                    disabled={weightBridgeUpdateMutation.isPending}
                                    sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                >
                                    <Typography variant='body2'>
                                        {
                                            weightBridgeUpdateMutation.isPending ? 'Saving' : 'Save'
                                        }
                                    </Typography>
                                    {
                                        weightBridgeUpdateMutation.isPending && (<CircularProgress size={'1rem'} color='inherit' />)
                                    }
                                </Button>
                                <Button
                                    sx={{
                                        color: 'black'
                                    }}
                                    variant="text" size="small"
                                    onClick={onClose}
                                >
                                    Cancel
                                </Button>
                            </Stack>
                        </Paper>
                    </Fade>
                </TrapFocus>
            </Box>
            <Drawer
                open={openNewSupplier}
                anchor="right"
                onClose={() => setOpenNewSupplier(false)}
                PaperProps={{
                    sx: {
                        width: 500,
                    }
                }}
            >
                <ConsigneeForm
                    closeForm={() => setOpenNewSupplier(false)}
                    displayMode='DRAWER'
                    type={consigneeType}
                />
            </Drawer>
            <Toaster />
        </>
    )
}
