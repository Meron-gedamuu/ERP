import { Close, Visibility } from "@mui/icons-material";
import { IconButton, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import { IFormulationData } from "./itemForm";
interface IProductFormulation {
    formulationData?: IFormulationData[]
}
export default function ProductFormulation(props:IProductFormulation) {
    const {formulationData} = props
    return (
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
            <TableCell>
              Total Cost
            </TableCell>
            <TableCell>
             Portion
            </TableCell>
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
                <TableCell>
                  {
                    data?.totalCost
                  }
                </TableCell>
                <TableCell>
                  {
                    data?.portion
                  }
                </TableCell>
                  <TableCell>
                   
                      
                        <IconButton
                        size='small'
                        // onClick={()=>{
                        //   handleRemoveFormulationData(data?.id)
                        // }}
                        >
                          <Visibility
                          fontSize='small'
                          />
                        </IconButton>
                     
                </TableCell>
              </TableRow>
            ))
           }
        </TableBody>
      </Table>
    </TableContainer>
        </Stack>
    )
}