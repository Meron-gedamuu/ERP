import { Autocomplete, Box, Button, Checkbox, Divider, FormControlLabel, IconButton, Stack, TextField, Typography, useTheme } from "@mui/material";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import CloseIcon from '@mui/icons-material/Close'
import { useMutation, useQuery } from "@tanstack/react-query";
import getLookups from "../../../api/common/getLookups";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useEffect, useState } from "react";
import { randomId } from "@mui/x-data-grid-generator";
import addValueExtn from "../../../api/Warehouse/item/addValueExtn";
import useReactRouterQuery from "../../../Utils/hooks/useQuery";
interface PriceProps {
    closeForm:()=>void
    handleSave:(data:any)=>void,
    priceData:any,
    formulationData:any[],
    relationData:any[],
    conversionData:any[],
    mode:'EDIT'|'CREATE',
    dataToUpdate?:any
}
export default function PriceForm(props:PriceProps){
const {closeForm,handleSave,priceData,mode,dataToUpdate,formulationData,relationData,conversionData} = props;
const {smallScreen} = useSmallScreen();
const query = useReactRouterQuery()
const itemCode = query.get('selectedItem')!
const [priceType,setPriceType] = useState<any|null>(null)
const [priceTypeInputValue,setPriceTypeInputValue] = useState('')
const [extnDescription,setExtnDescription] = useState('');
const [outlet,setOutlet] = useState<any|null>(null)
const [outletInputValue,setOutletInputValue] = useState('')
const [formulation,setFormulation] = useState<any|null>(null)
const [formulationInputValue,setFormulationInputValue] = useState('')
const [uomForPrice,setUomForPrice] = useState<any|null>(null)
const [uomFormPriceInputValue,setUomForPriceInputValue] = useState('')
const [priceValue,setPriceValue] = useState('0')
const [isDefault,setIsDefault] = useState(false)
const theme = useTheme()
const {data:priceTypes,isLoading} = useQuery({
    queryKey:['pirce_types'],
    queryFn:()=>getLookups('Price Description','CoMP000000003')
})
const valueExtnMutation = useMutation({
    mutationFn:addValueExtn,
    mutationKey:['value_extn_mutation'],
    onSuccess:()=>{
        const stateData = {
            id:(mode === 'EDIT' && Boolean(dataToUpdate?.id)) ? dataToUpdate?.id :randomId(),
            value:Number(priceValue),
            isDefault,
            currency:'Curr000000001',
            priority:1,
            priceType:extnDescription,
          }
        handleSave(stateData)
        closeForm();
    }
})
const handleSubmit = ()=> {
    
    const valueTypeStructure:any = {}
    if(formulation?.formulationCode){
        valueTypeStructure['Formulation'] = formulation.formulationCode
    }
    if(uomForPrice?.fromUOM){
        valueTypeStructure['UOM'] = uomForPrice?.fromUOM
    }
    const serverPaylod = {
        description:extnDescription,
        value:Number(priceValue),
        valueType:JSON.stringify(valueTypeStructure),
        code:itemCode,
        currency:'Curr000000001',
        priority:1,
    }
    if(!(valueTypeStructure?.UOM || valueTypeStructure?.Formulation || valueTypeStructure?.Relation)){
        return;
    }
    valueExtnMutation.mutateAsync(serverPaylod)
}
useEffect(()=>{
    if(mode === 'EDIT') {
        if(dataToUpdate?.priceType){
            setPriceType(dataToUpdate?.priceType)
        }
        if(dataToUpdate?.value){
            setPriceValue(dataToUpdate?.value)
        }
        if(typeof dataToUpdate?.isDefault === 'boolean'){
            setIsDefault(dataToUpdate?.isDefault)
        }
    }
},[dataToUpdate,mode])
useEffect(()=>{
    const noDefaultPrices = priceData?.every((p:any)=>!p?.isDefault)
    if(noDefaultPrices){
        setIsDefault(true)
    }
},[priceData])
useEffect(()=>{
    if(Array.isArray(priceTypes) && priceTypes?.length > 0) {
        const defaultPriceType = priceTypes?.find((pt:any)=>pt?.isDefault)
        if(defaultPriceType){
            setPriceType(defaultPriceType)
        }
    }
},[priceTypes])
    return (
     <Box
     sx={{
        width:smallScreen ? '100%' : 500,
        position:'relative',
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
        variant="h6"
        >
            Value
        </Typography>
        <IconButton
        onClick={closeForm}
        >
            <CloseIcon/>
        </IconButton>
        </Stack>
        <Divider/>
        <Stack
        spacing={1}
        component={'form'}
        onSubmit={(e)=>{
            e.preventDefault()
            handleSubmit();
        }}
        >
        <Stack
        spacing={2}
        >
        {/* <Autocomplete
            fullWidth
            loading={isLoading} 
            value={priceType}
            onChange={(event: any, newValue: any) => {
            setPriceType(newValue);
            }}
            inputValue={priceTypeInputValue}
            onInputChange={(event, newInputValue) => {
            setPriceTypeInputValue(newInputValue);
            }}
            options={priceTypes? priceTypes :[]}
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} label="Price Type"/>}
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
            /> */}
        <TextField
          label="Description"
          value={extnDescription}
          onChange={(e)=>setExtnDescription(e.target.value)}
        />
        <Autocomplete
            fullWidth
            value={outlet}
            onChange={(event: any, newValue: any) => {
            setOutlet(newValue);
            }}
            inputValue={outletInputValue}
            onInputChange={(event, newInputValue) => {
            setOutletInputValue(newInputValue);
            }}
            options={relationData}
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} label="Outlet"/>}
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
          <Autocomplete
            fullWidth
            value={formulation}
            onChange={(event: any, newValue: any) => {
            setFormulation(newValue);
            }}
            inputValue={formulationInputValue}
            onInputChange={(event, newInputValue) => {
            setFormulationInputValue(newInputValue);
            }}
            options={formulationData}
            getOptionLabel={(option:any)=>option?.productDescription}
            renderInput={(params) => <TextField {...params} label="Formulation"/>}
            renderOption={(props, option, { inputValue })=>{
            const descriptionMatches = match(option.productDescription, inputValue, { insideWords: true });
            const descriptionParts = parse(option.productDescription, descriptionMatches);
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
         <Autocomplete
            fullWidth
            value={uomForPrice}
            onChange={(event: any, newValue: any) => {
            setUomForPrice(newValue);
            }}
            inputValue={uomFormPriceInputValue}
            onInputChange={(event, newInputValue) => {
            setUomForPriceInputValue(newInputValue);
            }}
            options={conversionData}
            getOptionLabel={(option:any)=>option?.fromUOM}
            renderInput={(params) => <TextField {...params} label="UOM"/>}
            renderOption={(props, option, { inputValue })=>{
            const descriptionMatches = match(option.fromUOM, inputValue, { insideWords: true });
            const descriptionParts = parse(option.fromUOM, descriptionMatches);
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
        <TextField
        size="small"
        label="Price Value"
        value={priceValue}
        onChange={(e)=>{
            const value = e.target.value
            const sanitizedValue = value.replace(/[^0-9.]/g, '');
            setPriceValue(sanitizedValue)
           }}
        required
        />
        {/* <FormControlLabel 
            control={<Checkbox size="small" checked={isDefault} onChange={(e)=>setIsDefault(e.target.checked)} />} 
            label="Is Default" 
            /> */}
        </Stack>
        
         <div></div>
         <Button
         type="submit"
         size="small"
         sx={{
            alignSelf:'flex-end'
         }}
         >
            {
                mode === 'CREATE' ? 'Save' : 'Update'
            }
         </Button>
        </Stack>
     </Box>
    )
}