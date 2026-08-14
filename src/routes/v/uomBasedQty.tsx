import { AddCircle, RemoveCircle } from "@mui/icons-material";
import { IconButton, InputBase, Stack, Typography } from "@mui/material";
import { useEffect, useState } from "react";

interface UomBasedQtyProps {
    uomCode: string,
    uomDesc: string,
    rowId: string,
    onQtyChange: (detail: { uom: string, qty: number, rowId: string, uomDesc: string }) => void;
    initialQty?: number,
    disableQtyExceed?: boolean,
}
export default function UomBasedQty(props: UomBasedQtyProps) {
    const { uomCode, uomDesc, onQtyChange, rowId, initialQty, disableQtyExceed } = props;
    const [qty, setQty] = useState<string>(initialQty ? initialQty.toString() : '');
    const handleQtyChange = (value: string) => {
        if (/^\d*$/.test(value)) {
            if (disableQtyExceed && initialQty && Number(value) > initialQty) {
                return;
            }
            setQty(value);
        }
    };
    useEffect(() => {
        onQtyChange({ uom: uomCode, qty: Number(qty), rowId, uomDesc: uomDesc });
    }, [qty])
    return (
        <Stack spacing={.5}>
            <Typography variant="caption">
                {
                    uomDesc
                }
            </Typography>
            <Stack
                direction="row"
                alignItems="center"
                spacing={0.5}
                sx={{
                    background: 'white',
                    p: .5,
                    borderRadius: .5,
                    border: '1px solid lightgray'
                }}
            >
                <IconButton
                    size="small"
                    onClick={() => handleQtyChange((Number(qty) + 1).toString())}
                >
                    <AddCircle fontSize="small" />
                </IconButton>
                <InputBase
                    sx={{ flex: 1, ml: 1, }}
                    type="number"
                    inputProps={{ min: 1 }}
                    value={qty}
                    onChange={(e) => handleQtyChange(e.target.value)}
                />
                <IconButton
                    size="small"
                    onClick={() => handleQtyChange((Number(qty) - 1).toString())}
                >
                    <RemoveCircle fontSize="small" />
                </IconButton>
            </Stack>
        </Stack>
    )
}