import { Check, EditOutlined, Visibility } from "@mui/icons-material";
import { Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Modal, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import { IFormulationData } from "./itemForm";
import { useState } from "react";
import FormulationToPrint from "./formulationToPrint";
import FormulationForm from "./formulation/formulationForm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import setDefaultFormulation from "../../api/menu/setDefaultFormulation";
interface IProductFormulation {
  formulationData?: IFormulationData[],
  productName: string,
  articleCode: string
}
export default function ProductFormulation(props: IProductFormulation) {
  const { formulationData, productName, articleCode } = props
  const [formulationToPrint, setFormulationToPrint] = useState<IFormulationData | null>(null);
  const [openPrintModal, setOpenPrintModal] = useState(false);
  const [openFormulationFormModal, setOpenFormulationFormModal] = useState(false);
  const [formulationToUpdate, setFormulationToUpdate] = useState<IFormulationData | undefined>();
  const [formulationFormMode, setFormulationFormMode] = useState<'CREATE' | 'EDIT'>('CREATE');
  const [pendingDefaultTarget, setPendingDefaultTarget] = useState<IFormulationData | null>(null);
  const queryClient = useQueryClient();

  const getPlantIdentity = (item: IFormulationData): { type: 'id' | 'name' | 'none'; value: string } => {
    const id = item?.plant?.id;
    if (id != null && String(id).trim() !== '') {
      return { type: 'id', value: String(id).trim() };
    }
    const name = item?.plant?.name;
    if (name && String(name).trim() !== '') {
      return { type: 'name', value: String(name).trim().toLowerCase() };
    }
    return { type: 'none', value: '' };
  };

  const isSamePlant = (a: IFormulationData, b: IFormulationData): boolean => {
    const plantA = getPlantIdentity(a);
    const plantB = getPlantIdentity(b);
    if (plantA.type === 'none' && plantB.type === 'none') return true;
    if (plantA.type === 'none' || plantB.type === 'none') return false;
    if (plantA.type === 'id' && plantB.type === 'id') {
      return plantA.value === plantB.value;
    }
    const nameA = a?.plant?.name ? String(a.plant.name).trim().toLowerCase() : '';
    const nameB = b?.plant?.name ? String(b.plant.name).trim().toLowerCase() : '';
    return Boolean(nameA && nameB && nameA === nameB);
  };

  const setDefaultMutation = useMutation({
    mutationKey: ['set_default_formulation'],
    mutationFn: setDefaultFormulation,
    onSuccess: () => {
      toast.success('Default formulation updated');
      setPendingDefaultTarget(null);
      queryClient.invalidateQueries({ queryKey: ['item_detail', articleCode] });
    },
    onError: (err: Error) => {
      toast.error(err?.message || 'Failed to update default formulation');
      setPendingDefaultTarget(null);
    },
  });

  const handleDefaultCheckboxChange = (row: IFormulationData) => {
    if (setDefaultMutation.isPending || !row?.id) return;
    const nextIsDefault = !Boolean(row.isDefault);

    if (nextIsDefault) {
      const existingDefault = formulationData?.find(
        (f) => String(f?.id) !== String(row.id) && Boolean(f?.isDefault) && isSamePlant(f, row)
      );
      if (existingDefault) {
        setPendingDefaultTarget(row);
        return;
      }
    }

    setDefaultMutation.mutate({
      code: row.id,
      isDefault: nextIsDefault,
    });
  };

  const handleConfirmChangeDefault = () => {
    if (!pendingDefaultTarget?.id || setDefaultMutation.isPending) return;
    setDefaultMutation.mutate({
      code: pendingDefaultTarget.id,
      isDefault: true,
    });
  };
  const handleFormulationFormClose = () => {
    setOpenFormulationFormModal(false)
    setFormulationToUpdate(undefined)
  }
  const handleFormulationUpdateClick = (dataToUpdate: IFormulationData) => {
    setFormulationFormMode('EDIT')
    setFormulationToUpdate(dataToUpdate)
    setOpenFormulationFormModal(true)
  }
  const handleCreateFormulationClick = () => {
    setFormulationFormMode('CREATE')
    setFormulationToUpdate(undefined)
    setOpenFormulationFormModal(true)
  }
  return (
    <>
      <Stack
        spacing={1}
      >
        <Button
          size='small'
          sx={{
            alignSelf: 'flex-end'
          }}
          onClick={handleCreateFormulationClick}
        >
          New Formula
        </Button>
        <TableContainer>
          <Table
            size='small'
          >
            <TableHead>
              <TableRow>
                <TableCell>
                  #
                </TableCell>
                <TableCell>
                  Description
                </TableCell>
                <TableCell>
                  Total Cost
                </TableCell>
                <TableCell>
                  Plant
                </TableCell>
                <TableCell align="center">
                  Default
                </TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {
                formulationData?.map((data, index: number) => (
                  <TableRow
                    key={data?.id}
                  >
                    <TableCell>
                      {
                        index + 1
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.description
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.totalCost
                      }
                    </TableCell>
                    <TableCell>
                      {
                        data?.plant?.name || '-'
                      }
                    </TableCell>
                    <TableCell align="center">
                      <Checkbox
                        size="small"
                        color="success"
                        checked={Boolean(data?.isDefault)}
                        checkedIcon={<Check color="success" fontSize="small" sx={{ color: "success.main" }} />}
                        disabled={setDefaultMutation.isPending}
                        onChange={() => handleDefaultCheckboxChange(data)}
                        sx={{
                          "&.Mui-checked": {
                            color: "success.main",
                          },
                        }}
                        inputProps={{ 'aria-label': `default formulation for ${data?.description || data?.id}` }}
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title="View formulation detail">
                        <IconButton
                          size='small'
                          onClick={() => {
                            setFormulationToPrint(data)
                            setOpenPrintModal(true)
                          }}
                        >
                          <Visibility
                            fontSize='small'
                          />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Update formulation">
                        <IconButton
                          size='small'
                          onClick={() => handleFormulationUpdateClick(data)}
                        >
                          <EditOutlined
                            fontSize='small'
                          />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
      </Stack>
      {
        formulationToPrint && (
          <Modal
            open={openPrintModal}
          >
            <Box
              sx={{
                position: 'absolute',
                left: 100,
                width: '85%',
                bgcolor: 'background.paper',
                p: 2,
                pl: 3,
                pr: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                overflowY: 'auto',
                height: '100vh',
              }}
            >
              <FormulationToPrint
                items={formulationToPrint?.rawMaterials}
                productName={productName}
                plantName={formulationToPrint?.plant?.name}
                mixTime={formulationToPrint.mixTime ? String(formulationToPrint?.mixTime) : 'N/A'}
                onClose={() => setOpenPrintModal(false)}
              />
            </Box>
          </Modal>
        )
      }
      <Dialog
        open={openFormulationFormModal}
        onClose={handleFormulationFormClose}
        fullScreen
      >
        <FormulationForm
          key={formulationFormMode === 'EDIT' ? formulationToUpdate?.id ?? 'edit' : 'create'}
          onClose={handleFormulationFormClose}
          onSave={() => {
            handleFormulationFormClose();
            queryClient.invalidateQueries({ queryKey: ['item_detail', articleCode] })
          }}
          mode={formulationFormMode}
          formulationToUpdate={formulationToUpdate}
          ArticleCode={articleCode}
        />
      </Dialog>
      <Dialog
        open={Boolean(pendingDefaultTarget)}
        onClose={() => !setDefaultMutation.isPending && setPendingDefaultTarget(null)}
        sx={{ zIndex: (theme) => theme.zIndex.modal + 100 }}
      >
        <DialogTitle>Change Default Formulation</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to change the default formulation for{' '}
            {pendingDefaultTarget?.plant?.name ? `plant "${pendingDefaultTarget.plant.name}"` : 'this plant'}?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setPendingDefaultTarget(null)}
            disabled={setDefaultMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmChangeDefault}
            disabled={setDefaultMutation.isPending}
          >
            {setDefaultMutation.isPending ? 'Updating...' : 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}