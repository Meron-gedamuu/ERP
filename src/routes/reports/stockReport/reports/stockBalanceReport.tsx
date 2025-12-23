import { useContext, useEffect, useState } from "react"
import Box from '@mui/material/Box'
import { Autocomplete, Button, createFilterOptions, FormControlLabel, Grid, IconButton, Paper, Stack, Switch, TextField, useTheme } from "@mui/material"
import getStockBalanceReport from '../../../../api/report/stock report/getStockBalanceReport';
import { useQuery } from '@tanstack/react-query';
import dayjs from "dayjs"
import StockCostingGrid from "../grids/stockCostingGrid"
import { useSearchParams } from "react-router-dom"
import { DatePicker } from "@mui/x-date-pickers"
import { BranchContext } from "../../../../components/context/branchContext"
import getStores from "../../../../api/Warehouse/store/getStores"
import getItems from "../../../../api/Warehouse/item/getItems"
import getCategories from "../../../../api/Warehouse/category/getCategories"
import match from "autosuggest-highlight/match"
import parse from "autosuggest-highlight/parse"
import utc from 'dayjs/plugin/utc'
import GslTypeSelect from "../../../../components/report/gslTypeSelect";
import gslTypes from "../../../../Utils/gslTypes";
import useReactRouterQuery from "../../../../Utils/hooks/useQuery";
import { FilterAlt, FilterAltOff } from "@mui/icons-material";
import { AnimatePresence, motion } from "motion/react";

dayjs.extend(utc)
const date = dayjs.utc()
export default function StockBalanceReport() {
  const query = useReactRouterQuery();
  const storeFromQuery = query.get('store')
  const categoryFromQuery = query.get('category')
  const withWorth = query.get('withWorth')
  const [filterDate, setFilterDate] = useState(date)
  const [includeWac, setIncludeWac] = useState(false)
  const { activeBranch, userDetail } = useContext(BranchContext)
  const userBranches = userDetail?.organizationunitdefinition?.map((orgn: any) => orgn?.code)?.join()
  const handleIncludeWacChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setIncludeWac(event.target.checked);
  };
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name: string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const [type, setType] = useState<1 | 2>(1)
  const [store, setStore] = useState<any[]>([])
  const [storeInputValue, setStoreInputValue] = useState('')
  const handleStoreChange = (event: any, newValue: any) => {
    console.log(newValue)
    if (newValue.length === 0) {
      setStore([])
      removePrams('store')
      return;
    }
    setStore(newValue)
    addSearchParam('store', newValue?.at(0)?.code)
  }
  const handleStoreInputValueChange = (event: any, newInputValue: any) => {
    setStoreInputValue(newInputValue);
  }
  const [category, setcategory] = useState<any>(null)
  const [categoryInputValue, setcategoryInputValue] = useState('')
  const handlecategoryChange = (event: any, newValue: any) => {
    setcategory(newValue)
  }
  const handlecategoryInputValueChange = (event: any, newInputValue: any) => {
    setcategoryInputValue(newInputValue);
  }
  const [item, setItem] = useState<any>(null)
  const [articleInputValue, setArticleInputValue] = useState('')
  const handleArticleChange = (e: any, newValue: any) => {
    setItem(newValue)
  }
  const handleArticleInputValueChange = (event: any, newInputValue: any) => {
    setArticleInputValue(newInputValue);
  }
  const queryData = {
    store: store?.map((s: any) => s?.code)?.join(',') as string,
    article: item?.ArticleCode as string,
    date: dayjs.utc(filterDate).format('YYYY-MM-DD'),
    category: categoryFromQuery ? categoryFromQuery : category?.code,
    gslType: type,
  }
  const { data: stockBalances, refetch, isFetching, isSuccess } = useQuery({
    queryKey: ['stock_balance', includeWac, store, categoryFromQuery],
    queryFn: () => getStockBalanceReport({ ...queryData, includeValue: includeWac }),
    enabled: Boolean(activeBranch) && store.length > 0
  })
  const theme = useTheme()
  const { data: stores } = useQuery({
    queryKey: ['store'],
    queryFn: () => getStores(userBranches),
    enabled: Boolean(activeBranch)
  })
  const { data: items } = useQuery({
    queryKey: ['allItems', activeBranch, type],
    queryFn: () => getItems({ branch: activeBranch, type }),
    enabled: Boolean(activeBranch) && Boolean(type)
  })
  const { data: categories } = useQuery({
    queryKey: ['category', type],
    queryFn: () => getCategories({ component: 'CoMP000000060', reference: String(type) }),
    enabled: Boolean(type)
  })
  const articleFilterOptions = createFilterOptions({
    stringify: (option: any) => option.ArticleName + option.ArticleCode
  });
  const [hideFilter, setHideFilter] = useState(false)
  useEffect(() => {
    if (store && includeWac && (item || category)) {
      refetch();
    }
  }, [includeWac])
  useEffect(() => {
    if (withWorth && withWorth !== 'undefined') {
      if (withWorth === 'yes') {
        setIncludeWac(true)
        return;
      }
      setIncludeWac(false)
    }

  }, [includeWac, withWorth])
  useEffect(() => {
    if (Array.isArray(stores) && stores?.length > 0) {
      const defaultStore = stores?.find((s: any) => s?.abbriviation === 'isDefault');
      const storeFromQueryDetail = stores?.find((s: any) => s?.code === storeFromQuery);
      if (storeFromQueryDetail) {
        setStore([storeFromQueryDetail])
        return;
      }
      if (defaultStore) {
        setStore([defaultStore])
      }
      // if(Array.isArray(stores) && stores?.length > 0){
      //   setStore(stores)
      // }
    }
  }, [stores])
  useEffect(() => {
    if (filterDate) {
      addSearchParam('date', dayjs.utc(filterDate).format('YYYY-MM-DD'))
    }
  }, [filterDate])
  useEffect(() => {
    if (store.length > 0 && (!storeFromQuery || storeFromQuery === 'undefined')) {
      addSearchParam('store', store?.at(0)?.code)
    }
  }, [store])
  useEffect(() => {
    if (isSuccess) {
      setHideFilter(true)
    }
  }, [isSuccess])
  return (
    <Stack
      spacing={1}
      sx={{
        overflow: 'hidden',
        height: '100%',
      }}
    >
      <Paper
        sx={{
          p: hideFilter ? 2 : 1,
          position: 'relative'
        }}
        variant="outlined"
      >
        <IconButton
          sx={{
            position: 'absolute',
            right: 5,
            bottom: hideFilter ? '' : 0.5,
            top: !hideFilter ? '' : 0.5,
          }}
          onClick={() => {
            setHideFilter(!hideFilter)
          }}
          size="small"
        >
          {hideFilter ? <FilterAlt fontSize='small' /> : <FilterAltOff fontSize='small' />}
        </IconButton>
        <AnimatePresence>
          {
            !hideFilter && (
              <motion.div
                key="box"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <Grid
                  container
                  spacing={1}
                >
                  <Grid
                    item
                    xs={12}
                    sm={4}
                    md={3}
                  >
                    <Autocomplete
                      options={stores || []}
                      // options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
                      value={store}
                      onChange={handleStoreChange}
                      inputValue={storeInputValue}
                      onInputChange={handleStoreInputValueChange}
                      renderInput={(params) => <TextField {...params} label="Store" />}
                      getOptionLabel={(option: any) => option?.description}
                      multiple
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
                                    {part.text}
                                  </span>
                                ))}
                              </div>
                            </li>
                          </Box>

                        );
                      }}
                    />
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={4}
                    md={3}
                  >
                    <GslTypeSelect type={type} onChange={(e) => setType(e.target.value as 1 | 2)} />
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={4}
                    md={3}

                  >
                    <Autocomplete
                      options={categories ? categories : []}
                      value={category}
                      onChange={handlecategoryChange}
                      inputValue={categoryInputValue}
                      onInputChange={handlecategoryInputValueChange}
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
                    />

                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={4}
                    md={3}
                  >
                    <Autocomplete
                      options={
                        items ? items?.filter((obj: any, index: any, self: any) =>
                          index === self.findIndex((t: any) => t.ArticleName === obj.ArticleName)) : []
                      }
                      renderInput={(params) => <TextField {...params}
                        label={`${gslTypes?.find((t) => t.code === type)?.name}s`}
                      />}
                      value={item}
                      inputValue={articleInputValue}
                      onInputChange={handleArticleInputValueChange}
                      filterOptions={articleFilterOptions}
                      onChange={handleArticleChange}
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

                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={4}
                    md={3}
                  >
                    <DatePicker
                      value={date}
                      onChange={(value: any) => {
                        setFilterDate(value)
                      }}
                      sx={{ width: '100%' }}
                    />
                  </Grid>
                  <Grid
                    item
                    xs={12}
                    sm={5}
                  >
                    <Stack
                      direction={'row'}
                      alignItems={'center'}
                      spacing={2}
                      sx={{ width: '100%' }}
                    >
                      <FormControlLabel control={<Switch checked={includeWac} onChange={handleIncludeWacChange} inputProps={{ 'aria-label': 'include_wac' }} />} label="Include Valuation ?" />
                      <Button
                        size="small"
                        onClick={() => {
                          refetch()
                        }}
                      >
                        Run Report
                      </Button>
                    </Stack>

                  </Grid>
                </Grid>
              </motion.div>
            )
          }

        </AnimatePresence>

      </Paper>
      <StockCostingGrid loading={isFetching} data={stockBalances ? stockBalances : []} includeWac={includeWac} />
    </Stack>
  )
}