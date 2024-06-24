import * as React from 'react'
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Checkbox from '@mui/material/Checkbox';
import { sampleDocuments } from '../../../Utils/sampleDocuments'
interface documentListProps {
    checked:number[],
    handleToggle:(value:number)=>void
}
export default function DocumentList(props:documentListProps){
    const {checked,handleToggle} = props
    return(
        <List sx={{ width: '100%',bgcolor: 'background.paper',height:'100vh'}}>
        {
        sampleDocuments?.map((value:any,index:number) => {
          const labelId = `checkbox-list-label-${value.voucherDef}`;
  
          return (
            <ListItem
              key={value.voucherDef}
              disablePadding
            >
              <ListItemButton role={undefined} onClick={()=>handleToggle(value.voucherDef)} dense>
                <ListItemIcon>
                  <Checkbox
                    edge="start"
                    checked={checked.indexOf(value.voucherDef) !== -1}
                    tabIndex={-1}
                    disableRipple
                    inputProps={{ 'aria-labelledby': labelId }}
                  />
                </ListItemIcon>
                <ListItemText id={labelId} primary={`${value.name}`} />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    )
}