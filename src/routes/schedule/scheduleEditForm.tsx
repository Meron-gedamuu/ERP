import { Stack, Grid, Box, Typography, Divider, Button, IconButton, Autocomplete, TextField, Dialog, } from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers";
import { IScheduleToEdit } from "./scheduleList";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import updateSchedule from "../../api/schedule/updateSchedule";
import { useEffect, useState } from "react";
import getFormulation from "../../api/menu/getFormulation";
import getActiveProductionMachines from "../../api/schedule/getActiveProductionMachines";
import { Dayjs } from "dayjs";
import { AddCircle, Close } from "@mui/icons-material";
import toast, { Toaster } from 'react-hot-toast'
import { Transition } from ".";
import FormulationForm from "../item/formulation/formulationForm";
import { IFormulationData } from "../item/itemForm";
import changePlant from "../../api/schedule/changePlant";
interface IScheduleEditFormProps {
    editData: IScheduleToEdit;
    onClose: () => void;
    mode: 'EDIT' | 'CHANGE_PLANT';
}
export default function ScheduleEditForm(props: IScheduleEditFormProps) {
    const { editData, onClose, mode } = props
    const queryClient = useQueryClient();
    const [openFormulationForm, setOpenFormulationForm] = useState(false)
    const handleFormulationOpen = () => {
        setOpenFormulationForm(true)
    }
    const handleFormulationClose = () => {
        setOpenFormulationForm(false)
    }
    const [formulation, setFormulation] = useState<any>(null);
    const [formulaInputValue, setFormulaInputValue] = useState('')
    const [machine, setMachine] = useState<any>(null)
    const [machineInputValue, setMachineInputValue] = useState('')
    const [qty, setQty] = useState('')
    const [startDate, setStartDate] = useState<Dayjs | null>(null)
    const [endDate, setEndDate] = useState<Dayjs | null>(null)
    const { data: productFormulations } = useQuery({
        queryKey: ['get_formulation_by_product', editData, machine],
        queryFn: () => getFormulation({ productCode: editData?.productCode, plant: machine?.id }),
        enabled: Boolean(editData?.productCode)
    })
    const { data: productionMachines } = useQuery({
        queryKey: ['get_production_machines'],
        queryFn: () => getActiveProductionMachines(),
    })
    const onFormulationSave = (data: IFormulationData) => {
        setFormulation(
            {
                Code: data?.id,
                Description: data?.description,
                Reference: data?.productCode,
                formulation: data?.rawMaterials,
                portion: data?.portion,
            }
        )
    }
    const clearFileds = () => {
        setQty('')
        setStartDate(null)
        setEndDate(null)
        setMachine(null)
        setFormulation(null)
    }
    const scheduleMutation = useMutation({
        mutationKey: ['update_schedule'],
        mutationFn: updateSchedule,
        onSuccess: () => {
            clearFileds();
            toast.success('Schedule Updated Successfully')
            onClose();
            queryClient.invalidateQueries({ queryKey: ['get_schedules'] })
        },
        onError: (e) => {
            toast.error(e.message)
        }
    })
    const changePlantMutation = useMutation({
        mutationKey: ["change Plant"],
        mutationFn: changePlant,
        onSuccess: () => {
            clearFileds();
            toast.success('Plant Changed  Successfully')
            onClose();
            queryClient.invalidateQueries({ queryKey: ['get_schedules'] })
        },
        onError: (e) => {
            toast.error(e.message)
        }
    })
    const handleScheduleUpdate = () => {
        if (scheduleMutation.isPending || changePlantMutation.isPending) {
            return;
        }
        const payload = {
            machineId: machine?.id as number,
            quantity: Number(qty),
            startTime: startDate?.format('YYYY-MM-DD HH:mm:ss.SSS') as string,
            endTime: endDate?.format('YYYY-MM-DD HH:mm:ss.SSS') as string,
            scheduledBy: localStorage.getItem('code') as string,
            code: editData?.code,
            formulation: formulation?.Code,
        }
        const plantChangePayload = {
            plantId: machine?.id as number,
            quantity: Number(qty),
            scheduledBy: localStorage.getItem('code') as string,
            scheduleId: editData?.code,
            formulation: formulation?.Code,
        }
        if (mode === "CHANGE_PLANT") {
            changePlantMutation.mutate(plantChangePayload);
            return;
        }
        scheduleMutation.mutate(payload)
    }
    useEffect(() => {
        if (editData) {
            if (Array.isArray(productionMachines) && productionMachines?.length > 0) {
                const machineDetail = productionMachines?.find((machine: any) => mode === 'EDIT' ? machine?.id === editData?.machine : machine?.id !== editData?.machine)
                if (machineDetail) {
                    setMachine(machineDetail)
                }
            }
            if (Array.isArray(productFormulations) && productFormulations?.length > 0) {
                const formulationDetail = productFormulations?.find((formula: any) => formula?.Code === editData?.formulation);
                if (formulationDetail) {
                    setFormulation(formulationDetail)
                }
            }
            setQty(mode === 'EDIT' ? String(editData?.qty) : editData.remainingQty ? String(editData.remainingQty) : '0')
            setStartDate(editData?.startDate)
            setEndDate(editData.endDate)
        }
    }, [editData, productionMachines, productFormulations])

    useEffect(() => {
        setFormulation(null);
    }, [machine])
    return (
        <>
            <Stack
                sx={{
                    p: 1,
                }}
                spacing={1}
            >
                <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                >
                    <Typography>
                        {
                            mode === 'EDIT' ? `Update Schedule For ${editData?.productName}` : `Change Plant For ${editData?.productName}`
                        }
                    </Typography>
                    <IconButton
                        onClick={onClose}
                    >
                        <Close color="error" />
                    </IconButton>
                </Stack>
                <Divider />

                {
                    scheduleMutation.isError && (
                        <Box
                            sx={{
                                p: .5,
                                px: 1,
                                backgroundColor: 'white'
                            }}
                        >
                            <Typography variant="body2" color={'error'}>
                                {
                                    scheduleMutation.error.message
                                }
                            </Typography>
                        </Box>
                    )
                }
                <Grid
                    container
                    spacing={1}
                    alignItems={'center'}
                >
                    <Grid
                        item
                        xs={12}
                        sm={12}
                    >

                        <Stack
                            direction={'row'}
                            alignItems={'center'}
                        >
                            <Autocomplete
                                sx={{
                                    flexGrow: 1,
                                    width: '100%'
                                }}
                                options={productFormulations || []}
                                renderInput={(params) => <TextField {...params} label="Formula" />}
                                getOptionLabel={(option: any) => `${option?.Description}`}
                                value={formulation}
                                inputValue={formulaInputValue}
                                onInputChange={(event, newInputValue) => {
                                    setFormulaInputValue(newInputValue);
                                }}
                                onChange={(event, newValue) => {
                                    setFormulation(newValue)
                                }}
                                isOptionEqualToValue={(option, value) => option?.Code === value?.Code}
                                disabled={!machine}
                            />
                            <IconButton
                                color="success"
                                onClick={() => handleFormulationOpen()}
                            >
                                <AddCircle />
                            </IconButton>
                        </Stack>

                    </Grid>
                    {/* <Grid
                        item
                        xs={12}
                        sm={6}
                    >
                        <Autocomplete
                            options={mode === 'EDIT' ? productionMachines || [] : productionMachines?.filter((machine: any) => machine?.id !== editData?.machine)}
                            renderInput={(params) => <TextField {...params} label="Machine" />}
                            getOptionLabel={(option: any) => `${option?.name}`}
                            value={machine}
                            inputValue={machineInputValue}
                            onInputChange={(event, newInputValue) => {
                                setMachineInputValue(newInputValue);
                            }}
                            isOptionEqualToValue={(option, value) => option?.id === value?.id}
                            onChange={(event, newValue) => {
                                setMachine(newValue)
                            }}
                            disabled={mode === 'EDIT' ? Boolean(editData.machine) : false}
                            disableClearable={mode === 'CHANGE_PLANT'}
                        />
                    </Grid> */}
                    <Grid
                        item
                        xs={12}
                        sm={12}
                    >
                        <TextField
                            label="Qty"
                            fullWidth
                            value={qty}
                            onChange={(e) => {
                                setQty(e.target.value)
                            }}
                        />
                    </Grid>
                </Grid>
                <Grid
                    container
                    spacing={1}
                    alignItems={'center'}
                >
                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >
                        <DateTimePicker
                            label="Start Date & Time"
                            sx={{
                                width: '100%'
                            }}
                            value={startDate}
                            onChange={(value) => setStartDate(value)}
                        />
                    </Grid>
                    <Grid
                        item
                        xs={12}
                        sm={6}
                    >
                        <DateTimePicker
                            label="End Date & Time"
                            sx={{
                                width: '100%'
                            }}
                            value={endDate}
                            onChange={(value) => setEndDate(value)}
                        />
                    </Grid>
                </Grid>
                <Divider />
                <Button
                    sx={{
                        alignSelf: 'flex-end'
                    }}
                    size="small"
                    onClick={() => { handleScheduleUpdate() }}
                    disabled={scheduleMutation.isPending || changePlantMutation.isPending}
                >
                    {
                        mode === 'EDIT' ? 'Update Schedule' : 'Change Plant'
                    }
                </Button>
            </Stack>
            <Dialog
                open={openFormulationForm}
                TransitionComponent={Transition}
                fullScreen
                onClose={handleFormulationClose}
            >
                <FormulationForm
                    onClose={handleFormulationClose}
                    mode={'CREATE'}
                    ArticleCode={editData?.productCode}
                    onSave={onFormulationSave}
                    formulationToUpdate={undefined}
                />
            </Dialog>
            <Toaster />
        </>
    )
}