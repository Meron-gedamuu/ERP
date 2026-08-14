/* eslint-disable no-extra-boolean-cast */
import * as React from 'react'
import { Box, TextField, Autocomplete, Divider, Button, IconButton, Stack, Typography } from '@mui/material'
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import saveCategory from '../../../api/Warehouse/category/addCategory';
import CustomAlert from '../../../components/common/alert';
import getCategories from '../../../api/Warehouse/category/getCategories';
import { useTheme } from '@mui/material/styles';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import updateCategory from '../../../api/Warehouse/category/updateCategory';
import { DrawerHeader } from '../../root';
import { BranchContext } from '../../../components/context/branchContext';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import getDevicesByType from '../../../api/device/getDevicesByType';
import { GridActionsCellItem, GridColDef } from '@mui/x-data-grid';
import { StyledDataGrid } from '../../../components/common/styledDataGrid';
import { RemoveCircle } from '@mui/icons-material';
import useSmallScreen from '../../../Utils/hooks/useSmallScreen';
interface IOrderStationMap {
  deviceCode: string,
  deviceName: string,
  printerName: string,
  printerCode: string,
}
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`category-tabpanel-${index}`}
      aria-labelledby={`category-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 1 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `category-tab-${index}`,
    'aria-controls': `category-tabpanel-${index}`,
  };
}

type formProps = {
  closeForm: () => void,
  reference: number,
  categoryToEdit?: any,
}

export default function CategoryForm(props: formProps) {
  const { closeForm, reference, categoryToEdit } = props
  const columns: GridColDef[] = [
    { field: 'deviceName', headerName: 'Device', flex: 1 },
    { field: 'printerName', headerName: 'Order Printer', flex: 1 },
    {
      field: 'actions',
      type: 'actions',
      flex: 1,
      getActions: ({ id, row }) => {
        return [
          <GridActionsCellItem
            icon={<RemoveCircle color='error' />}
            label="Delete"
            onClick={() => {
              const newOrderStationMap = orderStationMap.filter(station => station.deviceCode !== row?.deviceCode)
              setOrderStationMap(newOrderStationMap)
            }}
          />
        ]
      }
    }
  ]
  const theme = useTheme()
  const queryClient = useQueryClient();
  const [description, setDescription] = React.useState('')
  const [remark, setRemark] = React.useState('')
  const [isActive, setIsActive] = React.useState(true)
  const [notificationSnackbarOpen, setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity, setNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const queryData = { component: 'CoMP000000060', reference: String(reference) }
  const [parent, setParent] = React.useState<any>(null)
  const [parentValue, setParentValue] = React.useState('')
  const [selectedCategory, setSelectedCategory] = React.useState<any>(null)
  const [selectedCategoryInputValue, setSelectedCategoryInputValue] = React.useState('')
  const { activeBranch } = React.useContext(BranchContext)
  const [device, setDevice] = React.useState<any>(null)
  const [deviceInputValue, setDeviceInputValue] = React.useState('')
  const [orderPrinter, setOrderPrinter] = React.useState<any>(null)
  const [orderPrinterInputValue, setOrderPrinterInputValue] = React.useState('')
  const [openDevices, setOpenDevices] = React.useState(false)
  const [openOrderPrinter, setOpenOrderPrinter] = React.useState(false)
  const [orderStationMap, setOrderStationMap] = React.useState<IOrderStationMap[]>([])
  const { smallScreen } = useSmallScreen();
  const handleOrderStationMapAdd = () => {
    if (orderPrinter && device) {
      const existing = orderStationMap.find(station => station.deviceCode === device.code)
      if (!existing) {
        setOrderStationMap([...orderStationMap, {
          deviceCode: device?.code,
          deviceName: device?.name,
          printerCode: orderPrinter?.code,
          printerName: orderPrinter?.name
        }])
      }
      setDevice(null);
      setOrderPrinter(null)
    }
  }
  const clearFields = () => {
    setSelectedCategory(null)
    setSelectedCategoryInputValue('')
    setRemark('');
    setDescription('');
    setIsActive(true);
    setParent(null);
    setDevice(null);
    setOrderPrinter(null);
    setOrderStationMap([]);
  };
  const { data: categories } = useQuery({
    queryKey: ['category_list', reference],
    queryFn: () => getCategories(queryData),
  })
  const { data: devices, isFetching: deviceLoading } = useQuery({
    queryKey: ['get_device'],
    queryFn: () => getDevicesByType('PREFE000000027'),
    enabled: openDevices
  })
  const { data: orderPrinters, isFetching: printerLoading } = useQuery({
    queryKey: ['get_order_printers'],
    queryFn: () => getDevicesByType('PREFE000000036'),
    enabled: openOrderPrinter
  })

  const handleNotificationSnackbarClose = () => {
    setNotificationSnackbarOpen(false)
  }
  const [value, setValue] = React.useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const mutation = useMutation({
    //networkMode:'always',
    mutationFn: Boolean(selectedCategory) ? updateCategory : saveCategory,
    onSuccess: () => {
      setNotficationSeverity('success')
      clearFields();
      queryClient.invalidateQueries({
        predicate: (query) => {
          return query.queryKey[0] === 'category' && query.queryKey[1] === `${reference}`
        }
      })
    },
    onError: () => {
      setNotficationSeverity('error')
    },
    onSettled: () => {
      setNotificationSnackbarOpen(true)
    }
  })
  const handleCategorySave = () => {
    const categoryData: any = {
      code: 'cat-1',
      component: 'CoMP000000060',
      reference,
      description,
      index: 0,
      font: null,
      value: null,
      parent: parent?.code,
      isActive: Boolean(isActive),
      color: null,
      remark,
      isImport: false,
      branch: [activeBranch]
    }
    if (Boolean(selectedCategory)) {
      delete categoryData.isImport
      categoryData.code = selectedCategory.code
    }
    if (orderStationMap && orderStationMap.length > 0) {
      categoryData.order_station_map = orderStationMap.map((station) => {
        return {
          "posDevice": station.deviceCode,
          "stationDevice": station.printerCode
        }
      })
    }
    mutation.mutate(categoryData)
  }
  React.useEffect(() => {
    const selectedParent = categories?.find((cat: any) => cat.code === selectedCategory?.parent)
    if (selectedCategory) {
      setSelectedCategoryInputValue(selectedCategory?.description || '')
      setDescription(selectedCategory?.description)
      setRemark(selectedCategory?.remark)
      setIsActive(selectedCategory?.isActive)
    }
    setParent(selectedParent)
    setParentValue(selectedParent?.description || '')
    if (Array.isArray(selectedCategory?.orderStationMap) && selectedCategory?.orderStationMap.length > 0) {
      setOrderStationMap(
        selectedCategory?.orderStationMap.map((station: any) => {
          return {
            deviceCode: station?.posDevice,
            deviceName: station?.posDeviceName,
            printerCode: station?.stationDevice,
            printerName: station?.stationDeviceName
          }
        })
      )
    }
  }, [selectedCategory, categories])
  React.useEffect(() => {
    if (categoryToEdit) {
      setSelectedCategory(categoryToEdit)
    } else {
      clearFields()
    }
  }, [categoryToEdit])
  return (
    <>
      <DrawerHeader />
      <Stack sx={{ padding: 1, width: smallScreen ? '100vw' : 500, position: 'relative', height: 'calc(100vh - 80px)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <Box>
            <Typography >Category</Typography>
          </Box>
          <Box sx={{ flexGrow: 1 }}>
            <Autocomplete
              options={categories ? categories : []}
              value={selectedCategory}
              onChange={(event: any, newValue: any) => {
                if (newValue === null) {
                  setDescription('')
                  setRemark('')
                  setParent(null)
                }
                setSelectedCategory(newValue)
              }}
              inputValue={selectedCategoryInputValue}
              onInputChange={(event, newInputValue) => {
                setSelectedCategoryInputValue(newInputValue);
              }}
              renderInput={(params) => <TextField {...params} label="Select Category" />}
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
          </Box>
          <IconButton onClick={() => closeForm()}>
            <CloseIcon color='primary' />
          </IconButton>
        </Box>
        <Divider />
        <Box>
          <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
            <Tab label="Basic" {...a11yProps(0)} />
            <Tab label="Order Station Routing" {...a11yProps(1)} />
          </Tabs>
          <CustomTabPanel value={value} index={0}>
            <Box sx={{ display: "flex", flexDirection: 'column', gap: 2, }}>
              <TextField
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                label="Description"
              />

              <Autocomplete
                options={categories ? categories?.filter((cat: any) => cat?.code !== selectedCategory?.code) : []}
                value={parent}
                onChange={(event: any, newValue: any) => {

                  setParent(newValue)
                }}
                inputValue={parentValue}
                onInputChange={(event, newInputValue) => {
                  setParentValue(newInputValue);
                }}
                renderInput={(params) => <TextField {...params} label="Parent" />}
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
              <TextField
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                label="Remark" />
              <Stack
                direction={'row'}
                alignItems={'center'}
                spacing={1}
              >
                <Typography>Is Active ?</Typography>
                <Checkbox
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  inputProps={{ 'aria-label': 'controlled' }}
                />
              </Stack>
            </Box>
          </CustomTabPanel>
          <CustomTabPanel value={value} index={1}>
            <Stack spacing={2}>
              <Autocomplete
                options={devices ? devices : []}
                value={device}
                onChange={(event: any, newValue: any) => {
                  setDevice(newValue)
                }}
                inputValue={deviceInputValue}
                onInputChange={(event, newInputValue) => {
                  setDeviceInputValue(newInputValue);
                }}
                loading={deviceLoading}
                open={openDevices}
                onOpen={() => setOpenDevices(true)}
                onClose={() => setOpenDevices(false)}
                renderInput={(params) => <TextField {...params} label="Device" />}
                getOptionLabel={(option: any) => option?.name}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.name, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.name, descriptionMatches);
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
              <Autocomplete
                options={orderPrinters ? orderPrinters : []}
                value={orderPrinter}
                onChange={(event: any, newValue: any) => {
                  setOrderPrinter(newValue)
                }}
                inputValue={orderPrinterInputValue}
                onInputChange={(event, newInputValue) => {
                  setOrderPrinterInputValue(newInputValue);
                }}
                loading={printerLoading}
                open={openOrderPrinter}
                onOpen={() => setOpenOrderPrinter(true)}
                onClose={() => setOpenOrderPrinter(false)}
                renderInput={(params) => <TextField {...params} label="Order Printer" />}
                getOptionLabel={(option: any) => option?.name}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.name, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.name, descriptionMatches);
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
              <Button
                variant='contained'
                size='small'
                sx={{
                  alignSelf: 'flex-end'
                }}
                onClick={() => handleOrderStationMapAdd()}
              >
                Add
              </Button>
              <Box
                sx={{
                  height: 150,
                }}
              >
                <StyledDataGrid
                  columns={columns}
                  rows={orderStationMap}
                  density='compact'
                  getRowId={(row) => row?.deviceCode}
                  hideFooter
                />
              </Box>
            </Stack>
          </CustomTabPanel>
        </Box>
        <Stack
          spacing={.5}
          sx={{
            position: 'absolute',
            bottom: 1,
            width: '97%'
          }}
        >
          <Divider />
          <Button
            onClick={handleCategorySave}
            disabled={mutation.isPending}
            disableElevation
            sx={{
              // alignSelf:'flex-end'
            }}
          // size='small'
          >
            Save
          </Button>
        </Stack>
        {
          notificationSnackbarOpen && (
            <CustomAlert
              open={notificationSnackbarOpen}
              severity={notificationSeverity}
              handleSnackBarClose={handleNotificationSnackbarClose}
              errorMessage={mutation.error?.message as string}
              position={{
                horizontal: 'center',
                veritcal: 'bottom'
              }}
            />
          )
        }
      </Stack>
    </>
  )
}