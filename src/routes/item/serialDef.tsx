import { Box, Tooltip, Divider, IconButton, Typography } from '@mui/material';
import {
    GridRowsProp,
    GridRowModesModel,
    GridRowModes,
    DataGrid,
    GridColDef,
    GridToolbarContainer,
    GridActionsCellItem,
    GridEventListener,
    GridRowId,
    GridRowModel,
    GridRowEditStopReasons,
  } from '@mui/x-data-grid';
  import {
   randomId,
  } from '@mui/x-data-grid-generator';
import AddIcon from '@mui/icons-material/Add'
import CancelIcon from '@mui/icons-material/Cancel'
import SaveIcon from '@mui/icons-material/Save'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import CloseIcon from '@mui/icons-material/Close';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import React from 'react';
const serialDefValues = [
 {
    value:'LKUP000000713',
    label:'Chanses No'
 },
 {
    value:'LKUP000000714',
    label:'Engine No'
 },
 {
    value:'LKUP000000715',
    label:'Serial No'
 },
 {
    value:'LKUP000000716',
    label:'Plate No'
 },
 {
    value:'LKUP000000717',
    label:'Side Plate No'
 },
 {
    value:'LKUP000000718',
    label:'Batch No'
 },
 {
    value:'LKUP000000719',
    label:'Local Code'
 },
 {
    value:'LKUP000116656',
    label:'C/S Number'
 },

]
  const initialRows: GridRowsProp = [
    {
        id:randomId(),
        mandatory:'true',
        name:'LKUP000000718',
    }
  ];
  interface EditToolbarProps {
    setRows: (newRows: (oldRows: GridRowsProp) => GridRowsProp) => void;
    setRowModesModel: (
      newModel: (oldModel: GridRowModesModel) => GridRowModesModel,
    ) => void;
  }
  function EditToolbar(props: EditToolbarProps) {
    const { setRows, setRowModesModel } = props;
  
    const handleClick = () => {
      const id = randomId();
      setRows((oldRows) => [...oldRows, { id, name: 'LKUP000000718', mandatory: false, isNew: true }]);
      setRowModesModel((oldModel) => ({
        ...oldModel,
        [id]: { mode: GridRowModes.Edit, fieldToFocus: 'name' },
      }));
    };
  
    return (
      <GridToolbarContainer>
       <Box sx={{display:'flex',alignItems:'center'}}>
        <Typography>
            Serial Defininition
        </Typography>
       <Tooltip title="New">
       <IconButton
        sx={{ml:40}}
        onClick={handleClick}
        >
        <AddIcon color='primary'/> 
        </IconButton>
       </Tooltip>
       </Box>
       <Divider/>
      </GridToolbarContainer>
    );
  }
  export default function SerialDefinition(){
    const [rows, setRows] = React.useState(initialRows);
    const [rowModesModel, setRowModesModel] = React.useState<GridRowModesModel>({});
    // console.log(rows)
    const handleRowEditStop: GridEventListener<'rowEditStop'> = (params, event) => {
        if (params.reason === GridRowEditStopReasons.rowFocusOut) {
          event.defaultMuiPrevented = true;
        }
      };
      const handleEditClick = (id: GridRowId) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.Edit } });
      };
      const handleSaveClick = (id: GridRowId) => () => {
        setRowModesModel({ ...rowModesModel, [id]: { mode: GridRowModes.View } });
      };
    
      const handleDeleteClick = (id: GridRowId) => () => {
        setRows(rows.filter((row) => row.id !== id));
      };
      const handleCancelClick = (id: GridRowId) => () => {
        setRowModesModel({
          ...rowModesModel,
          [id]: { mode: GridRowModes.View, ignoreModifications: true },
        });
    
        const editedRow = rows.find((row) => row.id === id);
        if (editedRow!.isNew) {
          setRows(rows.filter((row) => row.id !== id));
        }
      };
    
      const processRowUpdate = (newRow: GridRowModel) => {
        const updatedRow = { ...newRow, isNew: false };
        setRows(rows.map((row) => (row.id === newRow.id ? updatedRow : row)));
        return updatedRow;
      };
    
      const handleRowModesModelChange = (newRowModesModel: GridRowModesModel) => {
        setRowModesModel(newRowModesModel);
      };
      const columns: GridColDef[] = [
        { 
            field: 'name', 
            headerName: 'Description',
            editable:true,
            type:'singleSelect',
            valueOptions:serialDefValues,
            width:180,
            // renderCell:(params)=>{
            //     const {value} = params;
            //     return(
            //        <span>
            //            {value.label}
            //        </span>
            //     )
            //    }
        },
        { 
            field: 'mandatory',
            headerName: 'Is Mandatory',
            type:'singleSelect',
            valueOptions:['true','false'],
            editable:true,
            width:180,
            renderCell:(params)=>{
            const {value} = params
            // console.log(value)
            return(
             <>
             {
                value==='true'?<CheckBoxIcon color='success'/>:<CloseIcon color='error'/>
             }
             </>
            )
            }
        },
        {
            field: 'actions',
            type: 'actions',
            headerName: 'Actions',
            width: 100,
            cellClassName: 'actions',
            getActions: ({ id }) => {
              const isInEditMode = rowModesModel[id]?.mode === GridRowModes.Edit;
      
              if (isInEditMode) {
                return [
                  <GridActionsCellItem
                    icon={<SaveIcon />}
                    label="Save"
                    sx={{
                      color: 'primary.main',
                    }}
                    onClick={handleSaveClick(id)}
                  />,
                  <GridActionsCellItem
                    icon={<CancelIcon />}
                    label="Cancel"
                    className="textPrimary"
                    onClick={handleCancelClick(id)}
                    color="inherit"
                  />,
                ];
              }
      
              return [
                <GridActionsCellItem
                  icon={<EditIcon />}
                  label="Edit"
                  className="textPrimary"
                  onClick={handleEditClick(id)}
                  color="inherit"
                />,
                <GridActionsCellItem
                  icon={<DeleteIcon />}
                  label="Delete"
                  onClick={handleDeleteClick(id)}
                  color="inherit"
                />,
              ];
            }
            },
      ];
    return(
        
        //  <Typography>
        //     Serial Definition
        // </Typography>
        <Box
        sx={{
          height: '100%',
        //   width: 400,
          '& .actions': {
            color: 'text.secondary',
          },
          '& .textPrimary': {
            color: 'text.primary',
          },
        }}
      >
        <DataGrid
          hideFooter
          rows={rows}
          columns={columns}
          editMode="row"
          rowModesModel={rowModesModel}
          onRowModesModelChange={handleRowModesModelChange}
          onRowEditStop={handleRowEditStop}
          processRowUpdate={processRowUpdate}
          slots={{
            toolbar: EditToolbar,
          }}
          slotProps={{
            toolbar: { setRows, setRowModesModel },
          }}
        />
      </Box>
    )
  }