import * as React from 'react'
import { Stack, IconButton, Drawer, TextField, Divider, Box, FormControl, InputLabel, MenuItem, Paper, Typography, Button, Modal } from '@mui/material'
import { GridActionsCellItem, GridColDef } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import Grid from '@mui/material/Grid'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dateCriteria from '../../Utils/dateCriteria';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import useDate from '../../Utils/hooks/useDate';
import ConsigneeForm from './consigneeForm';
import { useQuery } from '@tanstack/react-query';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';
import getConsigneeInfo from '../../api/consignees/getConsigneeInfo';
import dayjs from 'dayjs';
import { StyledDataGrid } from '../../components/common/styledDataGrid';
import FilterListIcon from '@mui/icons-material/FilterList';
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import CloseIcon from '@mui/icons-material/Close'
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BranchContext } from '../../components/context/branchContext';
import { Edit, History as HistoryIcon } from '@mui/icons-material';
import { Tooltip, ToggleButtonGroup, ToggleButton, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import TableRowsIcon from '@mui/icons-material/TableRows';
import ViewAgendaIcon from '@mui/icons-material/ViewAgenda';
import { GridToolbarContainer, GridToolbarQuickFilter, GridToolbarExport } from '@mui/x-data-grid';
import ConsigneeCardView from './consigneeCardView';
import ChangeHistoryDrawer from '../../components/common/changeHistory/ChangeHistoryDrawer';

function ConsigneeGridToolbar({
  viewMode,
  onViewModeChange,
  exportFileName
}: {
  viewMode?: 'grid' | 'card';
  onViewModeChange?: (mode: 'grid' | 'card') => void;
  exportFileName?: string;
}) {
  return (
    <GridToolbarContainer sx={{ p: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
      <GridToolbarQuickFilter size="small" />
      <GridToolbarExport
        csvOptions={{ utf8WithBom: true, fileName: exportFileName || 'consignees' }}
        printOptions={{ disableToolbarButton: true }}
      />
      {onViewModeChange && (
        <ToggleButtonGroup
          size="small"
          value={viewMode}
          exclusive
          onChange={(_, val) => val && onViewModeChange(val)}
          sx={{ height: 32 }}
        >
          <ToggleButton value="grid" aria-label="Grid View" sx={{ px: 1, borderRadius: 0 }}>
            <Tooltip title="Grid View">
              <TableRowsIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
          <ToggleButton value="card" aria-label="Card View" sx={{ px: 1, borderRadius: 0 }}>
            <Tooltip title="Card View">
              <ViewAgendaIcon fontSize="small" />
            </Tooltip>
          </ToggleButton>
        </ToggleButtonGroup>
      )}
    </GridToolbarContainer>
  );
}

interface ConsigneeProps {
  type: 6 | 7 | 8 | 9
}
export default function Consignees(props: ConsigneeProps) {
  const { type } = props
  const columns: GridColDef[] = [
    { field: 'OrganizationCode', headerName: 'Code', width: 150 },
    { field: 'tradeName', headerName: 'Name', flex: 1 },
    { field: 'taxTypeDesc', headerName: 'Tax', flex: .5 },
    { field: 'TIN', headerName: 'Tin Number', flex: 1, },
    {
      field: 'PhoneNumber', headerName: 'Phone Number', flex: 1,
      valueGetter: (_, row) => {
        const phone = row?.address?.find((ad: any) => ad?.preference === 'PREFE000000442')
        return phone?.value
      }

    },
    { field: 'objectStateDefnDesc', headerName: 'State', flex: .5 },
    {
      field: 'actions',
      type: 'actions',
      flex: .5,
      getActions: ({ id, row }) => {
        return [
          <GridActionsCellItem
            icon={<Edit color='primary' />}
            label="Edit"
            onClick={() => {
              navigate(`/${type === 6 ? 'customers' : type === 7 ? 'suppliers' : 'tenants'}/edit/${row?.OrganizationCode}`, {
                state: {
                  consignee: row
                }
              })
            }}
          />,
          <GridActionsCellItem
            icon={<HistoryIcon color='info' />}
            label="Change Detail"
            onClick={() => {
              setChangeHistoryTargetCode(row?.OrganizationCode || null);
              setOpenChangeHistory(true);
            }}
          />
        ]
      }
    }
  ]
  const navigate = useNavigate()
  const [tin, setTin] = React.useState('')
  const [code, setCode] = React.useState('')
  const [state, setState] = React.useState('');
  const [phone, setPhone] = React.useState('')
  const handleStateChange = (event: SelectChangeEvent) => {
    setState(event.target.value as string);
  };
  const { activeBranch } = React.useContext(BranchContext)
  const { smallScreen } = useSmallScreen();
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));
  const [viewMode, setViewMode] = React.useState<'grid' | 'card'>(() => {
    const saved = localStorage.getItem('forloop_consignee_view_mode');
    if (saved === 'grid' || saved === 'card') return saved;
    return isSmall ? 'card' : 'grid';
  });

  const handleViewModeChange = React.useCallback((mode: 'grid' | 'card') => {
    setViewMode(mode);
    localStorage.setItem('forloop_consignee_view_mode', mode);
  }, []);
  const [openFilter, setOpenFilter] = React.useState(false)
  const [openDrawer, setOPenDrawer] = React.useState(false)
  const [openChangeHistory, setOpenChangeHistory] = React.useState(false)
  const [changeHistoryTargetCode, setChangeHistoryTargetCode] = React.useState<string | null>(null)
  const [selectedConsigneeCode, setSelectedConsigneeCode] = React.useState<string | null>(null)
  const [dateCriterion, setDateCriterion] = React.useState<string>('showall')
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

  const handleDateCriterialChange = (e: SelectChangeEvent) => {
    setDateCriterion(e.target.value)
  }
  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate,
  } = useDate(dateCriterion)
  const { data: consigneeInfo, } = useQuery(({
    queryKey: ['consignee_info', type, activeBranch],
    queryFn: () => getConsigneeInfo(type, activeBranch),
    enabled: Boolean(activeBranch)
  }))
  const { data: consigneeList, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['consigneeList', state, type],
    queryFn: () => getConsigneesForDocumentBrowser({
      gslType: type,
      id: tin,
      code,
      state,
      PhoneNumber: phone,
      startDate: dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(fromDate)?.format('YYYY-MM-DD') : undefined,
      endDate: dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date' ? dayjs(toDate)?.format('YYYY-MM-DD') : undefined
    })
  })
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasCustomerGeneralAccess = access?.find((acc: any) => acc.description === 'Customer  General Tab')
  const handleNewConsignee = () => {
    const consigneePath = type === 6 ? '/customers/new' : type === 7 ? '/suppliers/new' : '/tenants/new'
    navigate(consigneePath)
  }
  React.useEffect(() => {
    document.title = `${type === 6 ? 'Customers' : type === 7 ? 'Suppliers' : 'Tenants'}`
  }, [])
  return (
    <>
      {
        <Stack
          spacing={1}
          sx={{
            p: 1,
          }}
        >
          <Paper
            sx={{
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <Typography>
              {
                type === 6 ? 'Customers' : type === 7 ? 'Suppliers' : type === 8 ? 'Tenants' : 'Tenants'
              }
            </Typography>
            <Stack
              direction={'row'}
              alignItems={'center'}
              spacing={1}
            >
              <Button
                onClick={() => setOpenFilter(true)}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: .5,

                }}
                size="small"
              >
                <FilterListIcon fontSize='small' />
                <Typography variant='body2'>
                  Search Options
                </Typography>
              </Button>
              <Divider flexItem orientation='horizontal' />
              <Button
                onClick={() => {
                  handleNewConsignee()
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: .5,

                }}
                size="small"
              >
                <AddIcon fontSize='small' />
                <Typography variant='body2'>
                  New
                </Typography>
              </Button>
              <Divider flexItem orientation='vertical' />
              <Tooltip title="Change Detail">
                <IconButton
                  size="small"
                  onClick={() => {
                    setChangeHistoryTargetCode(null);
                    setOpenChangeHistory(true);
                  }}
                  aria-label="Change Detail"
                >
                  <HistoryIcon fontSize="small" color="primary" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Paper>
          <Box
            sx={{
              height: 'calc(100vh - 130px)',
              background: 'white'
            }}>
            {viewMode === 'grid' ? (
              <StyledDataGrid
                density='compact'
                columns={columns}
                rows={consigneeList ? consigneeList : []}
                loading={isLoading || isRefetching}
                getRowId={(row) => row?.OrganizationCode}
                slots={{ toolbar: ConsigneeGridToolbar }}
                slotProps={{
                  toolbar: {
                    viewMode,
                    onViewModeChange: handleViewModeChange,
                    exportFileName: type === 6 ? 'customers' : type === 7 ? 'suppliers' : 'tenants',
                  } as any
                }}
                onRowClick={(params) => {
                  setSelectedConsigneeCode(params.row?.OrganizationCode || null);
                }}
                onRowDoubleClick={(params) => {
                  navigate(`/${type === 6 ? 'customers' : type === 7 ? 'suppliers' : 'tenants'}/edit/${params.row?.OrganizationCode}`, {
                    state: { consignee: params.row }
                  });
                }}
              />
            ) : (
              <ConsigneeCardView
                data={consigneeList ? consigneeList : []}
                loading={isLoading || isRefetching}
                type={type}
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
                exportFileName={type === 6 ? 'customers' : type === 7 ? 'suppliers' : 'tenants'}
                onConsigneeEdit={(row) => {
                  navigate(`/${type === 6 ? 'customers' : type === 7 ? 'suppliers' : 'tenants'}/edit/${row?.OrganizationCode}`, {
                    state: { consignee: row }
                  });
                }}
                height="100%"
              />
            )}
            {
              openDrawer && (
                <Drawer
                  anchor='right'
                  open={openDrawer}
                  onClose={() => setOPenDrawer(false)}
                >
                  <ConsigneeForm
                    closeForm={() => setOPenDrawer(false)}
                    type={type}
                  />
                </Drawer>
              )
            }
          </Box>
        </Stack>
      }
      {
        openFilter && (
          <Modal
            open
          >
            <Box
              sx={{
                position: 'absolute',
                left: smallScreen ? 1 : 100,
                width: smallScreen ? '100%' : '85%',
                bgcolor: 'background.paper',
                p: 2,
                pl: 3,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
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
                    type === 6 ? 'Search in Customers' : 'Search in Suppliers'
                  }
                </Typography>
                <IconButton
                  onClick={() => setOpenFilter(false)}
                >
                  <CloseIcon
                    fontSize="small"
                    color='error'
                  />
                </IconButton>
              </Stack>
              <Grid
                container
                spacing={1}
                columnSpacing={2}
              >
                <Grid item xs={12} sm={6}>
                  <Stack gap={1} sx={{ pb: 1, pr: 1 }}>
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

                    <Stack direction={'row'} gap={2} sx={{ mt: .5 }}>
                      <DatePicker
                        disableFuture
                        slotProps={{ textField: { size: 'small', fullWidth: true } }}
                        label={dateCriterion === 'atdo' ? 'Date' : "From"}
                        value={fromDate}
                        onChange={newValue => handleFromDate(newValue)}
                        disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                      />
                      <DatePicker
                        disableFuture
                        sx={{ display: dateCriterion === 'atdo' ? 'none' : '' }}
                        slotProps={{ textField: { size: 'small', fullWidth: true } }}
                        label="To"
                        value={toDate}
                        onChange={newValue => handleToDate(newValue)}
                        disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                      />
                    </Stack>
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Stack gap={1}>
                    <TextField
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      label="Code" />
                    <TextField
                      value={tin}
                      onChange={(e) => setTin(e.target.value)}
                      sx={{ mt: .5 }} label="Tin Number" />
                  </Stack>
                </Grid>
                <Grid item xs={12} sm={6}>

                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">State</InputLabel>
                    <Select
                      labelId="demo-simple-select-label"
                      id="demo-simple-select"
                      value={state}
                      label="Age"
                      onChange={handleStateChange}
                    >
                      <MenuItem value="">none</MenuItem>
                      {
                        consigneeInfo?.object_state_dfn_by_type?.map((state: any) => (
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
                  xs={12}
                  sm={6}
                >
                  <TextField
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    label="Phone Number"
                    fullWidth
                  />
                </Grid>
              </Grid>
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
                    if (tin) {
                      addSearchParam('category', tin)
                    }
                    if (phone) {
                      addSearchParam('uom', phone)
                    }
                    if (code) {
                      addSearchParam('code', code)
                    }
                    if (state) {
                      addSearchParam('state', state)
                    }
                    setOpenFilter(false)
                  }}
                  size='small'>
                  Search
                </Button>
                <Button
                  onClick={() => setOpenFilter(false)}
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
      <ChangeHistoryDrawer
        open={openChangeHistory}
        onClose={() => setOpenChangeHistory(false)}
        title={
          (changeHistoryTargetCode || selectedConsigneeCode)
            ? `${type === 6 ? 'Customer' : type === 7 ? 'Supplier' : 'Organization'} Change Detail (${changeHistoryTargetCode || selectedConsigneeCode})`
            : `${type === 6 ? 'Customer' : type === 7 ? 'Supplier' : 'Organization'} Change Detail`
        }
        scope="organization"
        code={changeHistoryTargetCode || selectedConsigneeCode || undefined}
        emptyMessage={`No change details found for this ${
          type === 6 ? 'customer' : type === 7 ? 'supplier' : 'organization'
        }.`}
      />
    </>
  )
}