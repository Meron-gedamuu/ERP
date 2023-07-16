import * as React from 'react'
import {Stack,Tooltip,IconButton,Drawer,TextField, Divider,Box} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid';
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import RefreshIcon from '@mui/icons-material/Refresh';
import Grid from '@mui/material/Grid'
import { useTheme } from '@mui/material/styles'
import { useDemoData } from '@mui/x-data-grid-generator';
import ItemForm from './itemForm';
export default function GeneralItemInfo(){
const { data } = useDemoData({
        dataSet: 'Employee',
        visibleFields:['name', 'rating', 'country', 'dateCreated', 'isAdmin'],
        rowLength: 100,
      });
const theme = useTheme()
const [openDrawer,setOPenDrawer] = React.useState(false)
    return (
        <div style={{padding:theme.spacing(4),}}>
        <Grid container spacing={2} sx={{border:'1px solid black'}}>
            <Grid item xs={12} sm={3}>
            <Stack direction="row">
            <Tooltip title="Show">
           <IconButton >
               <VisibilityIcon fontSize='large'/>
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
           <Tooltip title="Refresh">
           <IconButton >
               <RefreshIcon fontSize='large'/>
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
           <Tooltip title="Print">
           <IconButton >
               <PrintIcon fontSize='large' />
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
           <Tooltip title="New">
           <IconButton onClick={()=>setOPenDrawer(true)}>
               <AddIcon fontSize='large'/>
           </IconButton>
           </Tooltip>
           <Divider orientation='vertical' flexItem/>
       </Stack>
            </Grid>
            <Grid item xs={12} sm={2}>
                <TextField label="Code"/>
            </Grid>
            <Grid item xs={12} sm={2}>
            <TextField label="State"/>
            </Grid>
            <Grid item xs={12} sm={2}>
            <TextField label="Category"/>
            </Grid>
            <Grid item xs={12} sm={3}>
            <Stack gap={1} sx={{pb:1,pr:1}}>
            <TextField label="filter 1"/>
            <TextField label="filter 1"/>
            </Stack>
            </Grid>
        </Grid>
        <Box sx={{height:555,mt:1}}>
    
   <DataGrid {...data} />
   {
                    openDrawer&&(
                        <Drawer
                        anchor='right'
                        open={openDrawer}
                        onClose={()=>setOPenDrawer(false)}
                        PaperProps={{
                            sx:{borderRadius:'12px'}
                        }}
                        >
                        <ItemForm closeForm={()=>setOPenDrawer(false)}/>
                        </Drawer>
                    )
                }
</Box>
        </div>
    )
}