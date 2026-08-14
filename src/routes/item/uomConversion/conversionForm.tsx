import { Autocomplete, Box, Button, Divider, IconButton, Stack, TextField, Typography, useTheme } from "@mui/material";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import CloseIcon from '@mui/icons-material/Close'
import { useQuery } from "@tanstack/react-query";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useEffect, useState } from "react";
import { randomId } from "@mui/x-data-grid-generator";
import getConsigneesForDocumentBrowser from "../../../api/consignees/getConsigneesForDocumentBrowser";
import { Business } from "@mui/icons-material";
interface ConversionProps {
    closeForm: () => void
    handleSave: (data: any) => void,
    conversionData: any,
    defaultUnit: any,
    mode: 'EDIT' | 'CREATE',
    dataToUpdate?: any,
    uoms: any
}
export default function ConversionForm(props: ConversionProps) {
    const { closeForm, handleSave, conversionData, defaultUnit, mode, dataToUpdate, uoms } = props;
    console.log('data to update', dataToUpdate)
    const { smallScreen } = useSmallScreen();
    const [fromUnit, setFromUnit] = useState<any | null>(null)
    const [fromUnitInputValue, setFromUnitInputValue] = useState('')
    const [fromQty, setFromQty] = useState('1')
    const [toQty, setToQty] = useState('')
    const [toUnit, setToUnit] = useState<any | null>(defaultUnit)
    const [toUnitInputValue, setToUnitInputValue] = useState('')
    const [index, setIndex] = useState(conversionData?.length + 1)
    const theme = useTheme()
    const [openSuppliers, setOpenSuppliers] = useState(false)
    const [supplier, setSupplier] = useState<any>(null);
    const [supplierInputValue, setSupplierInputValue] = useState('');
    const { data: suppliers, isFetching: suppliersLoading } = useQuery({
        queryKey: ['get_suppliers_for_conversion'],
        queryFn: () => getConsigneesForDocumentBrowser({ gslType: 7 }),
        enabled: openSuppliers || (mode === 'EDIT' && Boolean(dataToUpdate?.consignee))
    })
    const handleSubmit = () => {
        const payload = {
            id: (mode === 'EDIT' && Boolean(dataToUpdate?.id)) ? dataToUpdate?.id : randomId(),
            toQty,
            fromQty,
            fromUnit,
            toUnit, // basic qty
            index,
            consignee: supplier ? supplier?.OrganizationCode : null,
            consigneeName: supplier ? supplier?.name : null,
        }
        handleSave(payload);
    }
    useEffect(() => {
        if (mode === 'EDIT') {
            if (dataToUpdate?.fromUnit) {
                setFromUnit(dataToUpdate?.fromUnit)
            }
            if (dataToUpdate?.toQty) {
                setToQty(dataToUpdate?.toQty)
            }
            if (dataToUpdate?.index) {
                setIndex(dataToUpdate?.index)
            }
        }
    }, [dataToUpdate, mode])
    useEffect(() => {
        if (Array.isArray(suppliers) && suppliers.length > 0 && dataToUpdate) {
            const sup = suppliers.find((s: any) => s?.OrganizationCode === dataToUpdate?.consignee)
            if (sup) {
                setSupplier(sup)
            }
        }
    }, [dataToUpdate, suppliers])
    return (
        <Box
            sx={{
                width: smallScreen ? '100%' : 500,
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
            }}
        >
            <Stack
                direction={'row'}
                justifyContent={'space-between'}
                alignItems={'center'}
            >
                <Typography
                    variant="h6"
                >
                    Conversion
                </Typography>
                <IconButton
                    onClick={closeForm}
                >
                    <CloseIcon />
                </IconButton>
            </Stack>
            <Divider />
            <Stack
                spacing={1}
                component={'form'}
                onSubmit={(e) => {
                    e.preventDefault()
                    handleSubmit();
                    closeForm();
                }}
            >
                <Stack
                    direction={'row'}
                    alignItems={'center'}
                    spacing={1}
                    justifyContent={'space-between'}
                >
                    <Autocomplete
                        fullWidth
                        value={fromUnit}
                        onChange={(event: any, newValue: any) => {
                            setFromUnit(newValue);
                        }}
                        inputValue={fromUnitInputValue}
                        onInputChange={(event, newInputValue) => {
                            setFromUnitInputValue(newInputValue);
                        }}
                        options={uoms ? uoms : []}
                        getOptionLabel={(option: any) => option?.description}
                        renderInput={(params) => <TextField {...params} label="From Unit" required />}
                        renderOption={(props, option, { inputValue }) => {
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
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
                    <TextField
                        size="small"
                        label="value"
                        value={fromQty}
                        onChange={(e) => setFromQty(e.target.value)}
                        required
                        disabled
                    />
                </Stack>
                <Stack
                    direction={'row'}
                    alignItems={'center'}
                    spacing={1}
                    justifyContent={'space-between'}
                >
                    <Autocomplete
                        fullWidth
                        value={toUnit}
                        disabled
                        onChange={(event: any, newValue: any) => {
                            setToUnit(newValue);
                        }}
                        inputValue={toUnitInputValue}
                        onInputChange={(event, newInputValue) => {
                            setToUnitInputValue(newInputValue);
                        }}
                        options={uoms ? uoms : []}
                        getOptionLabel={(option: any) => option?.description}
                        renderInput={(params) => <TextField {...params} label="To Unit" required />}
                        renderOption={(props, option, { inputValue }) => {
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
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
                    <TextField
                        size="small"
                        label="value"
                        value={
                            toQty
                        }
                        onChange={(e) => {
                            setToQty(e.target.value)
                        }}
                        required

                    />
                </Stack>
                <TextField
                    label="Index"
                    type="number"
                    required
                    value={index}
                    onChange={(e) => setIndex(e.target.value)}
                />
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
                <div></div>
                <Button
                    type="submit"
                    size="small"
                    sx={{
                        alignSelf: 'flex-end'
                    }}
                >
                    {
                        mode === 'CREATE' ? 'Save' : 'Update'
                    }
                </Button>
            </Stack>
        </Box>

    )
}