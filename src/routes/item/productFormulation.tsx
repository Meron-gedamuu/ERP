import { EditOutlined, Visibility } from "@mui/icons-material";
import { Box, Dialog, IconButton, Modal, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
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
  const queryClient = useQueryClient();
  const handleFormulationUpdateClick = (dataToUpdate: IFormulationData) => {
    setOpenFormulationFormModal(true)
    setFormulationToUpdate(dataToUpdate)
  }
  return (
    <>
      <Stack>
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
                  Portion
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
                        data?.portion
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
                onClose={() => setOpenPrintModal(false)}
              />
            </Box>
          </Modal>
        )
      }
      {
        formulationToUpdate && (
          <Dialog
            open={openFormulationFormModal}
            onClose={() => setOpenFormulationFormModal(false)}
            fullScreen
          >
            <FormulationForm
              onClose={() => setOpenFormulationFormModal(false)}
              onSave={() => {
                setOpenFormulationFormModal(false);
                queryClient.invalidateQueries({ queryKey: ['item_detail', articleCode] })
              }}
              mode={'EDIT'}
              formulationToUpdate={formulationToUpdate}
              ArticleCode={articleCode}
            />
          </Dialog>
        )
      }
    </>
  )
}