import { Box, Button, CircularProgress, Dialog, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material"
import { useEffect, useState } from "react"
import CloseIcon from '@mui/icons-material/Close'
import FormulationForm from "./formulationForm"
import { IFormulationData } from "../itemForm"
import { useParams } from "react-router-dom"
import { useMutation, useQuery } from "@tanstack/react-query"
import deleteFormulation from "../../../api/menu/deleteFormulation"
import EditIcon from '@mui/icons-material/Edit'
import getConfiguration from "../../../api/common/getConfigurationSetting"
import { FadingBalls } from "react-cssfx-loading"
interface FormulationListProps {
  formulationData: IFormulationData[],
  setFormulationData: React.Dispatch<React.SetStateAction<IFormulationData[]>>,
  gslType?: string,
  ArticleName?: string,
}
export default function FormulationList(props: FormulationListProps) {
  const { formulationData, setFormulationData, gslType, ArticleName } = props
  const [openFormulationForm, setOpenFormulationForm] = useState(false)
  const [formulationToUpdate, setFormulationToUpdate] = useState<IFormulationData | undefined>();
  const [formulationFormMode, setFormulationFormMode] = useState<'CREATE' | 'EDIT'>('CREATE')
  const [enableCategoryAndParentItem, setEnableCategoryAndParentItem] = useState(false)
  const { code: ArticleCode } = useParams()
  const handleFormulationDataChange = (data: IFormulationData) => {
    setFormulationData([...formulationData, data])
  }
  const removeFormulationMutation = useMutation({
    mutationFn: deleteFormulation,
    mutationKey: ['remove_formulation'],
    onSuccess: (data) => {
      console.log(data)
    }
  })
  const handleRemoveFormulationData = async (id: string) => {
    if (ArticleCode) {
      await removeFormulationMutation.mutateAsync(id);
      setFormulationData(formulationData.filter((sc: any) => sc.id !== id))
      return;
    }
    setFormulationData(formulationData.filter((sc: any) => sc.id !== id))
  }
  const handleFormulationRowClick = (e: React.MouseEvent<HTMLTableRowElement>, dataToUpdate: IFormulationData) => {
    if (e.detail === 1) {
      return;
    }
    setFormulationFormMode('EDIT')
    setOpenFormulationForm(true)
    setFormulationToUpdate(dataToUpdate)
  }
  const updateFormulationData = (data: IFormulationData) => {
    const { id } = data
    const indexToUpdate = formulationData?.findIndex((fData) => fData?.id === id)
    const formulationStateCopy = [...formulationData]
    if (indexToUpdate !== -1) {
      formulationStateCopy?.splice(indexToUpdate, 1, data)
    }
    setFormulationData(formulationStateCopy)
  }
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
    <Stack
      spacing={1}
    >
      {
        formulationSettingLoading ? (
          <Box sx={{ alignSelf: 'center' }}>
            <FadingBalls color="black" />
          </Box>
        )
          :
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
                            Parent Item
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
                          onClick={(e) => handleFormulationRowClick(e, data)}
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
                                  data?.parentItem?.ArticleName
                                }
                              </TableCell>
                            )
                          }
                          <TableCell>
                            {
                              removeFormulationMutation.isPending ? (
                                <CircularProgress />
                              ) :
                                (
                                  <>
                                    <IconButton
                                      size='small'
                                      onClick={(e) => {
                                        e.stopPropagation()
                                        setFormulationFormMode('EDIT')
                                        setOpenFormulationForm(true)
                                        setFormulationToUpdate(data)
                                      }}
                                    >
                                      <EditIcon fontSize='small' color='primary' />
                                    </IconButton>
                                    <IconButton
                                      size='small'
                                      onClick={() => {
                                        handleRemoveFormulationData(data?.id)
                                      }}
                                      disabled={removeFormulationMutation.isPending}
                                    >
                                      <CloseIcon
                                        fontSize='small'
                                        color='error'
                                      />
                                    </IconButton>
                                  </>
                                )
                            }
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
                  setOpenFormulationForm(true)
                  setFormulationToUpdate(undefined)
                  setFormulationFormMode('CREATE')
                }}
              >
                New Formula
              </Button>
              <Dialog
                open={openFormulationForm}
                onClose={() => setOpenFormulationForm(false)}
                fullScreen
              >
                <FormulationForm
                  onClose={() => setOpenFormulationForm(false)}
                  onSave={formulationFormMode === 'CREATE' ? handleFormulationDataChange : updateFormulationData}
                  mode={formulationFormMode}
                  formulationToUpdate={formulationToUpdate}
                  ArticleCode={ArticleCode}
                  enableCategoryAndParentItem={enableCategoryAndParentItem}
                  gslType={gslType}
                  ArticleName={ArticleName}
                />
              </Dialog>
            </>
          )
      }
    </Stack>
  )
}