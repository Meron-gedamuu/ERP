import { Autocomplete, Box, Button, Checkbox, Divider, FormControlLabel, IconButton, Stack, TextField, Typography, useTheme } from "@mui/material";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import CloseIcon from '@mui/icons-material/Close'
import { useQuery } from "@tanstack/react-query";
import getLookups from "../../../api/common/getLookups";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import { useEffect, useState } from "react";
import { randomId } from "@mui/x-data-grid-generator";
interface PriceProps {
    closeForm:()=>void
    handleSave:(data:any)=>void,
    priceData:any,
    mode:'EDIT'|'CREATE',
    dataToUpdate?:any
}
export default function PriceForm(props:PriceProps){
const {closeForm,handleSave,priceData,mode,dataToUpdate} = props;
const {smallScreen} = useSmallScreen();
const [priceType,setPriceType] = useState<any|null>(null)
const [priceTypeInputValue,setPriceTypeInputValue] = useState('')
const [priceReference,setPriceReference] = useState<any|null>(null)
const [priceReferenceInputValue,setPriceReferenceInputValue] = useState('')
const [referenceValue,setReferenceValue] = useState<any|null>(null)
const [referenceValueInputValue,setReferenceValueInputValue] = useState('')
const [priceValue,setPriceValue] = useState('0')
const [isDefault,setIsDefault] = useState(false)
const theme = useTheme()
const {data:priceTypes,isLoading} = useQuery({
    queryKey:['pirce_types'],
    queryFn:()=>getLookups('Price Description','CoMP000000003')
})
const {data:priceReferences,isLoading:priceReferenceLoading} = useQuery({
    queryKey:['pirce_reference'],
    queryFn:()=>getLookups('Price Reference','CoMP000000003')
})
const handleSubmit = ()=> {
    const payload = {
      id:(mode === 'EDIT' && Boolean(dataToUpdate?.id)) ? dataToUpdate?.id :randomId(),
      value:Number(priceValue),
      isDefault,
      currency:'Curr000000001',
      priority:1,
      priceType,
    }
    console.log(payload)
    handleSave(payload);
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
            Price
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
            closeForm();
        }}
        >
        
        <Stack
        spacing={2}
        >
        <Autocomplete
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
            renderInput={(params) => <TextField {...params} label="Price Type" required/>}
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
            loading={priceReferenceLoading} 
            value={priceReference}
            onChange={(event: any, newValue: any) => {
            setPriceReference(newValue);
            }}
            inputValue={priceTypeInputValue}
            onInputChange={(event, newInputValue) => {
            setPriceReferenceInputValue(newInputValue);
            }}
            options={priceReferences ? priceReferences :[]}
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} label="Price Reference" required/>}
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
            loading={priceReferenceLoading} 
            value={referenceValue}
            onChange={(event: any, newValue: any) => {
            setReferenceValue(newValue);
            }}
            inputValue={referenceValueInputValue}
            onInputChange={(event, newInputValue) => {
            setReferenceValueInputValue(newInputValue);
            }}
            options={ priceReferences ? priceReferences :[] }
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} label="Price Reference Value" required/>}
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
        <FormControlLabel 
            control={<Checkbox size="small" checked={isDefault} onChange={(e)=>setIsDefault(e.target.checked)} />} 
            label="Is Default" 
            />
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