import * as React from 'react'
import { Box, TextField,Divider, Button,IconButton} from '@mui/material'
import CloseIcon from '@mui/icons-material/Close';
import { useMutation,QueryClient } from '@tanstack/react-query';
import CustomAlert from '../../components/common/alert';
import addStockLevel from '../../api/Warehouse/stock level/addStockLevel';
const queryClient = new QueryClient()
type formProps = {
    closeForm:()=>void,
    data:any,
    item:string,
    refetch:any;
}

export default function StockLevelForm(props:formProps){
    const {closeForm,data,item,refetch} = props
    const [minLevel,setMinLevel] = React.useState(data?.minLevel?data.minLevel:0)
    const [remark,setRemark] = React.useState(data?.remark?data.remark:'')
    const [maxLevel,setMaxLevel] = React.useState(data?.maxLevel?data.maxLevel:0)
    const [leadTime,setLeadTime] = React.useState(data?.leadTime?data.leadTime:0)
    const [eoq,setEoq] = React.useState(data?.economicOrderQty?data.economicOrderQty:0)
    const [notificationSnackbarOpen,setNotificationSnackbarOpen] = React.useState(false)
    const [notificationSeverity,setNotficationSeverity] = React.useState<'error'|'success'|undefined>()
    const handleNotificationSnackbarClose = ()=>{
      setNotificationSnackbarOpen(false)
    }
    const mutation = useMutation({
       networkMode:'always',
        mutationFn:addStockLevel,
        onSuccess:()=>{
          setNotficationSeverity('success')
          queryClient.invalidateQueries({
            queryKey:['stock_levels']
          })
          closeForm();
          refetch();
        },
        onError:()=>{
            setNotficationSeverity('error')
        },
        onSettled:()=>{
            setNotificationSnackbarOpen(true)
        }
      })
    const handleStockLevelSave = ()=>{
        const stockLevelData = {
            code: 'fjfkfka',
            article: item,
            store: data?.orgCode,
            minLevel,
            maxLevel,
            leadTime,
            economicOrderQty:eoq,
            remark
        }
        mutation.mutate(stockLevelData)
    }
    return (
        <Box sx={{padding:1,width:455}}>

                <Box sx={{display:'flex',alignItems:'center'}}>
                <h3 style={{fontWeight:'lighter',flexGrow:1}}>Stock Level</h3>
                <IconButton onClick={()=>closeForm()}>
                <CloseIcon color='primary'/>
                </IconButton>
                </Box>
                <Divider/>
                        <Box sx={{display:"flex",flexDirection:'column',gap:2,mt:3}}>
                        <TextField 
                        type={'number'}
                        value={minLevel}
                        onChange={(e)=>{
                        const newValue = parseFloat(e.target.value)
                        if(!isNaN(newValue)){
                         setMinLevel(newValue)
                        }
                        return
                        }}
                        placeholder="Min Level" label="Min Level"/>
                       
                       <TextField 
                        type={'number'}
                        value={maxLevel}
                        onChange={(e)=>{
                            const newValue = parseFloat(e.target.value)
                            if(!isNaN(newValue)){
                             setMaxLevel(newValue)
                            }
                            return
                            }}
                        placeholder="Max Level" label="Max Level"/>
                        <TextField 
                        type={'number'}
                        value={eoq}
                        onChange={(e)=>{
                            const newValue = parseFloat(e.target.value)
                            if(!isNaN(newValue)){
                             setEoq(newValue)
                            }
                            return
                            }}
                        placeholder="EOQ" label="EOQ"/>
                        <TextField 
                        type={'number'}
                        value={leadTime}
                        onChange={(e)=>{
                            const newValue = parseFloat(e.target.value)
                            if(!isNaN(newValue)){
                             setLeadTime(newValue)
                            }
                            return
                            }}
                        placeholder="Lead Time" label="Lead Time"/>
                          <TextField 
                        value={remark}
                        onChange={(e)=>setRemark(e.target.value)}
                        placeholder="Remark" label="Remark"/>
                          <Button 
                          onClick={handleStockLevelSave}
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