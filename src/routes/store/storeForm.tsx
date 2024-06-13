
import React,{ useEffect, useState } from 'react';
import { Box, TextField,Autocomplete, Divider, Button,IconButton, Tooltip} from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import getStores from '../../api/Warehouse/store/getStores';
import CustomAlert from '../../components/common/alert';
import { useQuery,useMutation,QueryClient} from '@tanstack/react-query';
import { useTheme } from '@mui/material/styles';
import saveStore from '../../api/Warehouse/store/saveStore';
const queryClient = new QueryClient()
type formProps = {
    closeForm:()=>void
}

const Specialization = [
  {
      label:'Sales Outlet',
      id:'LKUP000000474'
  },
  {
      label:'Prouduction',
      id:'LKUP000000476'
  },
]
export default function StoreForm(props:formProps){
    const {closeForm} = props
    const theme = useTheme()
    const [specialization,setSpecialization] = useState<any>(null)
    const [specializationInputValue,setSpecializationInputValue] = useState('')
    // const [responsiblePerson,setResponsiblePerson] = useState<
    // {
    //   name:string,
    //   code:string
    // }|null
    // >(null)
    // const [responsiblePersonInputValue,setResponsiblePersonInputValue] = useState('')
    const {data:stores} = useQuery({
        queryFn:()=>getStores(),
        queryKey:['store']
      })
      const [parentStore,setParentStore] = useState<any>(null)
      const [parentStoreInputValue,setParentStoreInputValue] = useState('')
      const [selectedStore,setSelectedStore] = useState<any>(null)
      const [selectedStoreInputValue,setSelectedStoreInputValue] = useState('')
      const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
      const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
      const handleNotificationSnackbarClose = ()=>{
        setNotificationSnackbarOpen(false)
      }
      const [description,setDescription] = React.useState('')
      const [remark,setRemark] = React.useState('')
      const [abbrevation,setAbbrevation] = React.useState('')
      const mutation = useMutation({
        //networkMode:'always',
        mutationFn:saveStore,
        onSuccess:()=>{
          setNotficationSeverity('success')
          queryClient.invalidateQueries({queryKey:['store']})
        },
        onError:()=>{
          setNotficationSeverity('error')
        },
        onSettled:()=>{
          setNotificationSnackbarOpen(true)
        }
      })
    const handleStoreSave = ()=>{
      const storeData = {
        description,
        type:'LKUP000000490',
        parentId:parentStore?parentStore?.code:null,
        specialization:specialization?.id as string,
        abbriviation:abbrevation,
        remark,
        // responsiblePerson
      }
      console.log(storeData)
      mutation.mutate(storeData)
    }
    useEffect(()=>{
      const selectedParent = stores?.find((store:any)=>store.parentId === selectedStore?.parentId)
      const selectedSpecialization = Specialization?.find((spec)=>spec.id === selectedStore?.specialization)
      setDescription(selectedStore?.description)
      setRemark(selectedStore?.remark)
      setAbbrevation(selectedStore?.abbriviation)
      setParentStore(selectedParent)
      setSpecialization(selectedSpecialization)
    },[selectedStore])
    console.log(selectedStore)
    return (
        <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center',gap:2}}>
                <Box>
                <h3 style={{fontWeight:'bold',flexGrow:1}}>Store</h3>
                </Box>
                <Box sx={{flexGrow:1}}>
                <Autocomplete
                          options={stores?stores:[]}
                          value={selectedStore}
                          onChange={(event: any, newValue: any) => {
                            if(newValue===null){
                              setAbbrevation('')
                              setRemark('')
                              setParentStore('')
                              setSpecialization('')
                              setDescription('')
                            }
                            setSelectedStore(newValue)
                          }}
                          inputValue={selectedStoreInputValue}
                          onInputChange={(event, newInputValue) => {
                            setSelectedStoreInputValue(newInputValue);
                          }}
                          renderInput={(params) => <TextField {...params} label="Select Store" />}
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
                          options={stores?stores:[]}
                          value={parentStore}
                          onChange={(event: any, newValue: any) => {
                            setParentStore(newValue)
                          }}
                          inputValue={parentStoreInputValue}
                          onInputChange={(event, newInputValue) => {
                            setParentStoreInputValue(newInputValue);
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
                        <Autocomplete
                        value={specialization}
                        inputValue={specializationInputValue}
                        onChange = { ((e,newValue:any)=>{
                          setSpecialization(newValue)
                        })}
                        onInputChange={(e,newValue:any)=>{
                          setSpecializationInputValue(newValue)
                        }}
                        options={Specialization?Specialization:[]}
                        renderInput={(params) => <TextField {...params} label="Specialization" />}
                        />
                        
                            <TextField
                            value={abbrevation}
                            onChange = {(e)=>setAbbrevation(e.target.value)}
                            label="Abbrevation"/>
                          
                           <TextField
                            value={remark}
                            onChange = {(e)=>setRemark(e.target.value)}
                            label="Remark"/>
                        {/* <FormControlLabel  control={<Checkbox defaultChecked />} label="Is Active" /> */}
                          <Button  
                          disabled={mutation.isLoading}
                          onClick={handleStoreSave}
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