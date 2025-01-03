import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { Button, IconButton, Paper, Stack, Typography} from '@mui/material'
import AddIcon from '@mui/icons-material/Add';
import useMediaQuery from '@mui/material/useMediaQuery';
import Drawer from '@mui/material/Drawer'
import CategoryForm from './categoryForm';
import getCategories from '../../api/Warehouse/category/getCategories';
import { useQuery } from '@tanstack/react-query';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CloseIcon from '@mui/icons-material/Close';
import 'ka-table/style.css';
import { Table,useTableInstance} from 'ka-table';
import { DataType} from 'ka-table/enums';
import { ICellTextProps } from 'ka-table/props';
  export default function CategoryList(props:{reference:number}){
    const {reference} = props
    const theme = useTheme()
    const [openDrawer,setOpenDrawer] = React.useState(false)
    const queryData = {component:'CoMP000000060',reference:`${reference}`}
    const {data:categories,refetch} = useQuery({
      queryKey:['category',queryData],
      queryFn:()=>getCategories(queryData),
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