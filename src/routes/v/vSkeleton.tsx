import * as React from 'react';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
export default function VSkeleton(){
    return (
        <>
        <Grid container spacing={8} justifyContent="space-between">
            <Grid item xs={12} sm={4}>
            <Skeleton variant="text" sx={{width:200}} />
            </Grid>
            <Grid item xs={12} sm={4}>
            <Skeleton variant="text" sx={{width:200}} />
            </Grid>
            <Grid item xs={12} sm={4}>
            <Stack gap={1} direction="row">
            <Skeleton variant='circular' width={30} height={30}/>
            <Skeleton variant='circular' width={30} height={30}/>
            </Stack>
            </Grid>
        </Grid>
        <Grid container spacing={2}>
            <Grid item xs={12} sm={7}>
            <Stack gap={3}>
            <Skeleton variant="rectangular"  height={35} />
            <Skeleton variant="rectangular"  height={35} />
            <Box gap={1} sx={{display:"flex",justifyContent:'space-between',mt:1}}>  
             {
                [1,2,3].map((num)=>(
                    <Skeleton key={num} variant="rectangular"  width={210} height={35} />
                ))
             }
            </Box>
            <Skeleton variant="rectangular"  height={35} />
            <Skeleton variant="rectangular"  height={185} />
            <Skeleton variant="rectangular"  height={35} />
            </Stack>
            </Grid>
            <Grid item xs={12} sm={5}>
                <Stack gap={1}>
                {
                    [1,2,3,4,5,6].map(arr=>(
                        <Skeleton key={arr} variant="rectangular"  height={35} />
                    ))
                }
                {
                    [1,2,3,4,5].map(num=>(
                        <Box key={num} sx={{display:'flex',justifyContent:'space-between',mt:1}}>

                <Skeleton variant="text" sx={{width:200}} />
                 <Skeleton variant="text" sx={{width:100}} />
    
                </Box>
                    ))
                }
                </Stack>
            </Grid>
        </Grid>
        </>
    )
}