import { Avatar, Box, Chip, Divider, Grid, IconButton, Paper, Stack, Tab, Tabs, Typography, useTheme } from "@mui/material";
import React, { useContext } from "react";
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import PasswordIcon from '@mui/icons-material/Password';
import { BranchContext } from "../../components/context/branchContext";
import PasswordChangeForm from "../../components/changePasswordForm";
import CloseIcon from '@mui/icons-material/Close'
import { useNavigate } from "react-router-dom";
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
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
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
      </div>
    );
  }
  function a11yProps(index: number) {
    return {
      id: `account-settings-tab-${index}`,
      'aria-controls': `account-settings-tabpanel-${index}`,
    };
  }
  
export default function AccountSettings(){
    const [value, setValue] = React.useState(0);
    const {userDetail} = useContext(BranchContext)
    const {smallScreen} = useSmallScreen();
    const navigate = useNavigate()
    const theme = useTheme();
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
      setValue(newValue);
    };
    return (
       <Stack
       sx={{
        p:1,
        background:'#ebedef',
        height:smallScreen?'100%':'calc(100vh - 66px)'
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
         <Typography
         variant="h6"
         >
            Account Settings
         </Typography>
         <IconButton
         size="small"
         color="error"
         onClick={()=>navigate(-1)}
         >
            <CloseIcon/>
         </IconButton>
        </Paper>
        <Stack
        sx={{
            p:1,
        }}
        spacing={1}
        alignItems={smallScreen ? 'center' : 'flex-start'}
        justifyContent={smallScreen ? 'center' : 'flex-start'}
        >
    
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
          <Tab 
            label="Profile" 
            icon={<AccountCircleIcon/>}
            iconPosition="start"
            {...a11yProps(0)} 
            />
          <Tab 
            label="Change Password" 
            icon={<PasswordIcon/>}
            iconPosition="start"
            {...a11yProps(1)} 
            />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        <Paper
        sx={{
            p:1,
            width:smallScreen ? '100%' : 500,
        }}
        >
        <Stack
        spacing={1}
        >
        <Stack
        direction={'row'}
        // alignItems={'center'}
        spacing={1}
        >
          <Avatar 
            sx={{
            bgcolor:theme.palette.primary.main,
        }}
        
        >
        {userDetail?.firstName[0].toUpperCase()}
       </Avatar>
         <Stack>
            <Typography>
             {
                `${userDetail?.firstName || ''} ${userDetail?.middleName || ''} ${userDetail?.lastName || ''}`
             } 
            </Typography>
            <Typography
            variant="caption"
            color={'primary'}
            >
              {
                userDetail?.role?.description||''
              }
            </Typography>
         </Stack>
        </Stack>
        <Divider/>
         <Grid
         container
         spacing={2}
         >
        <Grid
        item
        xs={12}
        sm={6}
        >
        <Typography>
        Gender
        </Typography>
        </Grid>
        <Grid
        item
        xs={12}
        sm={6}
        >
       <Typography>
       {
            userDetail?.genderdesc
        }
       </Typography>
        </Grid>
         </Grid>
         <Grid
         container
         spacing={2}
         >
        <Grid
        item
        xs={12}
        sm={6}
        >
        <Typography>
        Branches
        </Typography>
        </Grid>
        <Grid
        item
        xs={12}
        sm={6}
        >
        <Typography>
        {
            userDetail?.organizationunitdefinition?.map((branch:any)=>branch?.branchdesc)?.join(',')
        }
        </Typography>
        </Grid>
         </Grid>
         <Grid
         container
         spacing={2}
         alignItems={'center'}
         >
        <Grid
        item
        xs={12}
        sm={6}
        >   
        <Typography>
        Status
        </Typography>
        </Grid>
        <Grid
        item
        xs={12}
        sm={6}
        >
        {
            userDetail?.isActive ? <Chip label="Active" color="success"/> : <Chip label="Inactive" color="error"/>
        }
        </Grid>
         </Grid>
        </Stack>
        </Paper>
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <Paper
        sx={{
            p:1,
            width:smallScreen ? '100%' : 500,
        }}
        >
        <PasswordChangeForm/>
        </Paper>
      </CustomTabPanel>
        </Stack>
       </Stack>
    )
}