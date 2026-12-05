import Add from "@mui/icons-material/Add";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import * as React from "react";
import Slide from '@mui/material/Slide';
import { TransitionProps } from '@mui/material/transitions';
import { Box, Dialog, Divider, IconButton, Modal, SelectChangeEvent, Tooltip } from "@mui/material";
import ScheduleForm from "./scheduleForm";
import ScheduleList from "./scheduleList";
import { DateRangeOutlined, FilterList, LocalShippingOutlined } from "@mui/icons-material";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import getSchedules from "../../api/schedule/getSchedules";
import dayjs, { Dayjs } from "dayjs";
import ScheduleFilters from "./filterSchedule";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { useNavigate } from "react-router-dom";
import getConfiguration from "../../api/common/getConfigurationSetting";
import MainDocumentForm from "../v/documentPrepareForm";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import { BranchContext } from "../../components/context/branchContext";
import ProductionCalendarView from "../../components/V/productionCalendarView";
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
export default function Schedule(props: IScheduleProps) {
  const { showHeader } = props
  const { activeBranch } = React.useContext(BranchContext)
  const { smallScreen } = useSmallScreen()
  const [createScheduleFromDocumentForm, setCreateScheduleFromDocumentForm] = React.useState(false);
  const [openDocumentForm, setOpenDocumentForm] = React.useState(false)
  const [openScheduleForm, setOpenScheduleForm] = React.useState(false)
  const [openProductionCalendar, setOpenProductionCalendar] = React.useState(false)
  const queryClient = useQueryClient();
  const handleClickOpen = () => {
    if (createScheduleFromDocumentForm) {
      setOpenDocumentForm(true);
      return;
    }
    setOpenScheduleForm(true);
  };
  const handleClose = () => {
    if (createScheduleFromDocumentForm) {
      setOpenDocumentForm(false)
      return;
    }
    setOpenScheduleForm(false);
  };
  const navigate = useNavigate()
  const [openFilter, setOpenFilter] = React.useState(false)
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
  const productionPlanDocumentDetail = sampleDocuments.find((sample: any) => String(sample?.voucherDef) === '341')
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
  const { data: schedules, isFetching: schedulesLoading, refetch: refetchSchedule } = useQuery({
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
  })
  const handleFilterClick = () => {
    //  if(product || machine || user || customer || status || startTime || endTime){
    refetchSchedule();
    //  }
  }
  const { data: scheduleSetting, isFetching: settingFetching } = useQuery({
    queryKey: ['create_schedule_from_document_form'],
    queryFn: () => getConfiguration({ reference: '341', attribute: 'ENABLE_SCHEDULE_CREATION' }),
  })
  React.useEffect(() => {
    if (Array.isArray(scheduleSetting) && scheduleSetting.length > 0) {
      const setting = scheduleSetting[0]
      if (setting?.currentValue === 'True') {
        setCreateScheduleFromDocumentForm(true)
      }
      else {
        setCreateScheduleFromDocumentForm(false)
      }
    }
  }, [scheduleSetting])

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
                {
                  (!createScheduleFromDocumentForm ? true : Boolean(productionPlanDocumentDetail)) && (
                    <Button
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: .5
                      }}
                      size='small'
                      onClick={handleClickOpen}
                      disabled={settingFetching}
                    >
                      <Add fontSize='small' />
                      <Typography variant='body2'>
                        New Schedule
                      </Typography>
                    </Button>
                  )
                }
                <Tooltip title="Production Calendar">
                  <IconButton
                    size="small"
                    onClick={() => setOpenProductionCalendar(true)}
                    color={openProductionCalendar ? 'primary' : 'default'}
                  >
                    <DateRangeOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
                {
                  !smallScreen && (
                    <Divider flexItem orientation='vertical' />
                  )
                }
                {/* <Button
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
                </Button> */}
              </Stack>
            </Paper>
          )
        }
        <ScheduleList
          schedules={schedules?.data || []}
          schedulesLoading={schedulesLoading}
        />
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
      <Dialog
        open={openDocumentForm}
        TransitionComponent={Transition}
        fullScreen
        onClose={() => setOpenDocumentForm(false)}
      >
        <MainDocumentForm
          providedDocumentId={'341'}
          mode='CREATE'
          onClose={() => setOpenDocumentForm(false)}
          customSuccessCallback={() => {
            queryClient.invalidateQueries({ queryKey: ['get_schedules'] })
          }}
          providedDocumentTitle={productionPlanDocumentDetail?.name}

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
      <Dialog
        open={openProductionCalendar}
        TransitionComponent={Transition}
        fullScreen
        onClose={() => setOpenProductionCalendar(false)}
      >
        <Box sx={{ p: 1.5, height: '100%', overflow: 'auto' }}>
          <ProductionCalendarView
            branch={activeBranch}
            onClose={() => setOpenProductionCalendar(false)}
          />
        </Box>
      </Dialog>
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