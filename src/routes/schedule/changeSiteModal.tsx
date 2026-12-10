import React, { useEffect, useMemo, useState } from "react";
import {
    Alert,
    Autocomplete,
    Button,
    Chip,
    Divider,
    Grid,
    IconButton,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { Close, EditLocationAlt } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import getActiveProductionMachines from "../../api/schedule/getActiveProductionMachines";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import changePlantSite from "../../api/schedule/changePlantSite";
import transferSite from "../../api/schedule/transferSite";

export interface ChangeSiteScheduleItem {
    scheduleCode: string;
    quantity: number;
    maxQuantity?: number;
    productName?: string;
}

export type ChangeSiteTarget =
    | {
        mode: "xsBill";
        xsBillPk: string;
        currentSite?: string;
        customerName?: string;
        productName?: string;
        machineName?: string;
        quantity: number;
        maxQuantity?: number;
    }
    | {
        mode: "schedule";
        schedules: ChangeSiteScheduleItem[];
        currentSite?: string;
        customerName?: string;
        machineId?: number;
        machineName?: string;
    };

export interface ChangeSiteModalProps {
    target: ChangeSiteTarget | null;
    siteOptions?: string[];
    onClose: () => void;
    onSuccess?: () => void;
}

export default function ChangeSiteModal({
    target,
    siteOptions = [],
    onClose,
    onSuccess,
}: ChangeSiteModalProps) {
    const queryClient = useQueryClient();

    const [newSite, setNewSite] = useState("");
    const [reason, setReason] = useState("");
    const [user, setUser] = useState(() => localStorage.getItem("code") || "");
    const [xsBillQuantity, setXsBillQuantity] = useState("");
    const [scheduleQuantities, setScheduleQuantities] = useState<Record<string, string>>({});
    const [selectedMachine, setSelectedMachine] = useState<any>(null);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const { data: consigneeList } = useQuery({
        queryKey: ["consigneeList"],
        queryFn: () => getConsigneesForDocumentBrowser({ gslType: 6 }),
    });

    const { data: productionMachines } = useQuery({
        queryKey: ["get_production_machines"],
        queryFn: () => getActiveProductionMachines(),
        enabled: target?.mode === "schedule",
    });

    const machineOptions = useMemo(() => {
        if (Array.isArray(productionMachines)) return productionMachines;
        if (Array.isArray((productionMachines as any)?.data)) return (productionMachines as any).data;
        if (Array.isArray((productionMachines as any)?.machines)) return (productionMachines as any).machines;
        return [];
    }, [productionMachines]);

    const mergedSiteOptions = useMemo(() => {
        const set = new Set<string>();
        for (const s of siteOptions) {
            const trimmed = String(s || "").trim();
            if (trimmed && trimmed !== "—" && trimmed !== "-" && trimmed.toLowerCase() !== "null" && trimmed.toLowerCase() !== "undefined") {
                set.add(trimmed);
            }
        }
        if (Array.isArray(consigneeList)) {
            for (const c of consigneeList) {
                const raw = c?.remark || c?.site || c?.project;
                if (typeof raw === "string" && raw.trim()) {
                    set.add(raw.trim());
                }
            }
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [siteOptions, consigneeList]);

    useEffect(() => {
        if (!target) return;
        setErrorMessage(null);
        setNewSite("");
        setReason("");
        setUser(localStorage.getItem("code") || "");

        if (target.mode === "xsBill") {
            setXsBillQuantity(target.quantity > 0 ? String(target.quantity) : "");
            setScheduleQuantities({});
            setSelectedMachine(null);
        } else {
            const qtyMap: Record<string, string> = {};
            for (const item of target.schedules) {
                qtyMap[item.scheduleCode] = item.quantity > 0 ? String(item.quantity) : "";
            }
            setScheduleQuantities(qtyMap);
            setXsBillQuantity("");
        }
    }, [target]);

    useEffect(() => {
        if (target?.mode !== "schedule" || machineOptions.length === 0) return;
        if (target.machineId != null) {
            const found = machineOptions.find((m: any) => String(m?.id) === String(target.machineId));
            setSelectedMachine(found || null);
        } else {
            setSelectedMachine(null);
        }
    }, [target, machineOptions]);

    const xsBillMutation = useMutation({
        mutationKey: ["change_plant_site"],
        mutationFn: changePlantSite,
        onSuccess: () => {
            toast.success("Site changed successfully");
            queryClient.invalidateQueries({ queryKey: ["plant_schedules"] });
            queryClient.invalidateQueries({ queryKey: ["get_schedules"] });
            onSuccess?.();
            onClose();
        },
        onError: (err: Error) => {
            const msg = err?.message || "Failed to change site";
            setErrorMessage(msg);
            toast.error(msg);
        },
    });

    const scheduleTransferMutation = useMutation({
        mutationKey: ["transfer_schedule_site"],
        mutationFn: transferSite,
        onSuccess: () => {
            toast.success("Schedule transferred to new site successfully");
            queryClient.invalidateQueries({ queryKey: ["get_schedules"] });
            queryClient.invalidateQueries({ queryKey: ["plant_schedules"] });
            onSuccess?.();
            onClose();
        },
        onError: (err: Error) => {
            const msg = err?.message || "Failed to transfer schedule site";
            setErrorMessage(msg);
            toast.error(msg);
        },
    });

    const isSubmitting = xsBillMutation.isPending || scheduleTransferMutation.isPending;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!target || isSubmitting) return;

        setErrorMessage(null);
        const trimmedSite = newSite.trim();
        const trimmedReason = reason.trim();
        const trimmedUser = user.trim();

        if (!trimmedSite) {
            setErrorMessage("Please select or enter a new site.");
            return;
        }
        if (!trimmedReason) {
            setErrorMessage("Please enter a reason.");
            return;
        }
        if (!trimmedUser) {
            setErrorMessage("Please enter a user.");
            return;
        }

        if (target.mode === "xsBill") {
            const parsedQty = Number(xsBillQuantity);
            if (!Number.isFinite(parsedQty) || parsedQty <= 0) {
                setErrorMessage("Please enter a valid quantity greater than 0.");
                return;
            }
            xsBillMutation.mutate({
                xsBillPk: target.xsBillPk,
                newSite: trimmedSite,
                quantity: parsedQty,
                reason: trimmedReason,
                user: trimmedUser,
            });
            return;
        }

        const machineId = selectedMachine?.id ?? target.machineId;
        if (machineId == null || !Number.isFinite(Number(machineId))) {
            setErrorMessage("Please select a target plant / machine.");
            return;
        }

        const schedulesPayload = target.schedules.map((s) => ({
            scheduleCode: s.scheduleCode,
            quantity: Number(scheduleQuantities[s.scheduleCode] ?? 0),
        }));

        if (schedulesPayload.length === 0 || schedulesPayload.some((s) => !Number.isFinite(s.quantity) || s.quantity <= 0)) {
            setErrorMessage("Please enter a valid quantity greater than 0 for all schedules.");
            return;
        }

        scheduleTransferMutation.mutate({
            schedules: schedulesPayload,
            newSite: trimmedSite,
            newMachineId: Number(machineId),
            reason: trimmedReason,
            user: trimmedUser,
        });
    };

    if (!target) return null;

    return (
        <Stack component="form" onSubmit={handleSubmit} spacing={2}>
            {/* Header */}
            <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={1}>
                    <EditLocationAlt color="primary" />
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        Change Site
                    </Typography>
                </Stack>
                <IconButton onClick={onClose} size="small" aria-label="close">
                    <Close />
                </IconButton>
            </Stack>

            <Divider />

            {/* Context Summary */}
            <Paper variant="outlined" sx={{ p: 1.5, bgcolor: "#f8f9fa", borderRadius: 1.5 }}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                    {target.mode === "xsBill" ? (
                        <>
                            <Chip size="small" label={`Bill: ${target.xsBillPk}`} color="primary" variant="outlined" sx={{ fontFamily: "monospace" }} />
                            {target.productName && <Chip size="small" label={target.productName} variant="outlined" />}
                            {target.machineName && <Chip size="small" label={target.machineName} variant="outlined" />}
                        </>
                    ) : (
                        <>
                            <Chip
                                size="small"
                                label={`${target.schedules.length} ${target.schedules.length === 1 ? "Schedule" : "Schedules"}`}
                                color="primary"
                                variant="outlined"
                            />
                            {target.machineName && <Chip size="small" label={target.machineName} variant="outlined" />}
                        </>
                    )}
                    {target.customerName && (
                        <Typography variant="body2" color="text.secondary">
                            Customer: <strong>{target.customerName}</strong>
                        </Typography>
                    )}
                    <Typography variant="body2" color="text.secondary">
                        Current Site: <strong>{target.currentSite || "—"}</strong>
                    </Typography>
                </Stack>
            </Paper>

            {errorMessage && (
                <Alert severity="error" onClose={() => setErrorMessage(null)}>
                    {errorMessage}
                </Alert>
            )}

            <Grid container spacing={2}>
                {/* New Site */}
                <Grid item xs={12} sm={target.mode === "schedule" ? 6 : 12}>
                    <Autocomplete
                        freeSolo
                        options={mergedSiteOptions}
                        value={newSite}
                        inputValue={newSite}
                        onChange={(_, val) => setNewSite(typeof val === "string" ? val : "")}
                        onInputChange={(_, val) => setNewSite(val)}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="New Site"
                                size="small"
                                required
                                placeholder="Select or enter new site"
                            />
                        )}
                    />
                </Grid>

                {/* New Machine (Production Schedule tab only) */}
                {target.mode === "schedule" && (
                    <Grid item xs={12} sm={6}>
                        <Autocomplete
                            options={machineOptions}
                            value={selectedMachine}
                            onChange={(_, val) => setSelectedMachine(val)}
                            getOptionLabel={(opt: any) => opt?.name || (opt?.id != null ? `Plant ${opt.id}` : "")}
                            isOptionEqualToValue={(opt: any, val: any) => String(opt?.id) === String(val?.id)}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    label="New Plant / Machine"
                                    size="small"
                                    required
                                    placeholder="Select target plant"
                                />
                            )}
                        />
                    </Grid>
                )}

                {/* Quantity */}
                {target.mode === "xsBill" ? (
                    <Grid item xs={12} sm={6}>
                        <TextField
                            label="Quantity"
                            type="number"
                            size="small"
                            fullWidth
                            required
                            value={xsBillQuantity}
                            onChange={(e) => setXsBillQuantity(e.target.value)}
                            inputProps={{ min: 0.01, step: "any" }}
                            helperText={
                                target.maxQuantity != null
                                    ? `Remaining quantity: ${target.maxQuantity}`
                                    : undefined
                            }
                        />
                    </Grid>
                ) : (
                    <Grid item xs={12}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 0.75 }}>
                            Schedule Quantities
                        </Typography>
                        <Stack spacing={1}>
                            {target.schedules.map((s) => (
                                <Paper key={s.scheduleCode} variant="outlined" sx={{ p: 1.25, borderRadius: 1 }}>
                                    <Grid container spacing={1.5} alignItems="center">
                                        <Grid item xs={12} sm={7}>
                                            <Typography variant="body2" sx={{ fontFamily: "monospace", fontWeight: 600 }}>
                                                {s.scheduleCode}
                                            </Typography>
                                            {s.productName && (
                                                <Typography variant="caption" color="text.secondary">
                                                    {s.productName}
                                                </Typography>
                                            )}
                                        </Grid>
                                        <Grid item xs={12} sm={5}>
                                            <TextField
                                                label="Quantity"
                                                type="number"
                                                size="small"
                                                fullWidth
                                                required
                                                value={scheduleQuantities[s.scheduleCode] ?? ""}
                                                onChange={(e) =>
                                                    setScheduleQuantities((prev) => ({
                                                        ...prev,
                                                        [s.scheduleCode]: e.target.value,
                                                    }))
                                                }
                                                inputProps={{ min: 0.01, step: "any" }}
                                                helperText={
                                                    s.maxQuantity != null
                                                        ? `Remaining: ${s.maxQuantity}`
                                                        : undefined
                                                }
                                            />
                                        </Grid>
                                    </Grid>
                                </Paper>
                            ))}
                        </Stack>
                    </Grid>
                )}

                {/* User */}
                <Grid item xs={12} sm={target.mode === "xsBill" ? 6 : 12}>
                    <TextField
                        label="User"
                        size="small"
                        fullWidth
                        required
                        value={user}
                        onChange={(e) => setUser(e.target.value)}
                        placeholder="e.g. User000000037"
                    />
                </Grid>

                {/* Reason */}
                <Grid item xs={12}>
                    <TextField
                        label="Reason"
                        size="small"
                        fullWidth
                        required
                        multiline
                        minRows={2}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder="Enter reason for site change"
                    />
                </Grid>
            </Grid>

            <Divider />

            {/* Actions */}
            <Stack direction="row" justifyContent="flex-end" spacing={1}>
                <Button variant="outlined" onClick={onClose} disabled={isSubmitting}>
                    Cancel
                </Button>
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : "Submit"}
                </Button>
            </Stack>
        </Stack>
    );
}
