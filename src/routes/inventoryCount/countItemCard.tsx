import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import {
    Card,
    Typography,
    Stack,
    Box,
    TextField,
    IconButton,
    Button,
    Chip,
    InputAdornment,
    Divider,
    Grid,
    useTheme,
    alpha,
    CircularProgress
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import addInventoryCount, { ICountData } from "../../api/count/addInventoryCount";
import { normalizeConversions, buildUomResolver, calculateMultiUomDifference } from "./countUtils";

export interface CountDetails {
    uomCode: string;
    uomDesc: string;
    qty: string;
    diffrence: number;
}

export interface CountItemCardProps {
    itemCode: string;
    itemName: string;
    category: string;
    balance: CountDetails[];
    count: CountDetails[];
    status: 'OPEN' | 'CLOSED';
    onChange?: (uomCode: string, newQty: string) => void;
    type: string;
    batch: string | null;
    serial?: string;
    store: string;
    period: string;
    wac?: string;
    code?: string;
    salesMode: boolean;
    conversionDefinition?: {
        sourceUom: string,
        targetUom: string,
        conversionFactor: number
    }[]
    restrictCountEnteryBeyondSystemValue?: boolean
}

function areCountsEqual(a: Record<string, string>, b: Record<string, string>, balance: CountDetails[]): boolean {
    if (!a || !b) return false;
    for (const u of balance) {
        const rawA = a[u.uomCode];
        const rawB = b[u.uomCode];
        const valA = (rawA !== undefined && rawA !== "" && rawA !== ".") ? (rawA.endsWith(".") ? rawA.slice(0, -1) : rawA) : "0";
        const valB = (rawB !== undefined && rawB !== "" && rawB !== ".") ? (rawB.endsWith(".") ? rawB.slice(0, -1) : rawB) : "0";
        if (valA !== valB) return false;
    }
    return true;
}

function computeInitialCounts(balance: CountDetails[], count: CountDetails[]): Record<string, string> {
    const initial: Record<string, string> = {};
    balance.forEach((u) => {
        initial[u.uomCode] = "";
    });
    count.forEach((c) => {
        if (c.uomCode) {
            initial[c.uomCode] = c.qty !== undefined && c.qty !== null ? String(c.qty) : "";
        }
    });
    return initial;
}

const CountItemCard = React.memo(function CountItemCard(props: CountItemCardProps) {
    const {
        itemCode,
        itemName,
        category,
        balance = [],
        count = [],
        status,
        onChange,
        type,
        batch,
        serial,
        store,
        period,
        wac = "0",
        code,
        salesMode,
        conversionDefinition,
        restrictCountEnteryBeyondSystemValue
    } = props;
    const theme = useTheme();
    const queryClient = useQueryClient();

    // Manage input state locally with initial values populated immediately
    const [localCounts, setLocalCounts] = useState<Record<string, string>>(() =>
        computeInitialCounts(balance, count)
    );

    // Filter valid conversion rules (sourceUom = larger UOM, targetUom = smaller/unit UOM)
    const validConversions = useMemo(() => {
        return normalizeConversions(conversionDefinition);
    }, [conversionDefinition]);

    const hasValidConversion = validConversions.length > 0;

    // Resolve any UOM to its terminal base UOM and conversion factor: 1 uomCode = factor * baseUom
    const resolveUom = useMemo(() => {
        return buildUomResolver(validConversions);
    }, [validConversions]);

    // Multi-UOM difference calculation taking conversion hierarchy into account
    const { diffMap, isAllMatched } = useMemo(() => {
        return calculateMultiUomDifference({
            balance,
            counts: localCounts,
            conversionDefinition,
            salesMode
        });
    }, [balance, localCounts, conversionDefinition, salesMode]);

    // Total system balance aggregated by base UOM
    const systemTotalByBase = useMemo(() => {
        const totals: Record<string, number> = {};
        balance.forEach(b => {
            const { baseUom, factor } = resolveUom(b.uomCode);
            const qty = parseFloat(b.qty || "0") || 0;
            totals[baseUom] = (totals[baseUom] || 0) + (qty * factor);
        });
        return totals;
    }, [balance, resolveUom]);

    // Check if setting count for targetUomCode would exceed system values
    const checkCountExceeds = (
        targetUomCode: string,
        newQtyStr: string,
        currentCounts: Record<string, string>
    ): { exceeds: boolean; maxAllowedForThisUom?: number } => {
        if (!restrictCountEnteryBeyondSystemValue) {
            return { exceeds: false };
        }

        // 1. If valid conversion array is provided, aggregate by common base UOM
        if (hasValidConversion) {
            const { baseUom, factor: targetFactor } = resolveUom(targetUomCode);
            const systemLimit = systemTotalByBase[baseUom];
            if (systemLimit === undefined) {
                return { exceeds: false };
            }

            const proposedQty = parseFloat(newQtyStr || "0") || 0;
            if (proposedQty < 0) {
                return { exceeds: true, maxAllowedForThisUom: 0 };
            }

            // Sum other counts sharing the same base UOM
            let otherCountedBase = 0;
            balance.forEach(b => {
                if (b.uomCode !== targetUomCode) {
                    const { baseUom: bBase, factor: bFactor } = resolveUom(b.uomCode);
                    if (bBase === baseUom) {
                        const countVal = parseFloat(currentCounts[b.uomCode] || "0") || 0;
                        otherCountedBase += countVal * bFactor;
                    }
                }
            });

            const newTotalBase = otherCountedBase + (proposedQty * targetFactor);
            const EPSILON = 1e-6;

            if (newTotalBase > systemLimit + EPSILON) {
                const remainingBase = Math.max(0, systemLimit - otherCountedBase);
                const maxAllowedForThisUom = targetFactor > 0 ? remainingBase / targetFactor : 0;
                return {
                    exceeds: true,
                    maxAllowedForThisUom
                };
            }

            return { exceeds: false };
        }

        // 2. If no conversions are provided but there is only 1 UOM in balance
        if (balance.length === 1 && balance[0].uomCode === targetUomCode) {
            const systemLimit = parseFloat(balance[0].qty || "0") || 0;
            const proposedQty = parseFloat(newQtyStr || "0") || 0;
            const EPSILON = 1e-6;
            if (proposedQty > systemLimit + EPSILON) {
                return {
                    exceeds: true,
                    maxAllowedForThisUom: Math.max(0, systemLimit)
                };
            }
        }

        return { exceeds: false };
    };

    type SaveStatus = "idle" | "saving" | "saved" | "error";
    const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");

    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
    const savedTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const lastSavedCountsRef = useRef<Record<string, string>>(localCounts);
    const localCountsRef = useRef<Record<string, string>>({});
    const isDirtyRef = useRef<boolean>(false);
    const prevItemCodeRef = useRef<string>(itemCode);

    // Keep localCountsRef always synced with current localCounts state
    localCountsRef.current = localCounts;

    // Initialize/Sync local counts when props change
    useEffect(() => {
        const initial = computeInitialCounts(balance, count);

        const itemChanged = prevItemCodeRef.current !== itemCode;
        if (itemChanged) {
            prevItemCodeRef.current = itemCode;
            isDirtyRef.current = false;
            setSaveStatus("idle");
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
        }

        // Only overwrite local state from props if there are NO pending unsaved local edits
        if (!isDirtyRef.current || itemChanged) {
            setLocalCounts((prev) => {
                if (areCountsEqual(prev, initial, balance)) {
                    return prev;
                }
                return initial;
            });
            lastSavedCountsRef.current = { ...initial };
        }
    }, [count, balance, itemCode]);

    const isClosed = status?.toUpperCase() === "CLOSED";

    const countMutation = useMutation({
        mutationFn: addInventoryCount,
        mutationKey: ["countItemCard", itemCode],
    });

    const performSave = useCallback((countsToSave: Record<string, string>) => {
        if (isClosed) return;

        // Skip saving if nothing changed compared to last saved state
        if (areCountsEqual(countsToSave, lastSavedCountsRef.current, balance)) {
            isDirtyRef.current = false;
            setSaveStatus((prev) => (prev === "saving" ? "idle" : prev));
            return;
        }

        // Final safety check: ensure counted totals do not exceed system balance
        if (restrictCountEnteryBeyondSystemValue) {
            for (const b of balance) {
                const countVal = countsToSave[b.uomCode] !== undefined && countsToSave[b.uomCode] !== "" ? countsToSave[b.uomCode] : "0";
                const check = checkCountExceeds(b.uomCode, countVal, countsToSave);
                if (check.exceeds) {
                    setSaveStatus("error");
                    toast.error("Count values cannot exceed system balance", { id: `count-exceed-${itemCode}` });
                    return;
                }
            }
        }

        const countPayload = balance.map((b) => {
            const raw = countsToSave[b.uomCode];
            const val = (raw !== undefined && raw !== "" && raw !== ".")
                ? (raw.endsWith(".") ? raw.slice(0, -1) : raw)
                : "0";
            return {
                uom: b.uomCode,
                quantity: val,
            };
        });

        const payload: ICountData = {
            store,
            type,
            period,
            article: itemCode,
            wac: String(wac || "0"),
            serial,
            batch: batch || undefined,
            count: countPayload,
            code,
        };

        setSaveStatus("saving");
        countMutation.mutate(payload, {
            onSuccess: () => {
                lastSavedCountsRef.current = { ...countsToSave };
                isDirtyRef.current = false;
                setSaveStatus("saved");
                if (savedTimeoutRef.current) clearTimeout(savedTimeoutRef.current);
                savedTimeoutRef.current = setTimeout(() => {
                    setSaveStatus("idle");
                }, 2500);
                queryClient.invalidateQueries({ queryKey: ["balanceInfo"] });
            },
            onError: (error: any) => {
                setSaveStatus("error");
                toast.error(error?.message || "Failed to save inventory count");
            }
        });
    }, [
        isClosed,
        restrictCountEnteryBeyondSystemValue,
        balance,
        checkCountExceeds,
        store,
        type,
        period,
        itemCode,
        wac,
        serial,
        batch,
        code,
        countMutation,
        queryClient
    ]);

    const performSaveRef = useRef(performSave);
    performSaveRef.current = performSave;

    // Cleanup timers and flush pending save ONLY on unmount
    useEffect(() => {
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
                debounceTimerRef.current = null;
            }
            if (savedTimeoutRef.current) {
                clearTimeout(savedTimeoutRef.current);
                savedTimeoutRef.current = null;
            }
            if (isDirtyRef.current) {
                performSaveRef.current(localCountsRef.current);
            }
        };
    }, []); // Empty dependency array ensures this cleanup ONLY runs on unmount!

    // Handle user typing directly (debounced auto-save)
    const handleQtyChange = (uomCode: string, val: string) => {
        if (isClosed) return;

        // Allow empty, integers, decimals (regex matching valid partial number inputs)
        if (val === "" || /^[0-9]*\.?[0-9]*$/.test(val)) {
            if (val !== "" && val !== ".") {
                const check = checkCountExceeds(uomCode, val, localCountsRef.current);
                if (check.exceeds) {
                    const maxAllowed = check.maxAllowedForThisUom !== undefined
                        ? Number(check.maxAllowedForThisUom.toFixed(4))
                        : 0;
                    toast.error(
                        `Count exceeds system balance (max: ${maxAllowed})`,
                        { id: `count-exceed-${itemCode}` }
                    );
                    return;
                }
            }

            const nextCounts = { ...localCountsRef.current, [uomCode]: val };
            setLocalCounts(nextCounts);
            isDirtyRef.current = true;
            if (onChange) {
                onChange(uomCode, val);
            }

            // Debounced auto-save (600ms)
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
            setSaveStatus("saving");
            debounceTimerRef.current = setTimeout(() => {
                performSave(nextCounts);
            }, 600);
        }
    };

    // Instant save when user leaves an input
    const handleBlur = () => {
        if (isClosed) return;
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
            debounceTimerRef.current = null;
        }
        if (isDirtyRef.current) {
            performSave(localCountsRef.current);
        }
    };

    // Instant save when user hits Enter
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.currentTarget.blur();
        }
    };

    // Quick Increment / Decrement (instant auto-save)
    const adjustQty = (uomCode: string, increment: number) => {
        if (isClosed) return;

        const currentVal = parseFloat(localCountsRef.current[uomCode] || "0") || 0;
        const newVal = Math.max(0, currentVal + increment);
        const formattedVal = Number(newVal.toFixed(4)).toString();

        if (increment > 0) {
            const check = checkCountExceeds(uomCode, formattedVal, localCountsRef.current);
            if (check.exceeds) {
                const maxAllowed = check.maxAllowedForThisUom !== undefined
                    ? Number(check.maxAllowedForThisUom.toFixed(4))
                    : 0;
                toast.error(
                    `Count cannot exceed system balance (max: ${maxAllowed})`,
                    { id: `count-exceed-${itemCode}` }
                );
                return;
            }
        }

        const nextCounts = { ...localCountsRef.current, [uomCode]: formattedVal };
        setLocalCounts(nextCounts);
        isDirtyRef.current = true;
        if (onChange) {
            onChange(uomCode, formattedVal);
        }

        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        performSave(nextCounts);
    };

    // Quick Match System Balance (instant auto-save)
    const matchSystemBalance = (uomCode: string, balanceQty: string) => {
        if (isClosed) return;

        const targetQty = balanceQty !== undefined && balanceQty !== null ? String(balanceQty) : "0";
        const check = checkCountExceeds(uomCode, targetQty, localCountsRef.current);
        if (check.exceeds) {
            toast.error(
                `Matching system balance for this unit exceeds total system balance`,
                { id: `count-exceed-${itemCode}` }
            );
            return;
        }

        const nextCounts = { ...localCountsRef.current, [uomCode]: targetQty };
        setLocalCounts(nextCounts);
        isDirtyRef.current = true;
        if (onChange) {
            onChange(uomCode, targetQty);
        }

        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        performSave(nextCounts);
    };

    // Quick Clear/Reset to Zero (instant auto-save)
    const clearQty = (uomCode: string) => {
        if (isClosed) return;

        const nextCounts = { ...localCountsRef.current, [uomCode]: "0" };
        setLocalCounts(nextCounts);
        isDirtyRef.current = true;
        if (onChange) {
            onChange(uomCode, "0");
        }

        if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        performSave(nextCounts);
    };

    // Format balance items in a single inline typography list: e.g., "2 case, 1 pcs"
    const systemBalanceText = balance
        .map((b) => `${parseFloat(b.qty) || 0} ${b.uomDesc || b.uomCode}`)
        .join(", ");

    // Format counted items in a single inline typography list: e.g., "2 case, 0 pcs"
    const countedText = balance
        .map((b) => {
            const val = localCounts[b.uomCode];
            return `${val !== "" && val !== undefined ? val : "0"} ${b.uomDesc || b.uomCode}`;
        })
        .join(", ");
    return (
        <Card
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                borderRadius: 2,
                border: `1px solid ${theme.palette.divider}`,
                boxShadow: `0 2px 8px ${alpha(theme.palette.common.black, 0.04)}`,
                overflow: "hidden",
                bgcolor: theme.palette.background.paper,
                transition: "box-shadow 0.2s, border-color 0.2s",
                "&:hover": {
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.08)}`,
                    borderColor: alpha(theme.palette.primary.main, 0.25),
                }
            }}
        >
            {/* Compact Card Header */}
            <Box
                sx={{
                    p: 1.5,
                    pb: 1,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: 1
                }}
            >
                <Stack spacing={0.25} sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                        variant="body1"
                        fontWeight="600"
                        sx={{
                            color: "text.primary",
                            fontSize: "0.95rem",
                            lineHeight: 1.25,
                            wordBreak: "break-word"
                        }}
                    >
                        {itemName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: "0.75rem" }}>
                        #{itemCode} • {category}
                    </Typography>
                </Stack>

                <Chip
                    label={status}
                    color={isClosed ? "error" : "success"}
                    variant={isClosed ? "outlined" : "filled"}
                    size="small"
                    sx={{
                        fontWeight: "600",
                        textTransform: "uppercase",
                        fontSize: "0.7rem",
                        height: 20,
                        px: 0.5,
                        flexShrink: 0
                    }}
                />
            </Box>

            <Divider sx={{ mx: 1.5 }} />

            {/* Compact Balance Details Bar */}
            <Box sx={{ px: 1.5, py: 0.75, bgcolor: alpha(theme.palette.action.hover, 0.3) }}>
                <Stack direction="row" spacing={2} justifyContent="space-between" flexWrap="wrap">
                    <Typography variant="caption" color="text.secondary" sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                        System: <Box component="span" sx={{ fontWeight: "600", color: "text.primary" }}>{systemBalanceText || "-"}</Box>
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                        Counted: <Box component="span" sx={{ fontWeight: "600", color: theme.palette.primary.main }}>{countedText || "-"}</Box>
                    </Typography>
                </Stack>
            </Box>

            <Divider sx={{ mx: 1.5 }} />

            {/* Side-by-side counting inputs */}
            <Stack sx={{ p: 1.5, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <Grid container spacing={1.5}>
                    {balance.map((uomItem) => {
                        const currentCountStr = localCounts[uomItem.uomCode] ?? "";
                        const currentCount = parseFloat(currentCountStr || "0") || 0;
                        const systemBalance = parseFloat(uomItem.qty || "0") || 0;
                        const diff = diffMap[uomItem.uomCode] ?? 0;

                        const isAddDisabled = isClosed || checkCountExceeds(uomItem.uomCode, String(currentCount + 1), localCounts).exceeds;
                        const isMatchDisabled = isClosed || currentCount === systemBalance || checkCountExceeds(uomItem.uomCode, uomItem.qty, localCounts).exceeds;

                        // Difference indicators styling
                        let diffColor = "text.secondary";
                        if (currentCountStr !== "") {
                            if (diff === 0) diffColor = theme.palette.success.main;
                            else if (diff > 0) diffColor = theme.palette.info.main;
                            else diffColor = theme.palette.error.main;
                        }

                        return (
                            <Grid item sm={12} xs={12} key={uomItem.uomCode}>
                                <Stack spacing={0.5}>
                                    {/* UOM Name + Inline live difference */}
                                    <Box display="flex" justifyContent="space-between" alignItems="center">
                                        <Typography variant="caption" fontWeight="600" color="text.secondary" noWrap>
                                            {uomItem.uomDesc || uomItem.uomCode}
                                        </Typography>
                                        {currentCountStr !== "" && (
                                            <>
                                                {isAllMatched ? (
                                                    <Typography
                                                        variant="caption"
                                                        fontWeight="700"
                                                        sx={{
                                                            fontSize: "0.68rem",
                                                            color: theme.palette.success.main,
                                                        }}
                                                    >
                                                        Matched
                                                    </Typography>
                                                ) : diff !== 0 ? (
                                                    <Typography
                                                        variant="caption"
                                                        fontWeight="700"
                                                        sx={{
                                                            fontSize: "0.68rem",
                                                            color: diffColor,
                                                        }}
                                                    >
                                                        {diff > 0 ? `${salesMode ? '' : '+'}${diff}` : diff}
                                                    </Typography>
                                                ) : null}
                                            </>
                                        )}
                                    </Box>

                                    {/* Compact TextField with inside decrement and increment buttons */}
                                    <TextField
                                        value={currentCountStr}
                                        onChange={(e) => handleQtyChange(uomItem.uomCode, e.target.value)}
                                        onBlur={handleBlur}
                                        onKeyDown={handleKeyDown}
                                        placeholder="0"
                                        disabled={isClosed}
                                        size="small"
                                        fullWidth
                                        InputProps={{
                                            startAdornment: (
                                                <InputAdornment position="start" sx={{ mr: 0.5 }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => adjustQty(uomItem.uomCode, -1)}
                                                        disabled={isClosed || currentCount <= 0}
                                                        sx={{ p: 0.25 }}
                                                    >
                                                        <RemoveIcon sx={{ fontSize: 14 }} />
                                                    </IconButton>
                                                </InputAdornment>
                                            ),
                                            endAdornment: (
                                                <InputAdornment position="end" sx={{ ml: 0.5 }}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => adjustQty(uomItem.uomCode, 1)}
                                                        disabled={isAddDisabled}
                                                        sx={{ p: 0.25 }}
                                                    >
                                                        <AddIcon sx={{ fontSize: 14 }} />
                                                    </IconButton>
                                                </InputAdornment>
                                            )
                                        }}
                                        inputProps={{
                                            inputMode: "decimal",
                                            pattern: "[0-9]*",
                                            style: {
                                                textAlign: "center",
                                                fontWeight: "700",
                                                fontSize: "0.95rem",
                                                padding: "4px 0",
                                            }
                                        }}
                                        sx={{
                                            "& .MuiOutlinedInput-root": {
                                                borderRadius: 1.5,
                                                height: 32,
                                                backgroundColor: theme.palette.background.paper,
                                                pl: 0.5,
                                                pr: 0.5
                                            }
                                        }}
                                    />

                                    {/* Match / Zero Quick Actions */}
                                    <Stack direction="row" spacing={1} justifyContent="center">
                                        <Button
                                            size="small"
                                            variant="text"
                                            disabled={isMatchDisabled}
                                            onClick={() => matchSystemBalance(uomItem.uomCode, uomItem.qty)}
                                            sx={{
                                                fontSize: "0.62rem",
                                                minWidth: 0,
                                                p: 0,
                                                height: 16,
                                                color: theme.palette.primary.main,
                                                textTransform: "none",
                                                "&:hover": { background: "none", textDecoration: "underline" }
                                            }}
                                        >
                                            Match
                                        </Button>
                                        <Typography variant="caption" color="text.disabled" sx={{ fontSize: "0.6rem" }}>|</Typography>
                                        <Button
                                            size="small"
                                            variant="text"
                                            color="secondary"
                                            disabled={isClosed || currentCountStr === "0"}
                                            onClick={() => clearQty(uomItem.uomCode)}
                                            sx={{
                                                fontSize: "0.62rem",
                                                minWidth: 0,
                                                p: 0,
                                                height: 16,
                                                color: theme.palette.text.secondary,
                                                textTransform: "none",
                                                "&:hover": { background: "none", textDecoration: "underline" }
                                            }}
                                        >
                                            Zero
                                        </Button>
                                    </Stack>

                                </Stack>
                            </Grid>
                        );
                    })}
                </Grid>

                {/* Auto-save status indicator replacing manual Save button */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        mt: 1.5,
                        pt: 0.5,
                        minHeight: 24,
                        gap: 0.75
                    }}
                >
                    {saveStatus === "saving" && (
                        <Stack direction="row" spacing={0.75} alignItems="center">
                            <CircularProgress size={12} thickness={5} sx={{ color: "primary.main" }} />
                            <Typography variant="caption" sx={{ fontSize: "0.72rem", color: "text.secondary", fontWeight: 500 }}>
                                Saving...
                            </Typography>
                        </Stack>
                    )}
                    {saveStatus === "saved" && (
                        <Stack direction="row" spacing={0.5} alignItems="center">
                            <CheckCircleOutlineIcon sx={{ fontSize: 15, color: "success.main" }} />
                            <Typography variant="caption" sx={{ fontSize: "0.72rem", color: "success.main", fontWeight: 600 }}>
                                Saved
                            </Typography>
                        </Stack>
                    )}
                    {saveStatus === "error" && (
                        <Stack direction="row" spacing={0.75} alignItems="center">
                            <ErrorOutlineIcon sx={{ fontSize: 15, color: "error.main" }} />
                            <Typography variant="caption" sx={{ fontSize: "0.72rem", color: "error.main", fontWeight: 600 }}>
                                Failed to save
                            </Typography>
                            <Button
                                size="small"
                                variant="text"
                                color="error"
                                onClick={() => performSave(localCountsRef.current)}
                                sx={{
                                    fontSize: "0.7rem",
                                    p: 0,
                                    minWidth: 0,
                                    textTransform: "none",
                                    textDecoration: "underline"
                                }}
                            >
                                Retry
                            </Button>
                        </Stack>
                    )}
                    {saveStatus === "idle" && (
                        <Typography variant="caption" sx={{ fontSize: "0.7rem", color: "text.disabled", userSelect: "none" }}>
                            {isClosed ? "Closed" : "Auto-saved"}
                        </Typography>
                    )}
                </Box>

            </Stack>
        </Card>
    );
});

export default CountItemCard;