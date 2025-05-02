import { Autocomplete, Button, Divider, Fade, Grid, IconButton, Paper, Stack, TextField, Typography,useTheme } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import { useQuery } from "@tanstack/react-query";
import { useContext, useEffect, useMemo, useState } from "react";
import getItemsForDocumentBrowser from "../../api/Warehouse/item/getItemsForDocumentBrowser";
import { BranchContext } from "../../components/context/branchContext";
import getCategories from "../../api/Warehouse/category/getCategories";
import { constructCategory } from "../item/itemForm";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { GridColDef,GridRowModel, GridRowSelectionModel, GridToolbar } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../components/common/styledDataGrid";
import TrapFocus from '@mui/material/Unstable_TrapFocus';
interface BulkItemsProps {
    handleClose:()=>void,
    documentDef:string,
    handleAddItemsInbulk:(items:{
      code:string,
      name:string,
      qty:number,
      price:number,
      uom:string,
      uomDesc:string,
      tax:number,
      taxDesc:string,
      taxValue:number,
      category:string,
    }[]
  )=>void,
  disablePrice:boolean,
}
const columns: GridColDef[] = [
    { field: 'ArticleCode', headerName: 'Code',width:100},
    {field:'ArticleName',headerName:'Name',flex:1},
    {field:'preferenceDesc',headerName:'Category',flex:1},
    {field:'uomDesc',headerName:'UOM',flex:0.5},
    {field:'defaultPriceValue',headerName:'Price',flex:0.5},  
  ];
export default function BulkItems(props:BulkItemsProps){  
    const {handleClose,handleAddItemsInbulk,documentDef,disablePrice} = props
    const theme = useTheme()
    const {activeBranch} = useContext(BranchContext)
     const [category,setcategory] = useState<any>(null)
    const [categoryInputValue,setcategoryInputValue] = useState('')
    const selectedItemsColumns:GridColDef[] = useMemo(()=>{
      return [
        {field:'ArticleName',headerName:'Name',flex:1},
        {field:'uomDesc',headerName:'UOM',flex:0.5},
        {field:'qty',headerName:'Qty',flex:0.5,type:'number',editable:true,},  
        {field:'defaultPriceValue',headerName:'Price',flex:0.5,editable:!disablePrice},  
      ];
    },[disablePrice])
    const handlecategoryChange = (event: any, newValue: any) => {
    setcategory(newValue);
    };
    const handlecategoryInputValueChange = (event:any, newInputValue:any) => {
        setcategoryInputValue(newInputValue);
    }
    const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
    const [selectedItems,setSelectedItems] = useState<any[]>([])
    const handleProcessRowUpdate = (newRow: GridRowModel, oldRow: GridRowModel) => {
      // Update the rows state with the new data
      const updatedData = selectedItems.map((row) =>
        row.ArticleCode === newRow.ArticleCode ? newRow : row
      );
      setSelectedItems(updatedData);
  
      return newRow; // Return the updated row
    };
     const {data:categories} = useQuery({
              queryKey:['category',],
              queryFn:()=>getCategories({
                component:'CoMP000000060',
                reference:'1',
              }),
            })
    const {data:itemsForDB,isFetching} = useQuery({
        queryKey:['items_for_DB',activeBranch,category],
        queryFn:()=>getItemsForDocumentBrowser(
          {
            category:category?.code,
            gslType:1,
            branch:activeBranch,
            user:localStorage.getItem('code') as string,
            voucherDefinition:documentDef,
          }
        ),
        enabled:Boolean(activeBranch) && Boolean(category),
      })
const onContinueClick = ()=>{
  if(selectedItems.length > 0 ){
    handleAddItemsInbulk(
      selectedItems.map((item:any)=>(
        {
          code:item?.ArticleCode,
          name:item?.ArticleName,
          qty:item?.qty,
          price:Number(item?.defaultPriceValue),
          uom:item?.uomCode,
          uomDesc:item?.uomDesc,
          tax:item?.taxTypeCode,
          taxDesc:item?.taxTypeDesc,
          taxValue:item?.taxTypeValue,
          category:item?.preferenceDesc,
        }
      ))
    )
  }
}
useEffect(()=>{
  if(rowSelectionModel.length === 0){
    setSelectedItems([])
    return;
  }
  if(selectedItems.length === 0){
    const selectedItemDetails = itemsForDB?.filter((item:any)=>rowSelectionModel?.includes(item?.ArticleCode))
    setSelectedItems(selectedItemDetails?.map((item:any)=>({...item,qty:1})))
    return;
  }
  if(selectedItems.length > rowSelectionModel.length){
    setSelectedItems(selectedItems.filter((selected:any)=>rowSelectionModel.includes(selected?.ArticleCode)))
    return;
  }
  const selectedItemCodes = selectedItems.map((selected:any)=>selected?.ArticleCode)
  const newIds = rowSelectionModel.filter((id:any)=>!selectedItemCodes.includes(id)) // fiter items that are not selected already
  const newItemDetails = itemsForDB?.filter((item:any)=>newIds?.includes(item?.ArticleCode))?.map((item:any)=>({...item,qty:1}))
  setSelectedItems([...selectedItems,...newItemDetails])
},[rowSelectionModel])
    return (
       <>
        <Box
        sx={{
            display:'flex',
            flexDirection:'column'
        }}
        >
        <Box
        sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between',
            backgroundColor:'#f9f9fb',
            p:.5,
        }}
        >   
        <Typography>
            Add items in bulk
        </Typography>
        <IconButton
        onClick={handleClose}
        >
            <CloseIcon color="error"/>
        </IconButton>
            
        </Box>
        <Divider/>
      
            
            <Grid container>
                {/* item list grid */}
            <Grid item xs={12} sm={7}>
                <Box
                sx={{
                // backgroundColor:'#f1efef',
                p:1,
                height:'calc(98vh - 100px)',
                // overflowY:'auto',
                }}
                >
                <Stack spacing={1}>
                <Autocomplete
                    options={
                    categories?
                    constructCategory(
                        categories?.filter((obj:any, index:any, self:any) =>
                            index === self.findIndex((t:any) => t.description === obj.description))
                    )?.sort((a:any,b:any)=> -b.parentDesc.localeCompare(a.parentDesc))
                    :
                    []
                    }
                    groupBy={(option)=>option?.parentDesc}
                    renderGroup={(params) => (
                    <div key={params.key} style={{marginLeft:'8px'}}>
                        <div style={{ fontWeight: 'bold', padding: '5px' }}>{params.group}</div>
                        <ul style={{ paddingLeft: '20px', margin: 0,listStyle:'none'}}>{params.children}</ul>
                    </div>
                    )}
                    value={category}
                    onChange={handlecategoryChange}
                    inputValue={categoryInputValue}
                    onInputChange={handlecategoryInputValueChange}
                    renderInput={(params) => <TextField {...params}  label="Category"/>}
                    getOptionLabel={(option:any)=>option?.description}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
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
                
                 <Box
                  sx={{
                    height:'calc(98vh - 160px)',
                  }}
                 >
                 <StyledDataGrid
                    density='compact'
                    disableColumnFilter
                    disableColumnSelector
                    disableDensitySelector
                    loading={isFetching}
                    columns={columns}
                    rows={itemsForDB?itemsForDB:[]}
                    getRowId={(row)=>row.ArticleCode}
                    rowSelectionModel={rowSelectionModel}
                    onRowSelectionModelChange={(newRowSelectionModel) => {  
                        setRowSelectionModel(newRowSelectionModel);    
                    }}
                    // onRowDoubleClick={(params)=>{
                    //   setRowSelectionModel([...rowSelectionModel,params.row.code])
                    // }}
                    keepNonExistentRowsSelected
                    rowSelection
                    checkboxSelection
                    disableRowSelectionOnClick
                    slotProps={{
                        toolbar:{
                            showQuickFilter:true,
                            printOptions: { disableToolbarButton: true },
                            csvOptions: { disableToolbarButton: true },
                        }
                    }}
                 slots={{ toolbar: GridToolbar }}
               />
                 </Box>
                </Stack>
                </Box>
            </Grid>
            {/* selected items grid */}
            <Grid item xs={12} sm={5}>
             <Stack
              spacing={1}
              sx={{p:1,}}
              >
              <Box
               sx={{
                backgroundColor:'#f1efef',
                p:1,
               }}
              >
              <Typography>
                Selected Items
              </Typography>
              </Box>
              <Box
               sx={{
                backgroundColor:'#f8f9f9',
                height:'calc(98vh - 100px)',
                p:1,
               }}
              >
             
                 <StyledDataGrid
                    density='compact'
                    disableColumnFilter
                    disableColumnSelector
                    disableDensitySelector
                    columns={selectedItemsColumns}
                    rows={selectedItems?selectedItems:[]}
                    getRowId={(row)=>row.ArticleCode}
                    disableRowSelectionOnClick
                    editMode="row"
                    processRowUpdate={handleProcessRowUpdate}

                />
                
              </Box>
             </Stack>
            </Grid>
            </Grid>
            
        
      
        </Box>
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
                      left: 100,
                      right: 0,
                      m: 0,
                      p: 2,
                      borderWidth: 0,
                      borderTopWidth: 1,
                      height:60,
                      width:'85%'
                    }}
                  >
                    <Stack
                    >
                      
                      <Stack
                        gap={2}
                        direction="row"
                        sx={{
                          flexShrink: 0,
                          alignSelf:'flex-end',
                        }}
                      >
                        <Button 
                        size="small"  
                        variant="contained"
                        onClick={()=>{
                          onContinueClick();
                          handleClose();
                        }}
                        >
                          Continue
                        </Button>
                        <Button
                        sx={{
                          color:'black'
                        }}
                        variant="text" 
                        size="small" 
                        onClick={handleClose}
                        >
                          Cancel
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                </Fade>
              </TrapFocus>
       </>
    )
}