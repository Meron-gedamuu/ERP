import { EditOutlined, Visibility } from "@mui/icons-material";
import { Box, Button, Dialog, IconButton, Modal, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import { IFormulationData } from "./itemForm";
import { useEffect, useState } from "react";
import FormulationToPrint from "./formulationToPrint";
import FormulationForm from "./formulation/formulationForm";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import getConfiguration from "../../api/common/getConfigurationSetting";
import { FadingBalls } from "react-cssfx-loading";
interface IProductFormulation {
  formulationData?: IFormulationData[],
  productName: string,
  articleCode: string
  gslType?: string
}
export default function ProductFormulation(props: IProductFormulation) {
  const { formulationData, productName, articleCode, gslType } = props
  const [formulationToPrint, setFormulationToPrint] = useState<IFormulationData | null>(null);
  const [openPrintModal, setOpenPrintModal] = useState(false);
  const [openFormulationFormModal, setOpenFormulationFormModal] = useState(false);
  const [formulationToUpdate, setFormulationToUpdate] = useState<IFormulationData | undefined>();
  const queryClient = useQueryClient();
  const handleFormulationUpdateClick = (dataToUpdate: IFormulationData) => {
    setOpenFormulationFormModal(true)
    setFormulationToUpdate(dataToUpdate)
  }
  const [enableCategoryAndParentItem, setEnableCategoryAndParentItem] = useState(false)
  const { data: formulatonSetting, isFetching: formulationSettingLoading } = useQuery({
    queryKey: ['formulation_setting', gslType],
    queryFn: () => getConfiguration({ reference: gslType as string, attribute: 'Enable Category And Parent Article On Formulation' }),
    enabled: Boolean(gslType)
  })
  useEffect(() => {
    if (Array.isArray(formulatonSetting) && formulatonSetting.length > 0) {
      const setting = formulatonSetting[0]
      if (setting) {
        setEnableCategoryAndParentItem(setting?.currentValue === 'True')
      }
    }
  }, [formulatonSetting])
  return (
    <>
      <Stack spacing={1}>
        {
          formulationSettingLoading ? (
            <Box sx={{ alignSelf: 'center' }}>
              <FadingBalls color="black" />
            </Box>
          ) :
            (
              <>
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
                        {
                          enableCategoryAndParentItem && (
                            <TableCell>
                              Category
                            </TableCell>
                          )
                        }
                        {
                          enableCategoryAndParentItem && (
                            <TableCell>
                              {
                                gslType === '3' ? 'Child Product' : 'Parent Item'
                              }
                            </TableCell>
                          )
                        }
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
                            {
                              enableCategoryAndParentItem && (
                                <TableCell>
                                  {
                                    data?.category?.description
                                  }
                                </TableCell>
                              )
                            }
                            {
                              enableCategoryAndParentItem && (
                                <TableCell>
                                  {
                                    data?.parentItem?.ArticleName || data?.parentItem?.ArticleCode
                                  }
                                </TableCell>
                              )
                            }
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
                <Button
                  size='small'
                  sx={{
                    alignSelf: 'flex-end'
                  }}
                  onClick={() => {
                    setFormulationToUpdate(undefined);
                    setOpenFormulationFormModal(true);
                  }}
                >
                  New Formulation
                </Button>
              </>
            )
        }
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
                categoryDescription={formulationToPrint?.category?.description}
                parentItemDescription={formulationToPrint?.parentItem?.ArticleName || formulationToPrint?.parentItem?.ArticleCode}
                parentItemLabel={gslType === '3' ? 'Child Product' : 'Parent Item'}
                totalCost={formulationToPrint?.totalCost}
                onClose={() => setOpenPrintModal(false)}
              />
            </Box>
          </Modal>
        )
      }
      {
        openFormulationFormModal && (
          <Dialog
            open={openFormulationFormModal}
            onClose={() => {
              setOpenFormulationFormModal(false);
              setFormulationToUpdate(undefined);
            }}
            fullScreen
          >
            <FormulationForm
              onClose={() => {
                setOpenFormulationFormModal(false);
                setFormulationToUpdate(undefined);
              }}
              onSave={() => {
                setOpenFormulationFormModal(false);
                setFormulationToUpdate(undefined);
                queryClient.invalidateQueries({ queryKey: ['item_detail', articleCode] })
              }}
              mode={formulationToUpdate ? 'EDIT' : 'CREATE'}
              formulationToUpdate={formulationToUpdate}
              ArticleCode={articleCode}
              enableCategoryAndParentItem={enableCategoryAndParentItem}
              gslType={gslType}
              ArticleName={productName}
            />
          </Dialog>
        )
      }
    </>
  )
}