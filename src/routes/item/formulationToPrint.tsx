import { Box, Divider, Grid, IconButton, Stack, Table, TableBody, TableContainer, TableHead, Typography } from "@mui/material"
import { useContext, useRef } from "react"
import { BranchContext } from "../../components/context/branchContext"
import { useQuery } from "@tanstack/react-query"
import getBranchAddressDetail from "../../api/common/getBranchAddressDetail"
import { IRawMaterialsRow } from "./formulation/formulationForm"
import { StyledTableCell, StyledTableRow } from "./itemDetail"
import { useReactToPrint } from "react-to-print"
import { Close, Print } from "@mui/icons-material"
interface FormulationToPrintProps {
  items: IRawMaterialsRow[]
  productName: string
  onClose: () => void
  categoryDescription?: string
  parentItemDescription?: string
  parentItemLabel?: string
  totalCost?: number
}
const FormulationToPrint = (props: FormulationToPrintProps) => {
  const {
    items,
    productName,
    onClose,
    categoryDescription,
    parentItemDescription,
    parentItemLabel = 'Parent Item',
    totalCost,
  } = props
  const { activeBranch, companyDetail } = useContext(BranchContext)
  const { data: address_info } = useQuery({
    queryKey: ['addressInfo', activeBranch],
    queryFn: () => getBranchAddressDetail(activeBranch),
    enabled: !!activeBranch,
  })
  const printRef = useRef(null);
  const handlePrinting = useReactToPrint({
    content: () => printRef.current,
    copyStyles: true,

  })
  return (
    <Stack spacing={1}>
      <Stack
        direction={'row'}
        alignItems={'center'}
        alignSelf={'flex-end'}
        spacing={1}
      >
        <IconButton
          onClick={() => handlePrinting()}
        >
          <Print />
        </IconButton>
        <Divider orientation="vertical" flexItem />
        <IconButton
          onClick={onClose}
        >
          <Close color="error" />
        </IconButton>
      </Stack>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          px: 1,
          gap: 2,
          minHeight: '100vh',
        }}
        ref={printRef}
      >
        <img
          src="/documentLogo.png"
          height={60}
          style={{
            objectFit: 'contain',
            alignSelf: 'center'
          }}
        />
        <Divider />
        <Grid
          container
          alignItems={'flex-end'}
          columnSpacing={1}
        >
          <Grid
            item
            xs={12}
            sm={4}
          >
            <Stack>
              <Typography
                fontWeight={'bold'}
              >
                {companyDetail?.name}

              </Typography>
              <Typography variant='body2'>
                {
                  `Tin : ${companyDetail?.TIN}`
                }
              </Typography>
              <Typography variant='body2'>
                {
                  `Address : ${companyDetail?.cityAddress || 'Addis Abbaba Ethiopia'}`
                }

              </Typography>
            </Stack>
          </Grid>
          <Grid
            item
            xs={12}
            sm={8}
          >
            <Grid
              container
              spacing={.5}
              columnSpacing={3}
            >
              {
                address_info?.map((addressInfo: any) => (
                  <Grid
                    item
                    xs={12}
                    sm={6}
                  >
                    <Typography
                      variant='body2'
                    >
                      {`${addressInfo?.description} : ${addressInfo?.value}`}
                    </Typography>
                  </Grid>
                ))
              }
            </Grid>
          </Grid>
        </Grid>
        <Divider
          sx={{
            "&::before, &::after": {
              border: "solid black",
              borderWidth: 'thin'
            },
          }}
        >
          <Typography
            variant='h6'
            sx={{
              p: .5,
            }}
          >
            Product Formulation
          </Typography>
        </Divider>
        <Stack
          spacing={1}
          sx={{
            px: 2
          }}
        >
          <Stack
            direction={'row'}
            flexWrap={'wrap'}
            justifyContent={'space-between'}
            gap={2}
          >
            <Typography fontWeight={'bold'}>
              {
                `Product : ${productName}`
              }
            </Typography>
            {
              categoryDescription && (
                <Typography fontWeight={'bold'}>
                  {
                    `Category : ${categoryDescription}`
                  }
                </Typography>
              )
            }
            {
              parentItemDescription && (
                <Typography fontWeight={'bold'}>
                  {
                    `${parentItemLabel} : ${parentItemDescription}`
                  }
                </Typography>
              )
            }
            {
              Boolean(totalCost) && (
                <Typography fontWeight={'bold'}>
                  {
                    `Total Cost : ${totalCost}`
                  }
                </Typography>
              )
            }
          </Stack>
          <Typography fontWeight={'bold'}>
            Raw Materials :
          </Typography>
          <TableContainer>
            <Table size='small'>
              <TableHead>
                <StyledTableRow>
                  <StyledTableCell>
                    Item
                  </StyledTableCell>
                  <StyledTableCell>
                    Qty
                  </StyledTableCell>
                  <StyledTableCell>
                    Uom
                  </StyledTableCell>
                  <StyledTableCell>
                    Unit Cost
                  </StyledTableCell>
                  <StyledTableCell>
                    Total Cost
                  </StyledTableCell>
                </StyledTableRow>
              </TableHead>
              <TableBody>
                {
                  items?.map((item, index: number) => (
                    <StyledTableRow
                      key={item?.itemCode}
                    >
                      <StyledTableCell>
                        {
                          item.itemName
                        }
                      </StyledTableCell>
                      <StyledTableCell>
                        {
                          item?.qty
                        }
                      </StyledTableCell>
                      <StyledTableCell>
                        {
                          item?.uomDesc
                        }
                      </StyledTableCell>
                      <StyledTableCell>
                        {
                          item?.unitCost
                        }
                      </StyledTableCell>
                      <StyledTableCell>
                        {
                          item?.totalCost
                        }
                      </StyledTableCell>
                    </StyledTableRow>
                  ))
                }
              </TableBody>
            </Table>
          </TableContainer>
        </Stack>
      </Box>
    </Stack>
  )
}
export default FormulationToPrint