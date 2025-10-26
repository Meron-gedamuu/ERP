import { Paper, Stack, Typography, Button, Divider } from "@mui/material";
import AddIcon from '@mui/icons-material/Add';
import Refresh from '@mui/icons-material/Refresh';
import WeightBridgeForm from "./weightBridgeForm";
import React from 'react';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import { useNavigate } from "react-router-dom";
export default function WeightBridge(){
    const [open,setOpen] = React.useState(false)
    const navigate = useNavigate();
    return(
      <Stack
       spacing={1}
       sx={{
        p:1,
       }}
      >
        <Paper
            sx={{
                display:'flex',
                alignItems:'center',
                justifyContent:'space-between',
                p:1,
            }}
            >
                <Typography>
                  Weight Bridge
                </Typography>
                <Stack direction={'row'} spacing={1} alignItems={'center'} sx={{ml:4,mt:1}}>
                 <Button
                sx={{
                  display:'flex',
                  alignItems:'center',
                  gap:.5,
                }}
                size="small"
                >
                <Refresh fontSize='small'/>
                  <Typography variant='body2'>
                    Refresh
                  </Typography>
                </Button>
                <Divider flexItem orientation='vertical'/>
                 <Button
                    sx={{
                      display:'flex',
                      alignItems:'center',
                      gap:.5
                    }}
                    size='small'
                    onClick={()=>navigate('/weightBridge/form')}
                    >
                      <AddIcon fontSize='small'/>
                      <Typography variant='body2'>
                        New
                      </Typography>
                    </Button>
                    </Stack>
            </Paper>
          <Modal
           open={open}
           onClose={()=>setOpen(false)}
          >
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '90vw',
                height: '90vh',
                background:'#F7F7F7',
                border: '2px solid #000',
                boxShadow: 24,
                display: 'flex',
                flexDirection: 'column',
                p:.5,
                 }}
            >
              <WeightBridgeForm
              onClose={()=>setOpen(false)}
              />
            </Box>
          </Modal>
      </Stack>
    )
}