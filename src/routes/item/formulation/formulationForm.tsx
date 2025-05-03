import { Autocomplete, Box, createFilterOptions, Divider,useTheme, IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TextField, Tooltip, Typography, Button, Paper, Fade, TableRow, FormControlLabel, Checkbox, CircularProgress, Skeleton } from "@mui/material";
import Close from '@mui/icons-material/Close'
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import { StyledTableCell, StyledTableRow } from "../itemDetail";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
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
import { useParams } from "react-router";
export interface IRawMaterialsRow {
    id:string,
    itemCode:string,
    itemName:string,
    uomCode:string,
    uomDesc:string,
    qty:number,
    unitCost:number,
    totalCost:number,
    itemCategory:string,
    conversionUomCodes:string[],
    formulationCode?:string
}
interface IFormulationFormProps {
    onClose:()=>void,
    onSave?:(data:IFormulationData)=>void,
    mode:'CREATE'|'EDIT',
    formulationToUpdate?:IFormulationData,
    ArticleCode:string|undefined
}
export default function FormulationForm(props:IFormulationFormProps){
    const {onClose,onSave,mode,formulationToUpdate,ArticleCode} = props
    const initialRowState: IRawMaterialsRow = {
        id:randomId(),
        itemCode:'',
        itemCategory:'',
        itemName:'',
        uomDesc:'',
        uomCode:'',
        qty:1,
        unitCost:0,
        totalCost:0,
        conversionUomCodes:[],
    }
    const [description,setDescription] = useState('')
    const [portion,setPortion] = useState('1')
    const [remark,setRemark] = useState('')
    const {mediumScreen} = useSmallScreen()
    const [rawMaterials,setRawMaterials] = useState<IRawMaterialsRow[]>([initialRowState])
    const [item,setItem] = useState<any>(null)
    const [itemInputValue,setItemInputValue] = useState('')
    const onlyOneItemLeft = rawMaterials?.length === 1
    const {activeBranch} = useContext(BranchContext)
    const theme = useTheme();
    const scrollRef = useRef<HTMLDivElement | null>(null)
    const emptyRowsExist = rawMaterials?.some((item)=> !item?.itemCode) // check if there are empty rows in line item table
    const [availableUoms,setAvailableUoms] = useState<
      {
        uomCode:string,
        uomDesc:string,
        isDefault:boolean,
      }[]
    >([])
    const {data:uoms,isLoading:uomsLoading} = useQuery({
      queryKey:['units2'],
      queryFn:()=>getLookups('Unit of Measurement','CoMP000000003'),
    })
    const {data:items} = useQuery({
        queryKey:['allItems',activeBranch],
        queryFn:()=>getItems({branch:activeBranch}),
      })
    const articleFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
      const handleRowChange = (rowId:string,name:string,value:string)=>{
       const rowsCopy = [...rawMaterials]
       const rowIndexToUpdate = rawMaterials    ?.findIndex((row)=>row?.id === rowId)
       const rowToUpdate = rawMaterials ?.find((row)=>row?.id === rowId)
       let updatedRow:any = {}
       if(rowIndexToUpdate !== -1 && rowToUpdate ){   
         updatedRow = {...rowToUpdate,[name]:value}
         rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
         setRawMaterials(rowsCopy)
       }
      }
      const setRowItemDetail = (rowId:string,...rowDetails:{[key:string]:any}[])=>{
        const rowsCopy = [...rawMaterials]
        const rowIndexToUpdate = rowsCopy?.findIndex((row)=>row?.id === rowId)
        const rowToUpdate = rowsCopy?.find((row)=>row?.id === rowId)
        let updatedRow:any = rowToUpdate
        if(rowIndexToUpdate !== -1 && rowToUpdate){
          for (const detail of rowDetails){
            updatedRow = {...updatedRow,[detail.name]:detail.value}
          }
          }
        rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
        setRawMaterials(rowsCopy)
      }
      const handleLineItemRemove = (id:string)=>{
        if(onlyOneItemLeft){
          return;
        }
        setItem(null);
        setRawMaterials(rawMaterials.filter((row:any)=>row.id !== id))
        }
        const handleLineItemAdd = ()=>{
          setItem(null)
          setItemInputValue('')
          setRawMaterials([...rawMaterials,initialRowState])
          scrollRef.current?.scrollIntoView({behavior:'smooth'})
        }
        const resetRow = (rowId:string,)=>{
            const rowsCopy = [...rawMaterials]
            const rowIndexToUpdate = rawMaterials?.findIndex((row)=>row?.id === rowId)
            const rowToUpdate = rawMaterials?.find((row)=>row?.id === rowId)
            let updatedRow:any = {}
            if(rowIndexToUpdate !== -1 && rowToUpdate){
               updatedRow = {
                ...rowToUpdate,
                itemCode:'',
                itemCategory:'',
                itemName:'',
                uomDesc:'',
                uomCode:'',
                qty:1,
                unitCost:0,
                totalCost:0,
                imageUrl:'',
              }
             rowsCopy.splice(rowIndexToUpdate,1,updatedRow)
             setRawMaterials(rowsCopy)
            }
    }
    const totalCost = useMemo(()=>{
        return rawMaterials?.filter((row)=>row?.itemCode).reduce((acc,cv)=>acc  + (Number(cv.qty) * Number(cv?.unitCost)),0)
    },[rawMaterials])
    const clearData = ()=>{
        setDescription('')
        setRemark('')
        setRawMaterials([initialRowState])
        setPortion('1');
    }
    const handleClose = ()=>{
        clearData();
        onClose();
    }
    const formulationMutation = useMutation({
      mutationKey:['update_formulation'],
      mutationFn:formulationToUpdate ? updateFormulation : createFormulation,
      onSuccess:(data,variables,context)=>{
        const formulationData = data[0]
        if(ArticleCode && onSave){
          onSave({
            id:formulationData?.formulationCode,
            description:formulationData?.productDescription,
            remark:'',
            rawMaterials:formulationData?.items?.map((item:any)=>(
              {
                id:item?.code,
                itemCode:item?.article,
                itemName:item?.articleName,
                uomCode:item?.uom,
                uomDesc:item?.uomDescription,
                qty:item?.quantity,
                unitCost:item?.unitCost,
                totalCost:item?.totalCost,
                itemCategory:'',
                conversionUomCodes:[],
                formulationCode:item?.code
              }
            )),
            totalCost:formulationData?.prodctCost,
            portion:formulationData?.portion,
        })
          onClose();
        }
      }
    })
    useEffect(()=>{
        if(mode === 'EDIT' && formulationToUpdate){
            setDescription(formulationToUpdate.description)
            setRemark(formulationToUpdate.remark||'')
            setRawMaterials(formulationToUpdate.rawMaterials);
            setPortion(String(formulationToUpdate.portion));
        }
    },[mode,formulationToUpdate])
    // useEffect(()=>{
    //   if(Array.isArray(uomConversionDefn) && uomConversionDefn?.length > 0){
    //       const conversionUoms = uomConversionDefn?.map((conv:any)=>(
    //         {
    //           uomCode:conv?.fromUOM,
    //           uomDesc:conv?.description,
    //           isDefault:false
    //         }
    //       ))
    //       const defaultUom = [{
    //         uomCode:uomConversionDefn[0]?.defaultUom,
    //         uomDesc:uomConversionDefn[0]?.defaultUomDescription,
    //         isDefault:true
    //       }]
    //       setAvailableUoms(conversionUoms.concat(defaultUom))
    //   }
    // },[uomConversionDefn])
    return (
      <Stack
       spacing={1}
       sx={{
        width:mediumScreen ? '100vw' : 900,
        p:1,
        height:'calc(100vh - 50px)'
       }}
       component={'form'}
       onSubmit={(e)=>{
        e.preventDefault();
       if(ArticleCode) {
        const payload:any =  {
          productDescription:description,
          remark,
          items:rawMaterials?.map((material)=>({...material,code:material?.formulationCode,uom:material?.uomCode})),
          prodctCost:totalCost,
          portion:Number(portion),
          product:ArticleCode,
          reference:ArticleCode,
        }
        if(formulationToUpdate){
          payload.formulationCode = formulationToUpdate?.id
        }
        // if(!formulationToUpdate){
        //   payload.productCode = ArticleCode
        // }
        formulationMutation.mutate(payload)
        return;
       }
      if(onSave){
        onSave({
          id:randomId(),
          description,
          remark,
          rawMaterials,
          totalCost,
          portion:Number(portion),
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
        <Stack
          direction={'row'}
          alignItems={'center'}
          spacing={1}
        >
        <IconButton
          onClick={handleClose}
        >
            <Close color="error"/>
        </IconButton>
        </Stack>
      </Stack>
      <Divider/>  
      <TextField
        placeholder="Description"
        value={description}
        onChange={(e)=>setDescription(e.target.value)}
        required
      />  
      <TextField
      placeholder="Portion"
      value={portion}
      onChange={(e)=>setPortion(e.target.value)}
      required
      />
       <Stack
         spacing={1}
         sx={{
            height:'calc(100vh - 260px)'
          }}
         >
       
      <TableContainer
       >
          <Table size="small">
            <TableHead>
              <StyledTableRow>
                <StyledTableCell
                sx={{width:'30%'}}
                >
                  Raw Materials
                </StyledTableCell>
                <StyledTableCell
                sx={{width:'15%'}}
                >
                  Qty
                </StyledTableCell>
                 <StyledTableCell
                  sx={{
                    width:'15%'
                  }}
                  >
                   UOM    
                </StyledTableCell> 
                    <StyledTableCell
                    sx={{width:'18%'}}
                    >
                      Unit Cost
                    </StyledTableCell>
                
               
                    <StyledTableCell
                    align="center"
                    sx={{width:'15%'}}
                    >
                     Total Cost
                   </StyledTableCell>
                   <StyledTableCell
                      align="center"
                      sx={{width:'7%'}}
                   />
              </StyledTableRow>
            </TableHead>
            <TableBody>
              {
                rawMaterials?.map((row)=>(
                 <>
                  <StyledTableRow key={row?.id}>
                <StyledTableCell>
                  <>
                  {
                  row?.itemCode?
                  (
                   <>
                 
                    <Stack>
                    <Box
                    sx={{
                     display:'flex',
                     alignItems:'flex-start',
                     justifyContent:'space-between',
                    }}
                  >
                   <Box
                   sx={{display:'flex',gap:1}}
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
                        mt:.5,
                        flexGrow:1
                    }}
                    defaultValue={row.itemName?.toLowerCase()}
                    InputProps={{readOnly:true}}
                  />
                     </Stack>
                   </Box>
                        
                        <Tooltip title="Clear">
                        <IconButton
                        onClick={()=>{
                          setItem(null)
                          setItemInputValue('')
                          resetRow(row.id)
                        }}
                        size='small'
                        >
                          <CloseIcon 
                          color='error'
                          fontSize="small"/>
                        </IconButton>
                        </Tooltip>
                     
                  </Box> 
                  </Stack>
                  
                   </>
                  ):
                  (
                    <Autocomplete
                  sx={{mt:1}}
                //   disabled={lineItemRows?.some((row=> Boolean(row?.referencedLineitem))) || fixedDirectItemSelection}
                  disableClearable
                  options={items ? items : []}
                  renderInput={(params) => <TableTextField required {...params} placeholder={'Select item'}/>}
                  value={item?.rowId === row?.id ? item : null}
                  inputValue={itemInputValue}
                  onInputChange={(event, newInputValue) => {
                    setItemInputValue(newInputValue);
                  }}
                  isOptionEqualToValue={(option,value)=>option?.ArticleCode === value?.ArticleCode}
                  popupIcon={null}
                  filterOptions = {articleFilterOptions}
                  onChange={(e,newValue:any)=>{
                    setItem({...newValue,rowId:row.id,source:'fromAutoComplete'})
                    setRowItemDetail(
                      row?.id,
                      {
                        name:'itemName',
                        value:newValue?.ArticleName,
                      },
                      {
                        name:'itemCode',
                        value:newValue?.ArticleCode,
                      },
                      {
                        name:'itemCategory',
                        value:newValue?.PreferenceName,
                      },
                    
                      {
                        name:'uomCode',
                        value:String(newValue?.uom)
                      },
                      {
                        name:'uomDesc',
                        value:String(newValue?.Unit)
                      }
                      )
                  }}
                  getOptionLabel={(option:any)=> `${option.ArticleName}`}
                  renderOption={(props, option, { inputValue })=>{
                    const nameMatches = match(option.ArticleName, inputValue, { insideWords: true });
                    const nameParts = parse(option.ArticleName, nameMatches);
                    const codeMatches = match(option.ArticleCode, inputValue, { insideWords: true });
                    const codeParts = parse(option.ArticleCode, codeMatches);
                    return (
                      <Box component='li' sx={{display:"flex"}} {...props} >
                         <li style={{flexGrow:1}}>
                        <div>
                          {nameParts.map((part:any, index:number) => (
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
                          {codeParts.map((part:any, index:number) => (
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
                  onChange={(e)=>{
                    handleRowChange(row.id,'qty',e.target.value)
                  }}
                  value={row?.qty}
                  InputProps={{
                  readOnly:!row?.itemCode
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
                           <Skeleton variant='text' width={'100%'} animation="wave"/>
                         ):
                         (
                           <Autocomplete
                           loading={uomsLoading}
                          //  defaultValue={uoms?.find((uom)=>uom?.isDefault)}
                           disableClearable
                           onChange={(e,newValue:any)=>{
                             // setItem({...newValue,rowId:row.id})
                             setRowItemDetail(
                               row?.id,
                               {
                                 name:'uomCode',
                                 value:newValue?.code,
                               },
                               {
                                 name:'uomDesc',
                                 value:newValue?.description,
                               },
                               )
                               
                           }}
                         
                           disabled={!row?.itemCode}
                           options={uoms}
                           getOptionLabel={(option:any)=>option?.description}
                           renderInput={(params) => <TableTextField {...params} placeholder='Uom'/>}
                           popupIcon={null}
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
                             cursor:'pointer'
                           }}
                           onClick={()=>{
                            setRowItemDetail(
                             row?.id,
                             {
                               name:'uomDesc',
                               value:'',
                             },
                           )
                           }}
                           >
                            {
                              row.uomDesc
                            }
                           </Typography>
                           {/* {
                            row?.conversionUomCodes?.length > 1 && (
                              <Typography
                              variant='caption'
                              sx={{
                               color:theme.palette.primary.main
                              }}
                              >
                               Other Units of measurments are available for selection
                              </Typography>
                            )
                           } */}
                        </Stack>
                      )
                   }
                   </>
                 
           
             </StyledTableCell>
               
                      <StyledTableCell>
                      <TableTextField
                            name={`unitCost`}
                            onChange={(e)=>{
                                handleRowChange(row.id,'unitCost',e.target.value)
                            }}
                            value={row?.unitCost}
                            type="number"
                            InputProps={{
                            readOnly:!row?.itemCode
                            }}
                    /> 
                      </StyledTableCell>
                    <StyledTableCell >
                      {
                        new Intl.NumberFormat('en-us',{maximumFractionDigits:3}).format(Number(row?.unitCost) * Number(row?.qty))
                      }
                   </StyledTableCell>
                <StyledTableCell>
                 <Tooltip
                 title={onlyOneItemLeft?"":"Remove"}
                 arrow={false}
                 placement="right-end"
                 >
                 <IconButton
                 onClick={()=>{
                  handleLineItemRemove(row?.id)
                 }}
                 >
                    <DoDisturbOnOutlinedIcon sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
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
         
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
        <Button
        onClick={handleLineItemAdd}
        // disable button when items are being selected from reference , when setting is enforced to be reference only or if line item table has empty (not filled) rows
        disabled = {emptyRowsExist} 
        disableRipple
        sx={{
         alignSelf:'flex-start',
          backgroundColor:'#f9f9fb',
          color:'#212529',
          display:'flex',
          alignItems:'center',
          gap:.5,
          '&:hover':{
            backgroundColor:'#f9f9fb',
            color:'#212529',
          }
        }}
        >
          <AddIcon color="primary" fontSize="small"/>
          <Typography variant="body2">
            Add New Row
          </Typography>
        </Button>
        <Typography>
            {
                `Total Cost : ${totalCost}`
            }
        </Typography>
        </Stack>
        <TextField
          placeholder="Remark"
          value={remark}
          onChange={(e)=>setRemark(e.target.value)}
        />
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
              left: `calc(100vw - 900px)`,
              right: 0,
              m: 0,
              p: 2,
              borderWidth: 0,
              borderTopWidth: 1,
              height:80,
            }}
          >
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              gap={2}
            >
              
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
                size="small"  variant="contained"
                type="submit"
                sx={{display:'flex',alignItems:'center',gap:.5}}
                disabled = {formulationMutation.isPending}
                >
                  <Typography variant='body2'>
                    {
                      'Save'
                    }
                  </Typography>
                  {
                    formulationMutation.isPending&&(<CircularProgress  size={'1rem'} color='inherit'/>)
                  }
                </Button>
              
                <Button
                sx={{
                  color:'black'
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