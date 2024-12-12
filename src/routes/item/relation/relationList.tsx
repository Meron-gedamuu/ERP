import { Button, Dialog, DialogContent, DialogTitle, Stack, Table, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { useState } from "react";
import { PaperComponent } from "../../v/documentPrepareForm";
import RelationForm from "./relationForm";

export default function RelationList(){
    const [openRelationForm,setOpenRelationForm] = useState(false)
    return (
       <Stack
        spacing={1}
        >
        <TableContainer>
            <Table
              size="small"
            >
            <TableHead>
                <TableRow>
                    <TableCell>
                        #
                    </TableCell>
                    <TableCell>
                        Relation Type
                    </TableCell>
                    <TableCell>
                        Relation Objects
                    </TableCell>
                </TableRow>
            </TableHead> 
            </Table>
        </TableContainer>
        <Button
          sx={{
            alignSelf:'flex-end'
          }}
          size="small"
          onClick={()=>setOpenRelationForm(true)}
        >
            New Relation
        </Button>
        <Dialog
            aria-labelledby="draggable-modal"
             onClose={()=>setOpenRelationForm(false)}
             open={openRelationForm}
             PaperComponent={PaperComponent}
        >
            <DialogTitle style={{ cursor: 'move' }} id='draggable-modal'/>
            <DialogContent>
                <RelationForm
                 onClose={()=>setOpenRelationForm(false)}
                />
            </DialogContent>
        </Dialog>
       </Stack>
    )
}