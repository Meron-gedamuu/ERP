import { Alert, AlertProps, Autocomplete, Box, Button, Divider, Drawer, FormControl, Grid, IconButton, InputLabel, MenuItem, Modal, Paper, Select, SelectChangeEvent, Snackbar, Stack, TextField, Typography, useTheme } from "@mui/material";
import type { GridAlignment, GridColDef, GridRowModel, GridRowSelectionModel } from "@mui/x-data-grid";
import { StyledDataGrid } from "../../../../components/common/styledDataGrid";
import { GridColumnGroupingModel, GridToolbar } from "@mui/x-data-grid";
import React, { useCallback, useMemo, useState } from 'react'
import NewOtRequest from "./newOtRequest";
import { DrawerHeader } from "../../../root";
import getEmployeesOt from "../../../../api/hr/attendance/ot/getEmployeesOt";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Add, Close, FilterList } from "@mui/icons-material";
import useDate from "../../../../Utils/useDate";
import getUsersForDb from "../../../../api/User/getUsersForDB";
import match from "autosuggest-highlight/match";
import parse from "autosuggest-highlight/parse";
import dateCriteria from "../../../../Utils/dateCriteria";
import { DatePicker } from "@mui/x-date-pickers";
import { BranchContext } from "../../../../components/context/branchContext";
import toast from "react-hot-toast";
import getOtTypes from "../../../../api/hr/attendance/ot/getOtTypes";
import { FadingBalls } from "react-cssfx-loading";
import useSmallScreen from "../../../../Utils/hooks/useSmallScreen";
import axios from "../../../../api/axios";
import BASE_URL from "../../../../api/apiConfig";
import processOTData from "../../../../Utils/processOTData";
import updateOtData from "../../../../api/hr/attendance/ot/updateOtData";
import getOrganizationDef from "../../../../api/User/getOrganizationDef";
import formatMinutes from "../../../../Utils/formatMinutes";
import NoDataFound from "./noOtData";
const personCode = localStorage.getItem('personCode')
export default function OT() {
  const [open, setOpen] = React.useState(false)
  const { smallScreen } = useSmallScreen();
  const handleOpen = () => {
    setOpen(true)
  }
  const handleClose = () => {
    setOpen(false)
  }
  const [openFilter, setOpenFilter] = React.useState(false)
  const handleOpenFilter = () => {
    setOpenFilter(true)
  }

  const { data: otTypes, isFetching: otTypesLoading } = useQuery({
    queryKey: ['get_otTypes'],
    queryFn: () => getOtTypes(),
  })
  const { activeBranch } = React.useContext(BranchContext)
  const theme = useTheme();
  const [person, setPerson] = React.useState<any>(null);
  const [personInputValue, setPersonInputvalue] = React.useState('')
  const [openPerson, setOpenPerson] = React.useState(false)
  const [dateCriterion, setDateCriterion] = React.useState<string>('daily')
  const [department, setDepartment] = React.useState<any>(null)
  const [departmentInputValue, setDepartmentInputValue] = React.useState('')
  const [openDept, setOpenDept] = React.useState(false)
  const { data: departments, isLoading: departmentsLoading } = useQuery({
    queryKey: ['get_departemens'],
    queryFn: () => getOrganizationDef('LKUP000000492', personCode || undefined),
    enabled: openDept
  })
  const [lastEdit, setLastEdit] = useState<any>(null);

  const {
    fromDate,
    toDate,
    handleFromDate,
    handleToDate
  } = useDate(dateCriterion)
  const handleDateCriterialChange = (e: SelectChangeEvent) => {
    setDateCriterion(e.target.value)
  }
  const { data: employees, isLoading: employeesLoading, } = useQuery({
    queryFn: () => getUsersForDb(activeBranch),
    queryKey: ['userForDb'],
    // enabled:openPerson
  })
  const { data: employeesOt, isFetching: employeesOtLoading, refetch } = useQuery({
    queryKey: ['employeesOt', department],
    queryFn: () => getEmployeesOt({
      startDate: fromDate?.format('YYYY-MM-DD'),
      endDate: toDate ? toDate?.format('YYYY-MM-DD') : fromDate?.format('YYYY-MM-DD'),
      personCode: person?.personcode,
      department: department?.code
    }),
    enabled: Boolean(department),
  })
  const [rows, setRows] = useState<any[]>([])
  const [rowSelectionModel, setRowSelectionModel] = React.useState<GridRowSelectionModel>([]);
  const selectedOtDetails = useMemo(() => {
    return rows?.filter((item: any) => rowSelectionModel?.includes(item?.id))
  }, [rowSelectionModel, rows])
  const [columns, setColumns] = React.useState<GridColDef[]>([
    { field: "personName", headerName: "Full Name", flex: 1, minWidth: 180 },
    { field: "workDate", headerName: "Date", width: 130 },
  ])
  console.log(selectedOtDetails)
  const [coluGroup, setColGroup] = useState<GridColumnGroupingModel>([
    {
      groupId: 'Basic Info',
      headerAlign: 'center',
      description: '',
      children: [
        {
          field: 'personName',
        },
        {
          field: 'workDate',
        }
      ]
    },
    {
      groupId: 'Overtime',
      headerAlign: 'center' as GridAlignment,
      description: '',
      children: []
    }
  ])
  const otRuleNames = otTypes?.map((item: any) => item?.ruleName)
  const isAnyOtApproved = (row: any): boolean => {
    return otRuleNames?.some((prefix: any) => Boolean(row[`${prefix} Approved`]) === true);
  };
  const getRowApprovalClass = (params: any): string => {
    return isAnyOtApproved(params.row) ? 'row-style--APPROVED' : '';
  };

  const getIsRowSelectable = (params: any): boolean => {
    // Disable selection (return false) if the row is approved
    return !isAnyOtApproved(params.row);
  };
  const getIsCellEditable = (params: any): boolean => {
    const { field, row } = params;

    // 1. Check if the field is one of the OT related fields you might want to edit.
    // We look for a prefix match in the field name.
    const otPrefix = otRuleNames?.find((prefix: any) => field.startsWith(prefix) && !field.endsWith('Approved'));

    if (otPrefix) {
      // 2. The field is an editable OT field (e.g., "Evening OT", "Evening OT Adjusted").
      // Now, check if the corresponding 'Approved' flag is true.
      const approvalField = `${otPrefix} Approved`;

      // Check if the specific OT type for this cell/row is approved
      const isApproved = Boolean(row[approvalField]) === true;

      // If it's approved, return false (NOT editable). Otherwise, return true (editable).
      return !isApproved;
    }

    // If the column is NOT an OT-related field (e.g., personName, workDate), 
    // revert to the default column setting (which is typically false unless defined otherwise).
    // This means the column definition's `editable` prop will take precedence for other fields.
    return params.colDef.editable ?? false;
  };
  const updateOtMutation = useMutation({
    mutationFn: updateOtData,
    mutationKey: ['updateOtData'],
    onSuccess: (response, variables) => {
      toast.success('Successfuly saved')
      setRowSelectionModel([]);
      setRows((prev) => prev.map((row) => {
        const approvedItem = variables.find((v: any) => v.employee === row.personCode && v.workDate === row.workDate);
        if (approvedItem) {
          const type = otTypes.find((t: any) => t.id === approvedItem.otType);
          if (type) {
            return {
              ...row,
              [`${type.ruleName} Approved`]: true
            };
          }
        }
        return row;
      }))
    },
    onError: (error) => {
      toast.error(error.message)
    }
  })
  const handleOtApproval = () => {
    const rawOtData = processOTData(selectedOtDetails, otRuleNames)
    const filteredOtData = rawOtData.map((item: any) => {
      const kyes = Object.keys(item)
      const otKeys = kyes.filter((key) => key.endsWith('OT'))
      const adjustedOtKeys = kyes.filter((key) => key.endsWith('Adjusted'))
      const otValues = otKeys.map((key) => (
        {
          otType: key,
          otMinutes: item[key]
        }
      ))
      const adjustedOtValues = adjustedOtKeys.map((key) => (
        {
          otType: key,
          otMinutes: item[key]
        }
      ))
      const validOtValues = otValues.find((item: any) => item?.otMinutes > 0)
      const validAdjustedOtValues = adjustedOtValues.filter((item: any) => item?.otMinutes > 0)
      return {
        personCode: item?.personCode,
        workDate: item?.workDate,
        otMinutes: validOtValues?.otMinutes,
        otType: validOtValues?.otType,
        adjustedOtMinutes: validAdjustedOtValues.find((vAdjs: any) => vAdjs.otType === `${validOtValues?.otType} Adjusted`)?.otMinutes
      }
    })
    const payload = filteredOtData.map((item: any) => {
      return {
        employee: item?.personCode,
        otType: otTypes.find((type: any) => type?.ruleName === item?.otType)?.id,
        workDate: item?.workDate,
        adjustedOtMinutes: item?.adjustedOtMinutes || item?.otMinutes,
        otMinutes: item?.otMinutes,
        approvedBy: localStorage.getItem('code') || undefined,
        isApproved: true
      }
    })
    updateOtMutation.mutate(payload)
  }
  const [snackbar, setSnackbar] = useState<Pick<
    AlertProps,
    'children' | 'severity'
  > | null>(null);
  const handleCloseSnackbar = () => setSnackbar(null);
  const processRowUpdate = useCallback(
    async (newRow: GridRowModel, oldRow?: GridRowModel) => {
      const adjustedOt = lastEdit?.field || '';
      const otDescription = adjustedOt?.replace(/ Adjusted$/i, "");
      const otType = otTypes.find((item: any) => item?.ruleName === otDescription)?.id
      const adjustedOtMinutes = newRow?.[adjustedOt]
      const data = {
        employee: newRow?.personCode,
        otType,
        workDate: newRow?.workDate,
        adjustedOtMinutes,
      }
      await axios.put(`${BASE_URL}hr/ot/request`, [data]);
      setRows((prev) => prev.map((row) => row.id === newRow.id ? newRow : row))
      setSnackbar({ children: 'successfully saved', severity: 'success' });
      console.log(newRow)
      return newRow;
    },
    [lastEdit, otTypes],
  );
  const handleProcessRowUpdateError = useCallback((error: any) => {
    setSnackbar({ children: error.response.data.message, severity: 'error' });
  }, []);



  // ... inside your component

  React.useEffect(() => {
    if (Array.isArray(otTypes) && otTypes.length > 0) {

      // 1. Start with your static Base Columns
      const newColumns: GridColDef[] = [
        { field: "personName", headerName: "Full Name", flex: 1, minWidth: 180 },
        { field: "workDate", headerName: "Date", width: 130 },
      ];

      // 2. Container for the dynamic OT groups
      const otSubGroups: any[] = [];

      // 3. Single Loop: Create both columns AND the group for this type at the same time
      otTypes.forEach((item: any) => {
        const ruleName = item?.ruleName;
        const logField = ruleName; // Field for Log
        const actualField = `${ruleName} Adjusted`; // Field for Actual

        // Push Log Column
        newColumns.push({
          field: logField,
          headerName: 'Log',
          width: 90, // Adding width helps alignment
          type: 'number', // Optional: helps with aligning numbers to the right
          valueFormatter: (value) => {
            return typeof value === 'number' ? formatMinutes(value) : value
          }
        });

        // Push Actual Column (Immediately after Log)
        newColumns.push({
          field: actualField,
          headerName: 'Actual',
          editable: true,
          width: 90,
          type: 'number',
          valueFormatter: (value) => {
            return typeof value === 'number' ? formatMinutes(value) : value
          }
        });

        // Create the Grouping Definition for this specific OT type
        otSubGroups.push({
          groupId: ruleName,
          headerName: ruleName, // Ensure the header text is shown
          headerAlign: 'center',
          children: [
            { field: logField },
            { field: actualField }
          ]
        });
      });

      // 4. Set Columns State
      setColumns(newColumns);

      // 5. Set Grouping State (Clean reconstruction)
      setColGroup([
        {
          groupId: 'Basic Info',
          headerAlign: 'center',
          children: [
            { field: 'personName' },
            { field: 'workDate' },
          ],
        },
        {
          groupId: 'Overtime',
          headerAlign: 'center',
          // This is the parent "Overtime" group, containing the sub-groups we built above
          children: otSubGroups,
        },
      ]);
    }
  }, [otTypes]);
  React.useEffect(() => {
    if (Array.isArray(employeesOt)) {
      setRows(employeesOt.map((emp: any, index: number) => {
        return {
          ...emp,
          id: index
        }
      }))
    }
  }, [employeesOt])
  React.useEffect(() => {
    if (Array.isArray(departments) && departments.length > 0) {
      const firstDept = departments[0]
      setDepartment(firstDept)
    }
  }, [departments])
  return (
    <>
      <Stack
        spacing={1}
        sx={{
          p: 1,
        }}
      >
        {
          (otTypesLoading || employeesOtLoading) ? (
            <Box sx={{ alignSelf: 'center' }}>
              <FadingBalls color="black" />
            </Box>
          ) :
            (
              <>
                <Paper
                  sx={{
                    p: 1,
                  }}
                >
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    justifyContent={'space-between'}
                  >
                    {
                      rowSelectionModel?.length > 0 ? (
                        <Button
                          size="small"
                          onClick={handleOtApproval}
                          disabled={updateOtMutation.isPending}
                        >
                          Approve
                        </Button>

                      )
                        :
                        (
                          <Typography>Overtime Management</Typography>
                        )
                    }
                    <Stack
                      direction={'row'}
                      spacing={1}
                      alignItems={'center'}
                    >
                      <Stack
                        direction={'row'}
                        alignItems={'center'}
                        spacing={1}
                      >
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          onClick={handleOpenFilter}
                          endIcon={<FilterList />}
                        >
                          Filter
                        </Button>
                        <Button
                          variant="contained"
                          color="primary"
                          size="small"
                          onClick={handleOpen}
                          endIcon={<Add />}
                        >
                          New
                        </Button>
                      </Stack>
                    </Stack>
                  </Stack>
                </Paper>
                <Paper sx={{ p: 1, height: `calc(100vh - 135px)` }}>
                  {
                    Array.isArray(rows) && rows?.length > 0 ? (
                      <StyledDataGrid
                        rows={rows || []}
                        columns={columns}
                        columnGroupingModel={coluGroup}
                        disableColumnFilter
                        disableColumnSelector
                        disableDensitySelector
                        disableRowSelectionOnClick
                        density="compact"
                        loading={employeesOtLoading}
                        // getRowId={(row) => row?.personCode}
                        processRowUpdate={processRowUpdate}
                        onProcessRowUpdateError={handleProcessRowUpdateError}
                        checkboxSelection
                        rowSelectionModel={rowSelectionModel}
                        onRowSelectionModelChange={(newRowSelectionModel) => {
                          setRowSelectionModel(newRowSelectionModel);
                        }}
                        onCellEditStop={(params) => {
                          setLastEdit(params as any)
                        }}
                        slotProps={{
                          toolbar: {
                            showQuickFilter: true,
                            printOptions: {
                              disableToolbarButton: true
                            },
                            csvOptions: {
                              utf8WithBom: true,
                              fileName: `ot list from ${fromDate?.format('YYYY-MM-DD')} to ${toDate?.format('YYYY-MM-DD')}`
                            }

                          }
                        }}
                        slots={{ toolbar: GridToolbar }}
                        getRowClassName={getRowApprovalClass}
                        isRowSelectable={getIsRowSelectable}
                        isCellEditable={getIsCellEditable}
                      />
                    )
                      :
                      (
                        <NoDataFound />
                      )
                  }
                </Paper>
              </>
            )
        }
      </Stack>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleClose}
      >
        <DrawerHeader />
        <NewOtRequest onClose={handleClose} />
      </Drawer>
      <Modal
        open={openFilter}
        onClose={handleOpenFilter}
      >
        <Box
          sx={{
            position: 'absolute',
            left: smallScreen ? 1 : '25%',
            top: smallScreen ? 1 : '20%',
            width: smallScreen ? '100%' : '40%',
            bgcolor: 'background.paper',
            p: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            borderRadius: 2,
          }}
        >
          <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
          >
            <Typography>
              Filter Ot
            </Typography>
            <IconButton
              onClick={() => setOpenFilter(false)}
            >
              <Close color="error" />
            </IconButton>
          </Stack>
          <Divider />
          <Grid container spacing={2} columnSpacing={5} >
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel id="date-criteria-select-label">Date Criteria</InputLabel>
                <Select
                  labelId="date-criteria-select-label"
                  id="date-criteria-select"
                  value={dateCriterion}
                  label="Date criteria"
                  onChange={handleDateCriterialChange}

                >
                  {
                    dateCriteria.map((Dc, index) => {
                      const modifiedDc = { ...Dc, dummy: `dummy ${index}` }
                      return (
                        <MenuItem key={modifiedDc.id} value={modifiedDc.id}>{modifiedDc.label}</MenuItem>
                      )

                    })
                  }

                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Stack direction={'row'} spacing={1}>
                <DatePicker
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  label={dateCriterion === 'atdo' ? 'Date' : "From"}
                  value={fromDate}
                  onChange={(newValue) => {
                    handleFromDate(newValue)
                  }}
                  disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                />
                <DatePicker
                  sx={{ display: dateCriterion === 'atdo' ? 'none' : '' }}
                  slotProps={{ textField: { size: 'small', fullWidth: true } }}
                  label="To"
                  value={toDate}
                  onChange={(newValue) => {
                    handleToDate(newValue)
                  }}
                  disabled={dateCriterion === 'daily' || dateCriterion === 'weekly' || dateCriterion === 'monthly' || dateCriterion === 'annually' || dateCriterion === 'showall'}
                />
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                loading={employeesLoading}
                open={openPerson}
                onOpen={() => setOpenPerson(true)}
                onClose={() => setOpenPerson(false)}
                options={employees || []}
                getOptionLabel={(option: any) => `${option?.firstName} ${option?.lastName || ''} (${option?.personcode})`}
                isOptionEqualToValue={(option, value) => option.personcode === value.personcode}
                renderInput={(params) => <TextField {...params} label={'Employee'} />}
                value={person}
                inputValue={personInputValue}
                onInputChange={(_, value) => setPersonInputvalue(value)}
                onChange={(_, value) => setPerson(value)}
                renderOption={(props, option, { inputValue }) => {
                  const nameMatches = match(`${option?.firstName} ${option?.lastName || ''}`, inputValue, { insideWords: true });
                  const nameParts = parse(`${option?.firstName} ${option?.lastName || ''}`, nameMatches);
                  const codeMatches = match(option?.personcode, inputValue, { insideWords: true });
                  const codeParts = parse(option?.personcode, codeMatches);
                  return (
                    <Box component='li' sx={{ display: "flex", width: '100%' }} {...props} key={option?.personcode} >
                      <Box sx={{ flexGrow: 1 }}>
                        {nameParts.map((part: any, index: number) => (
                          <span
                            key={index}
                            style={{
                              fontWeight: part.highlight ? 700 : 400,
                              color: part.highlight ? theme.palette.primary.main : 'inherit',
                            }}
                          >
                            {part.text.toLowerCase()}
                          </span>
                        ))}
                      </Box>

                      <Box>
                        {codeParts.map((part: any, index: number) => (
                          <span
                            key={index}
                            style={{
                              fontWeight: part.highlight ? 700 : 400,
                              color: part.highlight ? theme.palette.primary.main : 'inherit',
                            }}
                          >
                            {part.text}
                          </span>
                        ))}
                      </Box>
                    </Box>

                  );
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <Autocomplete
                options={departments || []}
                value={department}
                disabled={Array.isArray(departments) && departments.length <= 1}
                disableClearable
                onChange={(event: any, newValue: any) => {
                  setDepartment(newValue);
                }}
                sx={{ width: '100%' }}
                inputValue={departmentInputValue}
                onInputChange={(event, newInputValue) => {
                  setDepartmentInputValue(newInputValue);
                }}
                open={openDept}
                onOpen={() => setOpenDept(true)}
                onClose={() => setOpenDept(false)}
                loading={departmentsLoading}
                renderInput={(params) => <TextField {...params} label="Department" />}
                getOptionLabel={(option: any) => option?.description}
                isOptionEqualToValue={(option, value) => option.code === value.code}
                renderOption={(props, option, { inputValue }) => {
                  const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                  const descriptionParts = parse(option.description, descriptionMatches);
                  return (

                    <Box component='li' sx={{ display: "flex", width: '100%' }} {...props} key={option?.code} >
                      <Box sx={{ flexGrow: 1 }}>
                        {descriptionParts?.map((part: any, index: number) => (
                          <span
                            key={index}
                            style={{
                              fontWeight: part.highlight ? 700 : 400,
                              color: part.highlight ? theme.palette.primary.main : 'inherit',
                            }}
                          >
                            {part.text.toLowerCase()}
                          </span>
                        ))}
                      </Box>
                    </Box>

                  );
                }}
              />
            </Grid>
          </Grid>
          <Divider sx={{ m: 2, }} />
          <Stack direction={'row'} gap={1} sx={{ alignSelf: 'center', mb: 2 }}>
            <Button
              onClick={() => {
                if (!fromDate && !toDate) {
                  toast.error('Please select a valid date range')
                  return
                }
                refetch()
                setOpenFilter(false)
              }}
              size='small'>
              Search
            </Button>
            <Button
              onClick={() => setOpenFilter(false)}
              size='small'
              variant='text'
              sx={{ color: 'black' }}
            >
              Cancel
            </Button>
          </Stack>
        </Box>
      </Modal>
      {!!snackbar && (
        <Snackbar
          open
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
          onClose={handleCloseSnackbar}
          autoHideDuration={6000}
        >
          <Alert {...snackbar} onClose={handleCloseSnackbar} />
        </Snackbar>
      )}
    </>
  );
}