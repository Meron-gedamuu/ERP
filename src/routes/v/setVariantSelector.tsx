import { Close } from "@mui/icons-material";
import { Stack, Typography,IconButton, Divider, Paper, Grid, useTheme, Box, Button, Fade } from "@mui/material";
import { useState } from "react";
import TrapFocus from '@mui/material/Unstable_TrapFocus';
import useSmallScreen from "../../Utils/hooks/useSmallScreen";
const mockData = [
     {
        id:1,
        description:'group 1',
        items:[
            {
            id:11,
            code:'code-11',
            name:'item 11',
            uom:'Pcs',
            quantity:1,
            },
            {
                id:12,
                code:'code-12',
                name:'item 12',
                uom:'Pcs',
                quantity:1,
            },
            {
                id:13,
                code:'code-13',
                name:'item 13',
                uom:'Pcs',
                quantity:1,
            }
    ]
     },
     {
        id:2,
        description:'group 2',
        items:[
            {
            id:22,
            code:'code-21',
            name:'item 21',
            uom:'Pcs',
            quantity:1,
            },
            {
                id:23,
                code:'code-23',
                name:'item 23',
                uom:'Pcs',
                quantity:1,
            },
            {
                id:24,
                code:'code-24',
                name:'item 24',
                uom:'Pcs',
                quantity:1,
            }
    ]
     },
        {
        id:3,
        description:'group 3',
        items:[
            {
            id:31,
            code:'code-21',
            name:'item 21',
            uom:'Pcs',
            quantity:1,
            },
            {
                id:32,
                code:'code-23',
                name:'item 23',
                uom:'Pcs',
                quantity:1,
            },
            {
                id:33,
                code:'code-24',
                name:'item 24',
                uom:'Pcs',
                quantity:1,
            }
    ]
     }
]
interface SetVariantSelectorProps {
    onClose:()=>void;
}
export default function SetVariantSelector(props:SetVariantSelectorProps){
    const {onClose} = props;
    const theme = useTheme();
    const {smallScreen} = useSmallScreen();
    const [selectedVariants,setSelectedVariants] = useState<{
      groupId:string,
      itemCode:string
    }[]>([])
    const handleVariantItemSelection = (groupId:string,itemCode:string)=>{
      const existingGroup = selectedVariants.find((selectedVariants)=>selectedVariants.groupId === groupId)
      if(existingGroup){
        const existingGroupIndex = selectedVariants.findIndex((selectedVariants)=>selectedVariants.groupId === groupId);
        const copy = [...selectedVariants]
        copy.splice(existingGroupIndex,1,{groupId,itemCode})
        setSelectedVariants(copy);
        return;
      }
     setSelectedVariants([...selectedVariants,{groupId,itemCode}])
    }
    const checkIfVariantIsSelected = (groupId:string,itemCode:string)=>{
        const existingGroup = selectedVariants.find((selectedVariants)=>selectedVariants.groupId === groupId)
        console.log(existingGroup)
        if(!existingGroup){
          return false
        }
        if(existingGroup.itemCode === itemCode){
          return true
        }
        return false
    }
    return (
      <Box sx={{bgcolor: '#F2F2F2',position:'relative',overflow:'hidden',height:900}}>
          <Stack spacing={2} sx={{ p: 2}}>
            <Stack
              direction={'row'}
              alignItems={'center'}
              justifyContent={'space-between'}
            >
             <Typography variant="h6" fontWeight={200}>
                Select Set Variation Items
             </Typography>
             <IconButton 
              onClick={onClose}
              size="small"
             >
                <Close color="error" fontSize="small"/>
             </IconButton>
            </Stack>
            <Divider/>
            <Box
             sx={{
              p:1,
              height: smallScreen ? 'calc(100vh - 140px)' : 400,
              overflow:'auto'
             }}

            >
            {
            mockData.map((mock)=>(
                <Paper 
                  key={mock.id}
                  variant="outlined" 
                  sx={{
                    p:2,
                    mb:1.5,
                    borderRadius: 2,
                    borderColor: theme.palette.grey[300],
                    backgroundColor: '#ffffff',
                  }}
                >
                <Typography textAlign={'center'} color={'primary'} sx={{ fontWeight: 600, mb: 1 }}>
                    {mock.description}
                </Typography>
                 <Grid 
                   container
                   alignItems={'stretch'}
                   spacing={1.5}
                   sx={{my:1,}}
                 >
                    {
                        mock.items.map((item)=>(
                         <Grid
                           key={item.id}
                           item
                           sm={6}
                           xs={12}
                         >
                         <Paper 
                           variant="outlined"
                           sx={{
                           width:'100%',
                           p:1.5,
                           borderRadius: 2,
                           backgroundColor: checkIfVariantIsSelected(mock.id.toString(),item?.code) ? theme.palette.primary.main : '',
                           color: checkIfVariantIsSelected(mock.id.toString(),item?.code) ? 'white' : '',
                           borderColor: theme.palette.grey[300],
                           transition: 'all 0.15s ease-out',
                           '&:hover':{
                            backgroundColor: checkIfVariantIsSelected(mock.id.toString(),item?.code) ? theme.palette.primary.main : '#F5FAF5',
                            transform: 'scale(1.02)', 
                            cursor: 'pointer',
                            borderColor: theme.palette.primary.light,
                            }
                          }}
                          onClick={()=>handleVariantItemSelection(mock.id.toString(),item?.code)}
                         >
                          <Grid
                            container
                            spacing={1}
                          >
                           <Grid
                             item
                             xs={6}
                           >
                              <Typography variant="body2">
                            {
                            `Name: ${ item?.name}`
                            }
                            </Typography>
                           </Grid>
                           <Grid
                             item
                             xs={6}
                            >
                               <Typography variant="body2">
                            {
                            `Code: ${ item?.code}`
                            }
                            </Typography>
                           </Grid>
                          <Grid
                            item
                            xs={6}
                          >
                               <Typography variant="body2">
                            {
                            `Qty: ${ item?.quantity}`
                            }
                            </Typography>
                          </Grid>
                          <Grid
                            item
                            xs={6}
                          >
                         <Typography variant="body2">
                            {
                            `Uom: ${ item?.uom}`
                            }
                            </Typography>
                          </Grid>
                          </Grid>
                            </Paper>
                         </Grid>
                        ))
                    }
                 </Grid>
                </Paper>
            ))
        }
        </Box>
      
        </Stack>
          <Paper
         sx={{
          py:1,
          height:50,
          width:'100%',
          position:'absolute',
          bottom:.5
         }}
         variant="outlined"
        >
          <Stack
           sx={{px:1,}}
          >
            <Stack
              direction={'row'}
              alignItems={'center'}
              spacing={1}
              alignSelf={'flex-end'}
            >
              <Button
                variant="text"
                onClick={onClose}
                size="small"
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                size="small"
              >
                Save
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    )
}