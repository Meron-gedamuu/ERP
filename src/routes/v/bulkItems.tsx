import { Checkbox, Divider, Grid, IconButton, Paper, Stack, TextField, Typography } from "@mui/material";
import Box from "@mui/material/Box";
import CloseIcon from '@mui/icons-material/Close'
import RemoveCircleOutlineOutlinedIcon from '@mui/icons-material/RemoveCircleOutlineOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import getStockBalanceReport from "../../api/report/stock report/getStockBalanceReport";
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { FadingBalls } from 'react-cssfx-loading';
import { useEffect, useState } from "react";
interface BulkItemsProps {
    store:string,
    handleClose:()=>void,
}
export default function BulkItems(props:BulkItemsProps){
    const {store,handleClose} = props
    const [data,setData] = useState<any[]>([])
    const [selectedItems,setSelectedItems] = useState<any[]>([])
    const handleSelection = (item:any)=>{
      let currentStateCopy = [...selectedItems]
      const itemCode = item?.articlecode
      const itemIndex = selectedItems.findIndex((selected:any)=>selected.articlecode === itemCode)
      //check if its already selected if its unselect it
      if(itemIndex !== -1){
      currentStateCopy.splice(itemIndex,1)
      setSelectedItems(currentStateCopy)
      }
      else {
        setSelectedItems([...selectedItems,item])
      }
    }
    const removeFromSelected = (itemCode:string)=>{
        const itemIndex = selectedItems.findIndex((selected:any)=>selected.articlecode === itemCode)
        let currentStateCopy = [...selectedItems]
        currentStateCopy.splice(itemIndex,1)
        setSelectedItems(currentStateCopy)
    }
    const checkItemIsSelected = (itemCode:string)=>{
    const itemIndex = selectedItems.findIndex((selected:any)=>selected.articlecode === itemCode)
    return itemIndex !== -1
    }
    const [hovered,setHovered] = useState({
        hovered:false,
        id:'',
    })
    const {data:stockBalances,isLoading} = useQuery({
        queryKey:['stock_balance',store],
        queryFn:()=>getStockBalanceReport({store,date:dayjs().format('YYYY-MM-DD'),}),
   })
  useEffect(()=>{
   if(Array.isArray(stockBalances)&&stockBalances?.length>0){
    setData(stockBalances)
   }
  },[stockBalances])
  const [removeZeroBalance,setRemoveZeroBalance] = useState(false)
  useEffect(()=>{
    if(removeZeroBalance){
        setData(data?.filter((data:any)=>data?.balance>0))
    }
    else {
        setData(stockBalances)
    }
  },[removeZeroBalance])
  const [searchQuery, setSearchQuery] = useState('');
  const handleSearch = (query:string) => {
    setSearchQuery(query);

    const filteredResults = data.filter((item) =>
      item.articleName.toLowerCase().includes(query.toLowerCase())
    );
    setData(filteredResults);
  };
    return (
        <Box
        sx={{
            display:'flex',
            flexDirection:'column'
        }}
        >
        <Box
        sx={{
            display:'flex',
            alignItems:'center',
            justifyContent:'space-between',
            backgroundColor:'#f9f9fb',
            p:.5,
        }}
        >   
        <Typography>
            Add items in bulk
        </Typography>
        <IconButton
        onClick={handleClose}
        >
            <CloseIcon color="error"/>
        </IconButton>
            
        </Box>
        <Divider/>
        {
            isLoading?(
                <Box
                sx={{
                  alignSelf:'center',
                  mt:1,
                }}
                >
                <FadingBalls color="black" />
                </Box>
            ):
            (
                <Grid container sx={{}}>
                {/* item list grid */}
            <Grid item xs={12} sm={6}>
                <Box
                sx={{
                backgroundColor:'#f9f9fb',
                p:1,
                height:'100vh',
                overflowY:'auto',
                }}
                >
                <Stack spacing={0}>
                    <TextField onChange={(e)=>handleSearch(e.target.value)} value={searchQuery} focused  placeholder="type to search for items"/>
                    {data?.length>0&&(
                        <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                            <Typography variant="body2">Remove Zero Balances</Typography>
                            <Checkbox
                            value={removeZeroBalance}
                            onChange={(e)=>setRemoveZeroBalance(e.target.checked)}
                            />
                        </Box>
                    )}
                </Stack>
                
                 <Stack spacing={1}>
                  {
                    data?.map((item:any)=>(
                        <Box
                        key={item.articlecode}
                        onMouseEnter={()=>{
                            setHovered({
                                hovered:true,
                                id:item?.articlecode
                            })
                        }}
                        onMouseLeave={()=>{
                            setHovered({
                                hovered:false,
                                id:''
                            })
                        }}
                        sx={{
                            display:'flex',
                            alignItems:'center',
                            justifyContent:'space-between',
                            mt:2,
                            border:'1px solid white',
                            p:1,
                            backgroundColor:'#f1f4f9',
                            color:'#5E6161',
                            '&:hover':{
                                color:'#4382ff'
                            }
                        }}
                        >
                        <Stack>
                            <Typography variant="body1">
                                {item?.articleName}
                            </Typography>
                            <Box sx={{display:'flex',alignItems:'center',gap:1}}>
                            <Typography variant="body2">
                                Code: {item?.articlecode}
                            </Typography>
                            <Typography variant="body2">
                                Category: {item?.category}
                            </Typography>
                            </Box>
                        </Stack>
                          <Box
                          sx={{
                            display:'flex',
                            alignItems:'center',
                            gap:2
                          }}
                          >
                            <Stack>
                                <Typography variant="body2">Stock on hand</Typography>
                                <Typography variant="body2">
                                    {`${item?.balance}${item?.uom}`}
                                </Typography>
                            </Stack>
                            {
                                
                                    <Checkbox
                                    checked={checkItemIsSelected(item.articlecode)}
                                    onChange={(e)=>handleSelection(item)}
                                    sx={{
                                        visibility:(hovered.hovered&&(hovered.id === item.articlecode))||checkItemIsSelected(item.articlecode)?'visible':'hidden'
                                    }}
                                    size="small"/>
                                
                            }
                          </Box>
                        </Box>
                    ))
                  }
                 </Stack>
                </Box>
            </Grid>
            {/* selected items grid */}
            <Grid item xs={12} sm={6}>
                <Paper
                sx={{
                    p:1,
                    borderRadius:0,
                    boxShadow:'none',
                    height:'100vh'
                    
                }}
                >
                <Box
                sx={{
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'space-between',
                    p:1,
                }}
                >
                <Typography variant="h6">
                    Selected Items : {selectedItems.length}
                </Typography>
                <Typography>
                    Total Quantity : 2
                </Typography>
                </Box>
                <Divider/>
                {
                    selectedItems?.map((selectedItem:any)=>(
                        <Box
                    sx={{
                    display:'flex',
                    alignItems:'center',
                    justifyContent:'space-between',
                    p:1,
                    mt:.5
                    }}
                    >
                    <Typography variant="body2">
                        {
                            `[${selectedItem.articlecode}] ${selectedItem.articleName}`
                        }
                    </Typography>
                     <Box
                     sx={{display:'flex',alignItems:'center',gap:2}}
                     >
                         <Box
                    sx={{
                    display:'flex',
                    alignItems:'center',
                    gap:2,
                    borderRadius:'4px',
                    border:'1px solid black'
                    }}
                    >
                    <IconButton size="small">
                    <RemoveCircleOutlineOutlinedIcon fontSize="small"/>
                    </IconButton>
                    <Typography fontWeight={'bold'}>
                        1
                    </Typography>
                    <IconButton size="small">
                    <AddCircleOutlineOutlinedIcon fontSize="small"/>
                    </IconButton>
                    </Box>
                    <IconButton 
                    onClick={()=>removeFromSelected(selectedItem?.articlecode)}
                    size="small">
                    <CloseIcon 
                    sx={{fontSize:'1rem'}} color="error" fontSize="small"/>
                    </IconButton>
                     </Box>
                   
                    </Box>
                    ))
                }
                </Paper>
            </Grid>
            </Grid>
            )
        }
      
        </Box>
    )
}