import { Autocomplete, Divider, FormControl,Button, Grid, IconButton, InputLabel, MenuItem, Paper, Stack, TextField, Typography, useTheme, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, InputBase, Tooltip } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import RemoveCircleOutlineOutlinedIcon from '@mui/icons-material/RemoveCircleOutlineOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import Select,{SelectChangeEvent} from '@mui/material/Select'
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from 'react-cssfx-loading';
import {useContext, useEffect, useState } from "react";
import useDate from "../../Utils/hooks/useDate";
import dateCriteria from "../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import getUsers from "../../api/User/getUsersForLogin";
import TuneIcon from '@mui/icons-material/Tune';
import getReferencedDocumentList from "../../api/document/getReferencedDocumentList";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import Collapse from '@mui/material/Collapse';
import getLineItemReferenceHistory from "../../api/document/getLineItemReferenceHistory";
import Checkbox from '@mui/material/Checkbox';
import TaxEnums from "../../Utils/taxEnums";
import { ROW } from "./documentPrepareForm";
import { randomId } from "@mui/x-data-grid-generator";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import { BranchContext } from "../../components/context/branchContext";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import getUserDetail from "../../api/User/getUserDetail";
interface ItemsFromReferencedProps {
    handleClose:()=>void,
    references:any,
    referingDocumentCode:number,
    handleAddItems:(referedDocumentDef:string,data:any[])=>void,
    lineitems:ROW[],
    qtyRule:string;
}
export default function ItemsFromReferenced(props:ItemsFromReferencedProps){
    const {handleClose,references,referingDocumentCode,handleAddItems,lineitems,qtyRule} = props
    const [selectedItems,setSelectedItems] = useState<any[]>([])
    const [referencedLineitems,setReferencedLineItems] = useState<{
        document:string,
        lineitems:any[]
    }[]>([])
    
    // const handleAllSelection = ()=> {
    //     if(referencedLineitems.length > 0) {
    //      const itemsToSelect =  referencedLineitems?.filter((referedItem:any)=> referedItem?.qtyDue > 0)
    //      const itemsToSelectWithQty = itemsToSelect?.map((lineItem:any)=>({ ...lineItem,Qty:lineItem?.qtyDue}))
    //     // console.log(itemsToSelectWithQty)
    //      setSelectedItems(itemsToSelectWithQty)
    //     }
    // }
    const theme = useTheme()
    const checkIfItemIsSelected = (lineiItemCode:string)=>{
      const isSelected = selectedItems?.findIndex((item:any)=>item?.code === lineiItemCode)
      return isSelected !== -1 
    }
    const handleLineitemSelection = (item:any)=>{
        setSelectedItems([...selectedItems,item])
    }
    const decrement = (lineItemCode:string)=> {
        const index = selectedItems.findIndex((item:any)=>item?.code === lineItemCode)
        const selectedItem = selectedItems.find((item:any)=>item?.code === lineItemCode)
        const  updatedItem = {...selectedItem,Qty:(Number(selectedItem?.Qty) - 1)} 
        const selectedItemsCopy = [...selectedItems]
        selectedItemsCopy.splice(index,1,updatedItem)
        setSelectedItems(selectedItemsCopy)
    }
    const increment = (lineItemCode:string)=> {
        const index = selectedItems.findIndex((item:any)=>item?.code === lineItemCode)
        const selectedItem = selectedItems.find((item:any)=>item?.code === lineItemCode)
        const  updatedItem = {...selectedItem,Qty:(Number(selectedItem?.Qty) + 1)} 
        const selectedItemsCopy = [...selectedItems]
        selectedItemsCopy.splice(index,1,updatedItem)
        setSelectedItems(selectedItemsCopy)
    }
    const handleQtyChange = (lineItemCode:string,value:string)=> {
        const index = selectedItems.findIndex((item:any)=>item?.code === lineItemCode)
        const selectedItem = selectedItems.find((item:any)=>item?.code === lineItemCode)
        const  updatedItem = {...selectedItem,Qty:(Number(value) > selectedItem?.qtyDue || Number(value) < 0 ) ? selectedItem?.qtyDue : Math.abs(Number(value))} 
        const selectedItemsCopy = [...selectedItems]
        selectedItemsCopy.splice(index,1,updatedItem)
        setSelectedItems(selectedItemsCopy)
    }
    const [selectedDocument,setSelectedDocument] = useState('')
    const [selectedDocumentsHistory,setSelectedDocumentsHistory] = useState<string[]>([])
    const [dateCriterion,setDateCriterion]= useState<string>('daily')
   const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const [code,setCode] = useState('')
  const [user,setUser] = useState<any>(null)
  const [userInputValue,setUserInputValue] = useState('')
  const [consignee,setConsignee] = useState<any>(null)
  const [consigneeInputValue,setConsigneeInputValue] = useState('')
  const {activeBranch}  = useContext(BranchContext)
  const [branch,setBranch] = useState<any>([])
  const [branchInputValue,setBranchInputValue] = useState('')
 const [branchSelectionOff,setBranchSelectionOff] = useState(true)
  const [refereceDocumet,setReferenceDocument] = useState<any>(references?.at(0))
  const [referenceDocumentInputValue,setRefereneDocumentInputValue] = useState('')
  const {data:userDetail,isLoading:userDetailLoading} = useQuery({
    queryKey:['userDetail'],
    queryFn:()=>getUserDetail({userCode:localStorage.getItem('code') as string}),
  })
  const {data:referedDocuments,isInitialLoading,refetch,isRefetching} = useQuery({
    queryKey:['document_list',],
    queryFn:() => getReferencedDocumentList({
      voucherDefinition:refereceDocumet?.referenceObject,
      relationalStates:refereceDocumet?.states,
      startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
      user:user?.usercode,
      consignee:consignee?.code,
      code:[code].join(','),
      branch:branch?.length>0?branch?.map((b:any)=>b?.code)?.join(','):userDetail?.at(0)?.organizationunitdefinition?.map((b:any)=>b?.code)?.join(','),
    }),
    // enabled:false
    
  })
  const {data,isInitialLoading:lineItemsLoading,isRefetching:lineitemsRefetching} = useQuery({
    queryKey:['referenced_lineitems',selectedDocument],
    queryFn:() => getLineItemReferenceHistory(selectedDocument,`${referingDocumentCode}`),
    enabled:Boolean(selectedDocument)
  })
    
    const removeFromSelected = (code:string)=>{
        const itemIndex = selectedItems.findIndex((selected:any)=>selected.code === code)
        let currentStateCopy = [...selectedItems]
        currentStateCopy.splice(itemIndex,1)
        setSelectedItems(currentStateCopy)
    }
    const [hovered,setHovered] = useState({
        hovered:false,
        id:'',
    })
    const {data:forLoopUsers} = useQuery({
        queryKey:['4loop_users'],
        queryFn:getUsers,
      })
      const {data:consignees} = useQuery({
        queryKey:['consignees'],
        queryFn:()=>getConsigneesForDocumentBrowser({
            gslType:6
          })
      })
   const getReferedQty = (code:string)=>{
    return lineitems?.find((item)=>item.referencedLineitem === code)?.Qty
   }
 
    useEffect(()=>{
      if(Array.isArray(data) && data?.length > 0) {
        const documentCodeArray = data?.map((d:any)=>d?.voucher)
        const documentCode = Array.from(new Set(documentCodeArray))[0]
        setReferencedLineItems([...referencedLineitems, {
            document:documentCode,
            lineitems:data
        }])
      }
    },[data])

    // useEffect(()=>{
    //   let alreadySelectedItemCodes:string[] = []
    //   let alreadyReferedItems:any[] = []
    //   if(Array.isArray(referencedLineitems) && referencedLineitems?.length > 0){
    //     const alreadySelectedItems = lineitems?.filter((lineitem)=>lineitem.referencedLineitem)
    //     if(alreadySelectedItems.length > 0){
    //       alreadySelectedItemCodes = alreadySelectedItems?.map((alreadySelected)=>alreadySelected.referencedLineitem as string)
    //     }
    //     // filter items that are already in the main line item table and that are not in selected lists 
    //     alreadyReferedItems = referencedLineitems?.filter((referenced:any)=>alreadySelectedItemCodes?.includes(referenced?.code ))?.filter((referenced:any)=>!checkIfItemIsSelected(referenced?.code))
    //     setSelectedItems(selectedItems?.concat(alreadyReferedItems?.map((selected:any)=>({...selected,Qty:getReferedQty(selected?.code)}))))
    //   }
    // },[lineitems,referencedLineitems])

    useEffect(()=>{
        if(Array.isArray(userDetail?.at(0)?.organizationunitdefinition) && userDetail?.at(0)?.organizationunitdefinition?.length>0){
          setBranch(userDetail?.at(0)?.organizationunitdefinition?.filter((b:any)=>b?.code === activeBranch))
          if(userDetail?.at(0)?.organizationunitdefinition?.length>1){
            setBranchSelectionOff(false)
          }
        }
      },[userDetail,activeBranch])
    return (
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
            Add items from reference documents
        </Typography>
        <IconButton
        onClick={handleClose}
        >
            <CloseIcon color="error"/>
        </IconButton>
            
        </Box>
        <Divider/>
         {/* document selection and filtering panel */}
         <Box
         sx={{
            p:1,
            backgroundColor:'#EBEDEF'
         }}
         >
           
          <Grid container columnSpacing={2} rowSpacing={1} alignItems={'center'}>
          <Grid item xs={12} sm={3}>
                   <Stack spacing={2} direction={'row'}>
                   <Autocomplete
                   disabled = {selectedItems?.length > 0}
                   sx={{width:'100%'}}
                    value={refereceDocumet}
                    onChange={(e:any,newValue:any)=>{
                    setReferenceDocument(newValue)
                    }}
                    inputValue={referenceDocumentInputValue}
                    onInputChange={(e:any,newValue:any)=>{
                    setRefereneDocumentInputValue(newValue)
                    }}
                    options={references?references:[]}
                    getOptionLabel={(option:any)=>option?.name}
                    renderInput={(params) => <TextField {...params} label="Select Document Type"/>}
                    />
                   </Stack>
        </Grid>
                    <Grid item xs={12} sm={3}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                    <Select
                        labelId="demo-simple-select-label"
                        id="demo-simple-select"
                        value={dateCriterion}
                        label="Date criteria"
                        onChange={handleDateCriterialChange}
                        sx={{
                            background:'white'
                        }}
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
                    <Grid item xs={12} sm={3}>
                    <DatePicker
                    slotProps={{textField:{size:'small',fullWidth:true}}}
                    label={dateCriterion==='atdo'?'Date':"From"}
                    value={fromDate}
                    onChange={newValue=>handleFromDate(newValue)}
                    disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                    />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                    <DatePicker
                    sx={{display:dateCriterion==='atdo'?'none':''}}
                    slotProps={{textField:{size:'small',fullWidth:true}}}
                    label="To"
                    value={toDate}
                    onChange={newValue=>handleToDate(newValue)}
                    disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
                    />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                    <TextField
                    fullWidth
                    value={code}
                    onChange={(e)=>setCode(e.target.value)}
                    label='Code'
                 />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                   <Autocomplete
                   sx={{width:'100%'}}
             value={user}
             onChange={(e:any,newValue:any)=>{
              setUser(newValue)
             }}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
                  renderInput={(params) => <TextField {...params} label="Users"/>}
             />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                   <Autocomplete
                    value={consignee}
                    onChange={(e:any,newValue:any)=>{
                    setConsignee(newValue)
                    }}
                    inputValue={consigneeInputValue}
                    onInputChange={(e:any,newValue:any)=>{
                    setConsigneeInputValue(newValue)
                    }}
                    options={referedDocuments?.consignees?.consignee ? referedDocuments?.consignees?.consignee :[]}
                    getOptionLabel={(option:any)=>option?.name}
                    renderInput={(params) => <TextField {...params} label={referedDocuments?.consignees?.gslName}/>}
             />
                    </Grid>
                    <Grid item xs={12} sm={3}>
                       <Stack
                       spacing={1}
                       direction={'row'}
                       alignItems={'center'}
                       >
                         <Autocomplete
                            multiple
                            disabled = {branchSelectionOff}
                            value={branch}
                            onChange={(event: any, newValue: any) => {
                            setBranch(newValue);
                            }}
                        inputValue={branchInputValue}
                        onInputChange={(event, newInputValue) => {
                            setBranchInputValue(newInputValue);
                            }}
          options={userDetail?.at(0)?.organizationunitdefinition?userDetail?.at(0)?.organizationunitdefinition:[]}
          getOptionLabel={(option:any)=>option?.branchdesc}
          renderInput={(params) => <TextField {...params} label="Branch" size='small' />}
          renderOption={(props, option, { inputValue })=>{
              const descriptionMatches = match(option.branchdesc, inputValue, { insideWords: true });
              const descriptionParts = parse(option.branchdesc, descriptionMatches);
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
                       <Button
                        onClick={()=>refetch()}
                        size="small"
                        sx={{
                            display:'flex',
                            alignItems:'center',
                            gap:.5,
                        }}
                        >
                        <TuneIcon fontSize="small"/>
                        <Typography variant="caption">
                            Search
                        </Typography>
                        </Button>
                       </Stack>
                    </Grid>
                 </Grid>
         </Box>
     <Grid container sx={{position:'relative',minHeight:'90vh'}}>  
            <Grid 
            item xs={12} sm={7} sx={{backgroundColor:'#f9f9fb',}}>
                <Box
                sx={{
                p:1,                
                overflowY:'auto',
                display:'flex',
                flexDirection:'column',
                }}
                > 
                {
                    (isRefetching || isInitialLoading) ?
                    (
                    <Box sx={{alignSelf:'center'}}>
                    <FadingBalls color="black"/>
                    </Box>
                    )
                    :
                    (
                        <Stack >
                      {
                        referedDocuments?.reference_data?.map((document:any)=>(
                           <Stack>
                             <Box
                            key={document?.code}
                            onMouseEnter={()=>{
                                setHovered({
                                    hovered:true,
                                    id:document?.code
                                })
                            }}
                            onMouseLeave={()=>{
                                setHovered({
                                    hovered:false,
                                    id:''
                                })
                            }}
                            sx={{
                                display:'flex',
                                alignItems:'center',
                                justifyContent:'space-between',
                                mt:2,
                                border:'1px solid white',
                                p:1,
                                backgroundColor:'#f1f4f9',
                                color:'#5E6161',
                                '&:hover':{
                                    color:'#4382ff'
                                }
                            }}
                            >
                            <Stack>
                                <Typography variant="body1">
                                    {document?.code}
                                </Typography>
                                <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                                <Typography variant="body2">
                                    Date: {new Date(document?.IssuedDate).toDateString()}
                                </Typography>
                                <Typography variant="body2">
                                    User: {document?.userName}
                                </Typography>
                                </Box>
                            </Stack>
                              <IconButton
                               sx={{
                                visibility:(hovered.hovered&&(hovered.id === document?.code))?'visible':'hidden'
                            }}
                            onClick={()=>{
                                setSelectedDocument(document?.code)
                                setSelectedDocumentsHistory([...selectedDocumentsHistory,document?.code])
                            }}
                              >
                                <KeyboardArrowDownIcon/>
                              </IconButton>
                              
                            </Box>
                             {
                                selectedDocumentsHistory?.includes(document?.code) && (
                                    <Collapse in={selectedDocumentsHistory?.includes(document?.code)}>
                                    <Stack
                                    spacing={1}
                                    sx={{p:.5,}}
                                    >
                                     {
                                      lineItemsLoading || lineitemsRefetching ? (
                                        <Typography variant="caption">
                                            Loading...
                                        </Typography>
                                      ):
                                      (
                                        <TableContainer>
                                        <Table size='small'>
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>
                                                        Item
                                                    </TableCell>
                                                    <TableCell>
                                                        Qty
                                                    </TableCell>
                                                    <TableCell>
                                                        Remaining Qty
                                                    </TableCell>
                                                    <TableCell>
                                                        Consumed Qty
                                                    </TableCell>
                                                    {/* <TableCell>
                                                        <Tooltip
                                                        title="Select all"
                                                        >
                                                        <Checkbox 
                                                        size="small"
                                                        // onClick={handleAllSelection}
                                                        />
                                                        </Tooltip>
                                                    </TableCell> */}
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {
                                                    referencedLineitems?.find((rl)=>rl.document === document?.code)
                                                    ?.lineitems
                                                    ?.filter((referedItem:any)=> referedItem?.qtyDue > 0)
                                                    ?.map((lineItem:any)=>(
                                                        <TableRow
                                                        key={lineItem?.code}
                                                        >
                                                        <TableCell 
                                                        sx={{
                                                            color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                                            
                                                            }}
                                                            >
                                                            {
                                                                lineItem.name
                                                            }
                                                        </TableCell>
                                                        <TableCell
                                                         sx={{
                                                            color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                                            
                                                            }}
                                                        >
                                                            {
                                                                Number(lineItem.quantity)
                                                            }
                                                        </TableCell>
                                                        <TableCell
                                                         sx={{
                                                            color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                                            
                                                            }}
                                                        >
                                                            {
                                                                lineItem.qtyDue 
                                                                }
                                                        </TableCell>
                                                        <TableCell
                                                         sx={{
                                                            color:checkIfItemIsSelected(lineItem?.code)?theme.palette.primary.main:''
                                                            
                                                            }}
                                                        >
                                                            {
                                                                lineItem.qtyConsumed
                                                            }
                                                        </TableCell>
                                                        <TableCell>
                                                            <Checkbox
                                                             size="small"
                                                             onClick={(e)=>{
                                                                if(checkIfItemIsSelected(lineItem?.code)){
                                                                    removeFromSelected(lineItem?.code)
                                                                    return;
                                                                }
                                                                handleLineitemSelection(
                                                                    {
                                                                        ...lineItem,Qty:lineItem?.qtyDue
                                                                    }
                                                                )
                                                            }}
                                                            checked = {checkIfItemIsSelected(lineItem?.code)}
                                                             />
                                                        </TableCell>
                                                        </TableRow>
                                                    ))
                                                }
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                      )
                                     }
                                     <IconButton 
                                     size="small"
                                     onClick={()=>{
                                        setSelectedDocument('')
                                        setSelectedDocumentsHistory(selectedDocumentsHistory?.filter(sd=>sd!==document?.code))
                                     }}
                                     sx={{alignSelf:'flex-end'}}>
                                         <KeyboardArrowUpIcon fontSize="small"/>
                                     </IconButton>
                                    </Stack>
                                 </Collapse>
                                )
                             }
                            </Stack>
                        ))
                      }
                       </Stack>
                    )
                }
                </Box>
            </Grid>
            {/* selected items grid */}
            <Grid item xs={12} sm={5} >
                <Paper
                sx={{
                    p:1,
                    borderRadius:0,
                    boxShadow:'none',
                    overflowY:'auto',
                    display:'flex',
                    flexDirection:'column',
                }}
                >
                <Box
                sx={{
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'space-between',
                    p:1,
                }}
                >
                <Typography variant="h6">
                    Selected Items : {selectedItems.length}
                </Typography>
                <Typography>
                    Total Quantity : {selectedItems?.reduce((acc:any,cv:any)=>acc+cv?.Qty,0)}
                </Typography>
                <Button
                    disabled = {selectedItems.length === 0}
                    size="small"
                    onClick={()=>{
                    handleAddItems(
                        refereceDocumet?.referenceObject,
                        selectedItems?.map((selected:any)=>{
                            // const unitAmnt = (Number(selected?.unitAmt) + ((TaxEnums[selected?.tax as 1||2||3||4]/100) * Number(selected?.unitAmt)))?.toFixed(3)
                            return   {
                                Qty:selected?.Qty,
                                description:selected?.name,
                                unitAmnt:selected?.unitAmt,
                                itemCategory:selected?.category,
                                itemCode:selected?.article,
                                uomCode:selected?.uomCode,
                                uomDesc:selected?.uom,
                                referencedLineitem:selected?.code,
                                referencedDocumentCode:selected?.voucher,
                                taxId:`${selected?.tax}`,
                                imageUrl:(Array.isArray(selected?.images)&&selected?.images?.length>0) ? selected?.images?.at(0) : '',
                                serialData:(Array.isArray(selected?.serial_definition)&&selected?.serial_definition?.length>0) ? 
                                            selected?.serial_definition?.map((s:any)=>(
                                                {
                                                    id:randomId(),
                                                    serialDefCode:s?.serialDefinition,
                                                    isMandatory: s?.isMandantory,
                                                    description: s?.description,
                                                    serialNumber: s?.number,
                                                    remark:s?.remark||''
                                                }
                                            )) :
                                            null
                            }
                        }
                    )
                    )
                    handleClose();
                    }}
                 >
                        Add Items
                </Button>
                </Box>
                <Divider/>
                {
                 selectedItems.length > 0 ?
                 (
                    selectedItems?.map((selectedItem:any)=>(
                        <Box
                        key={selectedItem?.code}
                        sx={{
                        display:'flex',
                        alignItems:'center',
                        justifyContent:'space-between',
                        p:1,
                        mt:.5,
                        }}
                    >
                    <Typography variant="body2">
                        {
                            `[${selectedItem?.article}] ${selectedItem?.name}`
                        }
                    </Typography>
                     <Box
                     sx={{display:'flex',alignItems:'center',gap:2}}
                     >
                         <Box
                    sx={{
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'space-between',
                    borderRadius:'4px',
                    border:'1px solid black',
                    width:130,
                    overflowX:'hidden',
                    }}
                    >
                    <IconButton
                     disabled = {selectedItem?.Qty <= 1 || qtyRule === 'Fixed'}
                     size="small"
                     onClick={()=>decrement(selectedItem?.code)}
                     >
                    <RemoveCircleOutlineOutlinedIcon fontSize="small"/>
                    </IconButton>
                    <Box sx={{ml:2}}>
                    <InputBase
                    type="number"
                    inputProps={{
                        min:1,
                        max:selectedItem?.qtyDue
                    }}
                    value={ selectedItem?.Qty}
                    onChange={(e)=>handleQtyChange(selectedItem?.code,e.target.value === '0' ? '1' : e.target.value)}
                    readOnly = {qtyRule === 'Fixed'}
                    />
                    </Box>
                    <IconButton 
                    disabled = {selectedItem?.Qty === selectedItem?.qtyDue || qtyRule === 'Fixed'}
                    size="small"
                    onClick={()=>increment(selectedItem?.code)}
                    >
                    <AddCircleOutlineOutlinedIcon fontSize="small"/>
                    </IconButton>
                    </Box>
                    <IconButton 
                    onClick={()=>removeFromSelected(selectedItem?.code)}
                    size="small">
                    <CloseIcon 
                    sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                    </IconButton>
                     </Box>
                   
                    </Box>
                    ))
                 )
                 :
                 (
                    <Typography variant="body2" sx={{alignSelf:'center',marginTop:'30%'}}>
                        click on the check box from the left pane to select items
                    </Typography>
                 )
                }
              {/* <Stack
              direction={'row'}
              alignItems={'center'}
              spacing={1}
              sx={{
                alignSelf:'flex-end',
                position:'absolute',
                right:2,
                bottom:1,
            }}
              >
                  <Button
                    disabled = {selectedItems.length === 0}
                    size="small"
                    onClick={()=>{
                    handleAddItems(
                        refereceDocumet?.referenceObject,
                        selectedItems?.map((selected:any)=>({
                            Qty:selected?.Qty,
                            description:selected?.name,
                            unitAmnt:(Number(selected?.unitAmt) + ((TaxEnums[selected?.tax as 1||2||3||4]/100) * Number(selected?.unitAmt)))?.toFixed(3),
                            itemCategory:selected?.category,
                            itemCode:selected?.article,
                            uomCode:selected?.uomCode,
                            uomDesc:selected?.uom,
                            referencedLineitem:selected?.code,
                            referencedDocumentCode:selected?.voucher,
                            taxId:`${selected?.tax}`,
                            imageUrl:(Array.isArray(selected?.images)&&selected?.images?.length>0) ? selected?.images?.at(0) : '',
                            serialData:(Array.isArray(selected?.serial_definition)&&selected?.serial_definition?.length>0) ? 
                                        selected?.serial_definition?.map((s:any)=>(
                                            {
                                                id:randomId(),
                                                serialDefCode:s?.serialDefinition,
                                                isMandatory: s?.isMandantory,
                                                description: s?.description,
                                                serialNumber: s?.number,
                                                remark:s?.remark||''
                                            }
                                        )) :
                                        null
                        }))
                    )
                    handleClose();
                    }}
                 >
                        Add Items
                </Button>
                <Button 
                color="inherit"
                size="small"
                onClick={handleClose}
                >
                    Cancel
                </Button>
              </Stack> */}
                </Paper>
            </Grid>
     </Grid>
        </Box>
    )
}