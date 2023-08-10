import { Skeleton,Box  } from "@mui/material";
export default function ItemSkeleton(){
    return (
       <Box sx={{display:'flex',flexDirection:'column',gap:2}}>
        {
            Array.from({length:9},(_,index)=>index+1).map(elm=>(
                <Skeleton height={35} variant="rectangular" key={elm}/>
            ))
        }
       </Box>
    )
}   