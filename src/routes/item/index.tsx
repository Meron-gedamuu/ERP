import { useTheme } from '@mui/material/styles'
import { Box, Divider,Typography,} from '@mui/material'
import AppRegistrationIcon from '@mui/icons-material/AppRegistration';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import { useState } from 'react';
import GeneralItemInfo from './itemGeneralInfo'
import ItemInvetoryInfo from './itemInventoryInfo';
import CategoryIcon from '@mui/icons-material/Category';
import CategoryList from './categoryLIst'
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import StockLevelList from './stockLevels';
import {useMediaQuery} from "@mui/material"
export default function Inventoryitem(){
const theme = useTheme()
const [activeTab,setActiveTab] = useState(3)
const smallScreen = useMediaQuery(theme.breakpoints.down('md'))
    return(
        <>
        <h2 style={{paddingLeft:theme.spacing(4)}}>Items</h2>
                <Box sx={{display:'flex',gap:2,paddingLeft:theme.spacing(4),border:'1px solid',p:1,}}>
                <Box
                        onClick={()=>setActiveTab(3)}
                        sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===3?theme.palette.primary.main:'',color:activeTab===3?'white':'',p:1}}>
                     {!smallScreen&& <CategoryIcon/>}
                        <Typography>Category</Typography>
                        
                        </Box>
                    <Box 
                    onClick={()=>setActiveTab(1)}
                    sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===1?theme.palette.primary.main:'',color:activeTab===1?'white':'',p:1}}>
                    {!smallScreen&&<AppRegistrationIcon/>}
                        <Typography>General Information</Typography>
                        
                        </Box>
                        <Divider orientation='vertical' flexItem />
                        <Box
                        onClick={()=>setActiveTab(2)}
                        sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===2?theme.palette.primary.main:'',color:activeTab===2?'white':'',p:1}}>
                   {!smallScreen&&<WarehouseIcon/>}
                        <Typography>Inventory</Typography>
                        
                        </Box>
                        <Box
                        onClick={()=>setActiveTab(4)}
                        sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===4?theme.palette.primary.main:'',color:activeTab===4?'white':'',p:1}}>
                    {!smallScreen&&<HourglassEmptyIcon/>}
                        <Typography>Stock Level</Typography>
                        
                        </Box>
                </Box>
                {
                    activeTab===1&&(
                       <GeneralItemInfo/>
                    )
                }
                {
                    activeTab===2&&(
                        <Box sx={{mt:2,p:1}}>
                            <ItemInvetoryInfo/>
                        </Box>
                    )
                }
                 {
                    activeTab===3&&(
                        <Box sx={{mt:2,p:1}}>
                            <CategoryList/>
                        </Box>
                    )
                }
                 {
                    activeTab===4&&(
                        <Box sx={{mt:2,p:1}}>
                            <StockLevelList/>
                        </Box>
                    )
                }
        </>
    )
}

