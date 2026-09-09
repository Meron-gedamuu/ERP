import { useContext, useEffect, useState } from "react"
import dayjs from 'dayjs'
import Box from '@mui/material/Box'
import {Stack, Autocomplete, useTheme, TextField, Grid, Button, Typography} from '@mui/material'
import getMinStockLevelReport from "../../../../api/report/stock report/getMinStockLevelReport"
import { useQuery } from "@tanstack/react-query"
import useReactRouterQuery from "../../../../Utils/hooks/useQuery"
import { BranchContext } from "../../../../components/context/branchContext"
import getStores from "../../../../api/Warehouse/store/getStores"
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { DatePicker } from "@mui/x-date-pickers"
import { StyledDataGrid } from "../../../../components/common/styledDataGrid"
import { GridColDef, GridRowSelectionModel, GridToolbarContainer, GridToolbarExport } from "@mui/x-data-grid"
import { useNavigate } from "react-router-dom"
import { sampleDocuments } from "../../../../Utils/sampleDocuments"
const date = dayjs()
function CustomToolbar() {
  return (
    <GridToolbarContainer>
      <GridToolbarExport printOptions={{disableToolbarButton:true}} />
    </GridToolbarContainer>
  );
}
const columns: GridColDef[] = [
    { field: 'articlecode', headerName: 'Item Code', width: 150,},
    {field:'articleName',headerName:'Item Name',flex:1},
    {field:'category',headerName:'Item Category',width:150},
    {field:'balance',headerName:'Balance',flex:0.5},
    { field: 'minLevel', headerName: 'Min Level', flex:.5},
    {
      field:'difference',
      headerName:'Difference',
      width:150,
      renderCell:(params)=>{
        const {row} = params
        return <span style={{color:(row.balance)<(row.minLevel)?'red':'green'}}>{(row.balance)-(row.minLevel)}</span>
      }
    }
  ];
export default function MinStockLevelReport(){
    const [filterDate,setFilterDate] = useState(date)
    const query = useReactRouterQuery();
    const selectedStore = query.get('store')
    const navigate = useNavigate();
    const storeRequest = sampleDocuments?.find((sample:any)=>sample?.voucherDef === '116')
    const [store,setStore] = useState<any>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
      const handleStoreChange = (event: any, newValue: any) => {
       setStore(newValue)
    }
        const handleStoreInputValueChange = (event:any, newInputValue:any) => {
            setStoreInputValue(newInputValue);
        }
    const {data:minStockLevel,refetch,isFetching} = useQuery({
        queryKey:['min-stockLEvel',store,date],
        queryFn:()=>getMinStockLevelReport(
          {store:store?.code as string,date:dayjs(filterDate).format('YYYY-MM-DD'),}
        ),
        // enabled:false
    })
    const theme = useTheme()
        const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
        const selectedItems = minStockLevel?.filter((item:any)=>rowSelectionModel?.includes(item?.articlecode))
        const handleStoreRequestClick = (event: React.MouseEvent<HTMLButtonElement>) => {
          if(storeRequest){
            navigate(`/document/${storeRequest?.name.replace(/\s/g, '-')}/new`,{state:{items:selectedItems?.map((item:any)=>(
              {
               ...item,
               description:item?.articleName,
               Qty: Math.abs(item?.minLevel - item?.balance),
               itemCategory:item?.prefCode,
               itemCode: item?.articlecode,
               uomCode: item?.uom,
               uomDesc: item?.uomDesc||'',
               taxValue: item?.taxTypeValue||15,
               taxId: item?.taxTypeCode||1,
              }
            ))}})
          }
        };
    
    const {activeBranch} = useContext(BranchContext)
       const {data:stores} = useQuery({
         queryKey:['store',activeBranch],
         queryFn:()=>getStores(activeBranch),
       })
    useEffect(()=>{
      const acitveStore = stores?.find((s:any)=>s?.code === selectedStore)
      if(acitveStore){
        setStore(acitveStore)
      }
    },[stores,selectedStore])
    useEffect(()=>{
      if(Array.isArray(stores) && stores?.length>0){
        const defaultStore = stores[0]
        if(stores.length === 1){
          setStore(defaultStore)
          return;
        }
      }
    },[stores])
    return (
       <Stack
       sx={{
        p:1,
       }}
       >
      <Grid
      container
      spacing={2}
      alignItems={'center'}
      sx={{
        background:'white',
        py:1
      }}
      >
        <Grid
        item
        xs={12}
        sm={3}
        >
           <Autocomplete
            sx={{width:250}}
            options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
            value={store}
            disabled={stores && Array.isArray(stores) && stores?.length === 1}
            onChange={handleStoreChange}
            inputValue={storeInputValue}
            onInputChange={handleStoreInputValueChange}
            renderInput={(params) => <TextField {...params} label="Store" />}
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
        <Grid
        item
        xs={12}
        sm={3}
        >
           <DatePicker 
            disableFuture 
            label="Date" 
            value={date} 
            onChange={(newValue:any)=>setFilterDate(newValue)} sx={{ml:1}}
            />
        </Grid>
        <Grid
          item
          xs={12}
          sm={3}
        >
          {
            rowSelectionModel?.length > 0 && storeRequest && (
              <Button
              id="min-new-transaction"
              aria-haspopup="true"
              onClick={handleStoreRequestClick}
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
               Store Request
              </Typography>
              </Button>
            )
          }
        </Grid>
        <Grid
        item
        xs={12}
        sm={3}
        >
          <Button
          size="small"
          onClick={()=>refetch()}
          >
            Run Report
          </Button>
        </Grid>
      </Grid>
        <Box sx={{width:'100%' ,mt:1,height:'80vh',background:'white',p:1,}}>
          <StyledDataGrid
                loading={isFetching}
                columns={columns}
                rows={minStockLevel?minStockLevel:[]}
                density='compact'
                getRowId={(row)=>row.articlecode}
                slots={{
                  toolbar:CustomToolbar
                 }}
                 rowSelectionModel={rowSelectionModel}
                 onRowSelectionModelChange={(newRowSelectionModel) => {  
                  setRowSelectionModel(newRowSelectionModel);    
                }}
                rowSelection
                checkboxSelection
                disableRowSelectionOnClick     
                />
        </Box>
       </Stack>
    )
}