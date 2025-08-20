import { Add } from "@mui/icons-material";
import { Box, Button, Drawer, Modal, Paper, Stack, Typography } from "@mui/material";
import UomList from "./uomList";
import React from "react";
import UomForm from "./uomForm";

type Uom = { code?:string; description:string; isActive:number|boolean; remark?:string }
export default function UOM(){
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const [uomToEdit,setUomToEdit] = React.useState<Uom|null>(null)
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
                 sx={{
                    position: 'absolute',
                    left: '20%',
                    top:100,
                    width: '55%',
                    bgcolor: 'background.paper',
                    p: 2,
                 }}
                >
                <UomForm onClose={handleClose} dataToUpdate={uomToEdit ? uomToEdit : undefined}/>
                </Box>
                </Modal>
            )
         }
        </Stack>
    )
}