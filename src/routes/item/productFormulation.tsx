import { Visibility } from "@mui/icons-material";
import { Box, IconButton, Modal, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip } from "@mui/material";
import { IFormulationData } from "./itemForm";
import {useState } from "react";
import FormulationToPrint from "./formulationToPrint";
interface IProductFormulation {
    formulationData?: IFormulationData[],
    productName: string
}
export default function ProductFormulation(props:IProductFormulation) {
    const {formulationData,productName} = props
    const [formulationToPrint, setFormulationToPrint] = useState<IFormulationData | null>(null);
    const [openPrintModal,setOpenPrintModal] = useState(false);
    return (
       <>
        <Stack>
    <TableContainer>
      <Table
      size='small'
      >
        <TableHead>
          <TableRow>
            <TableCell>
              #
            </TableCell>
            <TableCell>
              Description
            </TableCell>
            {/* <TableCell>
              Total Cost
            </TableCell> */}
            {/* <TableCell>
             Portion
            </TableCell> */}
            <TableCell/>
          </TableRow>
        </TableHead>
        <TableBody>
           {
            formulationData?.map((data,index:number)=>(
              <TableRow
               key={data?.id}
              >
                <TableCell>
                {
                    index+1
                  }
                </TableCell>
                <TableCell>
                  {
                    data?.description
                  }
                </TableCell>
                {/* <TableCell>
                  {
                    data?.totalCost
                  }
                </TableCell> */}
                {/* <TableCell>
                  {
                    data?.portion
                  }
                </TableCell> */}
                  <TableCell>
                   <Tooltip title="View formulation detail">
                      <IconButton
                        size='small'
                        onClick={()=>{
                          setFormulationToPrint(data)
                          setOpenPrintModal(true)
                        }}
                        >
                          <Visibility
                          fontSize='small'
                          />
                        </IconButton>
                   </Tooltip>
                </TableCell>
              </TableRow>
            ))
           }
        </TableBody>
      </Table>
    </TableContainer>
        </Stack>
       {
        formulationToPrint && (
          <Modal
        open={openPrintModal}
       >
        <Box
        sx={{
        position: 'absolute',
        left: 100,
        width: '85%',
        bgcolor: 'background.paper',
        p: 2,
        pl:3,
        pr:8,
        display:'flex',
        flexDirection:'column',
        gap:1,
        overflowY:'auto',
        height:'100vh',
        }}
        >
          <FormulationToPrint 
          items={formulationToPrint?.rawMaterials} 
          productName={productName}
          onClose={()=>setOpenPrintModal(false)}
          />
        </Box>
       </Modal>
        )
       }
       </>
    )
}