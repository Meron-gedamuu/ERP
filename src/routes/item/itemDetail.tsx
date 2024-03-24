import { Box, Button, Divider, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import useReactRouterQuery from "../../Utils/hooks/useQuery";
import { useQuery } from "@tanstack/react-query";
import getItemDetail from "../../api/Warehouse/item/getItemDetail";
import { FadingBalls } from "react-cssfx-loading";
import ArrowDropDownOutlinedIcon from '@mui/icons-material/ArrowDropDownOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CloseIcon from '@mui/icons-material/Close'
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import React from "react";
interface ItemDetailProps {
handleClose:()=>void
}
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
        id={`item-tabpanel-${index}`}
        aria-labelledby={`item-tab-${index}`}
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
      id: `item-tab-${index}`,
      'aria-controls': `item-tabpanel-${index}`,
    };
  }
export default function ItemDetail(props:ItemDetailProps){
const {handleClose} = props
const query = useReactRouterQuery()
const itemCode = query.get('selectedItem')!
const {data:ItemDetail,isLoading} = useQuery({
    queryKey:['item_detail',itemCode],
    queryFn:()=>getItemDetail(itemCode)
})
const [value, setValue] = React.useState(0);
const handleChange = (event: React.SyntheticEvent, newValue: number) => {
  setValue(newValue);
};

 return (
    <Box
    sx={{
        width:800,
        minHeight:'calc(100vh-56px)',
        display:'flex',
        flexDirection:'column',
        backgroundColor:'#fff',
      }}
    >
     {
        isLoading ? (
            <Box sx={{alignSelf:'center'}}>
            <FadingBalls
            color='black'
            />
          </Box>
        ):
        (
            <Stack
            spacing={1}
            >
                 <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
        sx={{
            p:1,
        }}
        >
        <Typography variant="h6">
            Item Name    
        </Typography>    
         <Stack
         direction={'row'}
         alignItems={'center'}
         spacing={1}
         >
         <Tooltip
         title="Edit"
         >
         <IconButton
         size="small"
         >
            <EditOutlinedIcon
            />
         </IconButton>
         </Tooltip>
         <Divider orientation="vertical" flexItem/>
         <Button
         size="small"
         sx={{
            display:'flex',
            alignItems:'center',
            background:'white'
         }}
         color="inherit"
         >
         <Typography
         variant="body2"
         sx={{
            flexGrow:1,
         }}

         >
            More
         </Typography>
         <ArrowDropDownOutlinedIcon fontSize="small"/>
         </Button>
         <Divider orientation="vertical" flexItem/>
         <IconButton
         size="small"
         onClick={handleClose}
         >
            <CloseIcon
            />
         </IconButton>
         </Stack>
        </Stack>
        <Divider/>
        <Box sx={{ width: '100%' }}>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
          <Tab label="Overview" {...a11yProps(0)} />
          <Tab label="Transactions" {...a11yProps(1)} />
          <Tab label="History" {...a11yProps(2)} />
        </Tabs>
      </Box>
      <CustomTabPanel value={value} index={0}>
        Item One
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        Item Two
      </CustomTabPanel>
      <CustomTabPanel value={value} index={2}>
        Item Three
      </CustomTabPanel>
    </Box>
        </Stack>
        )
     }
    </Box>
 )
}