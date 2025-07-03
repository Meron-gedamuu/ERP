import Add from "@mui/icons-material/Add";
import { Button, Paper } from "@mui/material";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import shiftComponents from "../../../Utils/shiftComponents";
import Shift from "./shift";
export default function HrShift() {
    const navigate = useNavigate();
    const [shiftComponent,setShiftComponent] = useState(shiftComponents[0])
    const [shiftComponentInputValue,setShiftComponentInputValue] = useState(shiftComponents[0].label)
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
                justifyContent:'space-between'
              }}
              >
            <Typography>
                  Shift
             </Typography>
            <Button
            sx={{
                display:'flex',
                alignItems:'center',
                gap:.5,
            }}
            size='small'
            onClick={()=>navigate('/hr/shift/new')}
            >
            <Add fontSize='small' />
            <Typography
            variant='body2'
            >
                New
            </Typography>
            </Button>
        </Paper>
        <Shift/>
     </Stack>
    )
}