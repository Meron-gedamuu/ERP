import * as React from 'react';
import Paper from '@mui/material/Paper';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Popper from '@mui/material/Popper';
import FolderIcon from '@mui/icons-material/Folder';
import { Avatar, Typography } from '@mui/material';
import { Skeleton,Box  } from "@mui/material";
import { useNavigate } from 'react-router-dom';
interface referenceListProps {
    open:boolean;
    id:string|undefined;
    anchorEl:HTMLElement|null;
    loading:boolean;
    data:any
}
export default function ReferenceList(props:referenceListProps){
    const {open,id,anchorEl,loading,data} = props
    const navigate = useNavigate()
    console.log(data)
    return (
    
          <Popper id={id} open={open} anchorEl={anchorEl} >
         
            <Paper
                sx={{
                    p:1,
                    borderRadius:'8px',
                    mr:1,
                }}
                >
                 {
                    loading?
                    (
                        <Box sx={{display:'flex',flexDirection:'column',gap:1}}>
                        {
                            [1,2].map((i)=>(
                                <Skeleton
                                key={i}
                                variant='rectangular'
                                height={50}
                                width={250}
                                />
                            ))
                        }
                    </Box>
                    ):
                    (
                       <>
                       {
                        data?.length===0 ?
                        (
                        <Box sx={{p:1}}> 
                             <Typography>
                            No References are set for this document type
                         </Typography>
                        </Box>
                        ):
                        (
                            <List>
                            {
                                data?.map((d:any)=>(
                                    <ListItem key={d?.code}>
                                        <ListItemButton
                                        onClick={()=>navigate(`/d/dfromd/${d?.referringObject}/${d?.referenceObject}`)}
                                        >
                                        <ListItemAvatar>
                                <Avatar sizes='small'>
                                  <FolderIcon />
                                </Avatar>
                              </ListItemAvatar>
                              <ListItemText
                                primary={d?.name}
                              />
                                        </ListItemButton>
                                    </ListItem>
                                ))
                            }
                           </List>
                        )
                       }
                       
                       </>
                    )
                 }
                  
                </Paper>
           
      </Popper>
      
    )
}