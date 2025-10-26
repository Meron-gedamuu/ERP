import { Box, Divider, Paper, Stack, useTheme } from "@mui/material";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Skeleton from '@mui/material/Skeleton';
import ArrowCircleUpOutlinedIcon from '@mui/icons-material/ArrowCircleUpOutlined';
import ArrowCircleDownOutlinedIcon from '@mui/icons-material/ArrowCircleDownOutlined';
import PaidOutlinedIcon from '@mui/icons-material/PaidOutlined';
import StoreOutlinedIcon from '@mui/icons-material/StoreOutlined';
import { NavLink } from "react-router-dom";
import KpiCardContainer from "../common/dashboard/kpiCardContainer";
import dayjs from "dayjs";
interface InventoryInfoProps {
  inventorySummaryData:any,
  totalInventoryData:any,
  summaryLoading:boolean,
  totalLoading:boolean,
  activeStore:string,
  articleInMin:number,
}
const access = JSON.parse(localStorage.getItem('access') as string)
const lowStockItemsAccess = access?.find((acc:any)=>acc.description === 'Low Stock Items')
const categoriesAccess = access?.find((acc:any)=>acc.description === 'Categories')
const allItemsAccess = access?.find((acc:any)=>acc.description === 'All Items') 
export default function InventoryInfo(props:InventoryInfoProps){
const {inventorySummaryData,totalInventoryData,summaryLoading,totalLoading,activeStore,articleInMin} = props
    return(
        <>   
       <Grid 
       container
       spacing={1} 
       >
        <Grid 
          item 
          xs={12} 
          md={8.5}
          >
              <InventoryMovmentCard
              summaryLoading={summaryLoading}
              totalLoading={totalLoading}
              totalIn={inventorySummaryData?.total_in?.quantity||0}
              totalOut={inventorySummaryData?.total_out?.quantity||0}
              stockInHand={ totalInventoryData?.total_quantity||0}
              totalWorth={totalInventoryData?.totl_price||0}
              activeStore={activeStore}
              />
            </Grid>   
                {
                  (lowStockItemsAccess || categoriesAccess || allItemsAccess) && (
                    <Grid
                    item 
                    xs={12} 
                    md={3.5}
                    >
                 <ItemDetailCard
                 loading={summaryLoading}
                 activeItems={inventorySummaryData?.active_items||0}
                 inActiveItems={inventorySummaryData?.not_active_items||0}
                 minStockItems={articleInMin}
                 categories={inventorySummaryData?.active_catagories||0}
                 activeStore={activeStore}
                 />
               </Grid>
                  )
                }
              </Grid>
            
        </>
    )
}

interface CardProps {
  loading:boolean
  activeItems:number
  inActiveItems:number
  categories:number
  minStockItems:number,
  activeStore:string
}
function ItemDetailCard(props:CardProps){
  const {activeItems,activeStore,categories,minStockItems,loading} = props
  return (
    <KpiCardContainer
      title="Item Details"
    >
      <>
    {
      lowStockItemsAccess && (
        <NavLink
        to={`/reports/minStockLevel?store=${activeStore}`}
        style={()=>
        (
         {
           textDecoration:'none',
           color:'inherit'
          }
        )
       }
        >
        <Box
       sx={{
         display:'flex',
         alignItems:'center',
         justifyContent:'space-between'
       }}
       >
          <Typography sx={{fontSize:'1.1rem',}} color={'error'} >
         Low Stock Items
           </Typography>
           <Typography variant="h6">
             {
               loading?<Skeleton/>:minStockItems
             }
           </Typography>
       </Box>
        </NavLink>
      )
    }
    {
      categoriesAccess && (
        <NavLink 
        to={`/items/category`}
        style={()=>
          (
           {
             textDecoration:'none',
             color:'inherit'
            }
          )
         }
      >
      <Box
       sx={{
         display:'flex',
         alignItems:'center',
         justifyContent:'space-between'
       }}
       >
          <Typography sx={{fontSize:'1.1rem',}}>
         Categories
           </Typography>
           <Typography variant="h6" >
             {
               loading?<Skeleton/>:categories
             }
           </Typography>
       </Box>
      </NavLink>
      )
    }
    {
      allItemsAccess && (
        <NavLink
        to={`/items`}
        style={()=>
          (
           {
             textDecoration:'none',
             color:'inherit'
            }
          )
         }
     >
     <Box
     sx={{
       display:'flex',
       alignItems:'center',
       justifyContent:'space-between'
     }}
     >
        <Typography sx={{fontSize:'1.1rem',}}>
         All Items
         </Typography>
         <Typography variant="h6" >
           {
             loading?<Skeleton/>:activeItems
           }
         </Typography>
     </Box>
     </NavLink>
      )
    }
  </>
    </KpiCardContainer>
  )
}
interface InventoryMovementProps {
  totalIn:number
  totalOut:number
  stockInHand:number
  summaryLoading:boolean,
  totalLoading:boolean,
  totalWorth:number,
  activeStore:string,
}
function InventoryMovmentCard(props:InventoryMovementProps){
  const {totalIn,totalOut,stockInHand,totalWorth,summaryLoading,totalLoading,activeStore} = props
    const access = JSON.parse(localStorage.getItem('access') as string)
  const totalInAccess = access?.find((acc:any)=>acc.description === 'Total IN')
  const totalOutAccess = access?.find((acc:any)=>acc.description === 'TOTAL OUT')
  const inventoryWorthAccess = access?.find((acc:any)=>acc.description === 'Inventory worth')
  return (
  <KpiCardContainer
    title="Inventory Summary"
  >
       <Grid
    container
    spacing={1}
    >
      {
        totalInAccess && (
          <Grid
          item 
          md={3}
          xs={6}
          >
            <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
            >
          <Stack
          spacing={1}
          sx={{p:2,}}
          >
          <Typography variant="h6" textAlign={'center'} sx={{color:'#3CACF9'}}>
            {
            summaryLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalIn)
            }
          </Typography>
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
          }}
          >
          <ArrowCircleDownOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
          <Typography variant="body2" >
            
              TOTAL IN
          </Typography>
          </Box>
          </Stack>
          <Divider orientation="vertical" flexItem/>
            </Stack>
          </Grid>
        )
      }
      {
        totalOutAccess && (
          <Grid
          item 
          md={3}
          xs={6}
          >
             <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
            >
            <Stack
          spacing={1}
          sx={{p:2,}}
          >
          <Typography variant="h6" textAlign={'center'} sx={{color:'#FA8B7E'}}>
            {
              summaryLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalOut)
            }
          </Typography>
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
          }}
          >
          <ArrowCircleUpOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
          <Typography variant="body2" >
            
              TOTAL OUT
          </Typography>
          </Box>
          </Stack>
          <Divider orientation="vertical" flexItem/>
            </Stack>
          </Grid>
        )
      }
      <Grid
      item 
      md={3}
      xs={6}
      >
      <NavLink
        to={`/reports/stockBalance?date=${dayjs().format('YYYY-MM-DD')}&store=${activeStore}`}
        style={{
          textDecoration:'none',
          color:'inherit',
        }}
      >
      <Stack
        direction={'row'}
        alignItems={'center'}
        justifyContent={'space-between'}
        >
          <Stack
      spacing={1}
      sx={{p:2,}}
      >
      <Typography variant="h6" textAlign={'center'} sx={{color:'#C39BD3'}}>
        {
          totalLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(stockInHand)
        }
      </Typography>
      <Box
      sx={{
        display:'flex',
        alignItems:'center',
        gap:.5
      }}
      >
      <StoreOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
      <Typography variant="body2" >
        
          STOCK IN HAND
      </Typography>
      </Box>
      </Stack>
      <Divider orientation="vertical" flexItem/>
        </Stack>
      </NavLink>
     </Grid>
      {
        inventoryWorthAccess && (
          <Grid
          item 
          md={3}
          xs={6}
          >
          <NavLink
            to={`/reports/stockBalance?date=${dayjs().format('YYYY-MM-DD')}&store=${activeStore}&withWorth=yes`}
            style={{
              textDecoration:'none',
              color:'inherit',
            }}
          >
             <Stack
         direction={'row'}
         alignItems={'center'}
         justifyContent={'space-between'}
         >
         <Stack
          spacing={1}
          sx={{p:2,}}
          >
          <Typography variant="h6" textAlign={'center'} sx={{color:'#58D68D'}}>
            {
              totalLoading?<Skeleton/>:new Intl.NumberFormat('en-Us',{maximumFractionDigits:2}).format(totalWorth)
            }
          </Typography>
          <Box
          sx={{
            display:'flex',
            alignItems:'center',
            gap:.5
          }}
          >
          <PaidOutlinedIcon fontSize="small" sx={{fontSize:'1rem'}}/>
          <Typography variant="body2" >
            
              INVENTORY WORTH
          </Typography>
          </Box>
          </Stack>
         </Stack>
          </NavLink>  
          </Grid>
        )
      }
    </Grid>
  </KpiCardContainer>
  )
}