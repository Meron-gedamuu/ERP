import { useQuery } from "@tanstack/react-query"
import getLookups from "../../api/common/getLookups"
import { Box } from "@mui/material"
import { StyledDataGrid } from "../../components/common/styledDataGrid"
import { GridActionsCellItem, GridColDef } from "@mui/x-data-grid"
import { Check, Close, DeleteOutline, Edit } from "@mui/icons-material"
type UomRow = { code?:string; description:string; isActive:number|boolean; remark?:string }
const useUomColumns = (onEdit:(row:UomRow)=>void):GridColDef[] => [
    {
        field:'description',
        headerName:'Description',
        flex:1,
    },
    {
        field: 'isActive',
        headerName: 'Active',
        flex: 1,
        renderCell: (value) => {
            return value
                ? <Check color="success" fontSize="small" />
                : <Close color="error" fontSize="small" />;
        }
    },
    {
        field:'remark',
        headerName:'Remark',
        flex:1,
    },
    {
        field:'actions',
        type:'actions',
        flex:.5,
        getActions:({row})=>{
          return [
            <GridActionsCellItem
             icon={<Edit color='primary' />}
             label="Edit"
             onClick={()=>onEdit(row as UomRow)}
              />,
              <GridActionsCellItem
               icon={
               <DeleteOutline
                 color={"error"}
               />
               }
               label="Delete"
            />
          ]
        }
      }


]
export default function UomList(props:{onEdit:(row:UomRow)=>void}){
    const {onEdit} = props
    const {data:uoms,isLoading:uomsLoading} = useQuery({
    queryKey:['units'],
    queryFn:()=>getLookups('Unit of Measurement','CoMP000000003'),
    })
    return(
      <Box
       sx={{
        backgroundColor:'white',
        height:'calc(100vh - 133px)'
       }}
      >
        <StyledDataGrid
          loading = {uomsLoading}
          rows={uoms||[]}
          columns={useUomColumns(onEdit)}
          density="compact"
          getRowId={(row)=>row?.code}
        />        
      </Box>
    )
}