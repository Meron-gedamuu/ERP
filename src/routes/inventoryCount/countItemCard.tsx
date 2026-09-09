import React, { useState, useEffect } from "react";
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
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import addInventoryCount, { ICountData } from "../../api/count/addInventoryCount";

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
        salesMode
    } = props;
    const theme = useTheme();
    const queryClient = useQueryClient();

    // Manage input state locally for smooth, lag-free keystrokes
    const [localCounts, setLocalCounts] = useState<Record<string, string>>({});

    // Initialize/Sync local counts when props change
    useEffect(() => {
        const initial: Record<string, string> = {};
        balance.forEach((u) => {
            initial[u.uomCode] = "";
        });
        count.forEach((c) => {
            if (c.uomCode) {
                initial[c.uomCode] = c.qty !== undefined && c.qty !== null ? String(c.qty) : "";
            }
        });
        setLocalCounts(initial);
    }, [count, balance]);

    const isClosed = status?.toUpperCase() === "CLOSED";

    // Handle user typing directly
    const handleQtyChange = (uomCode: string, val: string) => {
        if (isClosed) return;

        // Allow empty, integers, decimals (regex matching valid partial number inputs)
        if (val === "" || /^[0-9]*\.?[0-9]*$/.test(val)) {
            setLocalCounts(prev => ({ ...prev, [uomCode]: val }));
            if (onChange) {
                onChange(uomCode, val);
            }
        }
    };

    // Quick Increment / Decrement
    const adjustQty = (uomCode: string, increment: number) => {
        if (isClosed) return;

        const currentVal = parseFloat(localCounts[uomCode] || "0") || 0;
        const newVal = Math.max(0, currentVal + increment);
        const formattedVal = Number(newVal.toFixed(4)).toString();

        setLocalCounts(prev => ({ ...prev, [uomCode]: formattedVal }));
        if (onChange) {
            onChange(uomCode, formattedVal);
        }
    };

    // Quick Match System Balance
    const matchSystemBalance = (uomCode: string, balanceQty: string) => {
        if (isClosed) return;

        const targetQty = balanceQty !== undefined && balanceQty !== null ? String(balanceQty) : "0";
        setLocalCounts(prev => ({ ...prev, [uomCode]: targetQty }));
        if (onChange) {
            onChange(uomCode, targetQty);
        }
    };

    // Quick Clear/Reset to Zero
    const clearQty = (uomCode: string) => {
        if (isClosed) return;

        setLocalCounts(prev => ({ ...prev, [uomCode]: "0" }));
        if (onChange) {
            onChange(uomCode, "0");
        }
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

    const countMutation = useMutation({
        mutationFn: addInventoryCount,
        mutationKey: ["countItemCard", itemCode],
        onSuccess: () => {
            toast.success("Inventory count saved successfully");
            queryClient.invalidateQueries({ queryKey: ["balanceInfo"] });
        },
        onError: (error: any) => {
            toast.error(error?.message || "Failed to save inventory count");
        },
    });

    const handleSave = () => {
        if (isClosed) return;

        const countPayload = balance.map((b) => ({
            uom: b.uomCode,
            quantity: localCounts[b.uomCode] !== undefined && localCounts[b.uomCode] !== "" ? localCounts[b.uomCode] : "0"
        }));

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
        countMutation.mutate(payload);
    };
    return (
        <Card
            sx={{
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
                        noWrap
                        sx={{
                            color: "text.primary",
                            fontSize: "0.95rem",
                            lineHeight: 1.2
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
                        px: 0.5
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
            <Stack sx={{ p: 1.5 }}>
                <Grid container spacing={1.5}>
                    {balance.map((uomItem) => {
                        const currentCountStr = localCounts[uomItem.uomCode] ?? "";
                        const currentCount = parseFloat(currentCountStr || "0") || 0;
                        const systemBalance = parseFloat(uomItem.qty || "0") || 0;
                        let diff = currentCount - systemBalance;
                        if (salesMode) {
                            diff = Math.abs(diff);
                        }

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
                                            <Typography
                                                variant="caption"
                                                fontWeight="700"
                                                sx={{
                                                    fontSize: "0.68rem",
                                                    color: diffColor,
                                                }}
                                            >
                                                {diff === 0 ? "Matched" : diff > 0 ? `${salesMode ? '' : '+'}${diff}` : diff}
                                            </Typography>
                                        )}
                                    </Box>

                                    {/* Compact TextField with inside decrement and increment buttons */}
                                    <TextField
                                        value={currentCountStr}
                                        onChange={(e) => handleQtyChange(uomItem.uomCode, e.target.value)}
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
                                                        disabled={isClosed}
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
                                            disabled={isClosed || currentCount === systemBalance}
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

                <Button
                    size="small"
                    variant="contained"
                    color="primary"
                    disabled={isClosed || countMutation.isPending}
                    onClick={handleSave}
                    sx={{ alignSelf: 'flex-end', mt: 1, minWidth: 80 }}
                >
                    {countMutation.isPending ? <CircularProgress size={16} color="inherit" /> : "Save"}
                </Button>

            </Stack>
        </Card>
    );
});

export default CountItemCard;