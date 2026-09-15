import { EditOutlined, Visibility } from "@mui/icons-material";
import { Box, Button, Dialog, IconButton, Modal, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import { IFormulationData } from "./itemForm";
import { useState } from "react";
import FormulationToPrint from "./formulationToPrint";
import FormulationForm from "./formulation/formulationForm";
import { useQueryClient } from "@tanstack/react-query";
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
  const queryClient = useQueryClient();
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
    </>
  )
}