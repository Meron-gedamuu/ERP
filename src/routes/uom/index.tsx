import { Add } from "@mui/icons-material";
import { Box, Button, Drawer, Modal, Paper, Stack, Typography } from "@mui/material";
import UomList from "./uomList";
import React from "react";
import UomForm from "./uomForm";
import { useTheme } from "@mui/material/styles";
import { useMediaQuery } from "@mui/material";
type Uom = { code?:string; description:string; isActive:number|boolean; remark?:string }
export default function UOM(){
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const [uomToEdit,setUomToEdit] = React.useState<Uom|null>(null)
    const theme = useTheme()
    const smallScreen = useMediaQuery(theme.breakpoints.down('sm'));
    const handleOpen = ()=>{
        setUomToEdit(null)
        setOpenDrawer(true)
    }
    const handleClose = ()=>{
        setOpenDrawer(false)
        setUomToEdit(null)
    }
    const handleEdit = (row:Uom)=>{
        setUomToEdit(row)
        setOpenDrawer(true)
    }
    return (
        <Stack
         sx={{
            p:1,
         }}
         spacing={1}
        >
        <Paper
         sx={{
            p:1,
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between',
            flexDirection:'row'
         }}
        >
        <Typography>
            Unit Of Measurements
        </Typography>
         <Button
          endIcon={<Add/>}
          size="small"
          onClick={handleOpen}
         >
            New
         </Button>
        </Paper>
         <UomList onEdit={handleEdit}/>
         {
            openDrawer && (
                <Modal
                 open={openDrawer}
                 onClose={handleClose}
                >
                <Box
                 sx={
                    smallScreen ? {
                        position:'absolute',
                        top:'20%',
                        right:5,
                        width: '100%',
                        background:'white',
                        p:2,
                        borderRadius:'8px',
                        boxShadow:'0 2px 4px rgba(0,0,0,0.1)'
                    }
                    :
                    {
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%,-50%)',
                    width: 500,
                    bgcolor: 'background.paper',
                    p: 1,
                 }
                }
                >
                <UomForm onClose={handleClose} dataToUpdate={uomToEdit ? uomToEdit : undefined}/>
                </Box>
                </Modal>
            )
         }
        </Stack>
    )
}