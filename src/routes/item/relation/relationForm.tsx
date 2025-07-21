import { Autocomplete, Box, Button, Divider, IconButton, Stack, TextField,Typography,useTheme} from "@mui/material";
import useSmallScreen from "../../../Utils/hooks/useSmallScreen";
import { useQuery } from "@tanstack/react-query";
import getLookups from "../../../api/common/getLookups";
import { useState } from "react";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import CloseIcon from '@mui/icons-material/Close'
import getStores from "../../../api/Warehouse/store/getStores";
interface RelationPropsForm {
    onClose:()=>void
}
export default function RelationForm(props:RelationPropsForm){
    const {onClose} = props
    const theme = useTheme();
    const {smallScreen} = useSmallScreen();
    const [relationType,setRelationType] = useState<any>(null)
    const [relationTypeInputValue,setRelationTypeInputValue] = useState('')
    const {data:relationTypes,isLoading:relationsLoading} = useQuery({
        queryKey:['paymentMethods'],
        queryFn:()=>getLookups('Article Relation Type','CoMP000000003'),
      })
     const {data:stores,isLoading:storesLoading} = useQuery({
        queryKey:['get_stores'],
        queryFn:()=>getStores(),
      })
      const [store,setStore] = useState<any>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
    return (
        <Stack
          spacing={1}
          sx={{
            width:smallScreen ? '100%' : 500,
          }}
        >
        <Stack
          direction={'row'}
          alignItems={'center'}
          justifyContent={'space-between'}
        >
        <Typography>
            New Relation
        </Typography>
        <IconButton
          onClick={onClose}
        >
            <CloseIcon color="error"/>
        </IconButton>
        </Stack>
        <Divider/>
        <Autocomplete
            loading={relationsLoading}
            value={relationType}
            onChange={(event: any, newValue: any) => {
            setRelationType(newValue);
            }}
            inputValue={relationTypeInputValue}
            onInputChange={(event, newInputValue) => {
            setRelationTypeInputValue(newInputValue);
            }}
            options={relationTypes ? relationTypes:[]}
            isOptionEqualToValue={(option,value)=> option.code === value.code}
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} placeholder="Relation Type"/>}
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
        {/* <TextField
          placeholder = {relationType?.description || 'Relation'}
        /> */}
           <Autocomplete
            loading={storesLoading}
            value={store}
            onChange={(event: any, newValue: any) => {
            setStore(newValue);
            }}
            inputValue={storeInputValue}
            onInputChange={(event, newInputValue) => {
            setStoreInputValue(newInputValue);
            }}
            options={stores ? stores:[]}
            // isOptionEqualToValue={(option,value)=> option.code === value.code}
            getOptionLabel={(option:any)=>option?.description}
            renderInput={(params) => <TextField {...params} placeholder="Store"/>}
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
          placeholder="Remark"
        />
        <Divider/>
        <Button
          size="small"
          sx={{
            alignSelf:'flex-end'
          }}
         >
            Save
        </Button>
        </Stack>
    )
}