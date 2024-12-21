import { useTheme } from '@mui/material/styles'
import { Box, Divider,Typography, Stack, Button, SelectChangeEvent, Menu, MenuItem, Modal, IconButton, Grid, FormControl, InputLabel, Select, TextField, Autocomplete, Drawer} from '@mui/material'
import { useContext, useEffect, useState} from 'react';
import AddIcon from '@mui/icons-material/Add'
import { GridColDef,DataGrid, GridRowSelectionModel,GridToolbar } from '@mui/x-data-grid';
import { Theme, styled } from '@mui/material/styles';
import getItemsForDocumentBrowser from '../../api/Warehouse/item/getItemsForDocumentBrowser';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import TuneIcon from '@mui/icons-material/Tune'
import React from 'react';
import getCategories from '../../api/Warehouse/category/getCategories';
import useDate from '../../Utils/useDate';
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import { sampleDocuments } from '../../Utils/sampleDocuments';
import CloseIcon from '@mui/icons-material/Close'
import useSmallScreen from '../../Utils/hooks/useSmallScreen';
import dateCriteria from '../../Utils/dateCriteria';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import getLookups from '../../api/common/getLookups';
import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';
import getArticleInfo from '../../api/Warehouse/item/getItemInfo';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import ItemDetail from './itemDetail';
import { DrawerHeader } from '../root';
import { BranchContext } from '../../components/context/branchContext';
const columns: GridColDef[] = [
    { field: 'ArticleCode', headerName: 'Code',width:100},
    {field:'ArticleName',headerName:'Name',flex:1},
    {field:'preferenceDesc',headerName:'Category',flex:1},
    {field:'uomDesc',headerName:'Default UOM',flex:0.5},
    {field:'defaultPriceValue',headerName:'Default Price',flex:0.5},  
    {field:'ObjectStateDefnDesc',headerName:'State',flex:0.5},  
  ];
  const StyledDataGrid = styled(DataGrid)(({ theme }) => ({
    border: 0,
    color:
      theme.palette.mode === 'light' ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,0.85)',
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
      '"Apple Color Emoji"',
      '"Segoe UI Emoji"',
      '"Segoe UI Symbol"',
    ].join(','),
    WebkitFontSmoothing: 'auto',
    letterSpacing: 'normal',
    '& .MuiDataGrid-columnsContainer': {
      backgroundColor: theme.palette.mode === 'light' ? '#fafafa' : '#1d1d1d',
    },
    '& .MuiDataGrid-iconSeparator': {
      display: 'none',
    },
    '& .MuiDataGrid-columnHeader, .MuiDataGrid-cell': {
      borderRight: `0px solid ${
        theme.palette.mode === 'light' ? '#f0f0f0' : '#303030'
      }`,
    },
    '& .MuiDataGrid-columnsContainer, .MuiDataGrid-cell': {
      borderBottom: `1px solid ${
        theme.palette.mode === 'light' ? '#f0f0f0' : '#303030'
      }`,
    },
    '& .MuiDataGrid-cell': {
      color:
        theme.palette.mode === 'light' ? 'rgba(0,0,0,.85)' : 'rgba(255,255,255,0.65)',
    },
    '& .MuiPaginationItem-root': {
      borderRadius: 0,
    },
    // ...customCheckbox(theme),
  }));
export default function ItemList(props:{reference:number}){
      const {reference} = props
      const [state, setState] = React.useState('');
      const [code,setCode] = useState('');
      const query = useReactRouterQuery()
      const {activeBranch} = useContext(BranchContext)
      const [showItemDetail,setShowItemDetail] = React.useState(query.get('detailOpen')?true:false);
      const selectedStartDate = query.get('startDate')
      const selectedEndDate = query.get('endDate')
      const selectedCode = query.get('code')
      const selectedState = query.get('state')
      const selectedUom = query.get('uom')
      const selectedCategory = query.get('category')
      const handleStateChange = (event: SelectChangeEvent) => {
        setState(event.target.value as string);
      };
      const [openUom,setOpenUom] = useState(false)
      const [searchParams, setSearchParams] = useSearchParams();
      const params = new URLSearchParams(searchParams.toString());
      const addSearchParam = (name:string,value:string) => {
        params.set(name, value);
        setSearchParams(params);
      };
      const removePrams = (name:string,) => {
        params.delete(name);
        setSearchParams(params);
      };
    
      const categoryQueryData = {component:'CoMP000000060',reference:String(reference)}
      const [category,setcategory] = useState<any>(null)
        const [categoryInputValue,setcategoryInputValue] = useState('')
        const handlecategoryChange = (event: any, newValue: any) => {
          setcategory(newValue);
      }
          const handlecategoryInputValueChange = (event:any, newInputValue:any) => {
              setcategoryInputValue(newInputValue);
          }
          const {data:itemInfo,isLoading:itemInfoLoading} = useQuery({
            queryKey:['item'],
            queryFn:()=>getArticleInfo(activeBranch,reference),
            enabled:Boolean(activeBranch)
          })
      const {data:categories} = useQuery({
          queryKey:['category',categoryQueryData],
          queryFn:()=>getCategories(categoryQueryData),
        })
    const {data:uoms,isLoading:uomsLoading} = useQuery({
        queryKey:['uom'],
        queryFn:()=>getLookups('Unit of Measurement','CoMP000000003'),
        // enabled:openUom
        })
      const [uom,setUom] = React.useState<any>(null)
      const [uomInputValue,setUomInputValue] = React.useState('')  
      const theme = useTheme()
      const [dateCriterion,setDateCriterion] = useState<string>('showAll')
      const handleDateCriterialChange = (e:SelectChangeEvent)=>{
        setDateCriterion(e.target.value)
      }
      const {
      fromDate,
      toDate,
      handleFromDate,
      handleToDate,
      } = useDate(dateCriterion)
    console.log(fromDate,toDate)
    const {data:itemsForDB,isLoading,refetch,isRefetching} = useQuery({
        queryKey:['items_for_DB',activeBranch],
        queryFn:()=>getItemsForDocumentBrowser(
          {
            category:category?.code,
            code,
            state,
            uom:uom?.code,
            startDate: selectedStartDate ? selectedStartDate : undefined,
            endDate : selectedEndDate ? selectedEndDate : undefined,
            // startDate: selectedStartDate ? selectedStartDate : dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
            // endDate: selectedEndDate ? selectedEndDate : dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
            branch:activeBranch,
            gslType:reference
          }
        ),
        enabled:Boolean(activeBranch) 
        // && (dateCriterion === 'atdo' ? Boolean(selectedStartDate) : Boolean(selectedStartDate) && Boolean(selectedEndDate))
      })
const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
const selectedItems = itemsForDB?.filter((item:any)=>rowSelectionModel?.includes(item?.ArticleCode))
const [bulkActionAnchorEl, setBulkActionAnchorEl] = React.useState<null | HTMLElement>(null);
const openBulkAction = Boolean(bulkActionAnchorEl);
const handleBulkActionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  setBulkActionAnchorEl(event.currentTarget);
};
const handleBulkActionClose = () => {
  setBulkActionAnchorEl(null);
};

const [newTransactionAnchorEl, setNewTransactionAnchorEl] = React.useState<null | HTMLElement>(null);
const openNewTransaction = Boolean(newTransactionAnchorEl);
const handleNewTransactionClick = (event: React.MouseEvent<HTMLButtonElement>) => {
  setNewTransactionAnchorEl(event.currentTarget);
};
const handleNewTransactionClose = () => {
  setNewTransactionAnchorEl(null);
};
const [openSearch,setOpenSearch] = useState(false);
const {smallScreen} = useSmallScreen();
const navigate = useNavigate();
useEffect(()=>{
  if(fromDate){
    addSearchParam('startDate',dayjs(fromDate)?.format('YYYY-MM-DD'))
  }
  else {
    removePrams('startDate')
  }
  if(toDate){
    addSearchParam('endDate',dayjs(toDate)?.format('YYYY-MM-DD'))
  }
  else {
    removePrams('endDate')
  }
},[fromDate,toDate])
useEffect(()=>{
  if(selectedCode){
    setCode(selectedCode)
  }
  if(selectedState){
    setState(selectedState)
  }
  
},[selectedCode,selectedState])
useEffect(()=>{
  if(selectedUom){
    const uomDetail = uoms?.find((uom:any)=>uom?.id === selectedUom)
    setUom(uomDetail)
  }
},[uoms,selectedUom])
useEffect(()=>{
  if(selectedCategory){
    const categoryDetail = categories?.find((category:any)=>category?.id === selectedCategory)
    console.log(categoryDetail)
    setcategory(categoryDetail)
  }
},[categories,selectedCategory])

useEffect(()=>{
document.title = `Items | For Loop Inventory`
},[])

  return(
    <Box
    sx={{
        display:'flex',
        flexDirection:'column',
        gap:1,
        p:1,
        pl:2,
    }}
    >
    
        <Stack
        direction={'row'}
        justifyContent={'space-between'}
        alignItems={'center'}
        >
             {
        rowSelectionModel?.length > 0 ?
        (
            <Stack
            direction={'row'}
            spacing={1}
            alignItems={'center'}
            >
        <Button
           sx={{
               display:'flex',
               alignItems:'center',
               justifyContent:'space-between'
           }}
           size='small'
           color='inherit'
           id="item-bulk-action"
           aria-controls={openBulkAction ? 'item-bulk-action-menu' : undefined}
           aria-haspopup="true"
           aria-expanded={openBulkAction ? 'true' : undefined}
           onClick={handleBulkActionClick}
           >
           
           <Typography
           variant='body2'
           >
            Bulk Actions
           </Typography>
           <ArrowDropDownOutlinedIcon fontSize='small' />
           </Button>
           <Menu
        id="item-bulk-action-menu"
        anchorEl={bulkActionAnchorEl}
        open={openBulkAction}
        onClose={handleBulkActionClose}
        MenuListProps={{
          'aria-labelledby': 'item-bulk-action',
        }}
      >
        <MenuItem onClick={handleBulkActionClose}>Bulk Update</MenuItem>
        <MenuItem onClick={handleBulkActionClose}>Mark as Active</MenuItem>
        <MenuItem onClick={handleBulkActionClose}>Mark as Inactive</MenuItem>
      </Menu>
      
           <Button
           id="item-new-transaction"
           aria-controls={openNewTransaction ? 'item-new-transaction-menu' : undefined}
           aria-haspopup="true"
           aria-expanded={openNewTransaction ? 'true' : undefined}
           onClick={handleNewTransactionClick}
           sx={{
               display:'flex',
               alignItems:'center',
               justifyContent:'space-between'
           }}
           size='small'
           >
           
           <Typography
           variant='body2'
           >
            New Transaction
           </Typography>
           <ArrowDropDownOutlinedIcon fontSize='small' />
           </Button>
           <Menu
        id="item-new-transaction-menu"
        anchorEl={newTransactionAnchorEl}
        open={openNewTransaction}
        onClose={handleNewTransactionClose}
        MenuListProps={{
          'aria-labelledby': 'item-new-transaction',
        }}
      >
        {
            sampleDocuments?.map((sample:any)=>(
                <MenuItem onClick={()=>{
                  navigate(`/document/${sample.name.replace(/\s/g, '-')}/new`,{state:{items:selectedItems}})
                }}>
                    {
                        sample.name
                    }
                </MenuItem>
            ))
        }
      </Menu>
            </Stack>
        )
        :
        (
            <Typography
            variant='h5'
          
            >
                {
                  reference === 1 ? 'Items' : 'Products'
                }
            </Typography>
        )
     }
       
         <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={1}
         >
     <Button
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5,
        }}
        size='small'
        onClick={()=>setOpenSearch(true)}
        >
        <TuneIcon fontSize='small' />
        <Typography
        variant='body2'
        >
         Search Options
        </Typography>
        </Button>
         <Button
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5,
        }}
        size='small'
        onClick={()=>navigate(reference === 1 ? '/items/newItem' : '/products/newProduct')}
        >
        <AddIcon fontSize='small' />
        <Typography
        variant='body2'
        >
            New
        </Typography>
        </Button>
         </Stack>
        </Stack>
        <Divider/>
        <Box
         sx={{
          width:'100%',
          height:600,
        }}
         >
  <StyledDataGrid
   disableColumnFilter
   disableColumnSelector
   disableDensitySelector
   loading={isLoading || isRefetching}
   columns={columns}
   rows={itemsForDB?itemsForDB:[]}
   getRowId={(row)=>row.ArticleCode}
   rowSelectionModel={rowSelectionModel}
   onRowSelectionModelChange={(newRowSelectionModel) => {  
    setRowSelectionModel(newRowSelectionModel);    
  }}
  onRowDoubleClick={(params)=>{
    setShowItemDetail(true)
    addSearchParam('detailOpen',`${true}`)
    addSearchParam('selectedItem',`${params.row.ArticleCode}`)

  }}
   rowSelection
   checkboxSelection
   disableRowSelectionOnClick
   slotProps={{
    toolbar:{
        showQuickFilter:true,
        printOptions:{
            disableToolbarButton:true
        },
        csvOptions:{
            utf8WithBom:true,
            fileName:`item list`
        }
    
    }
}}
   slots={{ toolbar: GridToolbar }}
   />
        </Box>
    {
        openSearch && (
            <Modal
            open={openSearch}
            >
                <Box
                 sx={{
                    // position: 'absolute' as 'absolute',
                    // left: smallScreen ? 2:200,
                    // width: smallScreen? '100%' : '60%',
                    // bgcolor: 'background.paper',
                    // p: 2,
                    // display:'flex',
                    // flexDirection:'column',
                    // gap:2,
                    position: 'absolute',
                    left: smallScreen ? 1 : 100,
                    width: smallScreen ? '100%' :'85%',
                    bgcolor: 'background.paper',
                    p: 2,
                    pl:3,
                    // pr:smallScreen ? 0 :8,
                    display:'flex',
                    flexDirection:'column',
                    gap:1,
                   }}
                >
                <Stack
                direction={'row'}
                justifyContent={'space-between'}
                alignItems={'center'}
                >
              <Typography
              variant='h6'
              >
                Search in items
              </Typography>
              <IconButton
                onClick={()=>setOpenSearch(false)}              
              >
                <CloseIcon 
                fontSize="small"
                />
              </IconButton>
                </Stack>
                <Divider/>
                <Grid
                container
                spacing={1}
                sx={{
                  // p:1,
                }}
                >
                <Grid
                item
                sm={12}
                md={6}
                xs={12}
                >
                 <FormControl fullWidth>
                          <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                          <Select
                              labelId="demo-simple-select-label"
                              id="demo-simple-select"
                              value={dateCriterion}
                              label="Date criteria"
                              onChange={handleDateCriterialChange}
                              // defaultValue={'showAll'}
                          >
                              {
                          
                              
                              dateCriteria.map((Dc,index)=>{
                              const modifiedDc = {...Dc,dummy:`dummy ${index}`}
                              return (
                                  <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
                              )
                              
                          })
                              }
  
                          </Select>
                          </FormControl>
                </Grid>
                <Grid
                item
                sm={12}
                md={6}
                xs={12}
                >
                <Stack direction={'row'} gap={1}>
                          <DatePicker
                          slotProps={{textField:{size:'small',fullWidth:true}}}
                          label={dateCriterion==='atdo'?'Date':"From"}
                          value={fromDate}
                          onChange={newValue=>handleFromDate(newValue)}
                          disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                          />
                          <DatePicker
                              sx={{display:dateCriterion==='atdo'?'none':''}}
                              slotProps={{textField:{size:'small',fullWidth:true}}}
                              label="To"
                              value={toDate}
                              onChange={newValue=>handleToDate(newValue)}
                              disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                              />
                              
                       </Stack>
                </Grid>
                <Grid
                 item
                 sm={12}
                 md={6}
                 xs={12}
                >
                <TextField 
                  value={code}
                  onChange={(e)=>setCode(e.target.value)}
                  label="Code"
                  sx={{
                    width:'100%'
                  }}
                  />
                </Grid>
                <Grid
                 item
                 sm={12}
                 md={6}
                 xs={12}
                >
                       <Autocomplete
                          value={uom}
                          loading={uomsLoading}
                          // open={openUom}
                          // onOpen={() => {
                          //   setOpenUom(true);
                          // }}
                          // onClose={() => {
                          //   setOpenUom(false);
                          // }}
                          onChange={(event: any, newValue: any) => {
                            setUom(newValue);
                          }}
                          inputValue={uomInputValue}
                          onInputChange={(event, newInputValue) => {
                            setUomInputValue(newInputValue);
                          }}
                          options={uoms ? uoms : []}
                          getOptionLabel={(option:any)=>option?.description}
                          renderInput={(params) => <TextField {...params} label="UOM" />}
                          renderOption={(props, option, { inputValue })=>{
                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                            const descriptionParts = parse(option.description, descriptionMatches);
                            return (
                              <Box component='li' sx={{display:"flex"}} {...props} >
                                 <li style={{flexGrow:1}}>
                                <div>
                                  {descriptionParts?.map((part:any, index:number) => (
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
                </Grid>
                <Grid
                 item
                 sm={12}
                 md={6}
                 xs={12}
                >
                     <FormControl fullWidth>
        <InputLabel id="demo-simple-select-label">State</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={state}
          label="State"
          onChange={handleStateChange}
        >
            <MenuItem value="">none</MenuItem>
            {
                itemInfo?.object_state_dfn_by_type?.map((state:any)=>(
                    <MenuItem key = {state?.id} value={state?.description}>
                        {state?.description}
                    </MenuItem>
                ))
            }
          
        </Select>
      </FormControl>
                </Grid>
                <Grid
                 item
                 sm={12}
                 md={6}
                 xs={12}
                >
                        <Autocomplete
                            options={
                              categories?
                              categories.filter((obj:any, index:any, self:any) =>
                              index === self.findIndex((t:any) => t.description === obj.description))
                              :
                              []
                            }
                            value={category}
                            onChange={handlecategoryChange}
                            inputValue={categoryInputValue}
                            onInputChange={handlecategoryInputValueChange}
                            renderInput={(params) => <TextField {...params} label="Category" />}
                            getOptionLabel={(option:any)=>option?.description}
                            renderOption={(props, option, { inputValue })=>{
                              const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                              const descriptionParts = parse(option.description, descriptionMatches);
                              return (
                               
                                <Box component='li' sx={{display:"flex"}} {...props} >
                                   <li style={{flexGrow:1}}>
                                  <div>
                                    {descriptionParts?.map((part:any, index:number) => (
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
                </Grid>
                <div/>
                <Divider/>
                <Stack
                sx={{alignSelf:'center'}}
                direction={'row'}
                alignItems={'center'}
                spacing={1}
                >
                 <Button
            onClick={()=>{
              refetch()
              if(category){
                addSearchParam('category',category?.id)
              }
              if(uom){
                addSearchParam('uom',uom?.id)
              }
              if(code){
                addSearchParam('code',code)
              }
              if(state){
                addSearchParam('state',state)
              }
              setOpenSearch(false)
            }}
            size='small'>
              Search
            </Button>
            <Button
            onClick={()=>setOpenSearch(false)}
            size='small'
            variant='text'
            sx={{color:'black'}}
            >
              Cancel
            </Button>
                </Stack>
                </Box>
            </Modal>
        )
    }
      {
        <Drawer
        anchor="right"
        open={showItemDetail}
        onClose={()=>setShowItemDetail(false)}
    
        >
        <DrawerHeader/>
        <ItemDetail
         reference={reference}
         handleClose={()=>{
          setShowItemDetail(false)
          removePrams('detailOpen')
          removePrams('selectedItem')
      }}   
        />
        </Drawer>
      }
    </Box>
     
    )
}

