import { Close } from "@mui/icons-material";
import { Autocomplete, Box, Button, createFilterOptions, Divider, FormControl, Grid, IconButton, InputLabel, MenuItem, Select, SelectChangeEvent, Stack, TextField, Typography, useTheme } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useContext, useState } from "react";
import { BranchContext } from "../../components/context/branchContext";
import getItems from "../../api/Warehouse/item/getItems";
import parse from "autosuggest-highlight/parse";
import match from "autosuggest-highlight/match";
import { Dayjs } from "dayjs";
import getUsers from "../../api/User/getUsersForLogin";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
import getActiveProductionMachines from "../../api/schedule/getActiveProductionMachines";
import { DateTimePicker } from "@mui/x-date-pickers";
const statusList = [
    'pending',
    'in_progress',
    'completed',
]
interface IScheduleFilterProps {
    product:any,
    productInputValue:string,
    user:any
    userInputValue:string,
    customer:any
    customerInputValue:string,
    machine:any,
    machineInputValue:string,
    status:string,
    startTime:Dayjs|null,
    endTime:Dayjs|null,
    handleProductChagne: (newValue: any) => void,
    handleProductInputChagne: (newValue: string) => void
    handleUserChagne: (newValue: any) => void
    handleUserInputChagne: (newValue: string) => void
    handleCustomerChagne: (newValue: any) => void
    handleCustomerInputChagne: (newValue: string) => void
    handleMachineChagne: (newValue: any) => void
    handleMachineInputChagne: (newValue: string) => void
    handleStatusChange: (event: SelectChangeEvent) => void
    handleStartTimeChange: (newValue: Dayjs | null) => void
    handleEndTimeChange: (newValue: Dayjs | null) => void
    onClose: () => void
    handleFilterClick: () => void
}
export default function ScheduleFilters(props:IScheduleFilterProps){
const {
    product,
    productInputValue,
    customer,
    customerInputValue,
    endTime,
    handleCustomerChagne,
    handleCustomerInputChagne,
    handleEndTimeChange,
    handleMachineChagne,
    handleMachineInputChagne,
    handleProductChagne,
    handleProductInputChagne,
    handleStartTimeChange,
    handleStatusChange,
    handleUserChagne,
    handleUserInputChagne,
    machine,
    machineInputValue,
    startTime,
    status,
    user,
    userInputValue,
    onClose,
    handleFilterClick,
} = props
 const articleFilterOptions = createFilterOptions({
        stringify: (option:any) => option.ArticleName + option.ArticleCode
      });
const customerFilterOptions = createFilterOptions({
    stringify: (option:any) => option.name + option.OrganizationCode
});
const {activeBranch} = useContext(BranchContext)
const [openProduct,setOpenProduct] = useState(false)
const theme = useTheme();
const {data:products,isLoading:productsLoading} = useQuery({
    queryKey:['get_Products',activeBranch],
    queryFn:()=>getItems({branch:activeBranch,type:2}),
    enabled:openProduct
    })
const {data:forLoopUsers} = useQuery({
  queryKey:['4loop_users'],
  queryFn:getUsers,
})
 const {data:consigneeList} = useQuery({
    queryKey:['consigneeList'],
    queryFn:()=>getConsigneesForDocumentBrowser({
        gslType:6,
      })
})
  const {data:productionMachines} = useQuery({
            queryKey:['get_production_machines'],
            queryFn:()=>getActiveProductionMachines(),
        })
    return (
        <Stack
         spacing={1}
         sx={{
            p:1,
         }}
        >
        <Stack
         direction={'row'}
         alignItems={'center'}
         justifyContent={'space-between'}
        >
        <Typography>
            Filter Schedule
        </Typography>
        <IconButton onClick={onClose}>
            <Close color="error"/>
        </IconButton>
        </Stack>
        <Divider/>
        <Grid
         container
         spacing={1}
        >
        <Grid
         item
         xs={12}
         sm={4}
        >
        <Autocomplete
            options={
               products||[]
              }
              renderInput={(params) => <TextField {...params}
              label={`Product`} 
              />}
              sx={{
                width:'100%',
              }}
              open={openProduct}
              loading={productsLoading}
              onOpen={()=>setOpenProduct(true)}
              onClose={()=>setOpenProduct(false)}
              value={product}
              inputValue={productInputValue}
              onInputChange={(_,newValue)=>(
                handleProductInputChagne(newValue)
              )}
              filterOptions = {articleFilterOptions}
              onChange={(_,newValue)=>{
                handleProductChagne(newValue)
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
        </Grid>   
        <Grid
         item
         xs={12}
         sm={4}
        >
             <Autocomplete
                value={user}
                onChange={(e:any,newValue:any)=>{
                handleUserChagne(newValue)
                }}
                inputValue={userInputValue}
                onInputChange={(e:any,newValue:any)=>{
                handleUserInputChagne(newValue)
                }}
                
                options={forLoopUsers?forLoopUsers:[]}
                getOptionLabel={(option:any)=>option?.userName}
                renderInput={(params) => <TextField {...params} label="Users"/>}
                />
        </Grid>
        <Grid
         item
         xs={12}
         sm={4}
        >
             <Autocomplete
                    options={consigneeList?consigneeList:[]}
                    renderInput={(params) => <TextField {...params}
                    label={
                      'Customer' 
                    } 
                      />}
                    value={customer}
                    inputValue={customerInputValue}
                    onInputChange={(event, newInputValue) => {
                      handleCustomerInputChagne(newInputValue);
                    }}
                    filterOptions = {customerFilterOptions}
                    onChange={(event,newValue)=>{
                        handleCustomerChagne(newValue)
                    }}
                    getOptionLabel={(option:any)=> `${option.OrganizationCode}`}
                    renderOption={(props, option, { inputValue })=>{
                      const nameMatches = match(option.name, inputValue, { insideWords: true });
                      const nameParts = parse(option.name, nameMatches);
                      const codeMatches = match(option.OrganizationCode, inputValue, { insideWords: true });
                      const codeParts = parse(option.OrganizationCode, codeMatches);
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
        </Grid> 
        <Grid
         item
         xs={12}
         sm={4}
        >
              <Autocomplete
                        options={productionMachines||[]}
                        renderInput={(params) => <TextField {...params} label="Machine"/>}
                        getOptionLabel={(option:any)=> `${option?.name}`}
                        value={machine}
                        inputValue={machineInputValue}
                        onInputChange={(event, newInputValue) => {
                            handleMachineInputChagne(newInputValue);
                        }}
                        isOptionEqualToValue={(option,value)=>option?.id === value?.id}
                        onChange={(event,newValue)=>{
                            handleMachineChagne(newValue)
                        }}
                        />
        </Grid>
        <Grid item xs={12} sm={4}>
         <DateTimePicker
            label="Start Date & Time"
            sx={{
            width:'100%'
            }}
            value={startTime}
            onChange={(value)=>handleStartTimeChange(value)}
            />
        </Grid>
         <Grid item xs={12} sm={4}>
         <DateTimePicker
            label="End Date & Time"
            sx={{
            width:'100%'
            }}
            value={endTime}
            onChange={(value)=>handleEndTimeChange(value)}
            />
        </Grid>
        <Grid
         item
         xs={12}
         sm={4}
        >
        <FormControl fullWidth>
        <InputLabel id="schedule-status-select-label">Status</InputLabel>
        <Select
          labelId="schedule-status-select-label"
          id="schedule-status-select"
          value={status}
          label="Status"
          onChange={handleStatusChange}
        >
          {
            statusList.map((s)=>(
                <MenuItem key={s} value={s}>{s}</MenuItem>
            ))
          }
        </Select>
      </FormControl>
        </Grid>
        </Grid>
        <Divider/>
        <Stack
         alignSelf={'flex-end'}
         direction={'row'}
         alignItems={'center'}
         spacing={1}
        >
        <Button 
        size="small"
        onClick={()=>{
            handleFilterClick();
            onClose();
        }}
        >
            Search
        </Button>
           <Button 
           variant="text" 
           size="small"
           onClick={onClose}
           >
            Cancel
        </Button>
        </Stack>
        </Stack>
    )
}