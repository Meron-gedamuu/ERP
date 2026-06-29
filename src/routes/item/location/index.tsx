import { Add, Close } from "@mui/icons-material";
import { Button, Dialog, DialogContent, DialogTitle, Divider, IconButton, Stack, Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import getItemLocation from "../../../api/Warehouse/item/getItemLocation";
import LocationForm from "./locationForm";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import { PaperComponent } from "../../v/documentPrepareForm";
import { FadingBalls } from "react-cssfx-loading";

interface LocationRow {
    Id: string;
    code: string;
    reference: string;
    SpaceId: string;
    Description: string;
    gslType: number;
    type: string;
    remark: string | null;
}

export default function ItemLocation({ gslType }: { gslType: number }) {
    const query = useReactRouterQuery();
    const itemCode = query.get("selectedItem");
    const [openForm, setOpenForm] = useState(false);
    const [mode, setMode] = useState<"CREATE" | "EDIT">("CREATE");
    const [rowToEdit, setRowToEdit] = useState<LocationRow | null>(null);
    const { smallScreen } = useSmallScreen();
    const handleOpenNew = () => {
        setMode("CREATE");
        setRowToEdit(null);
        setOpenForm(true);
    };
    const { data: itemLocations, isFetching } = useQuery<LocationRow[]>({
        queryKey: ['get_item_location', itemCode],
        queryFn: () => getItemLocation(itemCode as string),
        enabled: Boolean(itemCode)
    })
    return (
        <>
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
                {
                    isFetching ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                            <FadingBalls color="black" />
                        </Box>
                    ) : !itemLocations || itemLocations.length === 0 ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
                            <Typography color="text.secondary">
                                No locations registered for this item.
                            </Typography>
                        </Box>
                    ) : (
                        <TableContainer>
                            <Table size="small">
                                <TableHead>
                                    <TableRow>
                                        <TableCell width={60}>#</TableCell>
                                        <TableCell>Code</TableCell>
                                        <TableCell>Description</TableCell>
                                        {/* <TableCell>Type</TableCell> */}
                                        <TableCell>Remark</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {itemLocations.map((row, idx) => (
                                        <TableRow key={row.Id || idx}>
                                            <TableCell>{idx + 1}</TableCell>
                                            <TableCell>
                                                <Typography variant="body2">{row.code}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" color="text.secondary">
                                                    {row?.Description || "-"}
                                                </Typography>
                                            </TableCell>
                                            {/* <TableCell>
                                                <Typography variant="body2" color="text.secondary">
                                                    {row.type || "-"}
                                                </Typography>
                                            </TableCell> */}
                                            <TableCell>
                                                <Typography variant="body2" color="text.secondary">
                                                    {row.remark || "-"}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    )
                }
            </Stack>
            <Dialog
                aria-labelledby="draggable-modal"
                onClose={() => setOpenForm(false)}
                open={openForm}
                PaperComponent={PaperComponent}
                PaperProps={{
                    sx: { width: 400 }
                }}
                fullScreen={smallScreen}
            >
                <DialogTitle style={{ cursor: "move" }} id="draggable-modal">
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        spacing={1}
                    >
                        <Typography>
                            {mode === "CREATE" ? "New Location" : "Update Location"}
                        </Typography>
                        <IconButton onClick={() => setOpenForm(false)}>
                            <Close color="error" />
                        </IconButton>
                    </Stack>
                </DialogTitle>
                <DialogContent>
                    <LocationForm gslType={gslType} closeForm={() => setOpenForm(false)} />
                </DialogContent>
            </Dialog>
        </>
    )
}