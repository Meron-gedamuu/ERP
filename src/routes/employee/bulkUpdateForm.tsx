import { Close } from '@mui/icons-material'
import { Autocomplete, Box, Button, Divider, Grid, IconButton, Stack, TextField, Typography,useTheme } from '@mui/material'
import getOrganizationDef from '../../api/User/getOrganizationDef'
import { useMutation, useQuery,useQueryClient } from '@tanstack/react-query'
import match from 'autosuggest-highlight/match'
import parse from 'autosuggest-highlight/parse'
import * as React from 'react'
import taxes from '../../Utils/taxes'
import employeeBulkUpdate from '../../api/User/employeeBulkUpdate'
import toast,{Toaster} from 'react-hot-toast'
interface Props{
    onClose:()=>void,
    employees:string[];
    clearSelectedEmployees:()=>void
}
export default function EmployeeBulkUpdateForm(props:Props){
    const {onClose,employees,clearSelectedEmployees} = props
    const [openDepts,setOpenDepts] = React.useState(false)
    const queryClient = useQueryClient()
    const {data:departments,isLoading:deptsLoading} = useQuery({
      queryKey:['get_departemens'],
      queryFn:()=>getOrganizationDef('LKUP000000492'),
      enabled:openDepts
    })
    const [department,setDepartment] = React.useState<any>(null)
    const [departmentInputValue,setDepartmentInputValue] = React.useState('')
    const [tax,setTax] = React.useState<any[]>([])
    const [taxInputValue,setTaxInputvalue] = React.useState('')
    const theme = useTheme()
    const bulkActionMutation = useMutation({
        mutationFn:employeeBulkUpdate,
        mutationKey:['employee_bulk_update'],
        onSuccess:()=>{
            toast.success('Employees Updated Successfully')
            clearSelectedEmployees()
            onClose()
            queryClient.invalidateQueries({
                queryKey:['userForDb']
            })
            },
        onError:(error)=>{
            toast.error(error.message)
        }
    })
    const handleBulkUpdate = ()=>{
        if(bulkActionMutation.isPending){
            return;
        }
        const payload = {
            employee:employees,
            department:department?.code,
        }
        bulkActionMutation.mutate(payload)
    }
    return (
       <>
        <Stack  
         sx={{
            py:1,
            borderRadius:1,
            width:'100%',
            height:400,
            position:'relative'
         }}
         spacing={1}
        >
           <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
           >
            <Typography>
                Bulk Update - Employees
            </Typography>
            <IconButton size='small' onClick={onClose}>
                <Close color='error'/>
            </IconButton>
          </Stack> 
          <Divider/>
          <Stack
            spacing={1}
            sx={{
                p:1,
                height:288,
                overflow:'auto',
            }}
          >
            <Grid
             container
             alignItems={'center'}
             rowSpacing={1.5}
            >
                <Grid
                 item
                 xs={12}
                 sm={4}
                >
                <Typography variant='body2'>
                    Department
                </Typography> 
                </Grid>
                 <Grid
                 item
                 xs={12}
                 sm={8}
                >
            <Autocomplete
                options={departments||[]}
                value={department}
                onChange={(event: any, newValue: any) => {
                    setDepartment(newValue);
                }}
                open={openDepts}
                loading={deptsLoading}
                onOpen={()=>setOpenDepts(true)}
                onClose={()=>setOpenDepts(false)}
                sx={{width:'100%'}}
                inputValue={departmentInputValue}
                onInputChange={(event, newInputValue) => {
                    setDepartmentInputValue(newInputValue);
                }}
                renderInput={(params) => <TextField {...params} label="Department" />}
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
                 sm={4}
                >
                <Typography variant='body2'>
                    Tax
                </Typography> 
                </Grid>
                 <Grid
                 item
                 xs={12}
                 sm={8}
                >
             <Autocomplete
                 options={taxes.filter(tax=>tax.forEmployee)}
                 multiple
                 value={tax}
                 inputValue={taxInputValue}
                 onChange={(e,newvValue:any)=>{
                  setTax(newvValue)
                 }}
                 onInputChange={(e,newvValue:any)=>{
                  setTaxInputvalue(newvValue)
                 }}
                renderInput={(params) => <TextField  {...params} label="Tax" />}
                getOptionLabel={(option:any)=>option?.description}
                sx={{
                  width:'100%'
                }}
               />
                </Grid>
            </Grid>
          </Stack>
           <Stack
            direction={'row'}
            alignItems={'center'}
            spacing={1}
            sx={{
                position:'absolute',
                bottom:0,
                left:0,
                right:0,
                p:1,
                width:'100%',
                height:50,
                backgroundColor:'background.paper',
                boxShadow:'0px -2px 4px rgba(0, 0, 0, 0.1)',
            }}
           >
            <Button
             size='small'
             onClick={handleBulkUpdate}
             disabled={bulkActionMutation.isPending}
            >
                Save
            </Button>
            <Button
             size='small'
             onClick={onClose}
             variant='text'
             color='inherit'
            >
                Cancel
            </Button>
          </Stack> 
        </Stack>
       <Toaster/>
       </>
    )
}