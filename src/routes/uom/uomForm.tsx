import { Box, Button, Checkbox, Divider, FormControlLabel, IconButton, Stack, TextField, Typography } from "@mui/material";
import CloseIcon from '@mui/icons-material/Close'
import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import saveLookup from "../../api/common/saveLookup";
import updateLookup from "../../api/common/updateLookup";
import CustomAlert from "../../components/common/alert";

type UomFormProps = {
    onClose:()=>void,
    dataToUpdate?:{ code?:string; description:string; isActive:number|boolean; remark?:string },
}

export default function UomForm(props:UomFormProps){
    const {onClose,dataToUpdate} = props
    const queryClient = useQueryClient()
    const [description,setDescription] = useState('')
    const [isActive,setIsActive] = useState<boolean>(true)
    const [remark,setRemark] = useState('')
    const [notificationOpen,setNotificationOpen] = useState(false)
    const [notificationSeverity,setNotificationSeverity] = useState<'error'|'success'|undefined>()
    useEffect(()=>{
        if(dataToUpdate){
            setDescription(dataToUpdate?.description || '')
            setIsActive(Boolean(dataToUpdate?.isActive))
            setRemark(dataToUpdate?.remark || '')
        } else {
            setDescription('')
            setIsActive(true)
            setRemark('')
        }
    },[dataToUpdate])

    const mutation = useMutation({
        mutationFn: Boolean(dataToUpdate)?.valueOf() ? updateLookup : saveLookup,
        mutationKey:['save_uom'],
        onSuccess:()=>{
            setNotificationSeverity('success')
            queryClient.invalidateQueries({queryKey:['units']})
            onClose();
        },
        onError:()=>{
            setNotificationSeverity('error')
        },
        onSettled:()=>{
            setNotificationOpen(true)
        }
    })

    const handleSave = ()=>{
        const payload:any = {
            type:'Unit of Measurement',
            component:'CoMP000000003',
            description,
            index:0,
            value:null,
            isActive:Boolean(isActive),
            remark,
        }
        if(dataToUpdate?.code){
            payload.code = dataToUpdate.code
        }
        mutation.mutate(payload)
    }

    return (
        <Box sx={{p:1}}>
            <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'}>
                <Typography variant="h6">Unit Of Measurement</Typography>
                <IconButton onClick={onClose}>
                    <CloseIcon color="primary"/>
                </IconButton>
            </Stack>
            <Divider/>
            <Stack spacing={2} sx={{mt:2}}>
                <TextField 
                 label="Description"
                 size="small"
                 value={description}
                 onChange={(e)=>setDescription(e.target.value)}
                 required
                />
                <FormControlLabel control={<Checkbox checked={isActive} onChange={(e)=>setIsActive(e.target.checked)} />} label="Active" />
                <TextField 
                 label="Remark"
                 size="small"
                 value={remark}
                 onChange={(e)=>setRemark(e.target.value)}
                />
                <Button onClick={handleSave} disabled={mutation.isPending} sx={{alignSelf:'flex-end'}}>Save</Button>
            </Stack>
            {notificationOpen && (
                <CustomAlert 
                  open={notificationOpen}
                  severity={notificationSeverity}
                  handleSnackBarClose={()=>setNotificationOpen(false)}
                  errorMessage={mutation.error?.message as string}
                />
            )}
        </Box>
    )
}


