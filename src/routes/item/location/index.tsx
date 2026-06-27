import { Add } from "@mui/icons-material";
import { Button, Divider, Stack } from "@mui/material";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import getItemLocation from "../../../api/Warehouse/item/getItemLocation";
interface LocationRow {
    code: string,
    space: string,
    descripton: string,
}
export default function ItemLocation() {
    const query = useReactRouterQuery();
    const itemCode = query.get("selectedItem");
    const [openForm, setOpenForm] = useState(false);
    const [mode, setMode] = useState<"CREATE" | "EDIT">("CREATE");
    const [rowToEdit, setRowToEdit] = useState<LocationRow | null>(null);
    const handleOpenNew = () => {
        setMode("CREATE");
        setRowToEdit(null);
        setOpenForm(true);
    };
    const { data: itemLocations, isFetching } = useQuery({
        queryKey: ['get_item_location', itemCode],
        queryFn: () => getItemLocation(itemCode as string),
        enabled: Boolean(itemCode)
    })
    console.log(itemLocations)
    return (
        <Stack spacing={1}>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
                <div />
                <Button
                    endIcon={<Add fontSize="small" />}
                    size="small"
                    variant="contained"
                    onClick={handleOpenNew}
                    disabled={!itemCode}
                >
                    Add Location
                </Button>
            </Stack>
            <Divider />
        </Stack>
    )
}