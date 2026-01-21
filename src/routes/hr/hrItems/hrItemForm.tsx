import { Close } from "@mui/icons-material";
import { Alert, Autocomplete, Box, Button, Checkbox, Chip, Divider, FormControl, FormControlLabel, IconButton, ListItemText, MenuItem, OutlinedInput, Paper, Select, SelectChangeEvent, Stack, TextField, Typography, useTheme } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import getArticleInfo from "../../../api/Warehouse/item/getItemInfo";
import { useContext, useEffect, useState } from "react";
import { BranchContext } from "../../../components/context/branchContext";
import { FadingBalls } from "react-cssfx-loading";
import { constructCategory, filterItemData, MenuProps } from "../../item/itemForm";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import updateItem from "../../../api/Warehouse/item/updateItem";
import saveItemInfo from "../../../api/Warehouse/item/saveItemBasicInfo";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import getOrganizationDef from "../../../api/User/getOrganizationDef";
interface EditData {
    code: string,
    description: string,
    category: string,
    uom: string,
    selectedStates: string[],
    // branch: string[],
    // useOnlyActiveBranch: boolean
}
interface HrItemFormProps {
    mode: 'EDIT' | 'CREATE',
    onClose: () => void,
    editData?: EditData
}
export default function HrItemForm(props: HrItemFormProps) {
    const { mode, onClose, editData } = props
    const queryClient = useQueryClient()
    const { activeBranch } = useContext(BranchContext)
    const { data: itemInfo, isFetching: itemInfoLoading, refetch: refetchItemInfo, error } = useQuery({
        queryKey: ['item', activeBranch],
        queryFn: () => getArticleInfo(activeBranch, 27),
        enabled: Boolean(activeBranch)
    })
    const { data: branches } = useQuery({
        queryKey: ['branches'],
        queryFn: () => getOrganizationDef('LKUP000000491')
    })
    const theme = useTheme()
    const [code, setCode] = useState('')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState<any | null>(null)
    const [categoryInputValue, setCategoryInputValue] = useState('')
    const [uom, setUom] = useState<any | null>(null)
    const [uomInputValue, setUomInputValue] = useState('')
    const [selectedStates, setSelctedStates] = useState<string[]>(['OSD000000160'])
    const [branch, setBranch] = useState<any>([])
    const [branchInputValue, setBranchInputValue] = useState('')
    const [useOnlyActiveBranch, setUseOnlyActiveBranch] = useState(false)
    const handleStateChange = (event: SelectChangeEvent<typeof selectedStates>) => {
        const {
            target: { value },
        } = event;
        setSelctedStates(
            // On autofill we get a stringified value.
            typeof value === 'string' ? value.split(',') : value,
        );
    };
    const clearFields = () => {
        setCode('')
        setDescription('')
        setCategory(null)
        setCategoryInputValue('')
        setUom(null)
        setUomInputValue('')
        setSelctedStates(['OSD000000160'])
    }
    const itemMutation = useMutation({
        //networkMode:'always',
        mutationFn: mode === 'EDIT' ? updateItem : saveItemInfo,
        // mutationFn:saveBasicItemInfo,
        onSuccess: () => {
            clearFields()
            queryClient.invalidateQueries({ queryKey: ['get_hr_items',] });
            toast.success('Hr Item saved successfully');
            if (mode === 'EDIT') {
                onClose();
            }
        },
        onError: (error) => {
            toast.error(error?.message);
        },

    })
    const handleItemSave = () => {
        const formData = new FormData();
        if (branch.length === 0) {
            toast.error('Please select branch');
            return;
        }
        formData.append('code', code)
        formData.append('gslType', `27`)
        formData.append('description', description)
        formData.append('preference', category?.code)
        formData.append('uom', uom?.code)
        formData.append('isActive', 'true')
        formData.append('organizationUnit', `${activeBranch}`)
        formData.append('objectStateDefinition', JSON.stringify(selectedStates))
        formData.append('user', localStorage.getItem('code') as string)
        formData.append('branch', JSON.stringify(branch?.map((branch: any) => branch?.code)))
        formData.append('tax', '5')
        if (itemMutation.isPending) {
            return;
        }
        itemMutation.mutate(formData)
    }
    useEffect(() => {
        if (Array.isArray(itemInfo?.branch) && itemInfo?.branch?.length > 0) {
            if (useOnlyActiveBranch) {
                setBranch([itemInfo?.branch?.find((branch: any) => branch?.code === activeBranch)])
            }
            else {
                setBranch(itemInfo?.branch)
            }
        }
    }, [useOnlyActiveBranch, itemInfo])
    useEffect(() => {
        if (editData && mode === 'EDIT') {
            setCode(editData.code)
            setDescription(editData.description)
            const selectedCategory = itemInfo?.Preference_by_compand_refer?.find((category: any) => category?.code === editData.category)
            if (selectedCategory) {
                setCategory(selectedCategory)
                setCategoryInputValue(selectedCategory?.description)
            }
            const selectedUom = itemInfo?.lookup_by_type?.find((uom: any) => uom?.code === editData.uom)
            if (selectedUom) {
                setUom(selectedUom)
                setUomInputValue(selectedUom?.description)
            }
            setSelctedStates(editData.selectedStates)
        }
    }, [editData])
    return (
        <Stack
            spacing={1}
            sx={{
                p: 1, width: { xs: '100%', sm: 500 }, position: 'relative',
                height: 'calc(100vh - 65px)'
            }}
            component={'form'}
            onSubmit={(e) => {
                e.preventDefault()
                handleItemSave()
            }}>
            <Stack direction={'row'} spacing={1} alignItems={'center'} justifyContent={'space-between'}>
                <Typography >{mode === 'CREATE' ? 'Create Hr Item' : 'Edit Hr Item'}</Typography>
                <IconButton sx={{ bgcolor: 'action.hover' }} onClick={onClose}>
                    <Close color="error" />
                </IconButton>
            </Stack>
            <Divider />
            {
                itemInfoLoading ? (
                    <Box sx={{ alignSelf: 'center', }}>
                        <FadingBalls color="black" />
                    </Box>
                ) :
                    (
                        <>
                            {
                                error ? (
                                    <Box
                                        sx={{ alignSelf: 'center', mt: 1 }}
                                    >
                                        <Alert severity="error">
                                            {error?.toString()}
                                        </Alert>
                                    </Box>
                                ) :
                                    (
                                        <Paper variant="outlined" sx={{ p: 1 }}>
                                            <Stack spacing={2} >
                                                <Stack spacing={.5}>
                                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                        Code
                                                    </Typography>
                                                    <TextField
                                                        fullWidth
                                                        name="code"
                                                        defaultValue={code || itemInfo?.new_article_code}
                                                        inputProps={
                                                            {
                                                                readOnly: true
                                                            }
                                                        }
                                                    />
                                                </Stack>
                                                <Stack spacing={.5}>
                                                    <Typography variant="body2" sx={{ textTransform: 'capitalize' }}>
                                                        Description
                                                    </Typography>
                                                    <TextField
                                                        fullWidth
                                                        name="description"
                                                        value={description}
                                                        onChange={(e) => setDescription(e.target.value)}
                                                        required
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
                                                                constructCategory(filterItemData(itemInfo, 'category'))?.sort((a: any, b: any) => -b.parentDesc.localeCompare(a.parentDesc))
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
                                                                                    {part.text}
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
                                                        UOM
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
                                                        options={Array.isArray(itemInfo?.lookup_by_type) ? itemInfo?.lookup_by_type?.filter((lk: any) => lk.value === '27') : []}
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
                                                                                    {part.text}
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
                                            </Stack>
                                        </Paper>
                                    )
                            }
                        </>
                    )
            }
            <Paper variant="outlined" sx={{ p: 1, width: '100%', position: 'absolute', bottom: 1, right: 2, borderRadius: 0, display: 'flex', justifyContent: 'flex-end' }}>
                <Stack direction={'row'} spacing={1} alignItems={'center'}>
                    <Button
                        variant="text"
                        onClick={onClose}
                        size="small"
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        type="submit"
                        size="small"
                        disabled={itemMutation.isPending}
                    >
                        {itemMutation.isPending ? 'Saving...' : 'Save'}
                    </Button>
                </Stack>
            </Paper>
        </Stack>
    )
}