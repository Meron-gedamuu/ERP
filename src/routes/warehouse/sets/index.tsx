import { useTheme } from '@mui/material/styles'
import { Box, Divider, Typography, Stack, Button, SelectChangeEvent, Menu, MenuItem, Modal, IconButton, Grid, FormControl, InputLabel, Select, TextField, Autocomplete, Drawer, Paper, FormControlLabel, Switch, AlertProps, Snackbar, Alert, useMediaQuery } from '@mui/material'
import { useCallback, useContext, useEffect, useState } from 'react';
import AddIcon from '@mui/icons-material/Add'
import { GridColDef, GridRowSelectionModel, GridToolbar, GridRowModel } from '@mui/x-data-grid';
import getItemsForDocumentBrowser from '../../../api/Warehouse/item/getItemsForDocumentBrowser';
import { useMutation, useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import TuneIcon from '@mui/icons-material/Tune'
import React from 'react';
import useDate from '../../../Utils/useDate';
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import { sampleDocuments } from '../../../Utils/sampleDocuments';
import CloseIcon from '@mui/icons-material/Close'
import dateCriteria from '../../../Utils/dateCriteria';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import getLookups from '../../../api/common/getLookups';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import getArticleInfo from '../../../api/Warehouse/item/getItemInfo';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useReactRouterQuery from '../../../Utils/hooks/useQuery';
import { DrawerHeader } from '../../root';
import { BranchContext } from '../../../components/context/branchContext';
import { StyledDataGrid } from '../../../components/common/styledDataGrid';
import axios from '../../../api/axios';
import BASE_URL from '../../../api/apiConfig';
import itemBulkUpdate from '../../../api/Warehouse/item/itemBulkUpdate';
import { FadingBalls } from 'react-cssfx-loading';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import toast from 'react-hot-toast';
import { constructCategory, filterItemData } from '../../item/itemForm';
import SetDetails from './setDetails';
const initialColumns = [
    { field: 'ArticleCode', headerName: 'Code', width: 100 },
    { field: 'ArticleName', headerName: 'Name', flex: 1 },
    {
        field: 'isActive', headerName: 'Is Active', flex: .5,
        renderCell: ({ row }: any) => (
            row?.isActive ? <Check color='success' fontSize='small' /> : <Close color='error' fontSize='small' />
        )
    },
    { field: 'preferenceDesc', headerName: 'Category', flex: 1 },
    { field: 'uomDesc', headerName: 'Default UOM', flex: 0.5 },
    { field: 'defaultPriceValue', headerName: 'Default Price', flex: 0.5 },
    { field: 'ObjectStateDefnDesc', headerName: 'State', flex: 0.5 },
]
export default function SetList() {
    const access = JSON.parse(localStorage.getItem('access') as string)
    const hasItemValueAccess = access?.find((acc: any) => acc.description === 'Item Price Tab')
    const hasProductValueAccess = access?.find((acc: any) => acc.description === 'Product Price Tab')
    const canMantainItem = access?.find((acc: any) => acc.description === 'Item Balance')
    const canMantainProduct = access?.find((acc: any) => acc.description === 'Product Balance')
    const [enablePriceUpdateOnRow, setEnablePriceUpdateRow] = useState(false)
    const [columns, setColumns] = React.useState<GridColDef[]>(initialColumns)
    const [state, setState] = React.useState('');
    const [code, setCode] = useState('');
    const query = useReactRouterQuery()
    const { activeBranch } = useContext(BranchContext)
    const [showItemDetail, setShowItemDetail] = React.useState(query.get('detailOpen') ? true : false);
    const handleDetailClose = () => {
        setShowItemDetail(false);
        removePrams('detailOpen');
        removePrams('selectedItem');
    }
    const selectedStartDate = query.get('startDate')
    const selectedEndDate = query.get('endDate')
    const selectedCode = query.get('code')
    const selectedState = query.get('state')
    const selectedUom = query.get('uom')
    const handleStateChange = (event: SelectChangeEvent) => {
        setState(event.target.value as string);
    };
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
    const [category, setcategory] = useState<any>(null)
    const [categoryInputValue, setcategoryInputValue] = useState('')
    const handlecategoryChange = (event: any, newValue: any) => {
        setcategory(newValue);
    }
    const handlecategoryInputValueChange = (event: any, newInputValue: any) => {
        setcategoryInputValue(newInputValue);
    }
    const { data: itemInfo, isLoading: itemInfoLoading } = useQuery({
        queryKey: ['item'],
        queryFn: () => getArticleInfo(activeBranch, 3),
        enabled: Boolean(activeBranch)
    })
    const { data: uoms, isLoading: uomsLoading } = useQuery({
        queryKey: ['uom'],
        queryFn: () => getLookups('Unit of Measurement', 'CoMP000000003'),
        // enabled:openUom
    })
    const [uom, setUom] = React.useState<any>(null)
    const [uomInputValue, setUomInputValue] = React.useState('')
    const theme = useTheme()
    const [dateCriterion, setDateCriterion] = useState<string>('showall')
    const handleDateCriterialChange = (e: SelectChangeEvent) => {
        setDateCriterion(e.target.value)
    }
    const {
        fromDate,
        toDate,
        handleFromDate,
        handleToDate,
    } = useDate(dateCriterion)
    const { data: itemsForDB, isLoading, refetch, isRefetching } = useQuery({
        queryKey: ['items_for_DB', activeBranch],
        queryFn: () => getItemsForDocumentBrowser(
            {
                category: category?.code,
                code,
                state,
                uom: uom?.code,
                startDate: selectedStartDate ? selectedStartDate : undefined,
                endDate: selectedEndDate ? selectedEndDate : undefined,
                branch: activeBranch,
                gslType: 3
            }
        ),
        enabled: Boolean(activeBranch)
    })
    const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
    const selectedItems = itemsForDB?.filter((item: any) => rowSelectionModel?.includes(item?.ArticleCode))
    const isEmbaskuDomain = (typeof window !== 'undefined') && [
        '72.62.21.78', '153.92.209.128','app.endurancealuminum.cloud',
        'endurance.technotrendset.net',
        'test.4loopes.com',
        "endurance.4loop.tech",
        "imperial.4loop.tech",
        'localhost'
    ].includes(window.location.hostname);
    const [bulkActionAnchorEl, setBulkActionAnchorEl] = React.useState<null | HTMLElement>(null);
    const openBulkAction = Boolean(bulkActionAnchorEl);
    const handleBulkActionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setBulkActionAnchorEl(event.currentTarget);
    };
    const handleBulkActionClose = () => {
        setBulkActionAnchorEl(null);
    };
    const bulkActionMutation = useMutation({
        mutationFn: itemBulkUpdate,
        onSuccess: () => {
            toast.success('Items updated successfully', {
                duration: 2000,
                position: 'top-right'
            })
            setRowSelectionModel([])
            handleBulkActionClose()
        },
        onError: (error: any) => {
            toast.error(error.message || 'Failed to update items', {
                duration: 2000,
                position: 'top-right'
            })
        }
    })
    const handleActiveStatusUpdate = (isActive: boolean) => {
        const bulkData = {
            codes: selectedItems?.map((item: any) => item?.ArticleCode),
            isActive,
        }
        bulkActionMutation.mutate(bulkData)
    }
    const [newTransactionAnchorEl, setNewTransactionAnchorEl] = React.useState<null | HTMLElement>(null);
    const openNewTransaction = Boolean(newTransactionAnchorEl);
    const handleNewTransactionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        setNewTransactionAnchorEl(event.currentTarget);
    };
    const handleNewTransactionClose = () => {
        setNewTransactionAnchorEl(null);
    };
    const [openSearch, setOpenSearch] = useState(false);
    // const {smallScreen} = useSmallScreen();
    const smallScreen = useMediaQuery(theme.breakpoints.down('md'));
    const navigate = useNavigate();
    const [snackbar, setSnackbar] = useState<Pick<
        AlertProps,
        'children' | 'severity'
    > | null>(null);
    const handleCloseSnackbar = () => setSnackbar(null);
    const processRowUpdate = useCallback(
        async (newRow: GridRowModel, oldRow?: GridRowModel) => {
            const data = {
                article: newRow.ArticleCode,
                priceValue: newRow?.defaultPriceValue,
                branch: isEmbaskuDomain ? null : activeBranch
            }
            await axios.put(`${BASE_URL}article/value/bulk`, [data]);
            setSnackbar({ children: 'successfully saved', severity: 'success' });
            return newRow;
        },
        [activeBranch, isEmbaskuDomain],
    );
    const handleProcessRowUpdateError = useCallback((error: any) => {
        setSnackbar({ children: error.response.data.message, severity: 'error' });
    }, []);
    useEffect(() => {
        if (fromDate) {
            addSearchParam('startDate', dayjs(fromDate)?.format('YYYY-MM-DD'))
        }
        else {
            removePrams('startDate')
        }
        if (toDate) {
            addSearchParam('endDate', dayjs(toDate)?.format('YYYY-MM-DD'))
        }
        else {
            removePrams('endDate')
        }
    }, [fromDate, toDate])
    useEffect(() => {
        if (selectedCode) {
            setCode(selectedCode)
        }
        if (selectedState) {
            setState(selectedState)
        }

    }, [selectedCode, selectedState])
    useEffect(() => {
        if (selectedUom) {
            const uomDetail = uoms?.find((uom: any) => uom?.id === selectedUom)
            setUom(uomDetail)
        }
    }, [uoms, selectedUom])
    useEffect(() => {
        // start from initial columns each time and apply toggles
        const nextCols: GridColDef[] = [...initialColumns]
        if (enablePriceUpdateOnRow) {
            const priceColumnIndex = nextCols.findIndex((col) => col.field === 'defaultPriceValue')
            if (priceColumnIndex !== -1) {
                nextCols.splice(priceColumnIndex, 1, { field: 'defaultPriceValue', headerName: 'Default Price', flex: 0.5, editable: true, type: 'number' })
            }
        }

        setColumns(nextCols)
    }, [enablePriceUpdateOnRow])

    useEffect(() => {
        document.title = `Sets`
    }, [])
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                p: 1,
            }}
        >
            <Paper
                sx={{
                    display: 'flex',
                    alignItems: smallScreen ? 'flex-start' : 'center',
                    flexDirection: smallScreen ? 'column' : 'row',
                    justifyContent: 'space-between',
                    p: 1,
                }}
            >
                {
                    rowSelectionModel?.length > 0 ?
                        (
                            <Stack
                                direction={'row'}
                                spacing={1}
                                alignItems={'center'}
                            >
                                <Button
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}
                                    size='small'
                                    color='inherit'
                                    id="item-bulk-action"
                                    aria-controls={openBulkAction ? 'item-bulk-action-menu' : undefined}
                                    aria-haspopup="true"
                                    aria-expanded={openBulkAction ? 'true' : undefined}
                                    onClick={handleBulkActionClick}
                                >

                                    <Typography
                                        variant='body2'
                                    >
                                        Bulk Actions
                                    </Typography>
                                    <ArrowDropDownOutlinedIcon fontSize='small' />
                                </Button>
                                <Menu
                                    id="item-bulk-action-menu"
                                    anchorEl={bulkActionAnchorEl}
                                    open={openBulkAction}
                                    onClose={handleBulkActionClose}
                                    MenuListProps={{
                                        'aria-labelledby': 'item-bulk-action',
                                    }}
                                    slotProps={{
                                        paper: {
                                            sx: {
                                                height: 120,
                                                width: 150,
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }
                                        }
                                    }}
                                >
                                    {/* <MenuItem onClick={handleBulkActionClose}>Bulk Update</MenuItem> */}
                                    {
                                        bulkActionMutation.isPending ? (
                                            <FadingBalls color='black' />
                                        ) :
                                            (
                                                <>
                                                    <MenuItem onClick={() => handleActiveStatusUpdate(true)}>Mark as Active</MenuItem>
                                                    <MenuItem onClick={() => handleActiveStatusUpdate(false)}>Mark as Inactive</MenuItem>
                                                </>
                                            )
                                    }
                                </Menu>

                                <Button
                                    id="item-new-transaction"
                                    aria-controls={openNewTransaction ? 'item-new-transaction-menu' : undefined}
                                    aria-haspopup="true"
                                    aria-expanded={openNewTransaction ? 'true' : undefined}
                                    onClick={handleNewTransactionClick}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}
                                    size='small'
                                >

                                    <Typography
                                        variant='body2'
                                    >
                                        New Transaction
                                    </Typography>
                                    <ArrowDropDownOutlinedIcon fontSize='small' />
                                </Button>
                                <Menu
                                    id="item-new-transaction-menu"
                                    anchorEl={newTransactionAnchorEl}
                                    open={openNewTransaction}
                                    onClose={handleNewTransactionClose}
                                    MenuListProps={{
                                        'aria-labelledby': 'item-new-transaction',
                                    }}
                                >
                                    {
                                        sampleDocuments?.filter((s: any) => s?.isLineitem)?.map((sample: any) => (
                                            <MenuItem onClick={() => {
                                                navigate(`/document/${sample.name.replace(/\s/g, '-')}/new`, { state: { items: selectedItems } })
                                            }}>
                                                {
                                                    sample.name
                                                }
                                            </MenuItem>
                                        ))
                                    }
                                </Menu>
                            </Stack>
                        )
                        :
                        (
                            <Typography
                                fontWeight='bold'
                            // variant='h5'

                            >
                                {
                                    'Sets'
                                }
                            </Typography>
                        )
                }

                <Stack
                    direction={'row'}
                    spacing={1}
                    alignItems={smallScreen ? 'flex-start' : 'center'}
                    sx={{ mt: 1 }}
                    flexWrap={smallScreen ? 'wrap' : 'nowrap'}
                    rowGap={smallScreen ? 1 : 0}
                >
                    {
                        true && (
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={enablePriceUpdateOnRow}
                                        onChange={(e) => setEnablePriceUpdateRow(e.target.checked)}
                                        size='small'
                                    />
                                }
                                labelPlacement="start"
                                label={`Enable Price Update on Row`}
                                slotProps={{
                                    typography: {
                                        variant: 'body2'
                                    }
                                }}
                            />
                        )
                    }

                    <Button
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: .5,
                        }}
                        size='small'
                        onClick={() => setOpenSearch(true)}
                    >
                        <TuneIcon fontSize='small' />
                        <Typography
                            variant='body2'
                        >
                            Search Options
                        </Typography>
                    </Button>
                    {
                        true && (
                            <Button
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: .5,
                                }}
                                size='small'
                                onClick={() => navigate('/sets/newSet')}
                            >
                                <AddIcon fontSize='small' />
                                <Typography
                                    variant='body2'
                                >
                                    New
                                </Typography>
                            </Button>
                        )
                    }
                </Stack>
            </Paper>
            <Box
                sx={{
                    width: '100%',
                    background: 'white',
                    height: 'calc(100vh - 133px)',
                }}
            >
                <StyledDataGrid
                    density='compact'
                    disableColumnFilter
                    disableColumnSelector
                    disableDensitySelector
                    loading={isLoading || isRefetching}
                    columns={columns}
                    rows={itemsForDB ? itemsForDB : []}
                    getRowId={(row) => row.ArticleCode}
                    processRowUpdate={processRowUpdate}
                    onProcessRowUpdateError={handleProcessRowUpdateError}
                    rowSelectionModel={rowSelectionModel}
                    onRowSelectionModelChange={(newRowSelectionModel) => {
                        setRowSelectionModel(newRowSelectionModel);
                    }}
                    onRowDoubleClick={(params) => {
                        if (!enablePriceUpdateOnRow) {
                            setShowItemDetail(true)
                            addSearchParam('detailOpen', `${true}`)
                            addSearchParam('selectedItem', `${params.row.ArticleCode}`)
                        }
                    }}
                    rowSelection
                    checkboxSelection
                    disableRowSelectionOnClick
                    slotProps={{
                        toolbar: {
                            showQuickFilter: true,
                            printOptions: {
                                disableToolbarButton: true
                            },
                            csvOptions: {
                                utf8WithBom: true,
                                fileName: `item list`
                            }

                        }
                    }}
                    slots={{ toolbar: GridToolbar }}
                />
            </Box>
            {
                openSearch && (
                    <Modal
                        open={openSearch}
                    >
                        <Box
                            sx={{
                                position: 'absolute',
                                left: smallScreen ? 1 : 100,
                                width: smallScreen ? '100%' : '85%',
                                bgcolor: 'background.paper',
                                p: 2,
                                pl: 3,
                                // pr:smallScreen ? 0 :8,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                                borderRadius: 2,
                            }}
                        >
                            <Stack
                                direction={'row'}
                                justifyContent={'space-between'}
                                alignItems={'center'}
                            >
                                <Typography
                                >
                                    {
                                        'Search in Sets'
                                    }
                                </Typography>
                                <IconButton
                                    onClick={() => setOpenSearch(false)}
                                >
                                    <CloseIcon
                                        fontSize="small"
                                        color="error"
                                    />
                                </IconButton>
                            </Stack>
                            <Grid
                                container
                                spacing={1}
                                sx={{
                                    // p:1,
                                }}
                            >
                                <Grid
                                    item
                                    sm={12}
                                    md={6}
                                    xs={12}
                                >
                                    <FormControl fullWidth>
                                        <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="demo-simple-select"
                                            value={dateCriterion}
                                            label="Date criteria"
                                            onChange={handleDateCriterialChange}
                                        // defaultValue={'showall'}
                                        >
                                            {


                                                dateCriteria.map((Dc, index) => {
                                                    const modifiedDc = { ...Dc, dummy: `dummy ${index}` }
                                                    return (
                                                        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
                                                    )

                                                })
                                            }

                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid
                                    item
                                    sm={12}
                                    md={6}
                                    xs={12}
                                >
                                    <Stack direction={'row'} gap={1}>
                                        <DatePicker
                                            slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                            label={dateCriterion === 'atdo' ? 'Date' : "From"}
                                            value={fromDate}
                                            onChange={newValue => handleFromDate(newValue)}
                                            disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                                        />
                                        <DatePicker
                                            sx={{ display: dateCriterion === 'atdo' ? 'none' : '' }}
                                            slotProps={{ textField: { size: 'small', fullWidth: true } }}
                                            label="To"
                                            value={toDate}
                                            onChange={newValue => handleToDate(newValue)}
                                            disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                                        />

                                    </Stack>
                                </Grid>
                                <Grid
                                    item
                                    sm={12}
                                    md={6}
                                    xs={12}
                                >
                                    <TextField
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        label="Code"
                                        sx={{
                                            width: '100%'
                                        }}
                                    />
                                </Grid>
                                <Grid
                                    item
                                    sm={12}
                                    md={6}
                                    xs={12}
                                >
                                    <Autocomplete
                                        value={uom}
                                        loading={uomsLoading}
                                        // open={openUom}
                                        // onOpen={() => {
                                        //   setOpenUom(true);
                                        // }}
                                        // onClose={() => {
                                        //   setOpenUom(false);
                                        // }}
                                        onChange={(event: any, newValue: any) => {
                                            setUom(newValue);
                                        }}
                                        inputValue={uomInputValue}
                                        onInputChange={(event, newInputValue) => {
                                            setUomInputValue(newInputValue);
                                        }}
                                        options={uoms ? uoms : []}
                                        getOptionLabel={(option: any) => option?.description}
                                        renderInput={(params) => <TextField {...params} label="UOM" />}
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
                                </Grid>
                                <Grid
                                    item
                                    sm={12}
                                    md={6}
                                    xs={12}
                                >
                                    <FormControl fullWidth>
                                        <InputLabel id="demo-simple-select-label">State</InputLabel>
                                        <Select
                                            labelId="demo-simple-select-label"
                                            id="demo-simple-select"
                                            value={state}
                                            label="State"
                                            onChange={handleStateChange}
                                        >
                                            <MenuItem value="">none</MenuItem>
                                            {
                                                itemInfo?.object_state_dfn_by_type?.map((state: any) => (
                                                    <MenuItem key={state?.id} value={state?.description}>
                                                        {state?.description}
                                                    </MenuItem>
                                                ))
                                            }

                                        </Select>
                                    </FormControl>
                                </Grid>
                                <Grid
                                    item
                                    sm={12}
                                    md={6}
                                    xs={12}
                                >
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
                                        onChange={handlecategoryChange}
                                        inputValue={categoryInputValue}
                                        onInputChange={handlecategoryInputValueChange}
                                        renderInput={(params) => <TextField {...params} label="Category" />}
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
                                </Grid>
                            </Grid>
                            <div />
                            <Divider />
                            <Stack
                                sx={{ alignSelf: 'center' }}
                                direction={'row'}
                                alignItems={'center'}
                                spacing={1}
                            >
                                <Button
                                    onClick={() => {
                                        refetch()
                                        setOpenSearch(false)
                                    }}
                                    size='small'>
                                    Search
                                </Button>
                                <Button
                                    onClick={() => setOpenSearch(false)}
                                    size='small'
                                    variant='text'
                                    sx={{ color: 'black' }}
                                >
                                    Cancel
                                </Button>
                            </Stack>
                        </Box>
                    </Modal>
                )
            }
            {
                <Drawer
                    anchor="right"
                    open={showItemDetail}
                    onClose={handleDetailClose}
                >
                    <DrawerHeader />
                    <SetDetails handleClose={handleDetailClose} />
                </Drawer>
            }
            {!!snackbar && (
                <Snackbar
                    open
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                    onClose={handleCloseSnackbar}
                    autoHideDuration={6000}
                >
                    <Alert {...snackbar} onClose={handleCloseSnackbar} />
                </Snackbar>
            )}
        </Box>

    )
}

