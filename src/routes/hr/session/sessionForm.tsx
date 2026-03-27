import { Button, Checkbox, Divider, FormControlLabel, IconButton, Stack, TextField, Typography } from "@mui/material";
import { DrawerHeader } from "../../root";
import { Close } from "@mui/icons-material";
import { TimePicker } from "@mui/x-date-pickers";
import React, { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import createSession, { ISessionData } from "../../../api/hr/session/createSession";
import dayjs, { Dayjs } from "dayjs";
import toast, { Toaster } from 'react-hot-toast'
import updateSession from "../../../api/hr/session/updateSession";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
interface IsessionFormProps {
  mode: 'EDIT' | 'CREATE';
  onClose: () => void
  sessionToEdit?: ISessionData,
}
export default function HrSessionForm(props: IsessionFormProps) {
  const { mode, onClose, sessionToEdit } = props;
  console.log(sessionToEdit)
  const queryClient = useQueryClient();
  const [description, setDescription] = useState('')
  const [inTime, setIntime] = React.useState<Dayjs | null>(null);
  const [outTime, setOuttime] = React.useState<Dayjs | null>(null);
  const [inMandatory, setInMandatory] = useState(sessionToEdit ? sessionToEdit.inMandatory : true)
  const [outMandatory, setOutMandatory] = useState(sessionToEdit ? sessionToEdit.outMandatory : true)
  const [duration, setDuration] = useState<string>('0');
  const [dayPortion, setDayPortion] = useState<string>('1');
  const [isCrossDay, setIsCrossDay] = useState<boolean>(false);
  const [remark, setRemark] = useState<string>('');
  const clearFields = () => {
    setDescription('');
    setIntime(null);
    setOuttime(null);
    setInMandatory(true);
    setOutMandatory(true);
    setDuration('0');
    setDayPortion('1');
    setIsCrossDay(false);
    setRemark('');
  }
  const sessionMutation = useMutation({
    mutationKey: ['create_session'],
    mutationFn: mode === 'EDIT' ? updateSession : createSession,
    onSuccess: () => {
      toast.success('Session Successfuly Saved');
      clearFields();
      queryClient.invalidateQueries({
        queryKey: ['get_sessions']
      })
      if (mode === 'EDIT') {
        onClose();
      }
    },
    onError: (error) => {
      toast.error(`Session Creation Failed : ${error.message}`);
    }
  })
  const handleSessionCreation = () => {
    if (sessionMutation.isPending) {
      return;
    }
    const payload: ISessionData = {
      description,
      inTime: inTime?.format('HH:mm') as string,
      inMandatory,
      outTime: outTime?.format('HH:mm') as string,
      outMandatory,
      duration: Number(duration),
      dayPortion: Number(dayPortion),
      isCrossDay,
      remark,
    }
    if (mode === 'EDIT' && sessionToEdit?.code) {
      payload.code = sessionToEdit.code
    }
    sessionMutation.mutate(payload)
  }
  useEffect(() => {
    if (inTime && outTime) {
      if (inTime.isSame(outTime) && isCrossDay) {
        setDuration('24:00');
        return;
      }
      const diff = Math.abs(outTime.diff(inTime, 'minute'));
      const hours = Math.floor(diff / 60);
      const minutes = diff % 60;
      const decimal = (hours + minutes / 60).toFixed(2);
      setDuration(decimal);
    }
  }, [inTime, outTime, isCrossDay])
  useEffect(() => {
    if (mode === 'EDIT' && sessionToEdit) {
      setDescription(sessionToEdit.description);
      setIntime(dayjs.utc(sessionToEdit.inTime));
      setOuttime(dayjs.utc(sessionToEdit.outTime));
      setInMandatory(sessionToEdit.inMandatory);
      setOutMandatory(sessionToEdit.outMandatory);
      setIsCrossDay(sessionToEdit.isCrossDay);
      setDuration(String(sessionToEdit.duration))
      setDayPortion(String(sessionToEdit.dayPortion))
      setRemark(sessionToEdit.remark || '');
    }
  }, [mode, sessionToEdit])
  return (
    <>
      <DrawerHeader />
      <Stack
        spacing={1}
        sx={{
          padding: 1,
          width: 500,
          position: 'relative',
          height: 'calc(100vh - 80px)'
        }}
        component={'form'}
        onSubmit={(e) => {
          e.preventDefault();
          handleSessionCreation();
        }}
      >
        <Stack
          direction='row'
          justifyContent='space-between'
          alignItems='center'
        >
          <Typography>
            {mode === 'EDIT' ? 'Edit Session' : 'New Session'}
          </Typography>
          <IconButton
            onClick={onClose}
          >
            <Close color="error" />
          </IconButton>
        </Stack>
        <Divider />
        <TextField
          label="Session Name"
          variant="outlined"
          fullWidth
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={1}
        >
          <TimePicker
            label="In Time"
            sx={{ flexGrow: 1 }}
            value={inTime}
            onChange={(newValue) => setIntime(newValue)}
            ampm={false}
            slotProps={{
              textField: {
                required: true
              }
            }}
          />
          <FormControlLabel control={<Checkbox size="small" defaultChecked={inMandatory} value={inMandatory} onChange={(e) => setInMandatory(e.target.checked)} />} label="Mandatory ? " />
        </Stack>
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={1}
        >
          <TimePicker
            label="Out Time"
            sx={{ flexGrow: 1 }}
            value={outTime}
            onChange={(newValue) => setOuttime(newValue)}
            slotProps={{
              textField: {
                required: true
              }
            }}
            ampm={false}
          />
          <FormControlLabel control={<Checkbox defaultChecked={outMandatory} size="small" value={outMandatory} onChange={(e) => setOutMandatory(e.target.checked)} />} label="Mandatory ? " />
        </Stack>
        <FormControlLabel control={<Checkbox defaultChecked={isCrossDay} value={isCrossDay} onChange={(e) => setIsCrossDay(e.target.checked)} />} label="Is Cross Day ? " />
        <TextField
          label="Duration"
          inputProps={{ readOnly: true }}
          value={duration}
        />
        <TextField
          label="Day Portion"
          value={dayPortion}
          onChange={(e) => setDayPortion(e.target.value)}
          required
          type="number"
        />
        <TextField
          label="Remark"
          multiline
          rows={2}
          placeholder="For any additional information"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
        />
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
            disabled={sessionMutation.isPending}
            disableElevation
            type="submit"
          >
            Save
          </Button>
        </Stack>
      </Stack>
      <Toaster />
    </>
  );
}