import * as React from 'react'
import { Box, TextField,Autocomplete, Divider, Button,IconButton} from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';
import { useMutation,QueryClient,useQuery,QueryCache } from '@tanstack/react-query';
import saveCategory from '../../api/Warehouse/category/addCategory';
import CustomAlert from '../../components/common/alert';
import getCategories from '../../api/Warehouse/category/getCategories';
import {useTheme } from '@mui/material/styles';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
const queryClient = new QueryClient()
type formProps = {
    closeForm:()=>void,
    refetch:any,
}

export default function CategoryForm(props:formProps){
    const {closeForm,refetch} = props
    const theme = useTheme()
    const [description,setDescription] = React.useState('')
    const [remark,setRemark] = React.useState('')
    const [isActive,setIsActive] = React.useState(true)
    const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
    const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const queryData = {component:'CoMP000000060',reference:"1"}
    const [parent,setParent] = React.useState<{
      description:string,
      code:string
    }|null>(null)
    const [parentValue,setParentValue] = React.useState('')
    const {data:categories} = useQuery({
      queryKey:['category',queryData],
      queryFn:()=>getCategories(queryData),
    })
    const handleNotificationSnackbarClose = ()=>{
      setNotificationSnackbarOpen(false)
    }
    const mutation = useMutation({
        mutationFn:saveCategory,
        onSuccess:(newData)=>{
            setNotficationSeverity('success')
           setRemark(''),
           setDescription(''),
           setParent({
            code:'',
            description:'',
           })
          queryClient.invalidateQueries({
            // predicate:query => 
            //     query.queryKey[0] === 'category'
            queryKey:['category']
          })
          refetch()
        },
        onError:()=>{
            setNotficationSeverity('error')
        },
        onSettled:()=>{
            setNotificationSnackbarOpen(true)
        }
      })
    const handleCategorySave = ()=>{
        const categoryData = {
            code:'cat-1',
            component:'CoMP000000060',
            reference:1,
            description,
            index: 0,
            font:null,
            value:null,
            parent:parent?.code,
            isActive,
            color:null,
            remark,
            isImport:false
        }
        mutation.mutate(categoryData)
    }
  
    return (
        <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center'}}>
                <h3 style={{fontWeight:'lighter',flexGrow:1}}>Create New Category</h3>
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
                </Box>
                <Divider/>
                        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                        <TextField 
                        value={description}
                        onChange={(e)=>setDescription(e.target.value)}
                        placeholder="Description" label="Description"/>
                       
                       <Autocomplete
                          options={categories}
                          value={parent}
                          onChange={(event: any, newValue: any) => {
                            setParent({
                              description:newValue?.description,
                              code:newValue?.code
                            });
                          }}
                          inputValue={parentValue}
                          onInputChange={(event, newInputValue) => {
                            setParentValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params} label="Parent" />}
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
                          <TextField 
                        value={remark}
                        onChange={(e)=>setRemark(e.target.value)}
                        placeholder="Remark" label="Remark"/>
                       <FormControlLabel control={<Checkbox defaultChecked value={isActive} onChange={(e)=>setIsActive(e.target.checked)} />} label="Active" />
                          <Button 
                          onClick={handleCategorySave}
                          disabled={mutation.isLoading}
                          disableElevation sx={{height:'40px'}}>
                            Save
                          </Button>
                        </Box>
                        {
          notificationSnackbarOpen&&(
            <CustomAlert
            open = {notificationSnackbarOpen}
            severity={notificationSeverity}
            handleSnackBarClose = {handleNotificationSnackbarClose}
            errorMessage = {mutation.error as string}
            />
          )
        }
                        </Box>
    )
}