// import * as React from 'react'
// import { useTheme } from '@mui/material/styles'
// import Box from '@mui/material/Box'
// import { Button, Paper, Stack, Typography, IconButton} from '@mui/material'
// import AddIcon from '@mui/icons-material/Add';
// import EditIcon from '@mui/icons-material/Edit';
// import Drawer from '@mui/material/Drawer'
// import CategoryForm from './categoryForm';
// import getCategories from '../../api/Warehouse/category/getCategories';
// import { useQuery } from '@tanstack/react-query';
// import CheckBoxIcon from '@mui/icons-material/CheckBox';
// import CloseIcon from '@mui/icons-material/Close';
// import 'ka-table/style.css';
// import { Table,useTableInstance} from 'ka-table';
// import { DataType} from 'ka-table/enums';
// import { ICellTextProps } from 'ka-table/props';
// import { FadingBalls } from 'react-cssfx-loading';

// export default function CategoryList(props:{reference:number, onEditCategory?: (category: any) => void}){
//     const {reference, onEditCategory} = props
//     const queryData = {component:'CoMP000000060',reference:`${reference}`}
//     const {data:categories,isFetching} = useQuery({
//       queryKey:['category_list',reference],
//       queryFn:()=>getCategories(queryData),
//     })
//     const CustomCell = ({
//       column,
//       rowKeyValue,
//       value,
//   }: ICellTextProps) => {
//       const table = useTableInstance();
//       return (
//           <>
//           {
//             value ?  <CheckBoxIcon color='primary'/>:
//             <CloseIcon color='error'/>
//           }
//           </>
//       );
//   };

//   const EditCell = ({ rowData }: { rowData: any }) => {
//     return (
//       <IconButton
//         size="small"
//         onClick={() => onEditCategory?.(rowData)}
//         color="primary"
//       >
//         <EditIcon fontSize="small" />
//       </IconButton>
//     );
//   };

//     const columns = [
//       {key:'description',title:'Description',dataType:DataType.String},
//       {key:'isActive',title:'Is Active',dataType:DataType.Boolean},
//       {key:'remark',title:'Remark',dataType:DataType.String},
//       {key:'actions',title:'Actions',dataType:DataType.String},
//     ]
//     return (
//     <>

//     <Stack
//       sx={{
//         p:1,
//       }}
//     >
//        {
//         isFetching ? (
//           <Box
//            sx={{
//             alignSelf:'center',
//            }}
//           >
//             <FadingBalls color='black'/>
//           </Box>
//         ):
//         (
//       <Box
//       sx={{
//       height:'calc(100vh - 133px)'
//       }}
//     >
//     <Table
//     columns={columns}
//     data={categories || []}
//     treeGroupsExpanded={[]}
//     rowKeyField={'code'}
//     treeGroupKeyField={'parent'}
//     childComponents={{
//       cellText: {
//           content: (props) => {
//               switch (props.column.key){
//               case 'isActive': return <CustomCell {...props}/>;
//               case 'actions': return <EditCell rowData={props.rowData} />;
//               }
//           }
//       }
//   }}
//     />
//     </Box>
//         )
//        }
//     </Stack>
    
//         </>
//     )
// }
import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { Button, IconButton, Paper, Stack, TextField, Typography} from '@mui/material'
import Switch from '@mui/material/Switch'
import CircularProgress from '@mui/material/CircularProgress'
import AddIcon from '@mui/icons-material/Add';
import Drawer from '@mui/material/Drawer'
import CategoryForm from './categoryForm';
import getCategories from '../../api/Warehouse/category/getCategories';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CloseIcon from '@mui/icons-material/Close';
import 'ka-table/style.css';
import { Table,useTableInstance} from 'ka-table';
import { DataType} from 'ka-table/enums';
import { ICellTextProps } from 'ka-table/props';
import createCategoryValue from '../../api/Warehouse/category/createCategoryValue';
import { BranchContext } from '../../components/context/branchContext';
import { Edit } from '@mui/icons-material'
  export default function CategoryList(props:{reference:number,onEditCategory?: (category: any) => void}){
    const {reference,onEditCategory} = props
    const theme = useTheme()
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const [enableEditing,setEnableEditing] = React.useState(false)
    const queryData = {component:'CoMP000000060',reference:`${reference}`}
    const {activeBranch} = React.useContext(BranchContext);
    const queryClient = useQueryClient();
    const {data:categories,refetch} = useQuery({
      queryKey:['category',queryData],
      queryFn:()=>getCategories(queryData),
    })
    const categoryValueMutation = useMutation({
      mutationKey:['category_value'],
      mutationFn:createCategoryValue,
      onSuccess:()=>{
        queryClient.invalidateQueries({queryKey:['category']})
      }
    })
    const handleNewStoreModalOpen = ()=>{
        setOpenDrawer(true)
    }
    const handleNewCategoryModalClose = ()=>{
        setOpenDrawer(false)
    }
    const CustomCell = ({
      column,
      rowKeyValue,
      value,
  }: ICellTextProps) => {
      const table = useTableInstance();
      return (
          <>
          {
            value ?  <CheckBoxIcon color='primary'/>:
            <CloseIcon color='error'/>
          }
          </>
      );
  };
    const EditCell = ({ rowData }: { rowData: any }) => {
    return (
      <IconButton
        size="small"
        onClick={() => onEditCategory?.(rowData)}
        color="primary"
      >
        <Edit fontSize="small" />
      </IconButton>
    );
  };
    const columns = [
      {key:'description',title:'Description',dataType:DataType.String},
      {key:'isActive',title:'Is Active',dataType:DataType.Boolean},
      {key:'remark',title:'Remark',dataType:DataType.String},
      {key:'priceValue',title:'Price',dataType:DataType.String},
    ]
    return (
    <>
    
    <Stack
      spacing={1}
      sx={{
        p:1,
      }}
    >
          
              <Stack direction={'row'} alignItems={'center'} spacing={2} alignSelf={'flex-end'}>
                <Stack direction={'row'} alignItems={'center'} spacing={1} sx={{
                  backgroundColor:'white',
                  p:.5,
                  px:1,
                  borderRadius:10,
                }}>
                  <Typography variant='body2'>Enable Price Edit</Typography>
                  <Switch size="small" checked={enableEditing} onChange={(e)=>setEnableEditing(e.target.checked)} />
                </Stack>
              </Stack>
            <Box
             sx={{
              height:'calc(100vh - 133px)'
             }}
            >
            <Table
            columns={columns}
            data={categories}
            treeGroupsExpanded={[]}
            rowKeyField={'code'}
            treeGroupKeyField={'parent'}
            childComponents={{
              cellText: {
                  content: (props) => {
                      switch (props.column.key){
                      case 'isActive': return <CustomCell {...props}/>;
                      case 'actions': return <EditCell rowData={props.rowData} />;
                      case 'priceValue': {
                        return (
                          <Stack direction={'row'} alignItems={'center'} spacing={1}>
                            <TextField
                              size='small'
                              defaultValue={props.value == null ? '0' : String(props.value)}
                              onChange={(e)=>{
                                const sanitized = e.target.value.replace(/[^0-9.]/g, '');
                                if(sanitized !== e.target.value){
                                  e.target.value = sanitized;
                                }
                              }}
                              onKeyDown={async (e)=>{
                                if(e.key === 'Enter'){
                                  e.preventDefault();
                                  const input = e.target as HTMLInputElement;
                                  const num = Number(input.value) || 0;
                                  try{
                                    categoryValueMutation.mutate({
                                      preference:props?.rowData?.code,
                                      branch:activeBranch,
                                      value:num,
                                    })
                                    
                                  }
                                  catch(err){
                                    console.error(err)
                                  }
                                }
                              }}
                              disabled={!enableEditing || categoryValueMutation.isPending}
                              sx={{ width: 110 }}
                            />
                            {categoryValueMutation.isPending && (<CircularProgress size={16}/>)}
                          </Stack>
                        )
                      }
                      }
                  }
              }
          }}
            />
            </Box>
    </Stack>
      {
        openDrawer&&(
            <Drawer
            open={openDrawer}
            anchor='right'
            hideBackdrop
            onClose={()=>setOpenDrawer(false)}
            >
                <CategoryForm closeForm={handleNewCategoryModalClose} reference={reference}/>
            </Drawer>
        )
      }
        </>
    )
}