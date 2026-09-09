import {Box,Autocomplete,TextField,useMediaQuery, useTheme,Tooltip, createFilterOptions, Grid, Button} from '@mui/material'
import getPeriodByType from '../../../../api/common/getPeriodByType'
import { useQuery } from '@tanstack/react-query'
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getStores from '../../../../api/Warehouse/store/getStores';
import { useContext, useEffect } from 'react';
import { BranchContext } from '../../../../components/context/branchContext';

export default function BgFilters(props:any){
    const {
        period,
        handlePeriodChange,
        periodInputValue ,
        handlePeriodInputValueChange ,
        store,
        handleStoreChange ,
        storeInputValue,
        handleStoreInputValueChange ,
        setStore,
        refetch
    } = props
    const theme = useTheme()
    const {activeBranch} = useContext(BranchContext)
    const smallScreen = useMediaQuery(theme.breakpoints.down('sm'))
    const periodFilterOptions = createFilterOptions({
        stringify: (option:any) => `${new Date(option.start).toLocaleDateString()}` + `${new Date(option.end).toLocaleDateString()}`
      });
    const {data:periods} = useQuery({
        queryFn:getPeriodByType,
        queryKey:['period']
      })
      const {data:stores} = useQuery({
        queryKey:['store',activeBranch],
        queryFn:()=>getStores(activeBranch),
      })
      useEffect(()=>{
        if(Array.isArray(stores) && stores?.length>0){
          const defaultStore =  stores[0]
          if(stores.length === 1){
            setStore(defaultStore)
            return;
          }
        }
      },[stores])
  
    return (
          <Grid
          container
          spacing={1}
          sx={{
            p:1,
            background:'white'
          }}
          alignItems={'center'}
          >
            <Grid
            item
            xs={12}
            sm={3}
            >
                 <Autocomplete
                        
                        sx={{width:250}}
                        value={period}
                        onChange = {handlePeriodChange}
                        filterOptions={periodFilterOptions}
                        inputValue = {periodInputValue}
                        onInputChange={handlePeriodInputValueChange}
                        options={
                          periods?periods?.filter((obj:any, index:any, self:any) =>
                          index === self.findIndex((t:any) => t.periodName === obj.periodName))
                          : []
                        }
                        getOptionLabel={(option:any)=>option?.periodName}
                        renderInput={(params) => <TextField {...params} label="Period" />}
                        renderOption={(props, option, { inputValue })=>{
                          const nameMatches = match(option.start, inputValue, { insideWords: true });
                          const nameParts = parse(option.start, nameMatches);
                          const codeMatches = match(option.end, inputValue, { insideWords: true });
                          const codeParts = parse(option.end, codeMatches);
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
                                    {new Date(part.text).toLocaleDateString().toLowerCase()}
                                    {/* {part.text.toLowerCase()} */}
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
                                    {new Date(part.text).toLocaleDateString().toLowerCase()}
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
            <Button
            size='small'
            onClick={()=>refetch()}
            >
              Run Report
            </Button>
          </Grid>
          </Grid>
    )
} 