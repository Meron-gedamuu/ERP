import { Autocomplete, Button, Divider, Fade, Grid, IconButton, Paper, Stack, TextField, Typography,useTheme } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import DeleteIcon from '@mui/icons-material/Delete'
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
import { ROW } from "./documentPrepareForm";
interface BulkItemsProps {
    handleClose:()=>void,
    documentDef:string,
    viewMode:'inPage'|'modal',
    setRowItemDetail?: (rowId: string, ...rowDetails: {
      [key: string]: any;
  }[]) => void,
    addLineItemWithValues?: (values: {
    unitAmnt: string;
    defaultPrice?:string;
    itemCategory: string;
    itemCode: string;
    uomCode: string;
    uomDesc: string;
    taxableAmount: number;
    taxAmount: number;
    totalAmount: number;
    taxValue: number;
    taxId: string;
    unitPrice: number;
    defaultUomCode: string;
    description: string;
},appendExisting?:boolean) => void,
    handleAddItemsInbulk?:(items:{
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
  handleEmptyLineItemAdd?: () => void,
  existingLineItems?: ROW[],
  valueIsTaxInclusive:boolean,
  valueType:string,
  handleLineItemRemove?: (id: string, removeAll: boolean) => void,
  clearItems?:boolean;
  unitAdjType?: 'Amount' | '%';
  unitAdjValue?: number;
  unitAdjSignal?: number; // increments when apply is clicked
  unitAdjClearSignal?: number; // increments when clear is clicked
  disablePrice:boolean,
}
const columns: GridColDef[] = [
    // { field: 'ArticleCode', headerName: 'Code',width:100},
    {field:'ArticleName',headerName:'Name',flex:1},
    // {field:'preferenceDesc',headerName:'Category',flex:1},
    // {field:'uomDesc',headerName:'UOM',flex:0.5},
    // {field:'defaultPriceValue',headerName:'Price',flex:0.5},  
  ];
export default function BulkItems(props:BulkItemsProps){  
    const {handleClose,handleAddItemsInbulk,documentDef,viewMode,handleEmptyLineItemAdd,existingLineItems,addLineItemWithValues,valueIsTaxInclusive,valueType,handleLineItemRemove,setRowItemDetail,clearItems,unitAdjType,unitAdjValue,unitAdjSignal,unitAdjClearSignal} = props
    const theme = useTheme()
    const {activeBranch} = useContext(BranchContext)
     const [category,setCategory] = useState<any>(null)
    const [categoryInputValue,setCategoryInputValue] = useState('')
    const handleCategoryChange = (event: any, newValue: any) => {
    setCategory(newValue);
    };
    const handleCategoryInputValueChange = (event:any, newInputValue:any) => {
        setCategoryInputValue(newInputValue);
    }
    const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
    const [selectedItems,setSelectedItems] = useState<any[]>([])
    // console.log(selectedItems.length,selectedItems)
    const [selectedItemsBackup,setSelectedItemsBackup] = useState<any[] | null>(null)
    console.log('backup',selectedItemsBackup);
    const handleProcessRowUpdate = (newRow: GridRowModel, oldRow: GridRowModel) => {
      // Update the rows state with the new data
      const updatedData = selectedItems.map((row) =>
        row.ArticleCode === newRow.ArticleCode ? newRow : row
      );
      setSelectedItems(updatedData);
      if(setRowItemDetail){
        const id = existingLineItems?.find((item)=>item?.itemCode === newRow?.ArticleCode)?.id
        if(id){
          const calculatedUnitPrice =  valueType==='NotApplicable'? 0 :valueIsTaxInclusive? (Number(newRow?.defaultPriceValue)/(1+Number(newRow?.taxTypeValue)/100)) : Number(newRow?.defaultPriceValue)
          const taxAmount = valueType==='NotApplicable'?0:
          valueIsTaxInclusive?
          (Number(newRow?.qty) * Number(newRow?.defaultPriceValue))/(1+(Number(newRow?.taxTypeValue)/100))*(Number(newRow?.taxTypeValue)/100)
          :
          (Number(newRow?.taxTypeValue)/100)*(Number(newRow?.qty) * Number(newRow?.defaultPriceValue))
          const totalAmount = valueType==='NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(newRow?.qty) * Number(newRow?.defaultPriceValue))/(1+(Number(newRow?.taxTypeValue)/100)) : (Number(newRow?.qty) * Number(newRow?.defaultPriceValue))
          setRowItemDetail(id,{name:'Qty',value:newRow?.qty},{name:'unitAmnt',value:newRow?.defaultPriceValue},{name:'defaultPrice',value:newRow?.defaultPriceValue},{name:'unitPrice',value:calculatedUnitPrice},{name:'taxAmount',value:taxAmount},{name:'totalAmount',value:totalAmount},{name:'taxableAmount',value:totalAmount})
        }
      }
      return newRow; // Return the updated row
    };

    // Apply unit adjustment to visible selected items grid price column
    useEffect(()=>{
      if(!unitAdjSignal){
        return;
      }
      if(selectedItems.length === 0){
        return;
      }
      // backup once on first apply in a series
      setSelectedItemsBackup(selectedItems)
      const adjusted = selectedItems.map((row:any)=>{
        // const currentPrice = Number(row?.defaultPriceValue) || 0
        const currentPrice = Number(row?.defaultPriceValue) || 0
        const delta = unitAdjType === 'Amount' ? (unitAdjValue||0) : (currentPrice * ((unitAdjValue||0)/100))
        const newPrice = currentPrice + delta
        return { ...row, defaultPriceValue: newPrice }
      })
      setSelectedItems(adjusted)
    },[unitAdjSignal])

    // Clear unit adjustment and restore original prices
    useEffect(()=>{
      if(!unitAdjClearSignal){
        return;
      }
      if(Array.isArray(selectedItemsBackup)){
        setSelectedItems(selectedItemsBackup.map((i:any)=>({...i,defaultPriceValue:i?.basePrice})))
      }
      setSelectedItemsBackup(null)
    },[unitAdjClearSignal])

    const handleRemoveRow = (articleCode: string) => {
      // Remove from selectedItems
      setSelectedItems(selectedItems.filter(item => item.ArticleCode !== articleCode));
      // Remove from rowSelectionModel
      setRowSelectionModel(rowSelectionModel.filter(id => id !== articleCode));
      // Handle line item removal if available
      if(handleLineItemRemove){
        console.log('existingLineItems',existingLineItems)
        const id = existingLineItems?.find((item)=>item?.itemCode === articleCode)?.id
        console.log('id',id)
        if(id){
          handleLineItemRemove(id, true);
        }
      }
    };

    const handleClearAll = () => {
      // Clear all selected items
      setSelectedItems([]);
      setRowSelectionModel([]);
      
      // Handle line item removal for all items if available
      if(handleLineItemRemove && existingLineItems){
        existingLineItems.forEach((item) => {
          if(item?.id){
            handleLineItemRemove(item.id, true);
          }
        });
      }
      
      // Call handleEmptyLineItemAdd if available
      if(handleEmptyLineItemAdd){
        handleEmptyLineItemAdd();
      }
    };

    const selectedItemsColumns: GridColDef[] = [
      {field:'ArticleName',headerName:'Name',flex:1},
      {field:'uomDesc',headerName:'UOM',flex:0.5},
      {field:'qty',headerName:'Qty',flex:0.5,type:'number',editable:true,},  
      {field:'defaultPriceValue',headerName:'Price',flex:0.5,editable:true},
      {
        field: 'actions',
        headerName: 'Actions',
        width: 80,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <IconButton
            size="small"
            color="error"
            onClick={() => handleRemoveRow(params.row.ArticleCode)}
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        ),
      },
    ];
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
  if(selectedItems.length > 0 && handleAddItemsInbulk ){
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
    if(handleEmptyLineItemAdd){
      handleEmptyLineItemAdd()
    }
    return;
  }
  // new insertion to selected items
  if(selectedItems.length === 0){
    const selectedItemDetails = itemsForDB?.filter((item:any)=>rowSelectionModel?.includes(item?.ArticleCode))
    setSelectedItems(selectedItemDetails?.map((item:any)=>({...item,qty:1,basePrice:item?.defaultPriceValue})))
    if(addLineItemWithValues){
      const selectedItem = selectedItemDetails?.[0];
      const calculatedUnitPrice =  valueType==='NotApplicable'? 0 :valueIsTaxInclusive? (Number(selectedItem?.defaultPriceValue)/(1+selectedItem?.taxTypeValue/100)) : Number(selectedItem?.defaultPriceValue)
      const taxAmount = valueType==='NotApplicable'?0:
      valueIsTaxInclusive?
      (Number(selectedItem?.defaultPriceValue))/(1+(selectedItem?.taxTypeValue/100))*(selectedItem?.taxTypeValue/100)
      :
      (selectedItem?.taxTypeValue/100)*(Number(selectedItem?.defaultPriceValue))
      const totalAmount = valueType==='NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(selectedItem?.defaultPriceValue))/(1+(selectedItem?.taxTypeValue/100)) : (Number(selectedItem?.defaultPriceValue))
      addLineItemWithValues(
        {
          unitAmnt:selectedItem?.defaultPriceValue,
          defaultPrice:selectedItem?.defaultPriceValue,
          itemCategory:selectedItem?.preferenceDesc,
          itemCode:selectedItem?.ArticleCode,
          uomCode:selectedItem?.uomCode,
          uomDesc:selectedItem?.uomDesc,
          taxableAmount:totalAmount,
          taxAmount:taxAmount,
          totalAmount:totalAmount,
          taxValue:selectedItem?.taxTypeValue,
          taxId:selectedItem?.taxTypeCode,
          unitPrice:calculatedUnitPrice,
          defaultUomCode:selectedItem?.uomCode,
          description:selectedItem?.ArticleName,
        },
        false
      )
    }
    return;
  }
  // remove items from selected items
  if(selectedItems.length > rowSelectionModel.length){
    setSelectedItems(selectedItems.filter((selected:any)=>rowSelectionModel.includes(selected?.ArticleCode)))
    const itemToRemove = selectedItems.filter((selected:any)=>!rowSelectionModel.includes(selected?.ArticleCode))
    if(handleLineItemRemove && itemToRemove[0]){
      const id = existingLineItems?.find((item)=>item?.itemCode === itemToRemove[0]?.ArticleCode)?.id
      if(id){
        handleLineItemRemove(id,true)
      }
    }
    return;
  }
  // add new items to selected items
  const selectedItemCodes = selectedItems.map((selected:any)=>selected?.ArticleCode)
  const newIds = rowSelectionModel.filter((id:any)=>!selectedItemCodes.includes(id)) // fiter items that are not selected already
  const newItemDetails = itemsForDB?.filter((item:any)=>newIds?.includes(item?.ArticleCode))?.map((item:any)=>({...item,qty:1,basePrice:item?.defaultPriceValue}))
  setSelectedItems([...selectedItems,...newItemDetails])
  if(addLineItemWithValues && newItemDetails?.length > 0){
    const selectedItem = newItemDetails?.[0];
    const calculatedUnitPrice =  valueType==='NotApplicable'? 0 :valueIsTaxInclusive? (Number(selectedItem?.defaultPriceValue)/(1+selectedItem?.taxTypeValue/100)) : Number(selectedItem?.defaultPriceValue)
    const taxAmount = valueType==='NotApplicable'?0:
    valueIsTaxInclusive?
    (Number(selectedItem?.defaultPriceValue))/(1+(selectedItem?.taxTypeValue/100))*(selectedItem?.taxTypeValue/100)
    :
    (selectedItem?.taxTypeValue/100)*(Number(selectedItem?.defaultPriceValue))
    const totalAmount = valueType==='NotApplicable' ? 0 : valueIsTaxInclusive ? (Number(selectedItem?.defaultPriceValue))/(1+(selectedItem?.taxTypeValue/100)) : (Number(selectedItem?.defaultPriceValue))
    addLineItemWithValues(
      {
        unitAmnt:selectedItem?.defaultPriceValue,
        defaultPrice:selectedItem?.defaultPriceValue,
        itemCategory:selectedItem?.preferenceDesc,
        itemCode:selectedItem?.ArticleCode,
        uomCode:selectedItem?.uomCode,
        uomDesc:selectedItem?.uomDesc,
        taxableAmount:totalAmount,
        taxAmount:taxAmount,
        totalAmount:totalAmount,
        taxValue:selectedItem?.taxTypeValue,
        taxId:selectedItem?.taxTypeCode,
        unitPrice:calculatedUnitPrice,
        defaultUomCode:selectedItem?.uomCode,
        description:selectedItem?.ArticleName,
      },
      true,
    )
  }
},[rowSelectionModel])
useEffect(()=>{
  if(clearItems){
    setSelectedItems([]);
    setRowSelectionModel([]);
    setCategory(null);
    setCategoryInputValue('')
  }
},[clearItems])
    return (
       <>
        <Box
        sx={{
            display:'flex',
            flexDirection:'column'
        }}
        >
        {
          viewMode === 'modal' && (
        <>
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
            </>
          )
        }
      
            
            <Grid container>
                {/* item list grid */}
            <Grid item xs={12} sm={4}>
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
                    onChange={handleCategoryChange}
                    inputValue={categoryInputValue}
                    onInputChange={handleCategoryInputValueChange}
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
                    onRowDoubleClick={(params)=>{
                      console.log(params)
                    }}
                    keepNonExistentRowsSelected
                    rowSelection
                    checkboxSelection
                    // disableRowSelectionOnClick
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
            <Grid item xs={12} sm={8}>
             <Stack
              spacing={1}
              sx={{p:1,}}
              >
              <Box
               sx={{
                backgroundColor:'#f1efef',
                p:1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
               }}
              >
              <Typography>
                Selected Items
              </Typography>
              {selectedItems.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  onClick={handleClearAll}
                  startIcon={<DeleteIcon />}
                >
                  Clear All
                </Button>
              )}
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
                    rows={selectedItems ? selectedItems : []}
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
          {
            viewMode === 'modal' && (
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
            )
          }
       </>
    )
}