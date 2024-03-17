import { useTheme } from '@mui/material/styles'
import { Box, Divider,Typography,IconButton,Tooltip, Stack, Button} from '@mui/material'
import AppRegistrationIcon from '@mui/icons-material/AppRegistration';
import WarehouseIcon from '@mui/icons-material/Warehouse';
import { useEffect, useState } from 'react';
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
import useReactRouterQuery from '../../Utils/hooks/useQuery';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add'
export default function Inventoryitem(){
const theme = useTheme()
let query = useReactRouterQuery()
const activeTab = query.get('activeTab')
// const [activeTab,setActiveTab] = useState(3)
const [showFilterPanel,setShowFilterPanel] = useState(true)
const smallScreen = useMediaQuery(theme.breakpoints.down('md'))
const access = JSON.parse(localStorage.getItem('access') as string)
const hasGeneralTabAccess = access?.find((acc:any)=>acc.description === 'Item General Tab')
const hasInventoryTabAccess = access?.find((acc:any)=>acc.description === 'Item Stock Balance Tab')
const hasStockLevelTabAccess = access?.find((acc:any)=>acc.description === 'Item Stock Level Tab')
const navigate = useNavigate()
useEffect(()=>{
document.title = `Items | For Loop Inventory`
},[])
    return(
    //     <>
    //     <Box sx={{display:'flex',alignItems:'center',justifyContent:"space-between"}}>
    //     <h2 style={{paddingLeft:theme.spacing(4)}}>Items</h2>
    //    {
    //     activeTab==='generalInfo'&&(
    //       <Tooltip title={
    //         showFilterPanel?'Hide filter Panel':"Show filter Panel"
    //       }>
    //           <IconButton
    //         onClick={()=>setShowFilterPanel(!showFilterPanel)}
    //         >
    //         {
    //             showFilterPanel?<RemoveIcon color='inherit' fontSize='large'/>:
    //             <VisibilityIcon color='inherit' fontSize='large'/>
    //         }
    //         </IconButton>  
    //       </Tooltip>
    //     )
    //    }
    //     </Box>
    //             <Box sx={{display:'flex',gap:2,paddingLeft:theme.spacing(4),border:'1px solid',p:1,}}>
    //             <Box
    //                     onClick={()=>navigate('/items?activeTab=category')}
    //                     sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab==='category'?theme.palette.primary.main:'',color:activeTab==='category'?'white':'',p:1}}>
    //                  {!smallScreen&& <CategoryIcon/>}
    //                     <Typography>Category</Typography>
                        
    //                     </Box>
    //                {
    //                 hasGeneralTabAccess&&(
    //                     <Box 
    //                     onClick={()=>navigate('/items?activeTab=generalInfo')}
    //                     sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab==='generalInfo'?theme.palette.primary.main:'',color:activeTab==='generalInfo'?'white':'',p:1}}>
    //                     {!smallScreen&&<AppRegistrationIcon/>}
    //                         <Typography>General Information</Typography>
                            
    //                         </Box>
    //                 )
    //                }
    //                     <Divider orientation='vertical' flexItem />
    //                     {
    //                         hasInventoryTabAccess&&(
    //                             <Box
    //                             onClick={()=>navigate('/items?activeTab=inventory')}
    //                             sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab==='inventory'?theme.palette.primary.main:'',color:activeTab==='inventory'?'white':'',p:1}}>
    //                        {!smallScreen&&<WarehouseIcon/>}
    //                             <Typography>Inventory</Typography>
                                
    //                             </Box>
    //                         )
    //                     }
    //                     {
    //                         hasStockLevelTabAccess&&(
    //                             <Box
    //                             onClick={()=>navigate('/items?activeTab=stockLevel')}
    //                             sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab==='stockLevel'?theme.palette.primary.main:'',color:activeTab==='stockLevel'?'white':'',p:1}}>
    //                         {!smallScreen&&<HourglassEmptyIcon/>}
    //                             <Typography>Stock Level</Typography>
                                
    //                             </Box>
    //                         )
    //                     }
    //                     {
    //                          <Box
    //                          onClick={()=>navigate('/items?activeTab=pictures')}
    //                          sx={{cursor:'pointer',display:'flex',gap:1,borderRadius:'20px',background:activeTab==='pictures'?theme.palette.primary.main:'',color:activeTab==='pictures'?'white':'',p:1}}>
    //                      {!smallScreen&&<ImageIcon/>}
    //                          <Typography>Pictures</Typography>
                             
    //                          </Box>
    //                     }
    //             </Box>
    //             {
    //                 activeTab==='generalInfo'&&(
    //                    <GeneralItemInfo filterPannelVissible={showFilterPanel}/>
    //                 )
    //             }
    //             {
    //                 activeTab==='inventory'&&(
    //                     <Box sx={{mt:2,p:1}}>
    //                         <ItemInvetoryInfo/>
    //                     </Box>
    //                 )
    //             }
    //              {
    //                 activeTab==='category'&&(
    //                     <Box sx={{mt:2,p:1}}>
    //                         <CategoryList/>
    //                     </Box>
    //                 )
    //             }
    //              {
    //                 activeTab==='stockLevel'&&(
    //                     <Box sx={{mt:2,p:1}}>
    //                         <StockLevelList/>
    //                     </Box>
    //                 )
    //             }
    //              {
    //                 activeTab==='pictures'&&(
    //                     <Box sx={{mt:2,p:1}}>
    //                         <ItemPictures/>
    //                     </Box>
    //                 )
    //             }
    //     </>
    <Box
    sx={{
        display:'flex',
        flexDirection:'column',
        gap:1,
        p:1,
        pl:2,
    }}
    >
        <Stack
        direction={'row'}
        justifyContent={'space-between'}
        alignItems={'center'}
        >
        <Typography
        variant='h5'
        // fontSize={'1.5rem'}
        >
            Items
        </Typography>
        <Button
        sx={{
            display:'flex',
            alignItems:'center',
            gap:.5,
            // p:.5,
        }}
        size='small'
        >
        <AddIcon fontSize='small' />
        <Typography
        variant='body2'
        >
            New
        </Typography>
        </Button>
        </Stack>
        <Divider/>
        <GeneralItemInfo filterPannelVissible={showFilterPanel}/>
    </Box>
    )
}

