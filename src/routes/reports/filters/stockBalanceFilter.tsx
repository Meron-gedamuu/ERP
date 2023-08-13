import { useState } from 'react';
import {Grid,Autocomplete,TextField,Box} from '@mui/material'
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import getStores from '../../../api/getStores'
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material';
export default function SBFilters(){
    const theme = useTheme()
    const {data:stores} = useQuery({
        queryFn:getStores,
        queryKey:['store'],
      })
      const [store,setStore] = useState<{
        code:string;
        description:string;
      }|null>(null)
      const [storeInputValue,setStoreInputValue] = useState('')
    const filterData = [
        {label:'F1',id:0},{label:'F2',id:1}
    ]
    return (
       
       
        <Grid container spacing={4} sx={{mt:1}}>
        <Grid xs={12} sm={4}>
        <Autocomplete
                          options={stores}
                          value={store}
                          onChange={(event: any, newValue: any) => {
                            setStore({
                              description:newValue?.description,
                              code:newValue?.code
                            });
                          }}
                          inputValue={storeInputValue}
                          onInputChange={(event, newInputValue) => {
                            setStoreInputValue(newInputValue);
                          }}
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
        <Grid xs={12} sm={4}>
        <Autocomplete
        size='small'
        disablePortal
        id="combo-box-demo"
        options={filterData}
        sx={{ml:1}}
        renderInput={(params) => <TextField {...params} label="Item" />}
      />
        </Grid>
       
        <Grid xs={12} sm={3}>
        <DatePicker sx={{ml:1}}/>
        </Grid>
       </Grid>
       
    )
}
