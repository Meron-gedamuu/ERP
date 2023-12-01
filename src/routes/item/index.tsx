import { useTheme } from '@mui/material/styles'
import { Box, Divider,Typography,IconButton,Tooltip} from '@mui/material'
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
import RemoveIcon from '@mui/icons-material/Remove';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ImageIcon from '@mui/icons-material/Image';
import ItemPictures from './pictures';
export default function Inventoryitem(){
const theme = useTheme()
const [activeTab,setActiveTab] = useState(3)
const [showFilterPanel,setShowFilterPanel] = useState(true)
const smallScreen = useMediaQuery(theme.breakpoints.down('md'))
const access = JSON.parse(localStorage.getItem('access') as string)
const hasGeneralTabAccess = access?.find((acc:any)=>acc.description === 'Item General Tab')
const hasInventoryTabAccess = access?.find((acc:any)=>acc.description === 'Item Stock Balance Tab')
const hasStockLevelTabAccess = access?.find((acc:any)=>acc.description === 'Item Stock Level Tab')

    return(
        <>
        <Box sx={{display:'flex',alignItems:'center',justifyContent:"space-between"}}>
        <h2 style={{paddingLeft:theme.spacing(4)}}>Items</h2>
       {
        activeTab===1&&(
          <Tooltip title={
            showFilterPanel?'Hide filter Panel':"Show filter Panel"
          }>
              <IconButton
            onClick={()=>setShowFilterPanel(!showFilterPanel)}
            >
            {
                showFilterPanel?<RemoveIcon color='inherit' fontSize='large'/>:
                <VisibilityIcon color='inherit' fontSize='large'/>
            }
            </IconButton>  
          </Tooltip>
        )
       }
        </Box>
                <Box sx={{display:'flex',gap:2,paddingLeft:theme.spacing(4),border:'1px solid',p:1,}}>
                <Box
                        onClick={()=>setActiveTab(3)}
                        sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===3?theme.palette.primary.main:'',color:activeTab===3?'white':'',p:1}}>
                     {!smallScreen&& <CategoryIcon/>}
                        <Typography>Category</Typography>
                        
                        </Box>
                   {
                    hasGeneralTabAccess&&(
                        <Box 
                        onClick={()=>setActiveTab(1)}
                        sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===1?theme.palette.primary.main:'',color:activeTab===1?'white':'',p:1}}>
                        {!smallScreen&&<AppRegistrationIcon/>}
                            <Typography>General Information</Typography>
                            
                            </Box>
                    )
                   }
                        <Divider orientation='vertical' flexItem />
                        {
                            hasInventoryTabAccess&&(
                                <Box
                                onClick={()=>setActiveTab(2)}
                                sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===2?theme.palette.primary.main:'',color:activeTab===2?'white':'',p:1}}>
                           {!smallScreen&&<WarehouseIcon/>}
                                <Typography>Inventory</Typography>
                                
                                </Box>
                            )
                        }
                        {
                            hasStockLevelTabAccess&&(
                                <Box
                                onClick={()=>setActiveTab(4)}
                                sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===4?theme.palette.primary.main:'',color:activeTab===4?'white':'',p:1}}>
                            {!smallScreen&&<HourglassEmptyIcon/>}
                                <Typography>Stock Level</Typography>
                                
                                </Box>
                            )
                        }
                        {
                             <Box
                             onClick={()=>setActiveTab(5)}
                             sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab===5?theme.palette.primary.main:'',color:activeTab===5?'white':'',p:1}}>
                         {!smallScreen&&<ImageIcon/>}
                             <Typography>Pictures</Typography>
                             
                             </Box>
                        }
                </Box>
                {
                    activeTab===1&&(
                       <GeneralItemInfo filterPannelVissible={showFilterPanel}/>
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
                 {
                    activeTab===5&&(
                        <Box sx={{mt:2,p:1}}>
                            <ItemPictures/>
                        </Box>
                    )
                }
        </>
    )
}

