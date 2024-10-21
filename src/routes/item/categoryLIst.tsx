import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { IconButton, Paper , Tooltip,Button,Collapse,Typography} from '@mui/material'
import PrintIcon from '@mui/icons-material/Print';
import AddIcon from '@mui/icons-material/Add';
import useMediaQuery from '@mui/material/useMediaQuery';
import Drawer from '@mui/material/Drawer'
import CategoryForm from './categoryForm';
import getCategories from '../../api/Warehouse/category/getCategories';
import { useQuery } from '@tanstack/react-query';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CloseIcon from '@mui/icons-material/Close';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import 'ka-table/style.css';
import { Table,useTableInstance} from 'ka-table';
import { DataType} from 'ka-table/enums';
import { ICellTextProps } from 'ka-table/props';
  export default function CategoryList(props:{reference:number}){
    const {reference} = props
    const theme = useTheme()
    const [confirmDelete,setConfirmDelete] = React.useState(false)
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'))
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
      // {field:'parent',headerName:'Parent',},
      {key:'isActive',title:'Is Active',dataType:DataType.Boolean},
      {key:'remark',title:'Remark',dataType:DataType.String},
    ]
    return (
    <>
    <div style={{paddingRight:0}}>
            <Box sx={{display:'flex',gap:2,p:1,border:'1px solid black'}}>
                {/* <IconButton>
                    <PrintIcon fontSize='large'/>
                </IconButton> */}
                <IconButton
                    onClick={handleNewStoreModalOpen}
                >
                    <AddIcon fontSize='large'/>
                </IconButton>
            </Box>
            <Box sx={{mt:2}}>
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
        </div>
        </>
    )
}