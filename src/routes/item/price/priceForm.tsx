import { Alert, Autocomplete, Box, Button, Divider, IconButton, Stack, TextField, Typography, useTheme } from "@mui/material";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import CloseIcon from '@mui/icons-material/Close'
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useContext, useEffect, useState } from "react";
import addValueExtn from "../../../api/Warehouse/item/addValueExtn";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
import updateValueExtn from "../../../api/Warehouse/item/updateValueExtn";
import getOrganizationDef from "../../../api/User/getOrganizationDef";
import { BranchContext } from "../../../components/context/branchContext";
import toast, { Toaster } from 'react-hot-toast'
import getStores from "../../../api/Warehouse/store/getStores";

interface PriceProps {
    closeForm: () => void
    formulationData: any[],
    relationData: any[],
    conversionData: any[],
    mode: 'EDIT' | 'CREATE',
    dataToUpdate?: any
}
export default function PriceForm(props: PriceProps) {
    const { closeForm, mode, dataToUpdate, formulationData, relationData, conversionData } = props;
    const queryClient = useQueryClient()
    const { smallScreen } = useSmallScreen();
    const { activeBranch } = useContext(BranchContext)
    const query = useReactRouterQuery()
    const itemCode = query.get('selectedItem')!
    const [extnDescription, setExtnDescription] = useState('');
    const [outlet, setOutlet] = useState<any | null>(null)
    const [outletInputValue, setOutletInputValue] = useState('')
    const [formulation, setFormulation] = useState<any | null>(null)
    const [formulationInputValue, setFormulationInputValue] = useState('')
    const [uomForPrice, setUomForPrice] = useState<any | null>(null)
    const [uomFormPriceInputValue, setUomForPriceInputValue] = useState('')
    const [priceValue, setPriceValue] = useState('0')
    const [branch, setBranch] = useState<any>(null)
    const [branchInputValue, setBranchInputValue] = useState('')
    const [servingPlace, setServingPlace] = useState('')
    const theme = useTheme()
    const { data: branches } = useQuery({
        queryKey: ['branches'],
        queryFn: () => getOrganizationDef('LKUP000000491')
    })
    const { data: stores, isLoading: storesLoading } = useQuery({
        queryKey: ['get_stores'],
        queryFn: () => getStores(),
    })

    const valueExtnMutation = useMutation({
        mutationFn: mode === 'EDIT' ? updateValueExtn : addValueExtn,
        mutationKey: ['value_extn_mutation'],
        onSuccess: () => {
            toast.success('Saved Successfuly')
            queryClient.invalidateQueries({
                predicate: (query) => (
                    query.queryKey[0] === 'item_detail' && query.queryKey[1] === itemCode
                )
            })
            closeForm();
        },
        onError: (error) => {
            toast.error(error.message)
        }
    })
    const handleSubmit = () => {
        if (!branch) {
            toast.error('Branch is Required');
            return;
        }
        const valueTypeStructure: any = {}
        if (formulation?.formulationCode) {
            valueTypeStructure['Formulation'] = formulation.formulationCode
        }
        if (uomForPrice?.fromUOM) {
            valueTypeStructure['UOM'] = uomForPrice?.fromUOM
        }
        if (outlet?.code) {
            valueTypeStructure['Relation'] = outlet.code
        }
        if (servingPlace) {
            valueTypeStructure['ServingPlace'] = servingPlace
        }
        if (outlet?.code) {
            valueTypeStructure['Relation'] = outlet?.code
        }
        const serverPaylod: any = {
            description: extnDescription,
            value: Number(priceValue),
            valueType: JSON.stringify(valueTypeStructure),
            code: mode === 'EDIT' ? dataToUpdate?.valueExtnCode : itemCode,
            currency: 'Curr000000001',
            priority: 1,
            branch: branch?.code || ''
        }
        if (activeBranch) {
            serverPaylod.branch = activeBranch
        }
        if (mode === 'EDIT' && dataToUpdate?.valueCode) {
            serverPaylod.valueCode = dataToUpdate?.valueCode
        }
        // mandatory: description and price; optional group: at least one of UOM/Formulation/Relation/Serving Place
        if (!extnDescription || !priceValue) {
            return;
        }
        if (!(valueTypeStructure?.UOM || valueTypeStructure?.Formulation || valueTypeStructure?.Relation || valueTypeStructure?.ServingPlace)) {
            return;
        }
        valueExtnMutation.mutateAsync(serverPaylod)
    }
    useEffect(() => {
        if (mode === 'EDIT' && dataToUpdate) {
            if (dataToUpdate?.value) {
                setPriceValue(dataToUpdate?.value)
            }
            if (dataToUpdate?.description) {
                setExtnDescription(dataToUpdate?.description)
            }
            if (dataToUpdate?.servingPlace) {
                setServingPlace(dataToUpdate?.servingPlace)
            }
            if (dataToUpdate?.relation) {
                const givenOutlet = relationData?.find((rel: any) => rel?.code === dataToUpdate?.relation)
                if (givenOutlet) {
                    setOutlet(givenOutlet)
                }
            }
            if (dataToUpdate?.formulation) {
                const givenFormulation = formulationData?.find((fData: any) => fData?.formulationCode === dataToUpdate.formulation)
                if (givenFormulation) {
                    setFormulation(givenFormulation)
                }
            }
            if (dataToUpdate?.conversion) {
                const givenUOm = conversionData?.find((convData: any) => convData?.fromUOM === dataToUpdate.conversion)
                if (givenUOm) {
                    setUomForPrice(givenUOm)
                }
            }
        }
    }, [dataToUpdate, mode, conversionData, formulationData, relationData])
    useEffect(() => {
        if (activeBranch && Array.isArray(branches) && branches?.length > 0) {
            const defaultBranch = branches?.find((branch: any) => branch?.code === activeBranch)
            if (defaultBranch) {
                setBranch(defaultBranch)
            }
        }
    }, [activeBranch, branches])
    return (
        <>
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

                    >
                        Value
                    </Typography>
                    <IconButton
                        onClick={closeForm}
                    >
                        <CloseIcon />
                    </IconButton>
                </Stack>
                <Divider />
                {
                    valueExtnMutation.isError && (
                        <Alert severity="error">
                            {
                                valueExtnMutation?.error.message
                            }
                        </Alert>
                    )
                }
                <Stack
                    spacing={1}
                    component={'form'}
                    onSubmit={(e) => {
                        e.preventDefault()
                        handleSubmit();
                    }}
                >
                    <Stack
                        spacing={2}
                    >

                        {/* <Autocomplete
            fullWidth
            loading={isLoading} 
            value={priceType}
            onChange={(event: any, newValue: any) => {
            setPriceType(newValue);
            }}
            inputValue={priceTypeInputValue}
            onInputChange={(event, newInputValue) => {
            setPriceTypeInputValue(newInputValue);
            }}
            options={priceTypes? priceTypes :[]}
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} label="Price Type"/>}
            renderOption={(props, option, { inputValue })=>{
            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
            const descriptionParts = parse(option.description, descriptionMatches);
            return (
                <Box component='li' sx={{display:"flex"}} {...props} >
                <li style={{flexGrow:1}}>
                <div>
                    {descriptionParts?.map((part:any, index:number) => (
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
            /> */}
                        <TextField
                            label="Description"
                            value={extnDescription}
                            onChange={(e) => setExtnDescription(e.target.value)}
                        />
                        <Autocomplete
                            disableClearable
                            disableCloseOnSelect
                            value={branch}
                            onChange={(event: any, newValue: any) => {
                                setBranch(newValue);
                            }}
                            inputValue={branchInputValue}
                            onInputChange={(event, newInputValue) => {
                                setBranchInputValue(newInputValue);
                            }}
                            options={branches || []}
                            getOptionLabel={(option: any) => option?.description}
                            renderInput={(params) => <TextField {...params} size='small' label="Branch" />}
                            renderOption={(props, option, { inputValue, selected }) => {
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
                            label="Serving Place"
                            value={servingPlace}
                            onChange={(e) => setServingPlace(e.target.value)}
                        />
                        <Autocomplete
                            fullWidth
                            value={outlet}
                            onChange={(event: any, newValue: any) => {
                                setOutlet(newValue);
                            }}
                            inputValue={outletInputValue}
                            onInputChange={(event, newInputValue) => {
                                setOutletInputValue(newInputValue);
                            }}
                            options={stores || []}
                            getOptionLabel={(option: any) => option?.description}
                            renderInput={(params) => <TextField {...params} label="Outlet" />}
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
                        <Autocomplete
                            fullWidth
                            value={formulation}
                            onChange={(event: any, newValue: any) => {
                                setFormulation(newValue);
                            }}
                            inputValue={formulationInputValue}
                            onInputChange={(event, newInputValue) => {
                                setFormulationInputValue(newInputValue);
                            }}
                            options={formulationData}
                            getOptionLabel={(option: any) => option?.formulationDescription}
                            renderInput={(params) => <TextField {...params} label="Formulation" />}
                            renderOption={(props, option, { inputValue }) => {
                                const descriptionMatches = match(option.formulationDescription, inputValue, { insideWords: true });
                                const descriptionParts = parse(option.formulationDescription, descriptionMatches);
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
                            fullWidth
                            value={uomForPrice}
                            onChange={(event: any, newValue: any) => {
                                setUomForPrice(newValue);
                            }}
                            inputValue={uomFormPriceInputValue}
                            onInputChange={(event, newInputValue) => {
                                setUomForPriceInputValue(newInputValue);
                            }}
                            options={conversionData}
                            getOptionLabel={(option: any) => option?.fromUOMDescription}
                            renderInput={(params) => <TextField {...params} label="UOM" />}
                            renderOption={(props, option, { inputValue }) => {
                                const descriptionMatches = match(option.fromUOMDescription, inputValue, { insideWords: true });
                                const descriptionParts = parse(option.fromUOMDescription, descriptionMatches);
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
                            label="Price Value"
                            value={priceValue}
                            onChange={(e) => {
                                const value = e.target.value
                                const sanitizedValue = value.replace(/[^0-9.]/g, '');
                                setPriceValue(sanitizedValue)
                            }}
                            required
                        />
                        {/* <FormControlLabel 
            control={<Checkbox size="small" checked={isDefault} onChange={(e)=>setIsDefault(e.target.checked)} />} 
            label="Is Default" 
            /> */}
                    </Stack>

                    <div></div>
                    <Button
                        type="submit"
                        size="small"
                        sx={{
                            alignSelf: 'flex-end'
                        }}
                        disabled={valueExtnMutation.isPending}
                    >
                        {
                            mode === 'CREATE' ? 'Save' : 'Update'
                        }
                    </Button>
                </Stack>
            </Box>
            <Toaster />
        </>
    )
}