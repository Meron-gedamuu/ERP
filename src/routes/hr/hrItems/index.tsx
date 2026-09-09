import { useTheme } from '@mui/material/styles'
import { Box, Typography, Stack, Button, Menu, MenuItem, Paper, AlertProps, Snackbar, Alert, useMediaQuery, Drawer, IconButton } from '@mui/material'
import { useContext, useEffect, useState } from 'react';
import AddIcon from '@mui/icons-material/Add'
import { GridColDef, GridRowSelectionModel, GridToolbar } from '@mui/x-data-grid';
import { useMutation, useQuery } from '@tanstack/react-query';
import React from 'react';
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import { useNavigate } from 'react-router-dom';
import { BranchContext } from '../../../components/context/branchContext';
import { StyledDataGrid } from '../../../components/common/styledDataGrid';
import itemBulkUpdate from '../../../api/Warehouse/item/itemBulkUpdate';
import { FadingBalls } from 'react-cssfx-loading';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import toast from 'react-hot-toast';
import getItemsForDocumentBrowser from '../../../api/Warehouse/item/getItemsForDocumentBrowser';
import { DrawerHeader } from '../../root';
import HrItemForm from './hrItemForm';
import { Edit } from '@mui/icons-material';

export default function HrItemsList() {
    const access = JSON.parse(localStorage.getItem('access') as string)
    const hasItemValueAccess = access?.find((acc: any) => acc.description === 'Item Price Tab')
    const hasProductValueAccess = access?.find((acc: any) => acc.description === 'Product Price Tab')
    const canMantainItem = access?.find((acc: any) => acc.description === 'Item Balance')
    const canMantainProduct = access?.find((acc: any) => acc.description === 'Product Balance')
    const [openForm, setOpenForm] = React.useState(false);
    const { activeBranch } = useContext(BranchContext)
    const theme = useTheme()
    const [editingItem, setEditingItem] = React.useState<any>(null);
    const handleEdit = (row: any) => {
        setEditingItem(row);
        setOpenForm(true);
    };

    const columns: GridColDef[] = [
        { field: 'ArticleCode', headerName: 'Code', width: 100 },
        { field: 'ArticleName', headerName: 'Name', flex: 1 },
        {
            field: 'isActive', headerName: 'Is Active', flex: .5,
            renderCell: ({ row }: any) => (
                row?.isActive ? <Check color='success' fontSize='small' /> : <Close color='error' fontSize='small' />
            )
        },
        { field: 'preferenceDesc', headerName: 'Category', flex: 1 },
        { field: 'uomDesc', headerName: 'UOM', flex: 0.5 },
        { field: 'ObjectStateDefnDesc', headerName: 'State', flex: 0.5 },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 80,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <IconButton size="small" color="primary" onClick={() => handleEdit(params.row)}>
                    <Edit fontSize="small" />
                </IconButton>
            ),
        },
    ]
    const { data: itemsForDB, isLoading, refetch, isRefetching } = useQuery({
        queryKey: ['get_hr_items', activeBranch,],
        queryFn: () => getItemsForDocumentBrowser(
            {
                branch: activeBranch,
                gslType: 27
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
    const smallScreen = useMediaQuery(theme.breakpoints.down('md'));
    const navigate = useNavigate();
    const [snackbar, setSnackbar] = useState<Pick<
        AlertProps,
        'children' | 'severity'
    > | null>(null);
    const handleCloseSnackbar = () => setSnackbar(null);
    useEffect(() => {
        document.title = `Hr Items`
    }, [])
    return (
        <>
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
                                </Stack>
                            )
                            :
                            (
                                <Typography
                                    fontWeight='bold'
                                // variant='h5'

                                >
                                    {
                                        'Hr Items'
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
                                <Button
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: .5,
                                    }}
                                    size='small'
                                    onClick={() => setOpenForm(true)}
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
                        rowSelectionModel={rowSelectionModel}
                        onRowSelectionModelChange={(newRowSelectionModel) => {
                            setRowSelectionModel(newRowSelectionModel);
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
                                    fileName: `hr items list`
                                }

                            }
                        }}
                        slots={{ toolbar: GridToolbar }}
                    />
                </Box>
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
            <Drawer
                anchor="right"
                open={openForm}
                onClose={() => setOpenForm(false)}
            >
                <DrawerHeader />
                <HrItemForm
                    mode={editingItem ? 'EDIT' : 'CREATE'}
                    onClose={() => {
                        setOpenForm(false);
                        setEditingItem(null);
                    }}
                    editData={{
                        code: editingItem?.ArticleCode,
                        description: editingItem?.ArticleName,
                        category: editingItem?.preferenceCode,
                        uom: editingItem?.uomCode,
                        selectedStates: [editingItem?.objectStateDefnCode],
                    }}
                />
            </Drawer>
        </>
    )
}

