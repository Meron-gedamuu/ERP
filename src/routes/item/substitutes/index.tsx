import { useContext, useState } from "react";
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
import addItemSubstitute from "../../../api/Warehouse/item/addItemSubstitute";
import deleteItemSubstitute from "../../../api/Warehouse/item/deleteItemSubstitute";
import { PaperComponent } from "../../v/documentPrepareForm";
import toast from "react-hot-toast";
import SubstituteForm from "./substitutionForm";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
export interface SubstituteRow {
  code: string,
  name: string,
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
interface SubstitutesProps {
  substitutes: SubstituteRow[]
}
export default function Substitutes(props: SubstitutesProps) {
  const { substitutes } = props
  const [subs, setSubs] = useState(substitutes)
  const query = useReactRouterQuery();
  const itemCode = query.get("selectedItem");
  const queryClient = useQueryClient();
  const { activeBranch } = useContext(BranchContext);
  const { smallScreen } = useSmallScreen();
  const [openForm, setOpenForm] = useState(false);
  const [mode, setMode] = useState<"CREATE" | "EDIT">("CREATE");
  const [rowToEdit, setRowToEdit] = useState<SubstituteRow | null>(null);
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
      // if (mode === "EDIT" && payload.id) {
      //   const [firstSubstitute] = payload.substitutes;
      //   return updateItemSubstitute(payload.id, {
      //     article: payload.article,
      //     substitute: firstSubstitute,
      //     remark: payload.remark,
      //     reciprocal: payload.reciprocal,
      //   });
      // }
      return addItemSubstitute({
        item: payload.article,
        replacement: payload.substitutes,
        remark: payload.remark,
        reciprocal: payload.reciprocal,
      });
    },
    onSuccess: () => {
      toast.success("Substitute saved");
      queryClient.invalidateQueries({
        queryKey: ["item_detail", itemCode],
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
    mutationFn: (id: string) => deleteItemSubstitute({
      item: itemCode as string,
      replacement: id
    }),
    onSuccess: (data, variables, context) => {
      toast.success("Substitute removed");
      queryClient.invalidateQueries({
        queryKey: ["item_detail", itemCode],
      });
      setSubs((prev) => prev.filter((sub) => sub.code !== variables));
    },
    onError: (err) => {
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
    if (!row?.code) return;
    if (!window.confirm("Delete this substitute?")) return;
    deleteMutation.mutate(row.code);
  };
  return (
    <Stack spacing={1}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        {/* <Typography variant="subtitle1">Substitutes</Typography>s */}
        <div />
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
        <>
          {
            !subs.length ? (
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
                        <TableCell>Code</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {
                        subs.map((row, idx) => (
                          <TableRow key={row.code || idx}>
                            <TableCell width={60}>{idx + 1}</TableCell>
                            <TableCell>
                              <Typography variant="body2">{row.code}</Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2" color="text.secondary">
                                {row.name || "-"}
                              </Typography>
                            </TableCell>
                            <TableCell width={120}>
                              {/* <Tooltip title="Edit">
                                    <IconButton size="small" onClick={() => handleEdit(row)}>
                                      <EditIcon fontSize="small" color="primary" />
                                    </IconButton>
                                  </Tooltip> */}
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
                id: rowToEdit?.code,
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

