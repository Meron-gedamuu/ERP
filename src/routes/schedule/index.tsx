import Add from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import * as React from "react";
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { Box, Chip, Dialog, Divider, IconButton, Modal, SelectChangeEvent, Tab, Tabs, Tooltip } from "@mui/material";
import ScheduleForm from "./scheduleForm";
import ScheduleList from "./scheduleList";
import { Close, FilterList, LocalShippingOutlined, PublishedWithChanges } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import getSchedules from "../../api/schedule/getSchedules";
import dayjs, { Dayjs } from "dayjs";
import ScheduleFilters from "./filterSchedule";
import OrderMgmt from "./orderMgmt";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { useNavigate } from "react-router-dom";
import PlantScheduleList from "./plantScheduleList";
import ScheduleConversionModal from "./scheduleConversionModal";
export const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
interface IScheduleProps {
  showHeader: boolean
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
      id={`schedule-tabpanel-${index}`}
      aria-labelledby={`schedule-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 1 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `schedule-tab-${index}`,
    'aria-controls': `schedule-tabpanel-${index}`,
  };
}

export default function Schedule(props: IScheduleProps) {
  const { showHeader } = props
  const { smallScreen } = useSmallScreen()
  const [openScheduleForm, setOpenScheduleForm] = React.useState(false)
  const handleClickOpen = () => {
    setOpenScheduleForm(true);
  };
  const handleClose = () => {
    setOpenScheduleForm(false);
  };
  const [value, setValue] = React.useState(0);
  const [selectedScheduleCodeForProduction, setSelectedScheduleCodeForProduction] = React.useState<string | null>(null);
  const [selectedScheduleCodeForPlant, setSelectedScheduleCodeForPlant] = React.useState<string | null>(null);
  const [selectedProductionSchedules, setSelectedProductionSchedules] = React.useState<any[]>([]);
  const [selectedPlantSchedules, setSelectedPlantSchedules] = React.useState<any[]>([]);
  const [openMultiConversionModal, setOpenMultiConversionModal] = React.useState(false);

  const activeSelectedRows = value === 0 ? selectedProductionSchedules : selectedPlantSchedules;

  // Plant Schedule -> Production Schedule
  const handleSelectScheduleCodeFromPlant = (scheduleCode: string) => {
    setSelectedScheduleCodeForProduction(scheduleCode);
    setSelectedScheduleCodeForPlant(null);
    setValue(0);
  };

  const handleClearProductionScheduleFilter = () => {
    setSelectedScheduleCodeForProduction(null);
    setValue(1);
  };

  // Production Schedule -> Plant Schedule
  const handleSelectScheduleCodeFromProduction = (scheduleCode: string) => {
    setSelectedScheduleCodeForPlant(scheduleCode);
    setSelectedScheduleCodeForProduction(null);
    setValue(1);
  };

  const handleClearPlantScheduleFilter = () => {
    setSelectedScheduleCodeForPlant(null);
    setValue(0);
  };

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const navigate = useNavigate()
  const [openFilter, setOpenFilter] = React.useState(false)
  const [openOrderMgmt, setOrderMgmt] = React.useState(false)
  const [product, setProduct] = React.useState<any>(null)
  const [proudctInputValue, setProductInputValue] = React.useState('')
  const [user, setUser] = React.useState<any>(null)
  const [userInputValue, setUserInputValue] = React.useState('')
  const [customer, setCustomer] = React.useState<any>(null)
  const [customerInputValue, setCustomerInputValue] = React.useState('')
  const [machine, setMachine] = React.useState<any>(null)
  const [machineInputValue, setMachineInputValue] = React.useState('')
  const [status, setStatus] = React.useState('')
  const [startTime, setStartTime] = React.useState<Dayjs | null>(null)
  const [endTime, setEndTime] = React.useState<Dayjs | null>(null)
  const handleProductChagne = (newValue: any) => {
    setProduct(newValue)
  }
  const handleProductInputChagne = (newValue: string) => {
    setProductInputValue(newValue)
  }
  const handleUserChagne = (newValue: any) => {
    setUser(newValue)
  }
  const handleUserInputChagne = (newValue: string) => {
    setUserInputValue(newValue)
  }
  const handleCustomerChagne = (newValue: any) => {
    setCustomer(newValue)
  }
  const handleCustomerInputChagne = (newValue: string) => {
    setCustomerInputValue(newValue)
  }
  const handleMachineChagne = (newValue: any) => {
    setMachine(newValue)
  }
  const handleMachineInputChagne = (newValue: string) => {
    setMachineInputValue(newValue)
  }
  const handleStatusChange = (event: SelectChangeEvent) => {
    setStatus(event.target.value as string);
  }
  const handleStartTimeChange = (newValue: Dayjs | null) => {
    setStartTime(newValue)
  }
  const handleEndTimeChange = (newValue: Dayjs | null) => {
    setEndTime(newValue)
  }
  const { data: schedules, isLoading: schedulesLoading, refetch: refetchSchedule } = useQuery({
    queryKey: ['get_schedules'],
    queryFn: () => getSchedules({
      article: product?.ArticleCode,
      machineId: machine?.id,
      scheduledBy: user?.usercode,
      customer: customer?.OrganizationCode,
      status: status,
      startTime: startTime ? startTime?.format('YYYY-MM-DD HH:mm:ss.SSS') as string : undefined,
      endTime: endTime ? endTime?.format('YYYY-MM-DD HH:mm:ss.SSS') as string : undefined,
    }),
    staleTime: 5 * 60 * 1000,
  })

  const filteredProductionSchedules = React.useMemo(() => {
    const list = Array.isArray(schedules)
      ? schedules
      : Array.isArray(schedules?.data)
      ? schedules.data
      : Array.isArray(schedules?.result)
      ? schedules.result
      : [];
    if (!list.length) return [];
    if (!selectedScheduleCodeForProduction) return list;
    const target = selectedScheduleCodeForProduction.trim().toLowerCase();
    return list.filter((item: Record<string, unknown>) => {
      const code = String(item?.code || item?.scheduleCode || '').trim().toLowerCase();
      return code === target || code.includes(target);
    });
  }, [schedules, selectedScheduleCodeForProduction]);

  const handleFilterClick = () => {
    //  if(product || machine || user || customer || status || startTime || endTime){
    refetchSchedule();
    //  }
  }
  return (
    <>
      <Stack spacing={1} sx={{ padding: 1 }}>
        {
          showHeader && (
            <Paper
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: { xs: 'flex-start', sm: 'space-between' },
                p: 1,
              }}
            >
              <Typography>
                {
                  'Production Schedule'
                }
              </Typography>
              <Stack
                direction={'row'}
                flexWrap={'wrap'}
                spacing={1}
                gap={1}
                alignItems={'center'}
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
                  <FilterList fontSize='small' />
                  <Typography variant='body2'>
                    Search Options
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
                  onClick={handleClickOpen}
                >
                  <Add fontSize='small' />
                  <Typography variant='body2'>
                    New Schedule
                  </Typography>
                </Button>
                {
                  !smallScreen && (
                    <Divider flexItem orientation='vertical' />
                  )
                }
                <Button
                  onClick={() => navigate('/schedule/orderMgmt')}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: .5,

                  }}
                  size="small"
                >
                  <LocalShippingOutlined fontSize='small' />
                  <Typography variant='body2'>
                    Order Management
                  </Typography>
                </Button>
              </Stack>
            </Paper>
          )
        }

        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={1}
        >
          <Stack direction="row" alignItems="center" spacing={1.5} flexWrap="wrap">
            <Tabs value={value} onChange={handleChange} aria-label="schedule tabs">
              <Tab label="Production Schedule" {...a11yProps(0)} />
              <Tab label="Plant Schedule" {...a11yProps(1)} />
            </Tabs>
            {activeSelectedRows.length >= 1 && (
              <Button
                variant="contained"
                color="primary"
                size="small"
                startIcon={<PublishedWithChanges />}
                onClick={() => setOpenMultiConversionModal(true)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  boxShadow: 2,
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1.5,
                }}
              >
                Convert ({activeSelectedRows.length})
              </Button>
            )}
          </Stack>
          {selectedScheduleCodeForProduction && value === 0 && (
            <Chip
              size="small"
              label={`Schedule: ${selectedScheduleCodeForProduction}`}
              color="primary"
              onDelete={handleClearProductionScheduleFilter}
              sx={{ mr: 1, fontWeight: 600, fontFamily: "monospace" }}
            />
          )}
          {selectedScheduleCodeForPlant && value === 1 && (
            <Chip
              size="small"
              label={`Schedule: ${selectedScheduleCodeForPlant}`}
              color="primary"
              onDelete={handleClearPlantScheduleFilter}
              sx={{ mr: 1, fontWeight: 600, fontFamily: "monospace" }}
            />
          )}
        </Stack>

        <CustomTabPanel value={value} index={0}>
          {selectedScheduleCodeForProduction && (
            <Paper
              variant="outlined"
              sx={{
                p: 1,
                mb: 1,
                bgcolor: "#f0f4f8",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: 1.5,
                borderLeft: "4px solid",
                borderLeftColor: "primary.main",
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                <Typography variant="body2" sx={{ fontWeight: 500, color: "text.primary" }}>
                  Filtered by Schedule Code:
                </Typography>
                <Chip
                  size="small"
                  label={selectedScheduleCodeForProduction}
                  color="primary"
                  onDelete={handleClearProductionScheduleFilter}
                  sx={{ fontWeight: 600, fontFamily: "monospace" }}
                />
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  ({filteredProductionSchedules.length} {filteredProductionSchedules.length === 1 ? 'record' : 'records'} found)
                </Typography>
              </Stack>
              <Tooltip title="Clear filter and return to Plant Schedule">
                <IconButton
                  size="small"
                  onClick={handleClearProductionScheduleFilter}
                  aria-label="Clear filter and return to Plant Schedule"
                  sx={{ border: "1px solid", borderColor: "divider", bgcolor: "white" }}
                >
                  <Close fontSize="small" />
                </IconButton>
              </Tooltip>
            </Paper>
          )}
          <ScheduleList
            schedules={filteredProductionSchedules}
            schedulesLoading={schedulesLoading}
            onSelectScheduleCode={handleSelectScheduleCodeFromProduction}
            highlightScheduleCode={selectedScheduleCodeForProduction}
            onSelectedRowsChange={setSelectedProductionSchedules}
          />
        </CustomTabPanel>
        <CustomTabPanel value={value} index={1}>
          <PlantScheduleList
            onSelectScheduleCode={handleSelectScheduleCodeFromPlant}
            filterScheduleCode={selectedScheduleCodeForPlant}
            onClearScheduleCodeFilter={handleClearPlantScheduleFilter}
            onSelectedRowsChange={setSelectedPlantSchedules}
          />
        </CustomTabPanel>

        {openMultiConversionModal && (
          <ScheduleConversionModal
            open={openMultiConversionModal}
            onClose={() => setOpenMultiConversionModal(false)}
            schedules={activeSelectedRows}
            excludeScheduleCode={value === 1}
            onSuccess={() => {
              if (value === 0) {
                setSelectedProductionSchedules([]);
              } else {
                setSelectedPlantSchedules([]);
              }
            }}
          />
        )}
      </Stack>
      <Dialog
        open={openScheduleForm}
        TransitionComponent={Transition}
        fullScreen
        onClose={handleClose}
      >
        <ScheduleForm
          handleClose={handleClose}
        />
      </Dialog>
      <Modal
        open={openFilter}
      >
        <Box
          sx={{
            position: 'absolute',
            left: smallScreen ? 1 : 100,
            width: smallScreen ? '100%' : '85%',
            bgcolor: 'background.paper',
            p: smallScreen ? 1 : 2,
            pl: smallScreen ? 1 : 3,
            pr: smallScreen ? 3 : 8,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            top: smallScreen ? 1 : 10,
          }}
        >
          <ScheduleFilters
            product={product}
            productInputValue={proudctInputValue}
            user={user}
            userInputValue={userInputValue}
            customer={customer}
            customerInputValue={customerInputValue}
            machine={machine}
            machineInputValue={machineInputValue}
            status={status}
            startTime={startTime}
            endTime={endTime}
            handleProductChagne={handleProductChagne}
            handleProductInputChagne={handleProductInputChagne}
            handleUserChagne={handleUserChagne}
            handleUserInputChagne={handleUserInputChagne}
            handleCustomerChagne={handleCustomerChagne}
            handleCustomerInputChagne={handleCustomerInputChagne}
            handleMachineChagne={handleMachineChagne}
            handleMachineInputChagne={handleMachineInputChagne}
            handleStatusChange={handleStatusChange}
            handleStartTimeChange={handleStartTimeChange}
            handleEndTimeChange={handleEndTimeChange}
            onClose={() => setOpenFilter(false)}
            handleFilterClick={handleFilterClick}
          />
        </Box>
      </Modal>
      {/* <Dialog
        open={openOrderMgmt}
        TransitionComponent={Transition}
        fullScreen
        onClose={() => setOrderMgmt(false)}
      >
        <OrderMgmt
          handleClose={() => setOrderMgmt(false)}
        />
      </Dialog> */}
    </>
  )
}