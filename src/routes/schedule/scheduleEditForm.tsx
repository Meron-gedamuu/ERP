import { Stack, Grid, Box, Typography, Divider, Button, IconButton, Autocomplete, TextField, Dialog, Chip } from "@mui/material";
import { DateTimePicker } from "@mui/x-date-pickers";
import { IScheduleToEdit } from "./scheduleList";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import updateSchedule from "../../api/schedule/updateSchedule";
import { useEffect, useMemo, useState } from "react";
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
    const [activeFormulationMachineId, setActiveFormulationMachineId] = useState<number | null>(null);
    const handleFormulationOpen = (machineId: number | null = null) => {
        setActiveFormulationMachineId(machineId);
        setOpenFormulationForm(true)
    }
    const handleFormulationClose = () => {
        setOpenFormulationForm(false)
        setActiveFormulationMachineId(null);
    }
    const [formulation, setFormulation] = useState<any>(null);
    const [formulaInputValue, setFormulaInputValue] = useState('')
    const [machine, setMachine] = useState<any>(null)
    const [selectedMachines, setSelectedMachines] = useState<any[]>([])
    const [formulationsByMachine, setFormulationsByMachine] = useState<Record<number, any>>({})
    const [formulaInputValues, setFormulaInputValues] = useState<Record<number, string>>({})
    const [machineInputValue, setMachineInputValue] = useState('')
    const [qty, setQty] = useState('')
    const [startDate, setStartDate] = useState<Dayjs | null>(null)
    const [endDate, setEndDate] = useState<Dayjs | null>(null)
    const { data: productFormulations } = useQuery({
        queryKey: ['get_formulation_by_product', editData?.productCode],
        queryFn: () => getFormulation({ productCode: editData?.productCode }),
        enabled: Boolean(editData?.productCode)
    })
    const { data: productionMachines } = useQuery({
        queryKey: ['get_production_machines'],
        queryFn: () => getActiveProductionMachines(),
    })
    const machineOptions = useMemo(() => {
        if (Array.isArray(productionMachines)) return productionMachines;
        if (Array.isArray((productionMachines as any)?.data)) return (productionMachines as any).data;
        if (Array.isArray((productionMachines as any)?.machines)) return (productionMachines as any).machines;
        return [];
    }, [productionMachines]);

    const onFormulationSave = (data: IFormulationData) => {
        const savedFormulation = {
            Code: data?.id,
            Description: data?.description,
            Reference: data?.productCode,
            formulation: data?.rawMaterials,
            portion: data?.portion,
            plant: mode === 'EDIT' ? activeFormulationMachineId : machine?.id,
        };
        if (mode === 'EDIT' && activeFormulationMachineId != null) {
            setFormulationsByMachine((prev) => ({
                ...prev,
                [activeFormulationMachineId]: savedFormulation,
            }));
        } else {
            setFormulation(savedFormulation);
        }
        queryClient.invalidateQueries({ queryKey: ['get_formulation_by_product', editData?.productCode] });
    }

    const getFormulationsForMachine = (machineId?: number) => {
        if (!Array.isArray(productFormulations) || machineId == null) {
            return [];
        }
        return productFormulations.filter((formula: any) => {
            const desc = String(formula?.Description ?? formula?.name ?? '').trim();
            if (!desc || /new\s*formula|new\s*ui/i.test(desc)) {
                return false;
            }
            const formulaMachineId =
                formula?.plant ?? formula?.plantId ?? formula?.machineId ?? formula?.machine?.id ?? formula?.machine;
            return formulaMachineId != null && String(formulaMachineId) === String(machineId);
        });
    };

    const clearFileds = () => {
        setQty('')
        setStartDate(null)
        setEndDate(null)
        setMachine(null)
        setSelectedMachines([])
        setFormulation(null)
        setFormulationsByMachine({})
        setFormulaInputValues({})
    }
    const scheduleMutation = useMutation({
        mutationKey: ['update_schedule'],
        mutationFn: updateSchedule,
        onSuccess: () => {
            clearFileds();
            toast.success('Schedule Updated Successfully')
            onClose();
            queryClient.invalidateQueries({ queryKey: ['get_schedules'] })
            queryClient.invalidateQueries({ queryKey: ['plant_schedules'] })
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
            queryClient.invalidateQueries({ queryKey: ['plant_schedules'] })
        },
        onError: (e) => {
            toast.error(e.message)
        }
    })
    const handleMachinesChange = (newMachines: any[]) => {
        setSelectedMachines(newMachines);
        const activeIds = new Set(newMachines.map((m: any) => m?.id));
        setFormulationsByMachine((prev) => {
            const next: Record<number, any> = {};
            for (const key of Object.keys(prev)) {
                const numKey = Number(key);
                if (activeIds.has(numKey)) {
                    next[numKey] = prev[numKey];
                }
            }
            return next;
        });
        setFormulaInputValues((prev) => {
            const next: Record<number, string> = {};
            for (const key of Object.keys(prev)) {
                const numKey = Number(key);
                if (activeIds.has(numKey)) {
                    next[numKey] = prev[numKey];
                }
            }
            return next;
        });
    };
    const handleScheduleUpdate = () => {
        if (scheduleMutation.isPending || changePlantMutation.isPending) {
            return;
        }
        if (mode === "CHANGE_PLANT") {
            const plantChangePayload = {
                plantId: machine?.id as number,
                quantity: Number(qty),
                scheduledBy: localStorage.getItem('code') as string,
                scheduleId: editData?.code,
                formulation: formulation?.Code,
            }
            changePlantMutation.mutate(plantChangePayload);
            return;
        }
        const plantMappings = selectedMachines.map((m: any) => ({
            machineId: m.id as number,
            formulation: formulationsByMachine[m.id]?.Code ?? '',
        }));
        const payload = {
            quantity: Number(qty),
            startTime: startDate?.format('YYYY-MM-DD HH:mm:ss.SSS') as string,
            endTime: endDate?.format('YYYY-MM-DD HH:mm:ss.SSS') as string,
            scheduledBy: localStorage.getItem('code') as string,
            code: editData?.code,
            plantMappings,
        }
        scheduleMutation.mutate(payload)
    }
    useEffect(() => {
        if (editData) {
            setQty(mode === 'EDIT' ? String(editData?.qty) : editData.remainingQty ? String(editData.remainingQty) : '0')
            setStartDate(editData?.startDate)
            setEndDate(editData.endDate)
            setFormulationsByMachine({})
            setFormulaInputValues({})
        }
    }, [editData, mode])

    useEffect(() => {
        if (!editData || machineOptions.length === 0) {
            return;
        }
        if (mode === 'EDIT') {
            if (Array.isArray(editData.plantMappings)) {
                const matched = editData.plantMappings
                    .map((mapping) => machineOptions.find((m: any) => m?.id === mapping.machineId))
                    .filter(Boolean);
                setSelectedMachines(matched);
            } else if (editData.machine != null) {
                const machineDetail = machineOptions.find((m: any) => m?.id === editData.machine);
                setSelectedMachines(machineDetail ? [machineDetail] : []);
            } else {
                setSelectedMachines([]);
            }
        } else {
            const machineDetail = machineOptions.find((m: any) => m?.id !== editData?.machine);
            if (machineDetail) {
                setMachine(machineDetail);
            }
        }
    }, [editData, machineOptions, mode])

    useEffect(() => {
        if (!editData || !Array.isArray(productFormulations) || productFormulations.length === 0) {
            return;
        }
        if (mode === 'EDIT') {
            if (Array.isArray(editData.plantMappings)) {
                const initialMap: Record<number, any> = {};
                for (const mapping of editData.plantMappings) {
                    if (!mapping.formulation) continue;
                    const formulaDetail = productFormulations.find((f: any) => f?.Code === mapping.formulation);
                    if (formulaDetail) {
                        initialMap[mapping.machineId] = formulaDetail;
                    }
                }
                setFormulationsByMachine(initialMap);
            } else if (editData.machine != null && editData.formulation) {
                const formulationDetail = productFormulations.find((formula: any) => formula?.Code === editData?.formulation);
                if (formulationDetail) {
                    setFormulationsByMachine({ [editData.machine]: formulationDetail });
                }
            }
        } else {
            const formulationDetail = productFormulations.find((formula: any) => formula?.Code === editData?.formulation);
            if (formulationDetail) {
                setFormulation(formulationDetail);
            }
        }
    }, [editData, productFormulations, mode])

    useEffect(() => {
        if (mode === 'CHANGE_PLANT') {
            setFormulation(null);
        }
    }, [machine, mode])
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
                    {mode === 'EDIT' ? (
                        <>
                            <Grid item xs={12} sm={12}>
                                <Autocomplete
                                    multiple
                                    options={machineOptions}
                                    renderInput={(params) => <TextField {...params} label="Machines" placeholder="Select machines..." />}
                                    getOptionLabel={(option: any) => option?.name || option?.machineName || ''}
                                    value={selectedMachines}
                                    inputValue={machineInputValue}
                                    onInputChange={(_, newInputValue) => {
                                        setMachineInputValue(newInputValue);
                                    }}
                                    isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
                                    onChange={(_, newValue) => {
                                        handleMachinesChange(newValue);
                                    }}
                                    renderTags={(value, getTagProps) =>
                                        value.map((option: any, index: number) => {
                                            const { key, ...tagProps } = getTagProps({ index });
                                            return (
                                                <Chip
                                                    key={key}
                                                    label={option?.name || option?.machineName}
                                                    size="small"
                                                    deleteIcon={<Close fontSize="small" />}
                                                    {...tagProps}
                                                />
                                            );
                                        })
                                    }
                                />
                            </Grid>
                            {selectedMachines.map((selectedMachine: any) => (
                                <Grid item xs={12} sm={12} key={selectedMachine?.id}>
                                    <Typography variant="subtitle2" sx={{ mb: 0.5, fontWeight: 600 }}>
                                        {selectedMachine?.name || selectedMachine?.machineName}
                                    </Typography>
                                    <Stack direction={'row'} alignItems={'center'}>
                                        <Autocomplete
                                            sx={{ flexGrow: 1, width: '100%' }}
                                            options={getFormulationsForMachine(selectedMachine?.id)}
                                            renderInput={(params) => (
                                                <TextField {...params} label="Formula" placeholder="Select formula..." />
                                            )}
                                            getOptionLabel={(option: any) => `${option?.Description}`}
                                            value={formulationsByMachine[selectedMachine?.id] || null}
                                            inputValue={formulaInputValues[selectedMachine?.id] || ''}
                                            onInputChange={(_, newInputValue) => {
                                                setFormulaInputValues((prev) => ({
                                                    ...prev,
                                                    [selectedMachine?.id]: newInputValue,
                                                }));
                                            }}
                                            onChange={(_, newValue) => {
                                                setFormulationsByMachine((prev) => ({
                                                    ...prev,
                                                    [selectedMachine?.id]: newValue,
                                                }));
                                            }}
                                            isOptionEqualToValue={(option: any, value: any) => option?.Code === value?.Code}
                                        />
                                        <IconButton
                                            color="success"
                                            onClick={() => handleFormulationOpen(selectedMachine?.id)}
                                        >
                                            <AddCircle />
                                        </IconButton>
                                    </Stack>
                                </Grid>
                            ))}
                        </>
                    ) : (
                        <>
                            <Grid item xs={12} sm={6}>
                                <Stack direction={'row'} alignItems={'center'}>
                                    <Autocomplete
                                        sx={{ flexGrow: 1, width: '100%' }}
                                        options={productFormulations || []}
                                        renderInput={(params) => <TextField {...params} label="Formula" />}
                                        getOptionLabel={(option: any) => `${option?.Description}`}
                                        value={formulation}
                                        inputValue={formulaInputValue}
                                        onInputChange={(_, newInputValue) => {
                                            setFormulaInputValue(newInputValue);
                                        }}
                                        onChange={(_, newValue) => {
                                            setFormulation(newValue)
                                        }}
                                        isOptionEqualToValue={(option: any, value: any) => option?.Code === value?.Code}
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
                            <Grid item xs={12} sm={6}>
                                <Autocomplete
                                    options={machineOptions.filter((m: any) => m?.id !== editData?.machine)}
                                    renderInput={(params) => <TextField {...params} label="Machine" />}
                                    getOptionLabel={(option: any) => option?.name || option?.machineName || ''}
                                    value={machine}
                                    inputValue={machineInputValue}
                                    onInputChange={(_, newInputValue) => {
                                        setMachineInputValue(newInputValue);
                                    }}
                                    isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
                                    onChange={(_, newValue) => {
                                        setMachine(newValue)
                                    }}
                                    disableClearable
                                />
                            </Grid>
                        </>
                    )}
                    <Grid
                        item
                        xs={12}
                        sm={6}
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