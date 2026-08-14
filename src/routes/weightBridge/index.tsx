import { Paper, Stack, Button, Divider, IconButton, Menu, MenuItem, Typography, Modal, Box, Autocomplete, TextField, createFilterOptions, useTheme, FormControl, InputLabel, Select, SelectChangeEvent, Drawer } from "@mui/material";
import Refresh from '@mui/icons-material/Refresh';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import React, { useState } from 'react';
import { useQuery } from "@tanstack/react-query";
import getRecordedWeightBridgeMeasurments from "../../api/weighbridge/getRecordedWeightBridgeMeasurments";
import { GridActionsCellItem, GridColDef, GridRowParams, GridRowSelectionModel, GridToolbar } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
import { Business, DirectionsCar, Edit, FilterAlt, Inventory, PostAdd } from "@mui/icons-material";
import CloseIcon from '@mui/icons-material/Close';
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import getItems from "../../api/Warehouse/item/getItems";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { BranchContext } from "../../components/context/branchContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import dayjs, { Dayjs } from "dayjs";
import { DesktopDatePicker } from "@mui/x-date-pickers";
import { DrawerHeader } from "../root";
import DocumentPreview3 from "../../components/V/preview/documentPreview3";
import WeightBridgeForm from "./weightBridgeForm";
const hasGrnPrevilage = sampleDocuments?.find((d: any) => d?.voucherDef === '126')

const mergeByItemCode = (items: any[]): any[] => {
  const map = new Map<string, any>();
  for (const item of items) {
    const existing = map.get(item.materialType);
    if (existing) {
      existing.netWeight += item.netWeight;
      existing.id += "," + String(item.id);
    } else {
      map.set(item.materialType, { ...item });
    }
  }
  return Array.from(map.values());
};


export default function WeightBridge() {
  const navigate = useNavigate();
  const [startDate, setStartDate] = React.useState<Dayjs | null>(null);
  const [endDate, setEndDate] = React.useState<Dayjs | null>(null);
  const theme = useTheme()
  const [openUpdateForm, setOpenUpdateForm] = useState(false)
  const [updateRow, setUpdateRow] = useState<any>(null)
  const itemsWithSameStoreShouldBeSelected = false
  const [openFilter, setOpenFilter] = React.useState(false)
  const [openItems, setOpenItems] = React.useState(false)
  const [openSuppliers, setOpenSuppliers] = React.useState(false)
  const { activeBranch } = React.useContext(BranchContext)
  const [selectedItems, setSelectedItems] = React.useState<any[]>([])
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
  const [showDocumentDetail, setShowDocumentDetail] = React.useState(false)
  const handlePreviewClose = () => {
    setShowDocumentDetail(false)
    removePrams('detailOpen')
    removePrams('selectedDocument')
  }
  const columns: GridColDef[] = [
    {
      field: 'id',
      headerName: 'ID',
      width: 50,
    },
    {
      field: 'plateNumber',
      headerName: 'Plate#',
      flex: 1
    },
    {
      field: 'transporterName',
      headerName: 'Transporter',
      flex: .5
    },
    {
      field: 'vehicleType',
      headerName: 'Type',
      flex: 1,
    },
    {
      field: 'itemName',
      headerName: 'Item',
      flex: 1
    },
    {
      field: 'storeName',
      headerName: 'Store',
      flex: 1,
    },
    {
      field: 'mineralNumber',
      headerName: 'Mineral#',
      flex: .5,
    },
    {
      field: 'source',
      headerName: 'Source',
      flex: .5,
    },
    {
      field: 'supplierName',
      headerName: 'Supplier',
      width: 150,
    },
    {
      field: 'supplierDeliveryCode',
      headerName: 'Supplier DV#',
      width: 150,
    },
    {
      field: 'createdAt',
      headerName: 'GW time',
      description: 'Gross Weight measurement time',
      width: 150,
      valueFormatter: (value) =>
        dayjs(value).isValid() ?
          dayjs(value).isSame(dayjs(), 'day')
            ? dayjs(value).format('HH:mm')
            : dayjs(value).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      field: 'updatedAt',
      headerName: 'TW time',
      description: 'Tare Weight measurement time',
      width: 150,
      valueFormatter: (value) =>
        dayjs(value).isValid() ?
          dayjs(value).isSame(dayjs(), 'day')
            ? dayjs(value).format('HH:mm')
            : dayjs(value).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      field: 'firstWeight',
      headerName: 'GW',
      description: 'Gross Weight',
      type: 'number',
      width: 100,
    },
    {
      field: 'lastWeight',
      headerName: 'TW',
      description: 'Tare Weight',
      type: 'number',
      width: 100,
    },
    {
      field: 'netWeight',
      headerName: 'NW',
      description: 'Net Weight',
      type: 'number',
      width: 100,
    },
    {
      field: 'grnVoucherCode',
      headerName: 'GRN#',
      width: 120,
      renderCell: ({ value }) => {
        return (
          <Button
            onClick={() => {
              if (hasGrnPrevilage) {
                setShowDocumentDetail(true)
                addSearchParam('detailOpen', 'true')
                addSearchParam('selectedDocument', value?.trim())
              }
            }}
            disabled={!hasGrnPrevilage}
            variant="text" size="small" color="inherit" sx={{ textDecoration: 'underline' }}>
            {value}
          </Button>
        )
      }
    },
    {
      field: 'actions',
      headerName: 'Actions',
      type: 'actions',
      getActions: ({ row }) => {
        if (!row?.grnVoucherCode) {
          return [
            <GridActionsCellItem
              key="update"
              icon={<Edit />}
              label="Update"
              onClick={() => {
                setUpdateRow(row)
                setOpenUpdateForm(true)
              }}
            />
          ]
        }
        return []
      }
    }

  ]

  const { data: items, isFetching: itemsLoading } = useQuery({
    queryKey: ['allItems'],
    queryFn: () => getItems({ type: 1, branch: activeBranch }),
    enabled: openItems
  })
  const articleFilterOptions = createFilterOptions({
    stringify: (option: any) => option.ArticleName + option.ArticleCode
  });
  const { data: suppliers, isLoading: suppliersLoading } = useQuery({
    queryKey: ['consigneeList'],
    queryFn: () => getConsigneesForDocumentBrowser({
      gslType: 7,
    }),
    enabled: openSuppliers
  })
  const [item, setItem] = React.useState<any>(null);
  const [itemInputValue, setItemInputValue] = React.useState('');
  const [supplier, setSupplier] = React.useState<any>(null);
  const [supplierInputValue, setSupplierInputValue] = React.useState('');
  const handleItemValueChange = (_: any, newValue: any) => {
    setItem(newValue);
  };
  const handleItemInputValueChange = (_: any, newInputValue: any) => {
    setItemInputValue(newInputValue);
  };
  const [plateNumber, setPlateNumber] = React.useState('');
  const [status, setStatus] = React.useState('');
  const handleStatusChange = (event: SelectChangeEvent) => {
    setStatus(event.target.value as string);
  };
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const { data: weighBridgeMeasurmentsList, isFetching, refetch } = useQuery({
    queryKey: ['recordedWeightBridgeMeasurments'],
    queryFn: () => getRecordedWeightBridgeMeasurments({
      materialType: item?.ArticleCode,
      supplier: supplier?.OrganizationCode,
      plateNumber: plateNumber,
      status,
      startDate: startDate ? startDate.format('YYYY-MM-DD') : undefined,
      endDate: endDate ? endDate.format('YYYY-MM-DD') : undefined,
    })
  })
  const selectedRowsDetail = React.useMemo(() => {
    return weighBridgeMeasurmentsList?.filter((item: any) => rowSelectionModel?.includes(item?.id))
  }, [rowSelectionModel])
  const handleNewGrnClick = () => {
    navigate(`/document/${hasGrnPrevilage.name.replace(/\s/g, '-')}/new`,
      {
        state: {
          items: selectedItems.map((sItem: any) => ({ ...sItem, Qty: sItem.netWeight, ArticleCode: sItem?.materialType, ArticleName: sItem?.itemName })),
          consignee: selectedItems[0]?.supplier,
          destinationStore: selectedItems[0]?.store,
          referredVoucherDefn: 341,
          // selectedItems[0]?.weightBridgeVoucherDefition,
          referencedDocumentCode: selectedItems.map((sItem: any) => sItem.id).join(',')
        }
      }
    )
  }
  React.useEffect(() => {
    if (Array.isArray(selectedRowsDetail) && selectedRowsDetail.length > 0) {
      setSelectedItems(mergeByItemCode(selectedRowsDetail))
    }
  }, [selectedRowsDetail])
  return (
    <>
      <Stack
        spacing={1}
        sx={{
          p: 1,
        }}
      >
        <Paper
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 1,
          }}
        >
          <Typography>
            Weight Bridge
          </Typography>
          <Stack direction={'row'} spacing={1} alignItems={'center'} sx={{ ml: 4, mt: 1 }}>
            <Button
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: .5,
              }}
              size="small"
              onClick={() => refetch()}
            >
              <Refresh fontSize='small' />
              <Typography variant='body2'>
                Refresh
              </Typography>
            </Button>
            <Divider flexItem orientation='vertical' />
            <Button
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: .5
              }}
              size='small'
              onClick={() => setOpenFilter(true)}
            >
              <FilterAlt fontSize='small' />
              <Typography variant='body2'>
                Filter
              </Typography>
            </Button>
            {
              hasGrnPrevilage && rowSelectionModel.length > 0 && (
                <>
                  <Divider flexItem orientation='vertical' />
                  <Button
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: .5
                    }}
                    size='small'
                    onClick={handleNewGrnClick}
                  >
                    <PostAdd fontSize='small' />
                    <Typography variant='body2'>
                      New Grn
                    </Typography>
                  </Button>
                </>
              )
            }
          </Stack>
        </Paper>
        <Paper
          sx={{
            p: 1,
            height: 'calc(100vh - 143px)',
          }}
        >
          <StyledDataGrid
            columns={columns}
            rows={weighBridgeMeasurmentsList || []}
            checkboxSelection
            disableRowSelectionOnClick
            disableColumnFilter
            disableDensitySelector
            loading={isFetching}
            density="compact"
            rowSelectionModel={rowSelectionModel}
            isRowSelectable={(params: GridRowParams) => params.row.status === 'Close' && params.row.netWeight > 0 && !Boolean(params.row?.grnVoucherCode)}
            onRowSelectionModelChange={(newRowSelectionModel) => {
              if (newRowSelectionModel?.length <= 1) {
                setRowSelectionModel(newRowSelectionModel)
                return;
              }
              const lastSelected = newRowSelectionModel?.at(0);
              const lastSelectedDetail = weighBridgeMeasurmentsList?.find((item: any) => item?.id === lastSelected)
              const newSelectedRowsDetail = weighBridgeMeasurmentsList?.filter((item: any) => newRowSelectionModel?.includes(item?.id))
              const rowWithTheSameSupplierAndStoreExists = newSelectedRowsDetail?.some((item: any) => ((item?.supplier === lastSelectedDetail?.supplier) && (itemsWithSameStoreShouldBeSelected ? item?.store === lastSelectedDetail?.store : true)))
              if (rowWithTheSameSupplierAndStoreExists) {
                const selectableRows = newSelectedRowsDetail?.filter((item: any) => ((item?.supplier === lastSelectedDetail?.supplier) && (itemsWithSameStoreShouldBeSelected ? item?.store === lastSelectedDetail?.store : true)))
                const selectedRowIds = selectableRows?.map((sr: any) => sr?.id)
                setRowSelectionModel(selectedRowIds)
              }
              else {
                setRowSelectionModel(newRowSelectionModel);
              }
            }}
            columnGroupingModel={[{
              groupId: 'Weight',
              headerAlign: 'center',
              children: [
                { field: 'firstWeight' },
                { field: 'lastWeight' },
                { field: 'netWeight' },
              ],
            },
            {
              groupId: 'Vehicle',
              headerAlign: 'center',
              children: [
                {
                  field: 'vehicleType'
                },
                {
                  field: 'plateNumber'
                },
                {
                  field: 'transporterName'
                }
              ]
            }
            ]}
            getRowClassName={(params) => `row-style--wbStatus-${params.row.status}`}
            initialState={{
              columns: {
                columnVisibilityModel: {
                  supplierDeliveryCode: false,
                  source: false,
                  mineralNumber: false,
                  transporterName: false,
                  vehicleType: false,
                },
              },
            }}
            slots={{ toolbar: GridToolbar }}
            slotProps={
              {
                toolbar: {
                  showQuickFilter: true,
                  printOptions: {
                    disableToolbarButton: true
                  },
                  csvOptions: {
                    utf8WithBom: true,
                    fileName: `weighbridge measurments`
                  }
                }
              }
            }
          />
        </Paper>
      </Stack>
      <Modal open={openFilter} onClose={() => setOpenFilter(false)}>
        <Box
          sx={{
            position: 'absolute',
            top: '30%',
            left: '50%',
            transform: 'translate(-50%,-50%)',
            width: '90%',
            maxWidth: '600px',
            bgcolor: 'background.paper',
            p: 2,
            borderRadius: 2,
            boxShadow: 2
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
                Filter
              </Typography>
              <IconButton onClick={() => setOpenFilter(false)}>
                <CloseIcon color="error" />
              </IconButton>
            </Stack>
            <Divider />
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
              renderOption={(props, option, { inputValue }) => {
                const nameMatches = match(option?.tradeName, inputValue, { insideWords: true });
                const nameParts = parse(option?.tradeName, nameMatches);
                return (
                  <Box component='li' {...props} sx={{ p: 2 }}>
                    <Typography>
                      {nameParts.map((part: any, index: number) => (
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
                    </Typography>
                  </Box>
                );
              }}
              sx={{ flexGrow: 1, }}
            />
            <Autocomplete
              options={items?.filter((obj: any, index: any, self: any) =>
                index === self.findIndex((t: any) => t.ArticleName === obj.ArticleName)) || []}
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
              open={openItems}
              onOpen={() => setOpenItems(true)}
              onClose={() => setOpenItems(false)}
              loading={itemsLoading}
              inputValue={itemInputValue}
              onInputChange={handleItemInputValueChange}
              filterOptions={articleFilterOptions}
              onChange={handleItemValueChange}
              getOptionLabel={(option: any) => `${option.ArticleName}`}
              renderOption={(props, option, { inputValue }) => {
                const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                const nameParts = parse(option.ArticleName, nameMatches);
                return (
                  <Box component='li' {...props} sx={{ p: 2 }}>
                    <Stack>
                      <Typography>
                        {nameParts.map((part: any, index: number) => (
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
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Code: {option.ArticleCode}
                      </Typography>
                    </Stack>
                  </Box>
                );
              }}
            />
            <FormControl fullWidth>
              <InputLabel id="weight-bridge-status">Status</InputLabel>
              <Select
                labelId="weight-bridge-status"
                id="weight-bridge-status"
                value={status}
                label="Status"
                onChange={handleStatusChange}
              >
                <MenuItem value={''}>None </MenuItem>
                <MenuItem value={'Open'}>Open</MenuItem>
                <MenuItem value={'Close'}>Close</MenuItem>
              </Select>
            </FormControl>
            <Stack
              direction={'row'}
              alignItems={'center'}
              spacing={1}
            >
              <DesktopDatePicker
                label='From'
                value={startDate}
                onChange={(date) => setStartDate(date)}
                sx={{ flex: 1 }}

              />
              {
                startDate && (
                  <IconButton
                    onClick={() => setStartDate(null)}
                    size="small"
                  >
                    <CloseIcon color="error" fontSize="small" />
                  </IconButton>
                )
              }
            </Stack>
            <Stack
              direction={'row'}
              alignItems={'center'}
              spacing={1}
            >
              <DesktopDatePicker
                label='To'
                value={endDate}
                onChange={(date) => setEndDate(date)}
                sx={{ flex: 1 }}
              />
              {
                endDate && (
                  <IconButton
                    onClick={() => setEndDate(null)}
                    size="small"
                  >
                    <CloseIcon color="error" fontSize="small" />
                  </IconButton>
                )
              }
            </Stack>
            <Divider />
            <Stack
              direction={'row'}
              alignItems={'center'}
              spacing={1}
              alignSelf={'flex-end'}
            >
              <Button
                variant="text"
                color="inherit"
                onClick={() => setOpenFilter(false)}
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => {
                  refetch();
                  setOpenFilter(false);
                }}
                size="small"
              >
                Apply
              </Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>
      {
        <Drawer
          anchor="right"
          open={showDocumentDetail}
          onClose={handlePreviewClose}
        >
          <DrawerHeader />
          <DocumentPreview3
            handlePreviewClose={handlePreviewClose}
            origin={'documentBrowser'}
            type={'L'}
          />
        </Drawer>
      }
      <Drawer
        open={openUpdateForm}
        onClose={() => setOpenUpdateForm(false)}
        anchor="right"
      >
        <DrawerHeader />
        <WeightBridgeForm
          updateData={updateRow}
          onClose={() => setOpenUpdateForm(false)}
        />
      </Drawer>
    </>
  )
}