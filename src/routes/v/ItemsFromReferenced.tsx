import { Autocomplete, Divider, FormControl,Button, Grid, IconButton, InputLabel, MenuItem, Paper, Stack, TextField, Typography, Icon } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import RemoveCircleOutlineOutlinedIcon from '@mui/icons-material/RemoveCircleOutlineOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import Select,{SelectChangeEvent} from '@mui/material/Select'
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from 'react-cssfx-loading';
import { useEffect, useState } from "react";
import useDate from "../../Utils/hooks/useDate";
import dateCriteria from "../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import getUsers from "../../api/User/getUsersForLogin";
import TuneIcon from '@mui/icons-material/Tune';
import getReferencedDocumentList from "../../api/document/getReferencedDocumentList";
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
interface ItemsFromReferencedProps {
    handleClose:()=>void,
    references:any
}
export default function ItemsFromReferenced(props:ItemsFromReferencedProps){
    const {handleClose,references} = props
    const [selectedItems,setSelectedItems] = useState<any[]>([])
    const [dateCriterion,setDateCriterion]= useState<string>('daily')
   const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const handleDateCriterialChange = (e:SelectChangeEvent)=>{
    setDateCriterion(e.target.value)
  }
  const [code,setCode] = useState('')
  const [user,setUser] = useState<any>(null)
  const [userInputValue,setUserInputValue] = useState('')
  const [refereceDocumet,setReferenceDocument] = useState<any>(null)
  const [referenceDocumentInputValue,setRefereneDocumentInputValue] = useState('')
  const {data:referedDocuments,isInitialLoading,refetch,isRefetching} = useQuery({
    queryKey:['document_list',],
    queryFn:() => getReferencedDocumentList({
      voucherDefinition:refereceDocumet?.referenceObject,
      relationalStates:refereceDocumet?.states,
      startDate:dayjs(fromDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(fromDate)?.format('YYYY-MM-DD'):undefined,
      endDate:dayjs(toDate)?.format('YYYY-MM-DD') !== 'Invalid Date'?dayjs(toDate)?.format('YYYY-MM-DD'):undefined,
    }),
    enabled:false
    
  })
//   console.log(refereceDocumet)
    const handleSelection = (item:any)=>{
      let currentStateCopy = [...selectedItems]
      const itemCode = item?.articlecode
      const itemIndex = selectedItems.findIndex((selected:any)=>selected.articlecode === itemCode)
      //check if its already selected if its unselect it
      if(itemIndex !== -1){
      currentStateCopy.splice(itemIndex,1)
      setSelectedItems(currentStateCopy)
      }
      else {
        setSelectedItems([...selectedItems,item])
      }
    }
    const removeFromSelected = (itemCode:string)=>{
        const itemIndex = selectedItems.findIndex((selected:any)=>selected.articlecode === itemCode)
        let currentStateCopy = [...selectedItems]
        currentStateCopy.splice(itemIndex,1)
        setSelectedItems(currentStateCopy)
    }
    const checkItemIsSelected = (itemCode:string)=>{
    const itemIndex = selectedItems.findIndex((selected:any)=>selected.articlecode === itemCode)
    return itemIndex !== -1
    }
    const [hovered,setHovered] = useState({
        hovered:false,
        id:'',
    })
    const {data:forLoopUsers} = useQuery({
        queryKey:['4loop_users'],
        queryFn:getUsers,
      })
    return (
        <Box
        sx={{
            display:'flex',
            flexDirection:'column'
        }}
        >
        <Box
        sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between',
            backgroundColor:'#f9f9fb',
            p:.5,
        }}
        >   
        <Typography>
            Add items from reference documents
        </Typography>
        <IconButton
        onClick={handleClose}
        >
            <CloseIcon color="error"/>
        </IconButton>
            
        </Box>
        <Divider/>
         {/* document selection and filtering panel */}
         <Box
         sx={{
            p:1,
            backgroundColor:'#EBEDEF'
         }}
         >
           
          <Grid container columnSpacing={3} rowSpacing={1} alignItems={'center'}>
          <Grid item xs={12} sm={4}>
                   <Stack spacing={2} direction={'row'}>
                   <Autocomplete
                   sx={{width:'100%'}}
                    value={refereceDocumet}
                    onChange={(e:any,newValue:any)=>{
                    setReferenceDocument(newValue)
                    }}
                    inputValue={referenceDocumentInputValue}
                    onInputChange={(e:any,newValue:any)=>{
                    setRefereneDocumentInputValue(newValue)
                    }}
                    options={references?references:[]}
                    getOptionLabel={(option:any)=>option?.name}
                    renderInput={(params) => <TextField {...params} label="Select Document"/>}
                    />
                   </Stack>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel id="demo-simple-select-label">Date Criteria</InputLabel>
                    <Select
                        labelId="demo-simple-select-label"
                        id="demo-simple-select"
                        value={dateCriterion}
                        label="Date criteria"
                        onChange={handleDateCriterialChange}
                        sx={{
                            background:'white'
                        }}
                    >
                        {
                    
                        
                    dateCriteria.map((Dc,index)=>{
                        const modifiedDc = {...Dc,dummy:`dummy ${index}`}
                        return (
                            <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
                        )
     
                            })
                                }

  </Select>
</FormControl>

                         
                    </Grid>
                    <Grid item xs={12} sm={4}>
                    <Stack direction={'row'} spacing={1}>
 <DatePicker
slotProps={{textField:{size:'small',fullWidth:true}}}
label={dateCriterion==='atdo'?'Date':"From"}
value={fromDate}
onChange={newValue=>handleFromDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
<DatePicker
sx={{display:dateCriterion==='atdo'?'none':''}}
slotProps={{textField:{size:'small',fullWidth:true}}}
label="To"
value={toDate}
onChange={newValue=>handleToDate(newValue)}
disabled={dateCriterion === 'daily'||dateCriterion === 'weekly'||dateCriterion === 'monthly'||dateCriterion === 'anually'||dateCriterion==='showAll'}
/>
                  
                  </Stack>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                    <TextField
                    fullWidth
                    value={code}
                    onChange={(e)=>setCode(e.target.value)}
                    label='Code'
                 />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                   <Stack spacing={2} direction={'row'}>
                   <Autocomplete
                   sx={{width:'100%'}}
             value={user}
             onChange={(e:any,newValue:any)=>{
              setUser(newValue)
             }}
             inputValue={userInputValue}
             onInputChange={(e:any,newValue:any)=>{
              setUserInputValue(newValue)
             }}
             
             options={forLoopUsers?forLoopUsers:[]}
             getOptionLabel={(option:any)=>option?.userName}
             renderInput={(params) => <TextField {...params} label="Users"/>}
             />
                   </Stack>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <Button
                        onClick={()=>refetch()}
                        size="small"
                        sx={{
                            display:'flex',
                            alignItems:'center',
                            gap:1,
                        }}
                        >
                        <TuneIcon fontSize="small"/>
                        <Typography variant="body2">
                            Search
                        </Typography>
                        </Button>
                    </Grid>
                 </Grid>
         </Box>
     <Grid container sx={{}}>
                {/* item list grid */}
            <Grid item xs={12} sm={6}>
                <Box
                sx={{
                backgroundColor:'#f9f9fb',
                p:1,
                height:'100vh',
                overflowY:'auto',
                display:'flex',
                flexDirection:'column'
                }}
                > 
                {
                    (isRefetching) ?
                    (
                    <Box sx={{alignSelf:'center'}}>
                    <FadingBalls color="black"/>
                    </Box>
                    )
                    :
                    (
                        <Stack spacing={1}>
                      {
                        referedDocuments?.map((document:any)=>(
                            <Box
                            key={document?.code}
                            onMouseEnter={()=>{
                                setHovered({
                                    hovered:true,
                                    id:document?.code
                                })
                            }}
                            onMouseLeave={()=>{
                                setHovered({
                                    hovered:false,
                                    id:''
                                })
                            }}
                            sx={{
                                display:'flex',
                                alignItems:'center',
                                justifyContent:'space-between',
                                mt:2,
                                border:'1px solid white',
                                p:1,
                                backgroundColor:'#f1f4f9',
                                color:'#5E6161',
                                '&:hover':{
                                    color:'#4382ff'
                                }
                            }}
                            >
                            <Stack>
                                <Typography variant="body1">
                                    {document?.code}
                                </Typography>
                                <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                                <Typography variant="body2">
                                    Date: {new Date(document?.IssuedDate).toDateString()}
                                </Typography>
                                <Typography variant="body2">
                                    User: {document?.userName}
                                </Typography>
                                </Box>
                            </Stack>
                              <IconButton
                               sx={{
                                visibility:(hovered.hovered&&(hovered.id === document?.code))?'visible':'hidden'
                            }}
                              >
                                <KeyboardArrowDownIcon/>
                              </IconButton>
                            </Box>
                        ))
                      }
                       </Stack>
                    )
                }
                </Box>
            </Grid>
            {/* selected items grid */}
            <Grid item xs={12} sm={6}>
                <Paper
                sx={{
                    p:1,
                    borderRadius:0,
                    boxShadow:'none',
                    height:'100vh'
                    
                }}
                >
                <Box
                sx={{
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'space-between',
                    p:1,
                }}
                >
                <Typography variant="h6">
                    Selected Items : {selectedItems.length}
                </Typography>
                <Typography>
                    Total Quantity : 2
                </Typography>
                </Box>
                <Divider/>
                {
                    selectedItems?.map((selectedItem:any)=>(
                        <Box
                    sx={{
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'space-between',
                    p:1,
                    mt:.5
                    }}
                    >
                    <Typography variant="body2">
                        {
                            `[${selectedItem.articlecode}] ${selectedItem.articleName}`
                        }
                    </Typography>
                     <Box
                     sx={{display:'flex',alignItems:'center',gap:2}}
                     >
                         <Box
                    sx={{
                    display:'flex',
                    alignItems:'center',
                    gap:2,
                    borderRadius:'4px',
                    border:'1px solid black'
                    }}
                    >
                    <IconButton size="small">
                    <RemoveCircleOutlineOutlinedIcon fontSize="small"/>
                    </IconButton>
                    <Typography fontWeight={'bold'}>
                        1
                    </Typography>
                    <IconButton size="small">
                    <AddCircleOutlineOutlinedIcon fontSize="small"/>
                    </IconButton>
                    </Box>
                    <IconButton 
                    onClick={()=>removeFromSelected(selectedItem?.articlecode)}
                    size="small">
                    <CloseIcon 
                    sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                    </IconButton>
                     </Box>
                   
                    </Box>
                    ))
                }
                </Paper>
            </Grid>
            </Grid>
           
      
        </Box>
    )
}