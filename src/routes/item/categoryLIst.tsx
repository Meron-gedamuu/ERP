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
  export default function CategoryList(props:{reference:number}){
    const {reference} = props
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
       {/* <Box sx={{display:'flex',gap:2,p:1,border:'1px solid black'}}>
                <IconButton
                    onClick={handleNewStoreModalOpen}
                >
                    <AddIcon fontSize='large'/>
                </IconButton>
            </Box> */}
            <Paper
                sx={{
                p:1,
                display:'flex',
                alignItems:'center',
                justifyContent:'space-between'
              }}
              >
              <Typography>
                {
                  reference === 1 ? 'Item Category' : 'Product Category'
                }
              </Typography>
              <Stack direction={'row'} alignItems={'center'} spacing={2}>
                <Stack direction={'row'} alignItems={'center'} spacing={1}>
                  <Switch size="small" checked={enableEditing} onChange={(e)=>setEnableEditing(e.target.checked)} />
                  <Typography variant='body2'>Enable edit</Typography>
                </Stack>
                <Button
                  sx={{
                      display:'flex',
                      alignItems:'center',
                      gap:.5,
                  }}
                  size='small'
                  onClick={handleNewStoreModalOpen}
                >
                  <AddIcon fontSize='small' />
                  <Typography
                  variant='body2'
                  >
                      New
                  </Typography>
                </Button>
              </Stack>
            </Paper>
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
                <CategoryForm closeForm={handleNewCategoryModalClose} refetch = {refetch} reference={reference}/>
            </Drawer>
        )
      }
        </>
    )
}