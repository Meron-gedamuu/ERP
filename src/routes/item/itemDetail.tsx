import { Box, Button, Divider, Grid, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography, useTheme } from "@mui/material";
import useReactRouterQuery from "../../Utils/hooks/useQuery";
import { useQuery } from "@tanstack/react-query";
import getItemDetail from "../../api/Warehouse/item/getItemDetail";
import { FadingBalls } from "react-cssfx-loading";
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CloseIcon from '@mui/icons-material/Close'
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import React from "react";
import ImageUploader from "./imageUploader";
import { styled } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
import { useNavigate } from "react-router-dom";
import RecentTransaction from "./itemRecentTransaction";
import getStores from "../../api/Warehouse/store/getStores";
import { BranchContext } from "../../components/context/branchContext";
import getStockBalanceReport from "../../api/report/stock report/getStockBalanceReport";
import dayjs from "dayjs";
import utc from 'dayjs/plugin/utc'
import Value from "./price";
import PriceProvider from "./price/priceContext";
import ProductFormulation from "./productFormulation";
import { randomId } from "@mui/x-data-grid-generator";
import Substitutes from "./substitutes";
import ItemLocation from "./location";
import ChangeHistoryPanel from "../../components/common/changeHistory/ChangeHistoryPanel";
dayjs.extend(utc)
const date = dayjs.utc()
export const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    color: theme.palette.common.black,
    padding: 7,
    // fontSize:'.8rem',
    borderRight: '1px solid #C6C6C6',
    borderLeft: '1px solid #C6C6C6',
    borderTop: '1px solid #C6C6C6',
    fontWeight: 'bold'
  },
  [`&.${tableCellClasses.body}`]: {
    fontSize: 13,
    borderRight: '1px solid #C6C6C6',
    borderLeft: '1px solid #C6C6C6',
  },

}));
export const StyledTableRow = styled(TableRow)(({ theme }) => ({

  '&:last-child td, &:last-child th': {
  },
}));
interface ItemDetailProps {
  handleClose: () => void,
  reference: number,
}
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`item-tabpanel-${index}`}
      aria-labelledby={`item-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pt: 3, pl: 1, }}>
          {children}
        </Box>
      )}
    </div>
  );
}
function a11yProps(index: number) {
  return {
    id: `item-tab-${index}`,
    'aria-controls': `item-tabpanel-${index}`,
  };
}
export interface ImageType {
  id: string,
  file: File | null,
  preview: string,
  key?: string
}
export default function ItemDetail(props: ItemDetailProps) {
  const { handleClose, reference } = props
  const access = JSON.parse(localStorage.getItem('access') as string)
  const hasItemValueAccess = access?.find((acc: any) => acc.description === 'Item Price Tab')
  const canUpdateItem = access?.find((acc: any) => acc.description === 'Update Item')
  const canUpdateProduct = access?.find((acc: any) => acc.description === 'Update Product')
  const canUpdateProperty = access?.find((acc: any) => acc.description === 'Update Property')
  const theme = useTheme();
  const { mediumScreen } = useSmallScreen();
  const navigate = useNavigate();
  const query = useReactRouterQuery()
  const itemCode = query.get('selectedItem')!
  const { data: ItemDetail, isLoading } = useQuery({
    queryKey: ['item_detail', itemCode],
    queryFn: () => getItemDetail(itemCode, activeBranch),
    enabled: Boolean(itemCode)
  })
  const [value, setValue] = React.useState(0);
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };
  const { activeBranch } = React.useContext(BranchContext)
  const { data: stores } = useQuery({
    queryKey: ['store', activeBranch],
    // queryFn:()=>getStores(userDetail?.organizationunitdefinition?.map((orgDef:any)=>orgDef?.code).join(',')),
    queryFn: () => getStores(activeBranch),
  })
  const { data: stockBalances, isFetching: stockBalancesLoading } = useQuery({
    queryKey: ['stock_locations', stores],
    queryFn: () => getStockBalanceReport({
      store: stores?.map((s: any) => s?.code)?.join(',') as string,
      article: itemCode,
      date: date.format('YYYY-MM-DD'),
      includeValue: false,
    }),
    enabled: Boolean(stores)
  })
  const [selectedImages, setSelectedImages] = React.useState<ImageType[]>([]);
  const [activeImage, setActiveImage] = React.useState<ImageType | null>(null)
  const openImages = (acceptedImages: File[]) => {
    const newFiles = acceptedImages.map((file) => {
      return {
        file,
        preview: URL.createObjectURL(file),
        id: randomId(),
      };
    });
    setSelectedImages((prevFiles) => [...prevFiles, ...newFiles]);
    setActiveImage(null)
  };
  // remove selected images
  const removeImage = (id: string) => {
    const updatedFiles = [...selectedImages];
    const index = updatedFiles.findIndex((file) => file.id === id);
    updatedFiles.splice(index, 1);
    setSelectedImages(updatedFiles);
  }
  React.useEffect(() => {
    if (Array.isArray(ItemDetail?.article_info?.attachment) && ItemDetail?.article_info?.attachment.length > 0) {
      setSelectedImages(ItemDetail?.article_info?.attachment.map((image: any) => {
        return {
          id: image?.code,
          file: null,
          preview: image?.url,
          key: image?.key
        }
      }))
    }
  }, [ItemDetail])
  return (
    <Box
      sx={{
        width: mediumScreen ? '100vw' : 800,
        minHeight: 'calc(100vh-56px)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#fff',
        p: 1,
        pl: 2
      }}
    >
      {
        isLoading ? (
          <Box sx={{ alignSelf: 'center' }}>
            <FadingBalls
              color='black'
            />
          </Box>
        ) :
          (
            <Stack
              spacing={1}
            >
              <Stack
                direction={'row'}
                alignItems={'center'}
                justifyContent={'space-between'}

              >
                <Stack
                  spacing={.5}
                >
                  <Typography variant="h6">
                    {
                      ItemDetail?.article_info?.name
                    }
                  </Typography>
                  <Typography>
                    {itemCode}
                  </Typography>
                </Stack>
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  spacing={1}
                >
                  {
                    (reference === 1 ? canUpdateItem : reference === 2 ? canUpdateProduct : canUpdateProperty) && (
                      <Tooltip
                        title="Edit"
                      >
                        <IconButton
                          size="small"
                          onClick={() => {
                            navigate(reference === 1 ? `/items/editItem/${encodeURIComponent(itemCode)}` : reference === 2 ? `/products/editProduct/${encodeURIComponent(itemCode)}` : `/properties/editProperty/${encodeURIComponent(itemCode)}`)
                          }}
                        >
                          <EditOutlinedIcon
                          />
                        </IconButton>
                      </Tooltip>
                    )
                  }
                  <Divider orientation="vertical" flexItem />
                  <Button
                    size="small"
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      background: 'white'
                    }}
                    color="inherit"
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        flexGrow: 1,
                      }}

                    >
                      More
                    </Typography>
                    <ArrowDropDownOutlinedIcon fontSize="small" />
                  </Button>
                  <Divider orientation="vertical" flexItem />
                  <IconButton
                    size="small"
                    onClick={handleClose}
                  >
                    <CloseIcon
                    />
                  </IconButton>
                </Stack>
              </Stack>
              <Box sx={{ width: '100%' }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Tabs
                    value={value}
                    onChange={handleChange}
                    aria-label="item-detail-tabs"
                    variant="scrollable"
                    scrollButtons="auto"
                  >
                    <Tab label="Overview" {...a11yProps(0)} />
                    <Tab disabled={!hasItemValueAccess} label="Value" {...a11yProps(1)} />
                    <Tab label="Recent Transactions" {...a11yProps(2)} />
                    <Tab label="Formulation" {...a11yProps(3)} />
                    <Tab label="Substitutes" {...a11yProps(4)} />
                    <Tab label="Location" {...a11yProps(5)} />
                    <Tab label="History" {...a11yProps(6)} />
                  </Tabs>
                </Box>
                <CustomTabPanel value={value} index={0}>
                  <Stack
                    spacing={1}
                    sx={{
                      mx: 1
                    }}
                  >
                    <Grid
                      container
                      spacing={2}
                    >
                      <Grid
                        item
                        xs={12}
                        sm={5}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                          }}
                        >
                          <Typography>
                            Basic Information
                          </Typography>
                          <Box>
                            <Grid
                              container
                              spacing={1}
                              sx={{ mb: 1.5 }}
                            >
                              <Grid
                                item
                                xs={12}
                                sm={4}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: '#6F757C',
                                  }}
                                >
                                  Default Unit
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                xs={12}
                                sm={8}
                              >
                                <Typography
                                  variant="body2"
                                >
                                  {
                                    ItemDetail?.article_info?.description
                                  }
                                </Typography>
                              </Grid>
                            </Grid>
                            <Grid
                              container
                              spacing={1}
                              sx={{ mb: 1.5, }}
                            >
                              <Grid
                                item
                                xs={12}
                                sm={4}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: '#6F757C',
                                  }}
                                >
                                  Category
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                xs={12}
                                sm={8}
                              >
                                <Typography
                                  variant="body2"
                                >
                                  {
                                    ItemDetail?.article_info?.prefdescription
                                  }
                                </Typography>
                              </Grid>
                            </Grid>
                            <Grid
                              container
                              spacing={1}
                              sx={{ mb: 1.5, }}
                            >
                              <Grid
                                item
                                xs={12}
                                sm={4}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: '#6F757C',
                                  }}
                                >
                                  State
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                xs={12}
                                sm={8}
                              >
                                <Typography
                                  variant="body2"
                                >
                                  Active,Salable
                                </Typography>
                              </Grid>
                            </Grid>
                            <Grid
                              container
                              spacing={1}
                              sx={{ mb: 1.5, }}
                            >
                              <Grid
                                item
                                xs={12}
                                sm={4}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: '#6F757C',
                                  }}
                                >
                                  Tax
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                xs={12}
                                sm={8}
                              >
                                <Typography
                                  variant="body2"
                                >
                                  {
                                    ItemDetail?.article_info?.taxDescription
                                  }
                                </Typography>
                              </Grid>
                            </Grid>
                            <Grid
                              container
                              spacing={1}
                              sx={{ mb: 1.5, }}
                            >
                              <Grid
                                item
                                xs={12}
                                sm={4}
                              >
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: '#6F757C',
                                  }}
                                >

                                  Default Price
                                </Typography>
                              </Grid>
                              <Grid
                                item
                                xs={12}
                                sm={8}
                              >
                                <Typography
                                  variant="body2"
                                >
                                  {
                                    (Array.isArray(ItemDetail?.value) && ItemDetail?.value?.length > 0) ? ItemDetail?.value?.at(0)?.priceValue : '-'
                                  }
                                </Typography>
                              </Grid>
                            </Grid>
                          </Box>
                          {
                            (
                              ItemDetail?.physical_dimension?.weight ||
                              ItemDetail?.physical_dimension?.height ||
                              ItemDetail?.physical_dimension?.width ||
                              ItemDetail?.physical_dimension?.length ||
                              ItemDetail?.physical_dimension?.area ||
                              ItemDetail?.physical_dimension?.unitPrice ||
                              ItemDetail?.physical_dimension?.unit_price
                            ) && (
                              <>
                                <Typography>
                                  Physical Dimension
                                </Typography>
                                <Box>
                                  <Grid
                                    container
                                    spacing={1}
                                    sx={{ mb: 1.5 }}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: '#6F757C',
                                        }}
                                      >
                                        Weight
                                      </Typography>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={8}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {
                                          ItemDetail?.physical_dimension?.weight
                                        }
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                  <Grid
                                    container
                                    spacing={1}
                                    sx={{ mb: 1.5 }}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: '#6F757C',
                                        }}
                                      >
                                        Height
                                      </Typography>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={8}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {
                                          ItemDetail?.physical_dimension?.height
                                        }
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                  <Grid
                                    container
                                    spacing={1}
                                    sx={{ mb: 1.5 }}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: '#6F757C',
                                        }}
                                      >
                                        Width
                                      </Typography>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={8}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {
                                          ItemDetail?.physical_dimension?.width
                                        }
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                  <Grid
                                    container
                                    spacing={1}
                                    sx={{ mb: 1.5 }}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: '#6F757C',
                                        }}
                                      >
                                        Length
                                      </Typography>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={8}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {
                                          ItemDetail?.physical_dimension?.length
                                        }
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                  <Grid
                                    container
                                    spacing={1}
                                    sx={{ mb: 1.5 }}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: '#6F757C',
                                        }}
                                      >
                                        Area
                                      </Typography>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={8}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {
                                          ItemDetail?.physical_dimension?.area
                                        }
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                  <Grid
                                    container
                                    spacing={1}
                                    sx={{ mb: 1.5 }}
                                  >
                                    <Grid
                                      item
                                      xs={12}
                                      sm={4}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: '#6F757C',
                                        }}
                                      >
                                        Unit Price (per m²)
                                      </Typography>
                                    </Grid>
                                    <Grid
                                      item
                                      xs={12}
                                      sm={8}
                                    >
                                      <Typography
                                        variant="body2"
                                      >
                                        {
                                          ItemDetail?.physical_dimension?.unitPrice ?? ItemDetail?.physical_dimension?.unit_price
                                        }
                                      </Typography>
                                    </Grid>
                                  </Grid>
                                </Box>
                              </>
                            )
                          }
                        </Box>
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={3}
                      >

                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={4}
                      >
                        <Stack
                          spacing={4}
                        >
                          <ImageUploader
                            selectedImages={selectedImages}
                            openImages={openImages}
                            activeImage={activeImage}
                            setActiveImage={setActiveImage}
                            removeImage={removeImage}
                            itemCode={itemCode}
                          />
                        </Stack>
                      </Grid>
                    </Grid>
                    <Grid
                      container
                      spacing={1}
                    >
                      <Grid
                        item
                        xs={12}
                        sm={8}
                      >
                        {
                          stockBalancesLoading ? (
                            <FadingBalls
                              color="black"
                            />
                          )
                            : (
                              <Stack
                                spacing={1}
                              >
                                <Typography>
                                  Stock Locations
                                </Typography>
                                <TableContainer>
                                  <Table
                                    size="small"
                                  >
                                    <TableHead>
                                      <StyledTableRow>
                                        <StyledTableCell>
                                          Warehouse
                                        </StyledTableCell>
                                        <StyledTableCell>
                                          Opening Stock
                                        </StyledTableCell>
                                        <StyledTableCell>
                                          Stock on Hand
                                        </StyledTableCell>
                                      </StyledTableRow>
                                    </TableHead>
                                    <TableBody>
                                      {
                                        stockBalances?.at(0)?.storeInfo?.map((balance: any) => (
                                          <StyledTableRow key={balance?.store}>
                                            <StyledTableCell>
                                              {
                                                balance?.storeName
                                              }
                                            </StyledTableCell>
                                            <StyledTableCell>
                                              -
                                            </StyledTableCell>
                                            <StyledTableCell>
                                              {
                                                balance?.balance
                                              }
                                            </StyledTableCell>
                                          </StyledTableRow>

                                        ))
                                      }
                                    </TableBody>
                                  </Table>
                                </TableContainer>
                              </Stack>
                            )
                        }
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={4}
                      >

                      </Grid>
                    </Grid>
                  </Stack>
                </CustomTabPanel>
                <CustomTabPanel value={value} index={1}>
                  <PriceProvider>
                    <Value
                      providedPriceValues={ItemDetail?.value?.filter((value: any) => !value?.isDefault)}
                      providedFormulation={ItemDetail?.formulation}
                      providedConversionData={ItemDetail?.conversion_definition}
                      providedRelation={ItemDetail?.relation}
                    />
                  </PriceProvider>
                </CustomTabPanel>
                <CustomTabPanel value={value} index={2}>
                  <RecentTransaction />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={3}>
                  <ProductFormulation
                    formulationData={
                      ItemDetail?.formulation?.map((formula: any) => ({
                        id: formula?.formulationCode,
                        description: formula?.formulationDescription,
                        totalCost: formula?.prodctCost,
                        portion: formula?.portion || 1,
                        category: { code: formula?.categoryCode, description: formula?.categoryDescription },
                        parentItem: { ArticleCode: formula?.parentItemCode, ArticleName: formula?.parentItemDescription },
                        rawMaterials: formula?.items?.map((rawMaterial: any) => (
                          {
                            id: rawMaterial?.article,
                            itemCode: rawMaterial?.article,
                            itemName: rawMaterial?.articleName,
                            qty: rawMaterial?.quantity,
                            unitCost: rawMaterial?.unitCost,
                            totalCost: rawMaterial?.unitCost * rawMaterial?.quantity,
                            formulationCode: rawMaterial?.code,
                            uomCode: rawMaterial?.uom,
                            uomDesc: rawMaterial?.uomDescription || '',
                          }
                        ))
                      }))
                    }
                    productName={ItemDetail?.article_info?.name}
                    articleCode={ItemDetail?.article_info?.code}
                    gslType={String(reference)}
                  />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={4}>
                  <Substitutes
                    substitutes={ItemDetail?.replacement ?? []}
                  />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={5}>
                  <ItemLocation gslType={reference} />
                </CustomTabPanel>
                <CustomTabPanel value={value} index={6}>
                  <ChangeHistoryPanel
                    scope="article"
                    code={itemCode}
                    showTabs
                    enabled={value === 6 && Boolean(itemCode)}
                    emptyMessage="No change details found for this item."
                  />
                </CustomTabPanel>
              </Box>
            </Stack>
          )
      }
    </Box>
  )
}