import { Autocomplete, Box, createFilterOptions, Divider, useTheme, IconButton, Stack, Table, TableBody, TableContainer, TableHead, TextField, Tooltip, Typography, Button, Paper, Fade, TableRow, CircularProgress, Skeleton, InputAdornment } from "@mui/material";
import Close from '@mui/icons-material/Close'
import { StyledTableCell, StyledTableRow } from "../itemDetail";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import CloseIcon from '@mui/icons-material/Close'
import { TableTextField } from "../../v/documentPrepareForm";
import parse from "autosuggest-highlight/parse";
import match from "autosuggest-highlight/match";
import DoDisturbOnOutlinedIcon from '@mui/icons-material/DoDisturbOnOutlined';
import {
  randomId,
} from '@mui/x-data-grid-generator';
import { useMutation, useQuery } from "@tanstack/react-query";
import getItems from "../../../api/Warehouse/item/getItems";
import { BranchContext } from "../../../components/context/branchContext";
import AddIcon from '@mui/icons-material/Add'
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import { IFormulationData } from "../itemForm";
import updateFormulation from "../../../api/menu/updateFormulation";
import getLookups from "../../../api/common/getLookups";
import createFormulation from "../../../api/menu/createFormulation";
import getFormulation from "../../../api/menu/getFormulation";
import getCategories from "../../../api/Warehouse/category/getCategories";
import toast from "react-hot-toast";
export interface IRawMaterialsRow {
  id: string,
  itemCode: string,
  itemName: string,
  uomCode: string,
  uomDesc: string,
  qty: number,
  unitCost: number,
  totalCost: number,
  itemCategory: string,
  conversionUomCodes: string[],
  formulationCode?: string
}
interface IFormulationFormProps {
  onClose: () => void,
  onSave?: (data: IFormulationData) => void,
  mode: 'CREATE' | 'EDIT',
  formulationToUpdate: IFormulationData | undefined
  ArticleCode?: string,
  enableCategoryAndParentItem?: boolean,
  gslType?: string,
  ArticleName?: string,
}
export default function FormulationForm(props: IFormulationFormProps) {
  const { onClose, onSave, mode, formulationToUpdate, ArticleCode, enableCategoryAndParentItem, gslType, ArticleName } = props
  const initialRowState: IRawMaterialsRow = {
    id: randomId(),
    itemCode: '',
    itemCategory: '',
    itemName: '',
    uomDesc: '',
    uomCode: '',
    qty: 1,
    unitCost: 0,
    totalCost: 0,
    conversionUomCodes: [],
  }
  const [description, setDescription] = useState('')
  const [portion, setPortion] = useState('1')
  const [remark, setRemark] = useState('')
  const [rawMaterials, setRawMaterials] = useState<IRawMaterialsRow[]>([initialRowState])
  const [item, setItem] = useState<any>(null)
  const [itemInputValue, setItemInputValue] = useState('')
  const [product, setProduct] = useState<any>(null);
  const [productInputValue, setProductInputValue] = useState('');
  const [openProduct, setOpenProduct] = useState(false)
  const [openParentItem, setOpenParentItem] = useState(false)
  const onlyOneItemLeft = rawMaterials?.length === 1
  const { activeBranch } = useContext(BranchContext)
  const theme = useTheme();
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const emptyRowsExist = rawMaterials?.some((item) => !item?.itemCode) // check if there are empty rows in line item table
  const [openCategory, setOpenCategory] = useState(false)
  const [category, setCategory] = useState<any>(null)
  const [categoryInputValue, setCategoryInputValue] = useState('')
  const [parentItem, setParentItem] = useState<any>(null)
  const [parentItemInputValue, setParentItemInputValue] = useState('')
  const [providedTotalCost, setProvidedTotalCost] = useState('0')
  console.log('provided total cost', providedTotalCost)
  const { data: uoms, isLoading: uomsLoading } = useQuery({
    queryKey: ['units2'],
    queryFn: () => getLookups('Unit of Measurement', 'CoMP000000003'),
  })
  const { data: items } = useQuery({
    queryKey: ['allItems', activeBranch],
    queryFn: () => getItems({ branch: activeBranch }),
  })
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['get_Products', activeBranch],
    queryFn: () => getItems({ branch: activeBranch, type: 2 }),
    enabled: openProduct
  })
  const { data: parentItems, isLoading: parentsItemLoading } = useQuery({
    queryKey: ['get_parent_items', activeBranch],
    queryFn: () => getItems({ branch: activeBranch, type: gslType === '3' ? 2 : 3, formulation: true }),
    enabled: openParentItem || Boolean(formulationToUpdate?.parentItem?.ArticleCode)
  })
  const { data: productFormulations, isLoading: productFormulationLoading } = useQuery({
    queryKey: ['get_formulation_by_product', product],
    queryFn: () => getFormulation(product?.ArticleCode),
    enabled: Boolean(product)
  })
  const queryData = { component: 'CoMP000000060', reference: '2', rootOnly: true }
  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['category_list', gslType],
    queryFn: () => getCategories(queryData),
    enabled: Boolean(formulationToUpdate?.category?.code) || (enableCategoryAndParentItem && Boolean(gslType) && openCategory)
  })
  const [formulationToClone, setFormulationToClone] = useState<any>(null)
  const [formulationToCloneInputValue, setFormulationToCloneInputValue] = useState('')
  const articleFilterOptions = createFilterOptions({
    stringify: (option: any) => option.ArticleName + option.ArticleCode
  });
  const handleRowChange = (rowId: string, name: string, value: string) => {
    const rowsCopy = [...rawMaterials]
    const rowIndexToUpdate = rawMaterials?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = rawMaterials?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = { ...rowToUpdate, [name]: value }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setRawMaterials(rowsCopy)
    }
  }
  const setRowItemDetail = (rowId: string, ...rowDetails: { [key: string]: any }[]) => {
    const rowsCopy = [...rawMaterials]
    const rowIndexToUpdate = rowsCopy?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = rowsCopy?.find((row) => row?.id === rowId)
    let updatedRow: any = rowToUpdate
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      for (const detail of rowDetails) {
        updatedRow = { ...updatedRow, [detail.name]: detail.value }
      }
    }
    rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
    setRawMaterials(rowsCopy)
  }
  const handleLineItemRemove = (id: string) => {
    if (onlyOneItemLeft) {
      return;
    }
    setItem(null);
    setRawMaterials(rawMaterials.filter((row: any) => row.id !== id))
  }
  const handleLineItemAdd = () => {
    setItem(null)
    setItemInputValue('')
    setRawMaterials([...rawMaterials, initialRowState])
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' })
  }
  const resetRow = (rowId: string,) => {
    const rowsCopy = [...rawMaterials]
    const rowIndexToUpdate = rawMaterials?.findIndex((row) => row?.id === rowId)
    const rowToUpdate = rawMaterials?.find((row) => row?.id === rowId)
    let updatedRow: any = {}
    if (rowIndexToUpdate !== -1 && rowToUpdate) {
      updatedRow = {
        ...rowToUpdate,
        itemCode: '',
        itemCategory: '',
        itemName: '',
        uomDesc: '',
        uomCode: '',
        qty: 1,
        unitCost: 0,
        totalCost: 0,
        imageUrl: '',
      }
      rowsCopy.splice(rowIndexToUpdate, 1, updatedRow)
      setRawMaterials(rowsCopy)
    }
  }

  const lineitemTotalCost = useMemo(() => {
    return rawMaterials?.filter((row) => row?.itemCode).reduce((acc, cv) => acc + (Number(cv?.qty || 0) * Number(cv?.unitCost)), 0)
  }, [rawMaterials])
  const totalCost = Boolean(providedTotalCost) && Number(providedTotalCost) > 0 ? Number(providedTotalCost) : lineitemTotalCost
  const clearData = () => {
    setDescription('')
    setRemark('')
    setRawMaterials([initialRowState])
    setPortion('1');
  }
  const handleClose = () => {
    clearData();
    onClose();
  }
  const formulationMutation = useMutation({
    mutationKey: ['update_formulation'],
    mutationFn: formulationToUpdate ? updateFormulation : createFormulation,
    onSuccess: (data, variables, context) => {
      const formulationData = data[0]
      if (ArticleCode && onSave) {
        onSave({
          id: formulationData?.formulationCode,
          description: formulationData?.formulationDescription,
          remark: '',
          rawMaterials: formulationData?.items?.map((item: any) => (
            {
              id: item?.code,
              itemCode: item?.article,
              itemName: item?.articleName,
              uomCode: item?.uom,
              uomDesc: item?.uomDescription,
              qty: item?.quantity,
              unitCost: item?.unitCost,
              totalCost: item?.totalCost,
              itemCategory: '',
              conversionUomCodes: [],
              formulationCode: item?.code
            }
          )),
          totalCost: formulationData?.prodctCost,
          portion: formulationData?.portion,
          productCode: formulationData?.product,
          category: category,
          parentItem: parentItem
        })
        onClose();
      }
    },
    onError: (e) => {
      toast.error(e.message)
    }
  })
  useEffect(() => {
    if (mode === 'EDIT' && formulationToUpdate) {
      setDescription(formulationToUpdate.description)
      setRemark(formulationToUpdate.remark || '')
      setRawMaterials(formulationToUpdate.rawMaterials);
      setPortion(String(formulationToUpdate.portion));
      if (formulationToUpdate?.totalCost) {
        setProvidedTotalCost(String(formulationToUpdate?.totalCost))
      }
    }
  }, [mode, formulationToUpdate])
  useEffect(() => {
    if (Array.isArray(productFormulations) && productFormulations.length > 0) {
      const firstItem = productFormulations[0]
      setFormulationToClone(firstItem)
      return;
    }
    setFormulationToClone(null)
  }, [productFormulations])
  useEffect(() => {
    if (formulationToClone) {
      // setDescription(formulationToClone?.Description);
      setPortion(formulationToClone.portion);
      if (Array.isArray(formulationToClone?.formulation) && formulationToClone?.formulation?.length) {
        setRawMaterials(formulationToClone?.formulation?.map((formula: any) => (
          {
            id: randomId(),
            itemCode: formula?.article,
            itemCategory: '',
            itemName: formula?.articleName,
            uomDesc: formula?.uomDescription,
            uomCode: formula?.uom,
            qty: Number(formula?.quantity),
            unitCost: Number(formula?.unitCost),
            totalCost: Number(formula?.totalCost),
            conversionUomCodes: [],
          }
        )))
      }
    }
  }, [formulationToClone])

  useEffect(() => {
    if (Array.isArray(parentItems) && parentItems.length > 0) {
      if (formulationToUpdate && formulationToUpdate.parentItem.ArticleCode) {
        const p = parentItems.find((pi: any) => pi?.ArticleCode == formulationToUpdate.parentItem.ArticleCode);
        if (p) {
          setParentItem(p)
        }
      }
    }
  }, [formulationToUpdate, parentItems])

  useEffect(() => {
    if (Array.isArray(categories) && categories.length > 0) {
      if (formulationToUpdate && formulationToUpdate?.category?.code) {
        const c = categories.find((cat: any) => cat?.code == formulationToUpdate.category?.code);
        if (c) {
          setCategory(c)
        }
      }
    }
  }, [formulationToUpdate, categories])

  useEffect(() => {
    // if (!description) {
    if (category && ArticleName) {
      const desc = `${ArticleName} ${category?.description} Formulation`
      setDescription(desc)
      return;
    }
    if (parentItem && ArticleName) {
      const desc = `${parentItem?.ArticleName} Formulation For ${ArticleName}`
      setDescription(desc);
    }
    // }
  }, [parentItem, category, ArticleName])
  return (
    <Stack
      spacing={1}
      sx={{
        p: 1,
        height: 'calc(100vh - 50px)'
      }}
      component={'form'}
      onSubmit={(e) => {
        e.preventDefault();
        if (ArticleCode) {
          const payload: any = {
            formulationDescription: description,
            remark,
            items: rawMaterials?.map((material) => ({ ...material, code: material?.formulationCode, uom: material?.uomCode })),
            prodctCost: totalCost,
            portion: Number(portion),
            product: gslType === '3' && parentItem ? parentItem?.ArticleCode : ArticleCode,
            reference: gslType === '3' && parentItem ? parentItem?.ArticleCode : ArticleCode,
            parentItemCode: parentItem && gslType !== '3' ? parentItem?.ArticleCode : ArticleCode,
            categoryCode: gslType === '3' && !parentItem && category ? category?.code : undefined,
          }
          if (formulationToUpdate) {
            payload.formulationCode = formulationToUpdate?.id
          }
          formulationMutation.mutate(payload)
          return;
        }
        if (onSave) {
          onSave({
            id: randomId(),
            description,
            remark,
            rawMaterials,
            totalCost,
            portion: Number(portion),
            productCode: gslType === '3' && parentItem ? parentItem?.ArticleCode : ArticleCode,
            category: category,
            parentItem: parentItem
          })
        }
        onClose();
      }}
    >
      <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
      >
        <Typography>
          {
            `New Formulation`
          }
        </Typography>
        <Autocomplete
          options={
            products ? products?.filter((obj: any, index: any, self: any) =>
              index === self.findIndex((t: any) => t.ArticleName === obj.ArticleName)) : []
          }
          renderInput={(params) => <TextField {...params}
            label={`Product`}
          />}
          sx={{
            width: 300,
          }}
          open={openProduct}
          loading={productsLoading}
          onOpen={() => setOpenProduct(true)}
          onClose={() => setOpenProduct(false)}
          value={product}
          inputValue={productInputValue}
          onInputChange={(_, newValue) => (
            setProductInputValue(newValue)
          )}
          filterOptions={articleFilterOptions}
          onChange={(_, newValue) => {
            setProduct(newValue)
          }}
          getOptionLabel={(option: any) => `${option.ArticleName}`}
          renderOption={(props, option, { inputValue }) => {
            const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
            const nameParts = parse(option.ArticleName, nameMatches);
            const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
            const codeParts = parse(option.ArticleCode, codeMatches);
            return (

              <Box component='li' sx={{ display: "flex" }} {...props} >
                <li style={{ flexGrow: 1 }}>
                  <div>
                    {nameParts.map((part: any, index: number) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text.toLowerCase()}
                      </span>
                    ))}
                  </div>
                </li>

                <li>
                  <div>
                    {codeParts.map((part: any, index: number) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text}
                      </span>
                    ))}
                  </div>
                </li>

              </Box>

            );
          }}
        />
        <Autocomplete
          options={
            productFormulations || []
          }
          renderInput={(params) => <TextField {...params}
            label={`Formulation`}
          />}
          sx={{
            width: 300,
          }}
          loading={productFormulationLoading}
          value={formulationToClone}
          inputValue={formulationToCloneInputValue}
          onInputChange={(_, newValue) => (
            setFormulationToCloneInputValue(newValue)
          )}
          onChange={(_, newValue) => {
            setFormulationToClone(newValue)
          }}
          getOptionLabel={(option: any) => `${option?.Description}`}
          renderOption={(props, option, { inputValue }) => {
            const descriptionMatches = match(option.Description, inputValue, { insideWords: true });
            const descriptionParts = parse(option.Description, descriptionMatches);
            return (
              <Box component='li' sx={{ display: "flex" }} {...props} >
                <li style={{ flexGrow: 1 }}>
                  <div>
                    {descriptionParts.map((part: any, index: number) => (
                      <span
                        key={index}
                        style={{
                          fontWeight: part.highlight ? 700 : 400,
                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                        }}
                      >
                        {part.text.toLowerCase()}
                      </span>
                    ))}
                  </div>
                </li>
              </Box>

            );
          }}
        />
        <IconButton
          onClick={handleClose}
        >
          <Close color="error" />
        </IconButton>

      </Stack>
      <Divider />
      <TextField
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
        label="Description"
      />
      <TextField
        placeholder="Portion"
        value={portion}
        onChange={(e) => setPortion(e.target.value)}
        required
        label={"Portion"}
      />
      {
        enableCategoryAndParentItem && (
          <Autocomplete
            options={categories || []}
            value={category}
            onChange={(event: any, newValue: any) => {

              setCategory(newValue)
            }}
            inputValue={categoryInputValue}
            onInputChange={(event, newInputValue) => {
              setCategoryInputValue(newInputValue);
            }}
            open={openCategory}
            onOpen={() => setOpenCategory(true)}
            onClose={() => setOpenCategory(false)}
            loading={categoriesLoading}
            renderInput={(params) => <TextField {...params} label="Category" />}
            getOptionLabel={(option: any) => option?.description}
            renderOption={(props, option, { inputValue }) => {
              const descriptionMatches = match(option.description, inputValue, { insideWords: true });
              const descriptionParts = parse(option.description, descriptionMatches);
              return (

                <Box component='li' sx={{ display: "flex" }} {...props} >
                  <li style={{ flexGrow: 1 }}>
                    <div>
                      {descriptionParts?.map((part: any, index: number) => (
                        <span
                          key={index}
                          style={{
                            fontWeight: part.highlight ? 700 : 400,
                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                          }}
                        >
                          {part.text.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </li>
                </Box>

              );
            }}
            disabled={Boolean(parentItem)}
          />

        )
      }
      {
        enableCategoryAndParentItem && (
          <Autocomplete
            options={
              parentItems || []
            }
            renderInput={(params) => <TextField {...params}
              label={gslType === '3' ? 'Product' : `Parent Item`}
            />}
            open={openParentItem}
            loading={parentsItemLoading}
            onOpen={() => setOpenParentItem(true)}
            onClose={() => setOpenParentItem(false)}
            value={parentItem}
            inputValue={parentItemInputValue}
            onInputChange={(_, newValue) => (
              setParentItemInputValue(newValue)
            )}
            filterOptions={articleFilterOptions}
            onChange={(_, newValue) => {
              setParentItem(newValue)
            }}
            getOptionLabel={(option: any) => `${option.ArticleName}`}
            renderOption={(props, option, { inputValue }) => {
              const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
              const nameParts = parse(option.ArticleName, nameMatches);
              const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
              const codeParts = parse(option.ArticleCode, codeMatches);
              return (

                <Box component='li' sx={{ display: "flex" }} {...props} >
                  <li style={{ flexGrow: 1 }}>
                    <div>
                      {nameParts.map((part: any, index: number) => (
                        <span
                          key={index}
                          style={{
                            fontWeight: part.highlight ? 700 : 400,
                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                          }}
                        >
                          {part.text.toLowerCase()}
                        </span>
                      ))}
                    </div>
                  </li>

                  <li>
                    <div>
                      {codeParts.map((part: any, index: number) => (
                        <span
                          key={index}
                          style={{
                            fontWeight: part.highlight ? 700 : 400,
                            color: part.highlight ? theme.palette.primary.main : 'inherit',
                          }}
                        >
                          {part.text}
                        </span>
                      ))}
                    </div>
                  </li>

                </Box>

              );
            }}
            disabled={Boolean(category)}
          />
        )
      }
      <Stack
        spacing={2}
        sx={{
          height: 'calc(100vh - 260px)',
        }}
      >

        <TableContainer>
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell
                  sx={{ width: '30%' }}
                >
                  Raw Materials
                </StyledTableCell>
                <StyledTableCell
                  sx={{ width: '15%' }}
                >
                  Qty
                </StyledTableCell>
                <StyledTableCell
                  sx={{
                    width: '15%'
                  }}
                >
                  UOM
                </StyledTableCell>
                <StyledTableCell
                  sx={{ width: '18%' }}
                >
                  Unit Cost
                </StyledTableCell>
                <StyledTableCell
                  align="center"
                  sx={{ width: '15%' }}
                >
                  Total Cost
                </StyledTableCell>
                <StyledTableCell
                  align="center"
                  sx={{ width: '7%' }}
                />
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                rawMaterials?.map((row) => (
                  <>
                    <StyledTableRow key={row?.id}>
                      <StyledTableCell>
                        <>
                          {
                            row?.itemCode ?
                              (
                                <>

                                  <Stack>
                                    <Box
                                      sx={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        justifyContent: 'space-between',
                                      }}
                                    >
                                      <Box
                                        sx={{ display: 'flex', gap: 1 }}
                                      >

                                        <Stack>
                                          <Typography variant="caption">
                                            Code - {row?.itemCode}
                                          </Typography>
                                          <Typography variant="caption" fontSize={'.8rem'}>
                                            Category - {row?.itemCategory}
                                          </Typography>
                                          <TextField
                                            name={`itemName`}
                                            size="small"
                                            sx={{
                                              mt: .5,
                                              flexGrow: 1
                                            }}
                                            defaultValue={row.itemName?.toLowerCase()}
                                            InputProps={{ readOnly: true }}
                                          />
                                        </Stack>
                                      </Box>

                                      <Tooltip title="Clear">
                                        <IconButton
                                          onClick={() => {
                                            setItem(null)
                                            setItemInputValue('')
                                            resetRow(row.id)
                                          }}
                                          size='small'
                                        >
                                          <CloseIcon
                                            color='error'
                                            fontSize="small" />
                                        </IconButton>
                                      </Tooltip>

                                    </Box>
                                  </Stack>

                                </>
                              ) :
                              (
                                <Autocomplete
                                  sx={{ mt: 1 }}
                                  //   disabled={lineItemRows?.some((row=> Boolean(row?.referencedLineitem))) || fixedDirectItemSelection}
                                  disableClearable
                                  options={items ? items : []}
                                  renderInput={(params) => <TableTextField required {...params} placeholder={'Select item'} />}
                                  value={item?.rowId === row?.id ? item : null}
                                  inputValue={itemInputValue}
                                  onInputChange={(event, newInputValue) => {
                                    setItemInputValue(newInputValue);
                                  }}
                                  isOptionEqualToValue={(option, value) => option?.ArticleCode === value?.ArticleCode}
                                  popupIcon={null}
                                  filterOptions={articleFilterOptions}
                                  onChange={(e, newValue: any) => {
                                    setItem({ ...newValue, rowId: row.id, source: 'fromAutoComplete' })
                                    setRowItemDetail(
                                      row?.id,
                                      {
                                        name: 'itemName',
                                        value: newValue?.ArticleName,
                                      },
                                      {
                                        name: 'itemCode',
                                        value: newValue?.ArticleCode,
                                      },
                                      {
                                        name: 'itemCategory',
                                        value: newValue?.PreferenceName,
                                      },

                                      {
                                        name: 'uomCode',
                                        value: String(newValue?.uom)
                                      },
                                      {
                                        name: 'uomDesc',
                                        value: String(newValue?.Unit)
                                      }
                                    )
                                  }}
                                  getOptionLabel={(option: any) => `${option.ArticleName}`}
                                  renderOption={(props, option, { inputValue }) => {
                                    const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                                    const nameParts = parse(option.ArticleName, nameMatches);
                                    const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                                    const codeParts = parse(option.ArticleCode, codeMatches);
                                    return (
                                      <Box component='li' sx={{ display: "flex" }} {...props} >
                                        <li style={{ flexGrow: 1 }}>
                                          <div>
                                            {nameParts.map((part: any, index: number) => (
                                              <span
                                                key={index}
                                                style={{
                                                  fontWeight: part.highlight ? 700 : 400,
                                                  color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                }}
                                              >
                                                {part.text.toLowerCase()}
                                              </span>
                                            ))}
                                          </div>
                                        </li>
                                        <li>
                                          <div>
                                            {codeParts.map((part: any, index: number) => (
                                              <span
                                                key={index}
                                                style={{
                                                  fontWeight: part.highlight ? 700 : 400,
                                                  color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                }}
                                              >
                                                {part.text}
                                              </span>
                                            ))}
                                          </div>
                                        </li>

                                      </Box>

                                    );
                                  }}
                                />
                              )
                          }
                        </>

                      </StyledTableCell>
                      <StyledTableCell >
                        <TableTextField
                          name={`Qty`}
                          onChange={(e) => {
                            handleRowChange(row.id, 'qty', e.target.value)
                          }}
                          value={row?.qty}
                          InputProps={{
                            readOnly: !row?.itemCode
                          }}
                        />

                      </StyledTableCell>
                      {/* <StyledTableCell>
                     {
                        row?.uomDesc
                     }
                  </StyledTableCell> */}
                      <StyledTableCell>

                        <>
                          {
                            !row?.uomDesc
                              ?
                              (
                                <>
                                  {
                                    (uomsLoading && item?.rowId === row?.id) ? (
                                      <Skeleton variant='text' width={'100%'} animation="wave" />
                                    ) :
                                      (
                                        <Autocomplete
                                          loading={uomsLoading}
                                          //  defaultValue={uoms?.find((uom)=>uom?.isDefault)}
                                          disableClearable
                                          onChange={(e, newValue: any) => {
                                            // setItem({...newValue,rowId:row.id})
                                            setRowItemDetail(
                                              row?.id,
                                              {
                                                name: 'uomCode',
                                                value: newValue?.code,
                                              },
                                              {
                                                name: 'uomDesc',
                                                value: newValue?.description,
                                              },
                                            )

                                          }}

                                          disabled={!row?.itemCode}
                                          options={uoms}
                                          getOptionLabel={(option: any) => option?.description}
                                          renderInput={(params) => <TableTextField {...params} placeholder='Uom' />}
                                          popupIcon={null}
                                          renderOption={(props, option, { inputValue }) => {
                                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                            const descriptionParts = parse(option.description, descriptionMatches);
                                            return (
                                              <Box component='li' sx={{ display: "flex" }} {...props} >
                                                <li style={{ flexGrow: 1 }}>
                                                  <div>
                                                    {descriptionParts?.map((part: any, index: number) => (
                                                      <span
                                                        key={index}
                                                        style={{
                                                          fontWeight: part.highlight ? 700 : 400,
                                                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                        }}
                                                      >
                                                        {part.text.toLowerCase()}
                                                      </span>
                                                    ))}
                                                  </div>
                                                </li>
                                              </Box>

                                            );
                                          }}
                                        />
                                      )
                                  }
                                </>
                              )
                              :
                              (
                                <Stack
                                  spacing={1}
                                >
                                  <Typography
                                    variant='body2'
                                    sx={{
                                      cursor: 'pointer'
                                    }}
                                    onClick={() => {
                                      setRowItemDetail(
                                        row?.id,
                                        {
                                          name: 'uomDesc',
                                          value: '',
                                        },
                                      )
                                    }}
                                  >
                                    {
                                      row.uomDesc
                                    }
                                  </Typography>
                                </Stack>
                              )
                          }
                        </>
                      </StyledTableCell>
                      <StyledTableCell>
                        <TableTextField
                          name={`unitCost`}
                          onChange={(e) => {
                            handleRowChange(row.id, 'unitCost', e.target.value)
                          }}
                          value={row?.unitCost}
                          type="number"
                          InputProps={{
                            readOnly: !row?.itemCode
                          }}
                        />
                      </StyledTableCell>
                      <StyledTableCell >
                        {
                          new Intl.NumberFormat('en-us', { maximumFractionDigits: 3 }).format(Number(row?.unitCost) * Number(row?.qty))
                        }
                      </StyledTableCell>
                      <StyledTableCell>
                        <Tooltip
                          title={onlyOneItemLeft ? "" : "Remove"}
                          arrow={false}
                          placement="right-end"
                        >
                          <IconButton
                            onClick={() => {
                              handleLineItemRemove(row?.id)
                            }}
                          >
                            <DoDisturbOnOutlinedIcon sx={{ fontSize: '1rem' }} color="error" fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </StyledTableCell>
                    </StyledTableRow>
                    <TableRow>
                      <div
                        ref={scrollRef}
                      >

                      </div>
                    </TableRow>
                  </>

                ))
              }
            </TableBody>
          </Table>
        </TableContainer>
        {
          <Stack
            sx={{
              alignSelf: 'flex-end',
              alignItems: 'center'
            }}
            spacing={1}
            direction={'row'}
          >
            <TextField
              label="Manually Provide Total Cost"
              value={providedTotalCost}
              onChange={(e) => setProvidedTotalCost(e.target.value)}
              type="number"
            />
            <Typography
              variant="h6"
            >
              {
                `Total Cost : ${totalCost}`
              }
            </Typography>
          </Stack>
        }
      </Stack>
      <TrapFocus open disableAutoFocus disableEnforceFocus>
        <Fade appear={false} in={true}>
          <Paper
            role="dialog"
            aria-modal="false"
            aria-label="Cookie banner"
            square
            variant="outlined"
            tabIndex={-1}
            sx={{
              position: 'fixed',
              bottom: 0,
              right: 0,
              m: 0,
              p: 2,
              borderWidth: 0,
              borderTopWidth: 1,
              height: 80,
              left: 1,
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              gap={2}
            >
              <Button
                onClick={handleLineItemAdd}
                // disable button when items are being selected from reference , when setting is enforced to be reference only or if line item table has empty (not filled) rows
                disabled={emptyRowsExist}
                disableRipple
                sx={{
                  alignSelf: 'flex-start',
                  backgroundColor: '#f9f9fb',
                  color: '#212529',
                  display: 'flex',
                  alignItems: 'center',
                  gap: .5,
                  '&:hover': {
                    backgroundColor: '#f9f9fb',
                    color: '#212529',
                  }
                }}
              >
                <AddIcon color="primary" fontSize="small" />
                <Typography variant="body2">
                  Add New Row
                </Typography>
              </Button>
              <Stack
                gap={2}
                direction={{
                  xs: 'row-reverse',
                  sm: 'row',
                }}
                sx={{
                  flexShrink: 0,
                  alignSelf: { xs: 'flex-end', sm: 'center' },
                }}
              >
                <Button
                  size="small" variant="contained"
                  type="submit"
                  sx={{ display: 'flex', alignItems: 'center', gap: .5 }}
                  disabled={formulationMutation.isPending}
                >
                  <Typography variant='body2'>
                    {
                      'Save'
                    }
                  </Typography>
                  {
                    formulationMutation.isPending && (<CircularProgress size={'1rem'} color='inherit' />)
                  }
                </Button>

                <Button
                  sx={{
                    color: 'black'
                  }}
                  variant="text" size="small"
                  onClick={handleClose}
                >
                  Cancel
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </Fade>
      </TrapFocus>
    </Stack>
  )
}