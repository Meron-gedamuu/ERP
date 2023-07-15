import * as React from 'react'
import {Stack,Tooltip,IconButton,Drawer} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid';
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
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
        <div style={{padding:theme.spacing(4),height:555,display:'flex',flexDirection:'column'}}>
        <Stack direction="row" sx={{alignSelf:'flex-end'}}>
           <Tooltip title="Print">
           <IconButton >
               <PrintIcon fontSize='large' color='primary'/>
           </IconButton>
           </Tooltip>
           <Tooltip title="New">
           <IconButton onClick={()=>setOPenDrawer(true)}>
               <AddIcon fontSize='large' color='primary'/>
           </IconButton>
           </Tooltip>
       </Stack>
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
</div>
    )
}