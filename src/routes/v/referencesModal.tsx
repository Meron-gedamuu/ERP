import * as React from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import FolderIcon from '@mui/icons-material/Folder';
import { Avatar, Typography } from '@mui/material';
import { Skeleton,Box  } from "@mui/material";
import { useNavigate } from 'react-router-dom';
import Popover from '@mui/material/Popover';
import NotInterestedIcon from '@mui/icons-material/NotInterested';
interface referenceListProps {
    open:boolean;
    id:string|undefined;
    anchorEl:HTMLElement|null;
    loading:boolean;
    onClose:()=>void
    data:any
}
function constructStates(states:string[]){
  const newStates = states?.map((state)=>state?.slice(3))
  return newStates?.join(',')
}
export default function ReferenceList(props:referenceListProps){
    const {open,id,anchorEl,loading,data,onClose} = props
    const navigate = useNavigate()
    return (
    
          <Popover
           id={id}
            open={open} 
            onClose={onClose}
            anchorEl={anchorEl}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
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
                        <Box sx={{p:2,display:'flex',alignItems:'center',flexDirection:'column',gap:1}}> 
                        <NotInterestedIcon fontSize='large' color='error'/>
                             <Typography sx={{textAlign:'center'}}>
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
                                        onClick={()=>navigate(`/d/dfromd/${d?.referringObject}/${d?.referenceObject}?state=${constructStates(d?.states)}`)}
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
                  
                
           
      </Popover>
      
    )
}