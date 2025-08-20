import * as React from 'react'
import { useTheme } from '@mui/material/styles'
import Box from '@mui/material/Box'
import { Button, Paper, Stack, Typography, IconButton} from '@mui/material'
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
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
import { FadingBalls } from 'react-cssfx-loading';

export default function CategoryList(props:{reference:number, onEditCategory?: (category: any) => void}){
    const {reference, onEditCategory} = props
    const queryData = {component:'CoMP000000060',reference:`${reference}`}
    const {data:categories,isFetching} = useQuery({
      queryKey:['category_list',reference],
      queryFn:()=>getCategories(queryData),
    })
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
        <EditIcon fontSize="small" />
      </IconButton>
    );
  };

    const columns = [
      {key:'description',title:'Description',dataType:DataType.String},
      {key:'isActive',title:'Is Active',dataType:DataType.Boolean},
      {key:'remark',title:'Remark',dataType:DataType.String},
      {key:'actions',title:'Actions',dataType:DataType.String},
    ]
    return (
    <>
    
    <Stack
      sx={{
        p:1,
      }}
    >
       {
        isFetching ? (
          <Box
           sx={{
            alignSelf:'center',
           }}
          >
            <FadingBalls color='black'/>
          </Box>
        ):
        (
      <Box
      sx={{
      height:'calc(100vh - 133px)'
      }}
    >
    <Table
    columns={columns}
    data={categories || []}
    treeGroupsExpanded={[]}
    rowKeyField={'code'}
    treeGroupKeyField={'parent'}
    childComponents={{
      cellText: {
          content: (props) => {
              switch (props.column.key){
              case 'isActive': return <CustomCell {...props}/>;
              case 'actions': return <EditCell rowData={props.rowData} />;
              }
          }
      }
  }}
    />
    </Box>
        )
       }
    </Stack>
    
        </>
    )
}