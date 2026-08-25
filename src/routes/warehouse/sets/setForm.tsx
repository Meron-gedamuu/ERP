import * as React from 'react'
import { Box, TextField, Autocomplete, Divider, Button, IconButton, Chip, FormControl, OutlinedInput, MenuItem, ListItemText, Typography, Grid, Stack, CircularProgress, Fade, Paper, FormControlLabel } from '@mui/material'
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';
import Select, { SelectChangeEvent } from '@mui/material/Select'
import getArticleInfo from '../../../api/Warehouse/item/getItemInfo';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@mui/material/styles';
import saveItemInfo from '../../../api/Warehouse/item/saveItemBasicInfo';
import updateItem from '../../../api/Warehouse/item/updateItem';
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import getItemDetail from '../../../api/Warehouse/item/getItemDetail';
import { FadingBalls } from 'react-cssfx-loading';
import { useNavigate, useParams } from 'react-router-dom';
import { BranchContext } from '../../../components/context/branchContext';
import { drawerStateContext, drawerWidth } from '../../root';
import getOrganizationDef from '../../../api/User/getOrganizationDef';
import toast from 'react-hot-toast';
import { Alert, constructCategory, filterItemData, MenuProps } from '../../item/itemForm';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import ImageUploader from '../../item/imageUploader';
import { ImageType } from '../../item/itemDetail';
import SetItemDetails, { SetItem, VariantGroup } from './setItemDetails';
import getCategories from '../../../api/Warehouse/category/getCategories';
const access = JSON.parse(localStorage.getItem('access') as string)
const hasItemBalanceAccess = access?.find((acc: any) => acc.description === 'Item Stock Balance Tab')
const hasItemStockLevelAccess = access?.find((acc: any) => acc.description === 'Item Stock Level Tab')
const hasItemUomConversionAccess = access?.find((acc: any) => acc.description === 'Item Stock Level Tab')
export interface InventoryInfo {
    id: string;
    storeCode: string;
    storeName: string;
    balance: string;
    period?: string
}
export interface StockLeveRow {
    id: string;
    storeCode: string;
    storeName: string;
    minValue: string;
    maxValue: string;
    eoq: string;
    leadTime: string;
}

interface ItemFormProps {
    mode: 'EDIT' | 'CREATE',
}

export default function SetsForm(props: ItemFormProps) {
    const { mode } = props
    const { code } = useParams()
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const isEmbaskuDomain = (typeof window !== 'undefined') && [
        '72.62.21.78', '153.92.209.128','app.endurancealuminum.cloud',
        'endurance.technotrendset.net',
        'test.4loopes.com',
        "endurance.4loop.tech",
        "imperial.4loop.tech",
        'localhost'
    ].includes(window.location.hostname);
    const { activeBranch } = React.useContext(BranchContext)
    const [branch, setBranch] = React.useState<any>([])
    const [branchInputValue, setBranchInputValue] = React.useState('')
    const [defaultPrice, setDefaultPrice] = React.useState('')
    const [weight, setWeight] = React.useState('')
    const { data: itemInfo, isFetching: itemInfoLoading, refetch: refetchItemInfo, error } = useQuery({
        queryKey: ['item', activeBranch],
        queryFn: () => getArticleInfo(activeBranch, 3),
        enabled: Boolean(activeBranch)
    })
    const [uoms, setUoms] = React.useState([])
    const { data: SetDetail, isLoading: setDetailLoading } = useQuery({
        queryKey: ['item_detail', code, activeBranch],
        queryFn: () => getItemDetail(code as string),
        enabled: Boolean(code)
    })
    const { data: branches } = useQuery({
        queryKey: ['branches'],
        queryFn: () => getOrganizationDef('LKUP000000491')
    })
    const { data: categories } = useQuery({
        queryKey: ['category',],
        queryFn: () => getCategories({
            component: 'CoMP000000060',
            reference: '1',
        }),
    })
    const { open: navDrawerOpened } = React.useContext(drawerStateContext)
    const theme = useTheme()
    const [validationErrors, setValidationErros] = React.useState<{ name: string, errorDescription: string }[]>([])
    const [showValidationErrors, setShowValidationErrors] = React.useState(false)
    const errorBoxRef = React.useRef<HTMLDivElement | null>(null)
    const [selectedStates, setSelctedStates] = React.useState<string[]>([])
    const [name, setName] = React.useState('')
    const [uom, setUom] = React.useState<any | null>(null)
    const [uomInputValue, setUomInputValue] = React.useState('')
    const [tax, setTax] = React.useState<any | null>(null)
    const [taxInputValue, setTaxInputValue] = React.useState('')
    const [category, setCategory] = React.useState<any | null>(null)
    const [categoryInputValue, setCategoryInputValue] = React.useState('')
    const [useOnlyActiveBranch, setUseOnlyActiveBranch] = React.useState(false)
    const [assignSelectedBranchesToValue, setAssignSelectedBranchesToValue] = React.useState(isEmbaskuDomain ? false : true)
    const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
        const {
            target: { value },
        } = event;
        setSelctedStates(
            typeof value === 'string' ? value.split(',') : value,
        );
    };
    const clearFields = () => {
        setUom(null)
        setUomInputValue('')
        setName(''),
            setCategory(null)
        setTax(null)
        setCategoryInputValue('')
        setTaxInputValue('')
        setSelctedStates([])
        setBranch([])
        setDefaultPrice('')
        setWeight('')
    }
    const setMutation = useMutation({
        //networkMode:'always',
        mutationFn: mode === 'EDIT' ? updateItem : saveItemInfo,
        // mutationFn:saveBasicItemInfo,
        onSuccess: () => {
            toast.success('Successfully saved')
            clearFields()
            queryClient.invalidateQueries({ queryKey: ['item', 'items_for_DB', 'allItems'] })
            refetchItemInfo()
            if (mode === 'EDIT') {
                navigate(-1)
            }
        },
        onError: (e) => {
            toast.error(e?.message)
        },

    })


    const [itemCode, setItemCode] = React.useState('')

    // Set Item Details State
    const [openSetDetails, setOpenSetDetails] = React.useState(false);
    const [baseItems, setBaseItems] = React.useState<SetItem[]>([]);
    const [variantItems, setVariantItems] = React.useState<VariantGroup[]>([]);
    // image upload
    const [selectedImages, setSelectedImages] = React.useState<any>([]);
    const [activeImage, setActiveImage] = React.useState<ImageType | null>(null)
    const openImages = (acceptedImages: any) => {
        const newFiles = acceptedImages.map((file: any, index: number) => {
            return {
                file,
                preview: URL.createObjectURL(file),
            };
        });
        setSelectedImages((prevFiles: any) => [...prevFiles, ...newFiles]);
        setActiveImage(null)
    };
    // remove selected images
    const removeImage = (id: string) => {
        const updatedFiles = [...selectedImages];
        const index = updatedFiles.findIndex((file) => file.id === id);
        updatedFiles.splice(index, 1);
        setSelectedImages(updatedFiles);
    }
    const handleItemSave = () => {
        const formData = new FormData();
        formData.append('code', itemCode)
        formData.append('gslType', `${3}`)
        formData.append('description', name)
        formData.append('preference', category?.code)
        formData.append('uom', uom?.code)
        formData.append('isActive', 'true')
        formData.append('tax', tax?.code)
        formData.append('organizationUnit', `${activeBranch}`)
        formData.append('objectStateDefinition', JSON.stringify(selectedStates))
        formData.append('user', localStorage.getItem('code') as string)
        formData.append('branch', JSON.stringify(branch?.map((branch: any) => branch?.code)))
        let setDetail: any = null
        if (baseItems.length > 0) {
            setDetail = {
                package_item: baseItems.filter(base => base?.itemCode)?.map((bItem) => ({
                    code: bItem.itemCode,
                    quantity: bItem.quantity
                }))
            }
            if (variantItems.length > 0) {
                setDetail.variation = variantItems.map((vItem) => ({
                    description: vItem?.name,
                    items: vItem.items.filter(v => v.itemCode)?.map((vI) => (
                        {
                            code: vI?.itemCode,
                            quantity: vI?.quantity,
                        }
                    ))
                }))
            }
        }
        if (weight) {
            formData.append('physicalDimension', JSON.stringify({ weight: weight }))
        }
        if (setDetail) {
            formData.append('package', JSON.stringify(setDetail))
        }
        if (selectedImages?.length > 0) {
            selectedImages?.forEach((image: any, index: number) => {
                formData.append('image', image?.file)
            })
        }
        if (defaultPrice) {
            const valueData = assignSelectedBranchesToValue ?
                branch.map((b: any) => (
                    {
                        value: defaultPrice,
                        isDefault: true,
                        currency: 'Curr000000001',
                        priority: 1,
                        remark: '4loop price',
                        branch: b?.code,
                    }
                ))
                :
                [
                    {
                        value: defaultPrice,
                        isDefault: true,
                        currency: 'Curr000000001',
                        priority: 1,
                        remark: '4loop price',
                        branch: null,
                    }
                ]
            formData.append('value', JSON.stringify(valueData))
        }

        setMutation.mutate(formData)
    }

    React.useEffect(() => {
        if (SetDetail && mode === 'EDIT') {
            const itemBasicInfo = SetDetail?.article_info
            const providedCode = itemBasicInfo?.code
            const providedName = itemBasicInfo?.name
            const providedUom = uoms?.find((uom: any) => uom?.code === itemBasicInfo?.uom)
            const providedCategory = categories?.find((cat: any) => cat?.code === itemBasicInfo?.preference)
            const providedDefaultValue = SetDetail?.value?.find((value: any) => value?.isDefault)?.priceValue
            const providedStates = SetDetail?.object_state?.map((os: any) => os?.objectStateDefinition)
            const providedTax = itemInfo?.tax_by_catagory?.find((tax: any) => tax?.code === itemBasicInfo?.taxCode)
            const providedBranchCodes = SetDetail?.org?.map((o: any) => o?.organizationUnitDefinition)
            const providedBranches = itemInfo?.branch?.filter((branch: any) => providedBranchCodes?.includes(branch?.code))
            const providedDefaultPriceValue = SetDetail?.value?.find((pv: any) => pv?.isDefault)
            const providedWeight = SetDetail?.physical_dimension?.weight
            const setInfo = SetDetail?.package
            if (providedDefaultPriceValue) {
                setDefaultPrice(providedDefaultPriceValue?.priceValue || '')
            }
            if (providedWeight) {
                setWeight(providedWeight || '')
            }
            if (providedCode) {
                setItemCode(providedCode)
            }
            if (providedName) {
                setName(providedName)
            }
            if (providedUom) {
                setUom(providedUom)
            }
            if (providedStates) {
                setSelctedStates(providedStates)
            }
            if (providedTax) {
                setTax(providedTax)
            }
            if (providedCategory) {
                setCategory(providedCategory)
            }
            if (providedBranches) {
                setBranch(providedBranches)
            }
            if (providedDefaultValue) {
                setDefaultPrice(providedDefaultValue)
            }
            if (setInfo) {
                setBaseItems(SetDetail?.package?.package_item?.map((pItem: any, index: number) => ({
                    id: `${pItem?.code}-${index}`,
                    itemCode: pItem?.code,
                    itemName: pItem?.name,
                    quantity: pItem?.quantity,
                    uom: pItem?.uom_description
                })))
                setVariantItems(
                    SetDetail?.package?.variation?.map((varItem: any) => ({
                        id: varItem?.id,
                        name: varItem?.description,
                        items: varItem?.items?.map((vI: any, index: number) => ({
                            id: `${vI?.code}-${index}`,
                            itemCode: vI?.code,
                            itemName: vI?.name,
                            quantity: vI?.quantity,
                            uom: vI?.uom_description
                        }))
                    }))
                )
            }

        }
    }, [SetDetail, mode, itemInfo, uoms])


    React.useEffect(() => {
        const providedCode = itemInfo?.new_article_code
        if (mode === 'CREATE') {
            setItemCode(providedCode)
        }
        if (Array.isArray(itemInfo?.lookup_by_type) && itemInfo?.lookup_by_type?.length > 0) {
            setUoms(itemInfo?.lookup_by_type)
        }
    }, [itemInfo])

    React.useEffect(() => {
        if (mode === 'CREATE' && !uom) {
            if (Array.isArray(uoms) && uoms.length > 0) {
                const defaultUom = uoms.find((uom: any) => uom.isDefault)
                if (defaultUom) {
                    setUom(defaultUom)
                }
            }
        }
    }, [uoms, mode, uom])
    React.useEffect(() => {
        if (mode === 'CREATE') {
            if (Array.isArray(itemInfo?.tax_by_catagory) && itemInfo?.tax_by_catagory?.length > 0) {
                const vat = itemInfo?.tax_by_catagory?.find((tax: any) => tax?.code === 1)
                if (vat && !tax) {
                    setTax(vat)
                }
            }
            if (Array.isArray(itemInfo?.object_state_dfn_by_type) && itemInfo?.object_state_dfn_by_type?.length > 0) {
                const firstEl = itemInfo?.object_state_dfn_by_type?.at(0)
                if (firstEl && !(selectedStates.length > 0)) {
                    setSelctedStates([firstEl?.code])
                }
            }
            if (Array.isArray(itemInfo?.branch) && itemInfo?.branch?.length > 0) {
                const selectedBranch = itemInfo?.branch?.find((branch: any) => branch?.code === activeBranch)
                if (selectedBranch) {
                    // setBranch([...branch,selectedBranch])
                    setBranch(itemInfo?.branch)
                }
            }
        }
    }, [itemInfo])
    React.useEffect(() => {
        if (Array.isArray(itemInfo?.branch) && itemInfo?.branch?.length > 0) {
            if (useOnlyActiveBranch) {
                setBranch([itemInfo?.branch?.find((branch: any) => branch?.code === activeBranch)])
            }
            else {
                setBranch(itemInfo?.branch)
            }
        }
    }, [useOnlyActiveBranch, itemInfo])
    return (
        <>
            <Stack>
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        mx: 1,
                    }}
                >
                    {
                        itemInfoLoading || setDetailLoading ? (
                            <Box
                                sx={{
                                    alignSelf: 'center',
                                    mt: 1,
                                }}
                            >
                                <FadingBalls color='black' />
                            </Box>
                        )
                            :
                            (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        height: `calc(100vh - 124px)`,
                                        overflowY: 'auto',
                                    }}
                                >
                                    <Box
                                        sx={
                                            {
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                p: 1,
                                            }}>
                                        <Typography>
                                            {

                                                'New Set'
                                            }
                                        </Typography>
                                        <IconButton
                                            onClick={() => {
                                                navigate(-1)
                                            }}
                                        >
                                            <CloseIcon color='error' />
                                        </IconButton>
                                    </Box>
                                    {
                                        error ? (
                                            <>
                                                <Divider />
                                                <Box
                                                    sx={{ alignSelf: 'center' }}
                                                >
                                                    <Alert severity="error">
                                                        {error?.toString()}
                                                    </Alert>
                                                </Box>
                                            </>
                                        )
                                            :
                                            (
                                                <>
                                                    <div
                                                        ref={errorBoxRef}
                                                    >
                                                        {
                                                            validationErrors.length > 0 && showValidationErrors && (
                                                                <>
                                                                    <Divider />
                                                                    <Box
                                                                        sx={{
                                                                            p: 1,
                                                                            pl: 2,
                                                                            background: '#feedee',
                                                                            borderRadius: '8px',
                                                                            display: 'flex',
                                                                            alignItems: 'center',
                                                                            justifyContent: 'space-between'
                                                                        }}
                                                                    >
                                                                        <Stack spacing={.5}>
                                                                            {
                                                                                validationErrors?.map((validationError) => (
                                                                                    <Typography key={validationError.name} variant='body2'>
                                                                                        <strong>&bull;</strong>  {validationError.errorDescription}
                                                                                    </Typography>
                                                                                ))
                                                                            }
                                                                        </Stack>
                                                                        <IconButton
                                                                            onClick={() => {
                                                                                setShowValidationErrors(false)
                                                                            }}
                                                                        >
                                                                            <CloseIcon fontSize='small' color='error' />
                                                                        </IconButton>
                                                                    </Box>
                                                                </>
                                                            )
                                                        }
                                                    </div>
                                                    {
                                                        //  form for basic item info
                                                    }
                                                    <Stack
                                                        spacing={1}
                                                    >
                                                        <Stack
                                                            component={'form'}
                                                            onSubmit={(e) => {
                                                                e.preventDefault();
                                                                handleItemSave();
                                                            }}
                                                            sx={{
                                                                p: 2,
                                                                backgroundColor: '#f9f9fb',
                                                            }}
                                                        >
                                                            <Grid
                                                                container
                                                                spacing={1}
                                                                columnSpacing={8}

                                                            >
                                                                <Grid
                                                                    item
                                                                    xs={12}
                                                                    sm={7}
                                                                >
                                                                    {/* basic info area */}
                                                                    <Box
                                                                        sx={{
                                                                            display: 'flex',
                                                                            flexDirection: 'column',
                                                                            gap: 1,
                                                                        }}
                                                                    >
                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                                                Code
                                                                            </Typography>
                                                                            <TextField
                                                                                InputProps={{ readOnly: true }}
                                                                                value={itemCode}
                                                                                onChange={(e) => setItemCode(e.target.value)}
                                                                                required
                                                                            />
                                                                        </Stack>
                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                                                Name
                                                                            </Typography>
                                                                            <TextField
                                                                                fullWidth
                                                                                value={name}
                                                                                onChange={(e) => setName(e.target.value)}
                                                                                required
                                                                            />
                                                                        </Stack>
                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                                                Unit
                                                                            </Typography>
                                                                            <Autocomplete
                                                                                value={uom}
                                                                                onChange={(event: any, newValue: any) => {
                                                                                    setUom(newValue);
                                                                                }}
                                                                                inputValue={uomInputValue}
                                                                                onInputChange={(event, newInputValue) => {
                                                                                    setUomInputValue(newInputValue);
                                                                                }}
                                                                                options={uoms ? uoms : []}
                                                                                isOptionEqualToValue={(option, value) => option.code === value.code}
                                                                                getOptionLabel={(option: any) => option?.description}
                                                                                renderInput={(params) => <TextField {...params} required />}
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
                                                                        </Stack>
                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                                                Category
                                                                            </Typography>
                                                                            <Autocomplete
                                                                                options={
                                                                                    itemInfo ?
                                                                                        constructCategory(categories || [])?.sort((a: any, b: any) => -b.parentDesc.localeCompare(a.parentDesc))
                                                                                        :
                                                                                        []
                                                                                }
                                                                                groupBy={(option) => option?.parentDesc}
                                                                                renderGroup={(params) => (
                                                                                    <div key={params.key} style={{ marginLeft: '8px' }}>
                                                                                        <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                                                                                        <ul style={{ paddingLeft: '20px', margin: 0, listStyle: 'none' }}>{params.children}</ul>
                                                                                    </div>
                                                                                )}
                                                                                value={category}
                                                                                onChange={(event: any, newValue: any) => {
                                                                                    setCategory(newValue);
                                                                                }}
                                                                                inputValue={categoryInputValue}
                                                                                onInputChange={(event, newInputValue) => {
                                                                                    setCategoryInputValue(newInputValue);
                                                                                }}
                                                                                renderInput={(params) => <TextField {...params} required />}
                                                                                getOptionLabel={(option: any) => option?.description}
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
                                                                        </Stack>
                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                                                State
                                                                            </Typography>
                                                                            <FormControl
                                                                                fullWidth
                                                                                required
                                                                            >
                                                                                <Select
                                                                                    labelId='statelabel'
                                                                                    multiple
                                                                                    onChange={handleStateChange}
                                                                                    input={<OutlinedInput name="itemState" id="item-state" />}
                                                                                    renderValue={(selected) => (
                                                                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                                                            {selected.map((value) => {
                                                                                                const selectedOne = itemInfo?.object_state_dfn_by_type?.find((os: any) => os.code === value)
                                                                                                // console.log(selectedOne)
                                                                                                return (
                                                                                                    <Chip sx={{ color: `${selectedOne?.color}` }} key={selectedOne?.code} label={selectedOne?.description} />
                                                                                                )
                                                                                            }

                                                                                            )}
                                                                                        </Box>
                                                                                    )}
                                                                                    MenuProps={MenuProps}
                                                                                    value={selectedStates}
                                                                                >
                                                                                    {itemInfo?.object_state_dfn_by_type?.map((state: any) => (
                                                                                        <MenuItem key={state.code} value={state.code}>
                                                                                            <Checkbox checked={selectedStates.indexOf(state.code) > -1} />
                                                                                            <ListItemText sx={{ color: `${state.color?.toLowerCase()}` }} primary={state?.description} />
                                                                                        </MenuItem>
                                                                                    ))}
                                                                                </Select>
                                                                            </FormControl>
                                                                        </Stack>

                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography
                                                                                variant='body2'
                                                                            >
                                                                                Branch
                                                                            </Typography>
                                                                            <Stack
                                                                                spacing={.5}
                                                                            >
                                                                                <Autocomplete
                                                                                    multiple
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
                                                                                    renderInput={(params) => <TextField {...params} size='small' />}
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
                                                                                {
                                                                                    itemInfo?.branch?.length > 0 && (
                                                                                        <FormControlLabel sx={{ color: theme.palette.primary.main }} control={<Checkbox value={useOnlyActiveBranch} onChange={(e) => setUseOnlyActiveBranch(e.target.checked)} size='small' />} label="Use only active branch" />
                                                                                    )
                                                                                }
                                                                            </Stack>
                                                                        </Stack>
                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                                                Tax
                                                                            </Typography>
                                                                            <Autocomplete
                                                                                options={itemInfo ? itemInfo?.tax_by_catagory : []}
                                                                                value={tax}
                                                                                onChange={(event: any, newValue: any) => {
                                                                                    setTax(newValue)
                                                                                }}
                                                                                inputValue={taxInputValue}
                                                                                onInputChange={(event, newInputValue) => {
                                                                                    setTaxInputValue(newInputValue);
                                                                                }}
                                                                                renderInput={(params) => <TextField {...params} required />}
                                                                                getOptionLabel={(option: any) => option?.description}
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
                                                                                                            {part.text.toUpperCase()}
                                                                                                        </span>
                                                                                                    ))}
                                                                                                </div>
                                                                                            </li>
                                                                                        </Box>

                                                                                    );
                                                                                }}
                                                                            />
                                                                        </Stack>
                                                                        <Stack
                                                                            spacing={.5}
                                                                        >
                                                                            <Typography variant='body2'>
                                                                                Default Value
                                                                            </Typography>
                                                                            <TextField
                                                                                value={defaultPrice}
                                                                                onChange={(e) => {
                                                                                    const value = e.target.value;
                                                                                    const sanitizedValue = value.replace(/[^0-9.]/g, '');   // accept only numbers
                                                                                    setDefaultPrice(sanitizedValue)
                                                                                }}
                                                                                type="number"

                                                                            />
                                                                            <FormControlLabel sx={{ color: theme.palette.primary.main }} control={<Checkbox checked={assignSelectedBranchesToValue} value={assignSelectedBranchesToValue} onChange={(e) => setAssignSelectedBranchesToValue(e.target.checked)} size='small' />} label="Use the above value for selected branches" />
                                                                        </Stack>
                                                                        <Button
                                                                            size='small'
                                                                            sx={{
                                                                                width: 'fit-content ',
                                                                            }}
                                                                            onClick={() => setOpenSetDetails(true)}
                                                                        >
                                                                            Setup Item Details
                                                                        </Button>
                                                                    </Box>
                                                                </Grid>
                                                                <Grid
                                                                    item
                                                                    xs={12}
                                                                    sm={4}
                                                                >

                                                                    <ImageUploader
                                                                        selectedImages={selectedImages}
                                                                        openImages={openImages}
                                                                        activeImage={activeImage}
                                                                        setActiveImage={setActiveImage}
                                                                        removeImage={removeImage}
                                                                        itemCode={mode === 'EDIT' && code ? code : undefined}
                                                                    />


                                                                </Grid>
                                                                <Grid
                                                                    item
                                                                    xs={12}
                                                                    sm={2}
                                                                >

                                                                </Grid>
                                                            </Grid>
                                                            <TrapFocus open disableAutoFocus disableEnforceFocus>
                                                                <Fade appear={false} in={true}>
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
                                                                            left: navDrawerOpened ? drawerWidth : `calc(${theme.spacing(7)} + 1px)`,
                                                                            right: 0,
                                                                            m: 0,
                                                                            p: 2,
                                                                            borderWidth: 0,
                                                                            borderTopWidth: 1,
                                                                            height: 60,
                                                                        }}
                                                                    >
                                                                        <Stack
                                                                            direction={{ xs: 'column', sm: 'row' }}
                                                                            justifyContent="space-between"
                                                                            gap={2}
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
                                                                                    size="small"
                                                                                    variant="contained"
                                                                                    type='submit'
                                                                                    sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                                                                                >
                                                                                    <Typography variant='body2'>
                                                                                        {
                                                                                            setMutation.isPending ? 'Saving' : 'Save'
                                                                                        }
                                                                                    </Typography>
                                                                                    {
                                                                                        setMutation.isPending && (<CircularProgress size={'1rem'} color='inherit' />)
                                                                                    }
                                                                                </Button>
                                                                                <Button
                                                                                    sx={{
                                                                                        color: 'black'
                                                                                    }}
                                                                                    variant="text" size="small"
                                                                                    onClick={() => navigate(-1)}
                                                                                >
                                                                                    Cancel
                                                                                </Button>
                                                                            </Stack>

                                                                        </Stack>
                                                                    </Paper>
                                                                </Fade>
                                                            </TrapFocus>
                                                        </Stack>
                                                    </Stack>
                                                </>
                                            )
                                    }
                                </Box>
                            )
                    }
                </Box>
            </Stack>
            <SetItemDetails
                open={openSetDetails}
                onClose={() => setOpenSetDetails(false)}
                baseItems={baseItems}
                setBaseItems={setBaseItems}
                variantItems={variantItems}
                setVariantItems={setVariantItems}
            />
        </>
    )
}