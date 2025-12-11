import { useContext, useMemo, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
import { BranchContext } from "../../../components/context/branchContext";
import getItems from "../../../api/Warehouse/item/getItems";
import getItemSubstitutes from "../../../api/Warehouse/item/getItemSubstitutes";
import addItemSubstitute from "../../../api/Warehouse/item/addItemSubstitute";
import updateItemSubstitute from "../../../api/Warehouse/item/updateItemSubstitute";
import deleteItemSubstitute from "../../../api/Warehouse/item/deleteItemSubstitute";
import { PaperComponent } from "../../v/documentPrepareForm";
import { FadingBalls } from "react-cssfx-loading";
import toast from "react-hot-toast";
import SubstituteForm from "./substitutionForm";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
export interface SubstituteRow {
  id: string;
  substitute?: string;
  substituteCode?: string;
  substituteDesc?: string;
  description?: string;
  remark?: string;
  uomDesc?: string;
}

interface SubstituteApiRow {
  id?: string;
  code?: string;
  substitute?: string;
  substituteCode?: string;
  article?: string;
  substituteDesc?: string;
  description?: string;
  substituteDescription?: string;
  articleDesc?: string;
  remark?: string;
  note?: string;
  uomDesc?: string;
  uomDescription?: string;
}

export interface ItemOption {
  ArticleCode?: string;
  ArticleName?: string;
  [key: string]: unknown;
}

type UpsertPayload = {
  id?: string;
  article: string;
  substitutes: string[];
  remark?: string;
  reciprocal?: boolean;
};

export default function Substitutes() {
  const query = useReactRouterQuery();
  const itemCode = query.get("selectedItem");
  const queryClient = useQueryClient();
  const { activeBranch } = useContext(BranchContext);
  const { smallScreen } = useSmallScreen();
  const [openForm, setOpenForm] = useState(false);
  const [mode, setMode] = useState<"CREATE" | "EDIT">("CREATE");
  const [rowToEdit, setRowToEdit] = useState<SubstituteRow | null>(null);
  const { data: substitutes, isLoading, isFetching } = useQuery<SubstituteApiRow[]>({
    queryKey: ["item_substitutes", itemCode],
    queryFn: () => getItemSubstitutes(itemCode as string),
    enabled: Boolean(itemCode),
  });

  const { data: items = [], isLoading: itemsLoading } = useQuery<ItemOption[]>({
    queryKey: ["items", activeBranch],
    queryFn: () => getItems({ branch: activeBranch }),
    enabled: Boolean(activeBranch),
  });

  const upsertMutation = useMutation({
    mutationFn: (payload: UpsertPayload) => {
      if (!payload.substitutes?.length) {
        return Promise.reject(new Error("Please add at least one substitute"));
      }
      if (mode === "EDIT" && payload.id) {
        const [firstSubstitute] = payload.substitutes;
        return updateItemSubstitute(payload.id, {
          article: payload.article,
          substitute: firstSubstitute,
          remark: payload.remark,
          reciprocal: payload.reciprocal,
        });
      }
      return addItemSubstitute({
        article: payload.article,
        substitutes: payload.substitutes,
        remark: payload.remark,
        reciprocal: payload.reciprocal,
      });
    },
    onSuccess: () => {
      toast.success("Substitute saved");
      queryClient.invalidateQueries({
        queryKey: ["item_substitutes", itemCode],
      });
      setOpenForm(false);
      setRowToEdit(null);
    },
    onError: (error: unknown) => {
      const err = error as { message?: string };
      toast.error(err?.message || "Failed to save substitute");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteItemSubstitute(id),
    onSuccess: () => {
      toast.success("Substitute removed");
      queryClient.invalidateQueries({
        queryKey: ["item_substitutes", itemCode],
      });
    },
    onError: (error: unknown) => {
      const err = error as { message?: string };
      toast.error(err?.message || "Failed to delete substitute");
    },
  });

  const handleOpenNew = () => {
    setMode("CREATE");
    setRowToEdit(null);
    setOpenForm(true);
  };

  const handleEdit = (row: SubstituteRow) => {
    setMode("EDIT");
    setRowToEdit(row);
    setOpenForm(true);
  };

  const handleDelete = (row: SubstituteRow) => {
    if (!row?.id) return;
    if (!window.confirm("Delete this substitute?")) return;
    deleteMutation.mutate(row.id);
  };

  const mappedSubstitutes: SubstituteRow[] = useMemo(() => {
    if (!Array.isArray(substitutes)) return [];
    return substitutes.map((s: SubstituteApiRow) => ({
      id: s?.id || s?.code || s?.substituteCode || "",
      substitute: s?.substitute || s?.substituteCode || s?.article,
      substituteDesc:
        s?.substituteDesc ||
        s?.description ||
        s?.substituteDescription ||
        s?.articleDesc,
      remark: s?.remark || s?.note || "",
      uomDesc: s?.uomDesc || s?.uomDescription,
    }));
  }, [substitutes]);

  return (
    <Stack spacing={1}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="subtitle1">Substitutes</Typography>
        <Button
          endIcon={<AddIcon fontSize="small" />}
          size="small"
          variant="contained"
          onClick={handleOpenNew}
          disabled={!itemCode}
        >
          New Substitute
        </Button>
      </Stack>
      <Divider />
      {
        isLoading || isFetching ? (
          <Box alignSelf={'center'}>
            <FadingBalls color="black" />
          </Box>
        ) :
          (
            <>
              {
                !mappedSubstitutes.length ? (
                  <Box alignSelf={'center'} sx={{ p: 1 }}>
                    <Typography color="text.secondary">
                      No substitutes found for this item.
                    </Typography>
                  </Box>
                ) :
                  (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>#</TableCell>
                            <TableCell>Substitute Item</TableCell>
                            <TableCell>Default UOM</TableCell>
                            <TableCell>Remark</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {
                            mappedSubstitutes.map((row, idx) => (
                              <TableRow key={row.id || idx}>
                                <TableCell width={60}>{idx + 1}</TableCell>
                                <TableCell>
                                  <Typography fontWeight={600}>{row.substitute}</Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {row.substituteDesc || "-"}
                                  </Typography>
                                </TableCell>
                                <TableCell>{row.uomDesc || "-"}</TableCell>
                                <TableCell>{row.remark || "-"}</TableCell>
                                <TableCell width={120}>
                                  <Tooltip title="Edit">
                                    <IconButton size="small" onClick={() => handleEdit(row)}>
                                      <EditIcon fontSize="small" color="primary" />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Delete">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleDelete(row)}
                                      disabled={deleteMutation.isPending}
                                    >
                                      <DeleteOutlineIcon fontSize="small" color="error" />
                                    </IconButton>
                                  </Tooltip>
                                </TableCell>
                              </TableRow>
                            ))
                          }

                        </TableBody>
                      </Table>
                    </TableContainer>
                  )
              }
            </>
          )
      }
      <Dialog
        aria-labelledby="draggable-modal"
        onClose={() => setOpenForm(false)}
        open={openForm}
        PaperComponent={PaperComponent}
        PaperProps={{
          sx: { width: 600 }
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
              {mode === "CREATE" ? "New Substitute" : "Update Substitute"}
            </Typography>
            <IconButton onClick={() => setOpenForm(false)}>
              <CloseIcon color="error" />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <SubstituteForm
            items={items}
            loadingItems={itemsLoading}
            mode={mode}
            rowToEdit={rowToEdit}
            onClose={() => setOpenForm(false)}
            onSubmit={(values) => {
              if (!itemCode) return;
              const substituteCodes = values.items
                .map(
                  (item) =>
                    item?.ArticleCode || (item as any)?.article || (item as any)?.code,
                )
                .filter(Boolean) as string[];
              if (!substituteCodes.length) {
                toast.error("Please add at least one substitute item");
                return;
              }
              const payload = {
                id: rowToEdit?.id,
                article: itemCode,
                substitutes: substituteCodes,
                remark: values.remark,
                reciprocal: values.twoWay,
              };
              upsertMutation.mutate(payload);
            }}
            saving={upsertMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </Stack>
  );
}

