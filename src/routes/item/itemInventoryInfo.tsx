import * as React from 'react'
import {Tab,Tabs, Stack, IconButton, Tooltip,Box,Autocomplete,Typography,TextField,Divider} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import BList from './bList';
import SBList from './sbList';
import NewB from './bForm';
import NewSB from './sbForm';
interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
  }
  
  function CustomTabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;
  
    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`simple-tabpanel-${index}`}
        aria-labelledby={`simple-tab-${index}`}
        {...other}
      >
        {value === index && (
          <Box sx={{ p: 3 }}>
            {children}
          </Box>
        )}
      </div>
    );
  }
  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    };
  }
const uom = [
    {
        label:'KG',
        id:0
    },
    {
        label:'PCs',
        id:1
    },
    {
        label:'Bottle',
        id:2
    }
]
export default function ItemInvetoryInfo(){
    const [value, setValue] = React.useState(0);
    const [open,setOpen] = React.useState(false)
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
      setValue(newValue);
    };
    return (
        <Box sx={{ width: '100%'}}>
         <Box sx={{display:'flex',alignItems:'center',gap:2,}}>
         <Stack direction="row" sx={{flexGrow:1}}>
            <Tooltip title="New">
            <IconButton onClick={()=>setOpen(true)}>
                <AddIcon fontSize='large' color='primary'/>
            </IconButton>
            </Tooltip>
            <Divider orientation='vertical' flexItem/>
            <Tooltip title="Print">
            <IconButton >
                <PrintIcon color='primary' fontSize='large'/>
            </IconButton>
            </Tooltip>
            <Divider orientation='vertical' flexItem/>
            <Tooltip title="Delete">
            <IconButton>
                <DeleteIcon color='error' fontSize='large'/>
            </IconButton>
            </Tooltip>
        </Stack>
         <Autocomplete
            sx={{width:220}}
            options={uom}
            renderInput={(params) => <TextField {...params} label="Movie" />}
            />
            <Typography>
                Selected Movie Name
            </Typography>
         </Box>
         <Divider/>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
            sx={{
                '& .MuiTabs-indicator': {
        display: 'flex',
        justifyContent: 'center',
        backgroundColor: 'transparent',
      },
      '& .MuiTabs-indicatorSpan': {
        maxWidth: 60,
        width: '100%',
        backgroundColor: '#239B56',
      },
            }}
            TabIndicatorProps={{ children: <span className="MuiTabs-indicatorSpan" /> }} value={value} onChange={handleChange} aria-label="basic tabs example">
              <Tab label="Item One" {...a11yProps(0)} />
              <Tab label="Item Two" {...a11yProps(1)} />
            </Tabs>
          </Box>
          <CustomTabPanel value={value} index={0}>
            <BList/>
          </CustomTabPanel>
          <CustomTabPanel value={value} index={1}>
            <SBList/>
          </CustomTabPanel>
          {
            open
            &&
            (
               value===0?<NewB open={open} handleClose={()=>setOpen(false)}/> :<NewSB open={open} handleClose={()=>setOpen(false)}/> 
            )
           
          }
        </Box>
      );
}