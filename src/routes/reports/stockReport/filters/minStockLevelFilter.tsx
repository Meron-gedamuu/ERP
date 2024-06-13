import {Grid,Autocomplete,TextField,Box,useTheme} from '@mui/material'
import getStores from '../../../../api/Warehouse/store/getStores';
import { useQuery } from '@tanstack/react-query';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { useContext } from 'react';
import { BranchContext } from '../../../../components/context/branchContext';
export default function MSLFilters(props:any){
  const {storeValue,storeInputValue,handleStoreValueChange,handleStoreInputValueChange,date,handleDateChange
  } = props
 const theme = useTheme()
 const {activeBranch} = useContext(BranchContext)
    const {data:stores} = useQuery({
      queryFn:()=>getStores(activeBranch),
      queryKey:['store'],
    })
    return (     
        <Box sx={{display:'flex',gap:3,mt:1}}>
          <Box>
          <Autocomplete
                          sx={{width:250}}
                          options={stores?stores?.filter((s:any)=>s.parentId === activeBranch):[]}
                          value={storeValue}
                          onChange={handleStoreValueChange}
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
          </Box>
          <Box>
          <DatePicker disableFuture label="Date" value={date} onChange={handleDateChange} sx={{ml:1}}/>
          </Box>
        </Box>
      
       
    )
}