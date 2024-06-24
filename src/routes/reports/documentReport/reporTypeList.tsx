import * as React from 'react'
import Box from '@mui/material/Box'
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import documentReportTypes from '../../../Utils/documentReportTypes';
interface reportTypesProps {
    selectedIndex:number|undefined;
    handleListItemClick:(
        event: React.MouseEvent<HTMLDivElement, MouseEvent>,
        index: number,
    )=>void
}
export default function ReportTypes(props:reportTypesProps){
    const {selectedIndex,handleListItemClick} = props
    return (
      <Box sx={{height:'100vh'}}>
             <List aria-label="main mailbox folders">
            {
                documentReportTypes.map((reportType)=>(
                    <ListItemButton
                    selected={selectedIndex === reportType.id}
                    onClick={(event) => handleListItemClick(event, reportType.id)}
                  >
                    <ListItemText primary={reportType.name} />
                  </ListItemButton>
                ))
            }
        </List>
      </Box>
    )
  }