import * as React from 'react'
import { Box, TextField, Autocomplete, Divider, Button, IconButton, Chip, FormControl, InputLabel, OutlinedInput, MenuItem, ListItemText, Typography, InputAdornment, Stack, Alert, Grid, List, ListItemButton, ListItemIcon, Modal, Card, CardContent, CardHeader, Avatar } from '@mui/material'
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import CloseIcon from '@mui/icons-material/Close';
import Select, { SelectChangeEvent } from '@mui/material/Select'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import getOrganizationDef from '../../api/User/getOrganizationDef';
import parse from 'autosuggest-highlight/parse';
import match from 'autosuggest-highlight/match';
import { useTheme } from '@mui/material/styles'
import saveUser from '../../api/User/saveUsers';
import getUserInfo from '../../api/User/getUserInfo';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import updateUser from '../../api/User/updateUser';
import { DrawerHeader } from '../root';
import { FadingBalls } from 'react-cssfx-loading';
import { BranchContext } from '../../components/context/branchContext';
import FormWrapper from '../../components/common/formWrapper';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { DatePicker } from '@mui/x-date-pickers';
import getLookups from '../../api/common/getLookups';
import Add from '@mui/icons-material/Add';
import { Delete, Edit, RemoveCircle, Restore, CameraAlt, DeleteOutline } from '@mui/icons-material';
import { IRelation } from '../consignee/consigneeForm';
import getRelationList from '../../api/common/getRelationsList';
import { randomId } from '@mui/x-data-grid-generator';
import toast, { Toaster } from 'react-hot-toast';
import { DataGridProps, GridActionsCellItem, GridColDef, } from '@mui/x-data-grid';
import { StyledDataGrid } from '../../components/common/styledDataGrid';
import taxes from '../../Utils/taxes';
import getConsigneesForDocumentBrowser from '../../api/consignees/getConsigneesForDocumentBrowser';

export interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}
interface IIdentification {
  description: string,
  code: string,
  value: string,
}
interface IBankAccntDetail {
  description: string,
  bank: {
    code: string,
    name: string,
  },
  accountType: {
    code: string,
    name: string,
  },
  accountNo: string,
  remark?: string,
  id: string
}
type formProps = {
  closeForm?: () => void,
  documentId?: string,
  doucumentSourceBranch?: string,
  makeUser?: boolean,
  mode: 'EDIT' | 'CREATE',
  enableDrawerHeader?: boolean,
  initialValues?: any // Add initialValues prop
}
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
}
export default function EmployeeForm(props: formProps) {
  const { documentId, doucumentSourceBranch, makeUser, enableDrawerHeader, mode, initialValues } = props
  const queryClient = useQueryClient();
  const { code } = useParams();
  const theme = useTheme()
  const navigate = useNavigate()
  const location = useLocation(); // get navigation state
  const identificationColumns: GridColDef[] = [
    {
      field: 'description',
      headerName: 'Description',
      flex: 1,
    },
    {
      field: 'value',
      headerName: 'Value',
      flex: 1,
      editable: true
    },
    // {
    //   field:'actions',
    //   type:'actions',
    //   flex:.5,
    //   getActions:({id,row})=>{
    //     return [
    //       <GridActionsCellItem
    //        icon={<Restore/>}
    //        label="Reset"
    //        onClick={()=>{
    //         const code = row?.code;
    //         alert(`Reset ${row?.description} value?`)
    //        }}
    //       />
    //     ]
    //   }
    // }
  ]
  const [openDepts, setOpenDepts] = React.useState(false)
  const [openTitles, setOpenTitles] = React.useState(false)
  const [openMaritalStatus, setOpenMaritalStatus] = React.useState(false)
  const [openRoles, setOpenRoles] = React.useState(false)
  const [tabValue, setTabValue] = React.useState(0);
  const [profileImage, setProfileImage] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfileImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  const { data: roles, isLoading: rolesLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => getOrganizationDef('LKUP000000500'),
    enabled: openRoles
  })
  const { data: departments, isLoading: deptsLoading } = useQuery({
    queryKey: ['get_departemens'],
    queryFn: () => getOrganizationDef('LKUP000000492'),
    enabled: openDepts
  })
  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: () => getOrganizationDef('LKUP000000491')
  })
  const { data: relationTypeList, isFetching: relationTypeFetching } = useQuery({
    queryKey: ['relation_type_list', tabValue],
    queryFn: () => getLookups('Employee Relation Type', 'CoMP000000005'),
    enabled: tabValue === 3
  })

  const { data: identifications, isLoading: identificationsLoading } = useQuery({
    queryKey: ['identifications'],
    queryFn: () => getLookups('Employee Identification Type', 'CoMP000000005'),
    enabled: mode === 'EDIT' ? true : tabValue === 1
  })
  const { data: userInfo, isFetching: userInfoLoading, error } = useQuery({
    queryFn: getUserInfo,
    queryKey: ['userInfo']
  })
  const [openBankForm, setOpenBankForm] = React.useState(false)
  const [bankFormMode, setBankFormMode] = React.useState<'CREATE' | 'EDIT'>('CREATE')
  const handleBankAccountFormClose = () => {
    setOpenBankForm(false);
    setBankAccntDetailToUpdate(null);
    setBankFormMode('CREATE');
  }
  const { data: banks, isLoading: banksLoading } = useQuery({
    queryKey: ['get_banks'],
    queryFn: () => getConsigneesForDocumentBrowser({ gslType: 13 }),
    enabled: openBankForm
  })
  const { data: bankAccountTypes } = useQuery({
    queryKey: ['relation_type_list', tabValue],
    queryFn: () => getLookups('Bank Account type', 'CoMP000000300'),
    enabled: openBankForm
  })
  const { activeBranch } = React.useContext(BranchContext)
  const { data: titles, isLoading: titlesLoading } = useQuery({
    queryKey: ['get_titles'],
    queryFn: () => getLookups('Personal Title', 'CoMP000000005'),
    enabled: openTitles
  })
  const { data: martialStatusList, isLoading: martialStatusLoading } = useQuery({
    queryKey: ['get_martial_status'],
    queryFn: () => getLookups('Marital Status', 'CoMP000000005'),
    enabled: openMaritalStatus
  })
  const [role, setRole] = React.useState<any>(null)
  const [branch, setBranch] = React.useState<string[]>([])
  // const [branchInputValue,setBranchInputValue] = React.useState('')
  const [title, setTitle] = React.useState<any>(null)
  const [titleInputValue, setTitleInputValue] = React.useState('')
  const [martialStatus, setMartialStatus] = React.useState<any>(null)
  const [martialStatusInputValue, setMartialStatusInputValue] = React.useState('')
  const [roleInputValue, setRoleInputValue] = React.useState('')
  const [department, setDepartment] = React.useState<any>(null)
  const [departmentInputValue, setDepartmentInputValue] = React.useState('')
  const [tax, setTax] = React.useState<any[]>([])
  const [taxInputValue, setTaxInputvalue] = React.useState('')
  const [isActive, setIsActive] = React.useState<boolean>(true)
  const [isUser, setIsUser] = React.useState<boolean>(false)
  const [selectedStates, setSelctedStates] = React.useState<string[]>(["OSD000000041"])
  const [firstName, setFirstName] = React.useState('')
  const [middleName, setMiddleName] = React.useState('')
  const [lastName, setLastName] = React.useState('')
  const [userName, setUserName] = React.useState('')
  const [gender, setGender] = React.useState('')
  const [dateOfBirth, setDateOfBirth] = React.useState<Date | null>(null)
  const [password, setPassword] = React.useState('')
  const [showPassword, setShowPassword] = React.useState(false)
  const handleShowPassword = () => {
    setShowPassword(!showPassword)
  }
  const [identification, setIdentification] = React.useState<IIdentification[]>([])
  console.log(identification)
  const [updatedIdentificationRows, setUpdatedIdentificationRows] = React.useState<IIdentification[]>([]);
  console.log(updatedIdentificationRows)
  const processRowUpdate = React.useCallback<
    NonNullable<DataGridProps['processRowUpdate']>
  >((newRow, oldRow) => {
    const rowId = newRow.code;
    setUpdatedIdentificationRows((prevRows) => {
      const existingRowIndex = prevRows.findIndex((row) => row.code === rowId);
      if (existingRowIndex !== -1) {
        // Update existing row
        const updatedRows = [...prevRows];
        updatedRows[existingRowIndex] = newRow;
        return updatedRows;
      } else {
        // Add new row
        return [...prevRows, newRow];
      }
    });
    return newRow;

  }, []);
  const [bankAccntDetailToUpdate, setBankAccntDetailToUpdate] = React.useState<IBankAccntDetail | null>(null)
  const bankColumns: GridColDef[] = React.useMemo(() => (
    [
      {
        field: 'description',
        headerName: 'Description',
        flex: 1,
      },
      {
        field: 'bank',
        headerName: 'Bank',
        valueGetter: (value: any) => {
          return value?.name
        },
        flex: 1,
      },
      {
        field: 'accountType',
        headerName: 'Type',
        flex: .5,
        valueGetter: (value: any) => {
          return value?.name
        },
      },
      {
        field: 'accountNo',
        headerName: 'Account Number',
        flex: 1,
      },
      {
        field: 'remark',
        headerName: 'Remark',
        flex: 1
      },
      {
        field: 'actions',
        type: 'actions',
        flex: 1,
        getActions: ({ id, row }) => {
          return [
            <GridActionsCellItem
              icon={<Edit />}
              label="Edit"
              onClick={() => {
                setBankAccntDetailToUpdate(row)
                setBankFormMode('EDIT')
                setOpenBankForm(true)
              }}
            />,
            <GridActionsCellItem
              icon={<RemoveCircle color='error' />}
              label="Delete"
              onClick={() => handleRemoveBankAccount(id as string)}
            />
          ]
        }
      }

    ]
  ), [])
  const [bankAccountDescription, setBankAccountDescription] = React.useState('')
  const [accountType, setAccountType] = React.useState<any>(null)
  const [accountTypeInputValue, setAccountTypeInputValue] = React.useState('')
  const [bank, setBank] = React.useState<any>(null)
  const [bankInputValue, setBankInputValue] = React.useState('')
  const [accountNo, setAccountNo] = React.useState('')
  const [bankAccntRemark, setBankAccntRemark] = React.useState('')
  const [bankAccntDetail, setBankAccntDetail] = React.useState<IBankAccntDetail[]>([])
  // Function to reset the selected bank account state variables
  const resetBankAccountFields = () => {
    setBankAccountDescription('');
    setAccountType(null);
    setAccountTypeInputValue('');
    setBank(null);
    setBankInputValue('');
    setAccountNo('');
    setBankAccntRemark('');
    setBankAccntDetailToUpdate(null);
  };
  const handleAddBankAccount = () => {
    const existingAccountByAccountNo = bankAccntDetail.find((accntDetail) => accntDetail.accountNo === accountNo);
    if (existingAccountByAccountNo) {
      toast.error('Bank Detail with provided account number already exists')
      return;
    }
    setBankAccntDetail([...bankAccntDetail, {
      id: randomId(),
      description: bankAccountDescription,
      bank: {
        name: bank?.tradeName,
        code: bank?.OrganizationCode
      },
      accountType: {
        name: accountType?.description,
        code: accountType?.code,
      },
      accountNo,
      remark: bankAccntRemark
    }
    ]);
    resetBankAccountFields();
  }
  const handleUpdateBankAccountDetail = (id: string) => {
    const existingIndex = bankAccntDetail.findIndex((detail) => detail.id === id);
    const copy = [...bankAccntDetail]
    if (existingIndex !== -1) {
      copy.splice(existingIndex, 1, {
        id: randomId(),
        description: bankAccountDescription,
        bank: {
          name: bank?.tradeName,
          code: bank?.OrganizationCode
        },
        accountType: {
          name: accountType?.description,
          code: accountType?.code,
        },
        accountNo,
        remark: bankAccntRemark
      })
    }
    setBankAccntDetail(copy);
    resetBankAccountFields();
  }
  const handleRemoveBankAccount = (id: string) => {
    setBankAccntDetail(prev => prev.filter(acc => acc.id !== id));
  };
  const [selectedRelation, setSelectedRelation] = React.useState<{
    code: string,
    type: string,
    reference: number,
    description: string,
  }>({
    code: '',
    type: '',
    reference: 0,
    description: '',
  })
  const [relations, setRelations] = React.useState<IRelation[]>([])
  const selectedRelationValues = relations.filter((relation) => relation.relationType === selectedRelation.code)
  const [openRelationForm, setOpenRelatioForm] = React.useState(false)
  const [relationDescription, setRelationDescription] = React.useState('')
  const [relationValue, setRelationValue] = React.useState<any>(null)
  const [relationValueInput, setRelationValueInput] = React.useState('')
  const [hoveredRelation, setHoveredRelation] = React.useState('')
  const { data: relationList, isLoading: relationListLoading } = useQuery(({
    queryKey: ['relation_List', selectedRelation],
    queryFn: () => getRelationList({
      relationType: selectedRelation?.type,
      gslType: selectedRelation?.reference,
    }),
    enabled: Boolean(selectedRelation.type && selectedRelation.reference)
  }))
  const [relationToEdit, setRelationToEdit] = React.useState<IRelation | null>(null)
  const [relationFormMode, setRelationFormMode] = React.useState<'CREATE' | 'EDIT'>('CREATE')
  const handleRelationsSave = () => {
    if (!relationDescription || !relationValue) {
      toast.error('Please fill all the fields')
      return;
    }

    const relationData: IRelation = {
      id: randomId(),
      relationType: selectedRelation?.code,
      relationDescription,
      relationValueCode: relationValue?.code,
      relationValueDescription: relationValue?.name,
    }
    if (relationToEdit) {
      relationData.id = relationToEdit.id
      const copy = [...relations]
      const index = relations.findIndex((relation) => relation.id === relationToEdit.id)
      if (index !== -1) {
        copy.splice(index, 1, relationData)
        setRelations(copy);
      }
    }
    else {
      setRelations((prev) => [...prev, relationData])
    }
    setOpenRelatioForm(false)
    setRelationDescription('')
    setRelationValue(null);
    setRelationToEdit(null);
    setRelationFormMode('CREATE');
  }
  const handleRelationEdit = (relation: IRelation) => {
    setRelationToEdit(relation)
    setRelationFormMode('EDIT');
    setOpenRelatioForm(true)
  }
  const handleRelatonDelete = (id: string) => {
    setRelations(relations.filter(relation => relation.id !== id))
  }
  const clearFields = () => {
    setFirstName('')
    setMiddleName('');
    setLastName('')
    setRole(null)
    setRoleInputValue('')
    setPassword('')
    setUserName('')
    setTax([])
  }
  const handleStateChange = (event: SelectChangeEvent<typeof branch>) => {
    const {
      target: { value },
    } = event;
    setSelctedStates(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const handleBranchChange = (event: SelectChangeEvent<typeof branch>) => {
    const {
      target: { value },
    } = event;
    setBranch(
      // On autofill we get a stringified value.
      typeof value === 'string' ? value.split(',') : value,
    );
  };
  const mutation = useMutation({
    //networkMode:'always',
    mutationFn: mode == 'EDIT' ? updateUser : saveUser,
    onSuccess: () => {
      toast.success('Employee Successfuly Saved')
      clearFields()
      queryClient.invalidateQueries({ queryKey: ['userForDb'] })
      queryClient.invalidateQueries({ queryKey: ['userInfo'] })
      if (mode === 'EDIT') {
        navigate(-1)
        return;
      }
      if (documentId && doucumentSourceBranch) {
        queryClient.invalidateQueries({
          predicate: (query) => query.queryKey[0] === 'document_settings' && query.queryKey[1] === documentId && query.queryKey[2] === doucumentSourceBranch
        })
      }
    },
    onError: (error) => {
      toast.error(error.message)
    },

  })

  const handleEmployeeSave = () => {
    const userData: any = {
      firstName,
      lastName,
      middleName,
      isActive,
      username: userName,
      role: role?.code,
      gender: gender,
      objectStateDefinition: selectedStates,
      activitiyDefinition: 'AD-000000012',
      organizationUnit: 'OUD000000049',
      preference: "PREFE000000811",
      password,
      userId: localStorage.getItem('code'),
      type: 14,
      branch: branch,
      DOB: dateOfBirth?.toISOString(),
      title: title?.code,
      martialStatus: martialStatus?.code,
      department: department?.code,
      tax: tax.map((t) => t?.id),
      identification: identification.filter((id) => id?.value).map((id) => ({ type: id?.code, idNumber: id?.value }))
    }
    if (relations.length > 0) {
      const relationData = relations.map((relation) => ({
        relationType: relation.relationType,
        // description:relation.relationDescription,
        code: relation.relationValueCode,
      }))
      userData.relation = relationData
    }
    if (bankAccntDetail.length > 0) {
      userData.bank = bankAccntDetail.map((bDetail) => (
        {
          description: bDetail.description,
          type: bDetail.accountType.code,
          bank: bDetail.bank.code,
          accountNo: bDetail?.accountNo,
          remark: bDetail?.remark,
          category: '-'
        }
      ))
    }
    if (mode === 'EDIT' && code) {
      userData.empCode = code
    }
    if (mutation.isPending) {
      return
    }
    if (branch.length === 0) {
      toast.error('Branch is required')
      return
    }
    mutation.mutate(userData)
    // console.log(userData)
  }
  const effectiveInitialValues = mode === 'EDIT' && location.state ? location.state : initialValues;
  React.useEffect(() => {
    if (mode === 'EDIT' && effectiveInitialValues) {
      setFirstName(effectiveInitialValues.firstName || '');
      setMiddleName(effectiveInitialValues.middleName || '');
      setLastName(effectiveInitialValues.lastName || '');
      setGender(effectiveInitialValues.gender || '');
      setDateOfBirth(effectiveInitialValues.DOB ? new Date(effectiveInitialValues.DOB) : null);
      setUserName(effectiveInitialValues.username || '');
      setIsActive(typeof effectiveInitialValues.isActive === 'boolean' ? effectiveInitialValues.isActive : true);
      // setRole(effectiveInitialValues.role ? { code: effectiveInitialValues.code, description: effectiveInitialValues.description } : null);
      if (effectiveInitialValues?.role && Array.isArray(roles) && roles?.length > 0) {
        setRole(roles?.find((role: any) => role?.code === effectiveInitialValues?.role?.code))
      }
      setBranch(effectiveInitialValues.organizationunitdefinition ? effectiveInitialValues.organizationunitdefinition.map((b: any) => b.code) : []);
      setTitle(effectiveInitialValues.title ? { code: effectiveInitialValues.title, description: effectiveInitialValues.titleDescription } : null);
      setMartialStatus(effectiveInitialValues.martialStatus ? { code: effectiveInitialValues.martialStatus, description: effectiveInitialValues.martialStatusDescription } : null);
      setDepartment(effectiveInitialValues.department ? { code: effectiveInitialValues.department, description: effectiveInitialValues.departmentDescription } : null);
      setTax(effectiveInitialValues.tax || []);
      setSelctedStates(effectiveInitialValues.objectStateDefinition ? effectiveInitialValues.objectStateDefinition.map((s: any) => s.code) : ["OSD000000041"]);
      if (Array.isArray(effectiveInitialValues.identification) && effectiveInitialValues.identification?.length > 0) {
        setUpdatedIdentificationRows(effectiveInitialValues.identification.map((id: any) => ({
          description: id?.typeDescription,
          code: id?.type,
          value: id?.idNumber
        })))
      }
      setBankAccntDetail(effectiveInitialValues.bank || []);
      setRelations(effectiveInitialValues.relation || []);
      // Add more fields as needed
    }

  }, [effectiveInitialValues, mode, roles]);
  React.useEffect(() => {
    if (Array.isArray(identifications) && identifications?.length > 0) {
      const idList = identifications?.map((id: any) => ({
        description: id?.description,
        code: id?.code,
        value: ''
      }))
      setIdentification(idList)
    }
  }, [identifications])
  React.useEffect(() => {
    if (updatedIdentificationRows.length > 0 && Array.isArray(identifications) && identifications.length > 0) {
      setIdentification(prev => {
        const copy = [...prev]
        updatedIdentificationRows.forEach((row: IIdentification) => {
          const existingRowIndex = copy.findIndex((id: IIdentification) => id.code === row.code);
          if (existingRowIndex !== -1) {
            copy[existingRowIndex] = row;
          }
        });
        return copy
      })
    }
  }, [updatedIdentificationRows, identifications])
  React.useEffect(() => {
    if (bankAccntDetailToUpdate) {
      setBankAccountDescription(bankAccntDetailToUpdate.description || '');
      const bank = banks?.find((bank: any) => bank?.OrganizationCode === bankAccntDetailToUpdate?.bank?.code)
      if (bank) {
        setBank(bank);
      }
      const accountType = bankAccountTypes?.find((accntType: any) => accntType?.code === bankAccntDetailToUpdate?.accountType?.code)
      if (accountType) {
        setAccountType(accountType);
      }
      setAccountTypeInputValue(bankAccntDetailToUpdate.accountType?.name || '');
      setBankInputValue(bankAccntDetailToUpdate.bank?.name || '');
      setAccountNo(bankAccntDetailToUpdate.accountNo || '');
      setBankAccntRemark(bankAccntDetailToUpdate.remark || '');
    }
    else {
      resetBankAccountFields();
    }
  }, [bankAccntDetailToUpdate, banks, bankAccountTypes])
  React.useEffect(() => {
    const branch = branches?.find((branch: any) => branch?.code === activeBranch)
    if (branch) {
      setBranch([branch?.code])
    }
  }, [branches, activeBranch])
  return (
    <>
      {
        enableDrawerHeader && (
          <DrawerHeader />
        )
      }
      <Stack>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            mx: 1,
          }}
        >
          {
            userInfoLoading ? (
              <Box
                sx={{
                  alignSelf: 'center',
                }}
              >
                <FadingBalls color='black' />
              </Box>
            )
              :
              (
                <FormWrapper
                  onSave={handleEmployeeSave}
                  onCancel={() => navigate(-1)}
                  loading={mutation.isPending}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      p: 2,
                      borderBottom: `1px solid ${theme.palette.divider}`,
                      background: `linear-gradient(90deg, ${theme.palette.primary.main}11 0%, ${theme.palette.background.paper} 100%)`,
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={2}>
                      <Box
                        sx={{
                          width: 10,
                          height: 32,
                          bgcolor: theme.palette.primary.main,
                          borderRadius: 1,
                        }}
                      />
                      <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                        {mode === 'EDIT' ? 'Edit Employee' : 'New Employee'}
                      </Typography>
                    </Stack>
                    <IconButton
                      onClick={() => navigate(-1)}
                      sx={{
                        bgcolor: theme.palette.error.light + '22',
                        '&:hover': { bgcolor: theme.palette.error.light + '44' }
                      }}
                    >
                      <CloseIcon color="error" />
                    </IconButton>
                  </Box>
                  {error ? (
                    <Box sx={{ p: 2 }}>
                      <Alert severity="error" variant="outlined">
                        {error?.toString()}
                      </Alert>
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        p: 3,
                        backgroundColor: theme.palette.grey[50],
                        minHeight: `calc(100vh - 180px)`,
                        overflowY: 'auto',
                      }}
                    >
                      <Grid container spacing={3}>
                        {/* Left Column: Profile Summary */}
                        <Grid item xs={12} md={4}>
                          <Card
                            elevation={0}
                            sx={{
                              borderRadius: 4,
                              border: `1px solid ${theme.palette.divider}`,
                              position: 'sticky',
                              top: 0
                            }}
                          >
                            <CardContent sx={{ textAlign: 'center', pt: 4 }}>
                              <Box
                                sx={{
                                  position: 'relative',
                                  width: 120,
                                  height: 120,
                                  mx: 'auto',
                                  mb: 2,
                                }}
                              >
                                <Avatar
                                  src={profileImage || ''}
                                  sx={{
                                    width: 120,
                                    height: 120,
                                    bgcolor: theme.palette.primary.main + '22',
                                    color: theme.palette.primary.main,
                                    fontSize: '3rem',
                                    fontWeight: 700,
                                    border: `2px solid ${theme.palette.primary.main}44`,
                                    cursor: 'pointer'
                                  }}
                                  onClick={() => fileInputRef.current?.click()}
                                >
                                  {firstName ? firstName[0].toUpperCase() : 'E'}
                                </Avatar>
                                <input
                                  type="file"
                                  hidden
                                  ref={fileInputRef}
                                  accept="image/*"
                                  onChange={handleImageChange}
                                />
                                <IconButton
                                  size="small"
                                  onClick={() => fileInputRef.current?.click()}
                                  sx={{
                                    position: 'absolute',
                                    bottom: 0,
                                    right: 8,
                                    bgcolor: theme.palette.primary.main,
                                    color: 'white',
                                    '&:hover': { bgcolor: theme.palette.primary.dark },
                                    boxShadow: theme.shadows[3]
                                  }}
                                >
                                  <CameraAlt fontSize="small" />
                                </IconButton>
                                {profileImage && (
                                  <IconButton
                                    size="small"
                                    onClick={handleRemoveImage}
                                    sx={{
                                      position: 'absolute',
                                      top: 0,
                                      right: 8,
                                      bgcolor: theme.palette.error.main,
                                      color: 'white',
                                      '&:hover': { bgcolor: theme.palette.error.dark },
                                      boxShadow: theme.shadows[3]
                                    }}
                                  >
                                    <DeleteOutline fontSize="small" />
                                  </IconButton>
                                )}
                              </Box>
                              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                {firstName} {middleName} {lastName}
                              </Typography>
                              <Typography variant="body2" color="text.secondary" gutterBottom>
                                {role?.description || 'No Role Assigned'}
                              </Typography>
                              <Chip
                                label={isActive ? 'Active' : 'Inactive'}
                                color={isActive ? 'success' : 'default'}
                                size="small"
                                sx={{ mt: 1, borderRadius: 1 }}
                              />

                              <Divider sx={{ my: 3 }} />

                              <List sx={{ textAlign: 'left' }}>
                                <ListItemButton sx={{ borderRadius: 2, mb: 0.5 }} selected={tabValue === 0} onClick={() => setTabValue(0)}>
                                  <ListItemIcon><Box sx={{ color: theme.palette.primary.main }}>👤</Box></ListItemIcon>
                                  <ListItemText primary="Basic & User Info" primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItemButton>
                                <ListItemButton sx={{ borderRadius: 2, mb: 0.5 }} selected={tabValue === 1} onClick={() => setTabValue(1)}>
                                  <ListItemIcon><Box sx={{ color: theme.palette.primary.main }}>🆔</Box></ListItemIcon>
                                  <ListItemText primary="Identification" primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItemButton>
                                <ListItemButton sx={{ borderRadius: 2, mb: 0.5 }} selected={tabValue === 2} onClick={() => setTabValue(2)}>
                                  <ListItemIcon><Box sx={{ color: theme.palette.primary.main }}>🏦</Box></ListItemIcon>
                                  <ListItemText primary="Bank Details" primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItemButton>
                                <ListItemButton sx={{ borderRadius: 2, mb: 0.5 }} selected={tabValue === 3} onClick={() => setTabValue(3)}>
                                  <ListItemIcon><Box sx={{ color: theme.palette.primary.main }}>🔗</Box></ListItemIcon>
                                  <ListItemText primary="Relations" primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItemButton>
                              </List>
                            </CardContent>
                          </Card>
                        </Grid>

                        {/* Right Column: Dynamic Form Content */}
                        <Grid item xs={12} md={8}>
                          <Stack spacing={3}>
                            {tabValue === 0 && (
                              <>
                                <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                                  <CardHeader
                                    title="Basic Information"
                                    titleTypographyProps={{ variant: 'subtitle1', fontWeight: 700 }}
                                  />
                                  <Divider />
                                  <CardContent sx={{ p: 3 }}>
                                    <Stack spacing={3}>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'space-evenly' }}>
                                        <TextField sx={{ flexGrow: 1 }} placeholder='Code' inputProps={{ readOnly: true }} fullWidth />
                                        <Autocomplete
                                          options={titles || []}
                                          open={openTitles}
                                          loading={titlesLoading}
                                          onOpen={() => setOpenTitles(true)}
                                          onClose={() => setOpenTitles(false)}
                                          value={title}
                                          onChange={(event: any, newValue: any) => {
                                            setTitle(newValue);
                                          }}
                                          sx={{ width: '100%' }}
                                          inputValue={titleInputValue}
                                          onInputChange={(event, newInputValue) => {
                                            setTitleInputValue(newInputValue);
                                          }}
                                          renderInput={(params) => <TextField {...params} label="Title" />}
                                          getOptionLabel={(option: any) => option?.description}
                                          renderOption={(props, option, { inputValue }) => {
                                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                            const descriptionParts = parse(option.description, descriptionMatches);
                                            return (

                                              <Box component='li' sx={{ display: "flex" }} {...props} >
                                                <li style={{ flexGrow: 1 }}>
                                                  <div>
                                                    {descriptionParts?.map((part: any, index: number) => (
                                                      <span
                                                        key={index}
                                                        style={{
                                                          fontWeight: part.highlight ? 700 : 400,
                                                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                        }}
                                                      >
                                                        {part.text.toUpperCase()}
                                                      </span>
                                                    ))}
                                                  </div>
                                                </li>
                                              </Box>

                                            );
                                          }}
                                        />
                                        <FormControlLabel control={<Checkbox defaultChecked value={isActive} onChange={(e) => setIsActive(e.target.checked)} />} label="Active" />
                                      </Box>
                                      <Box sx={{ display: 'flex', aligniems: 'center', justifyContent: 'space-evenly', gap: 2 }}>
                                        <TextField
                                          name='firstName'
                                          value={firstName}
                                          onChange={(e) => setFirstName(e.target.value)}
                                          size='small'
                                          placeholder="first name"
                                          label="First Name"
                                          required
                                          fullWidth
                                        />
                                        <TextField
                                          name='middleName'
                                          value={middleName}
                                          onChange={(e) => setMiddleName(e.target.value)}
                                          size='small'
                                          placeholder="Middle Name"
                                          label="Middle Name"
                                          required
                                          fullWidth
                                        />
                                        <TextField
                                          name='lastName'
                                          value={lastName}
                                          onChange={(e) => setLastName(e.target.value)}
                                          size='small'
                                          placeholder="last name"
                                          label="Last Name"
                                          fullWidth
                                        />
                                      </Box>
                                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <FormControl
                                          fullWidth
                                          required
                                        >
                                          <InputLabel id="gender">Gender</InputLabel>
                                          <Select
                                            size='small'
                                            labelId="gender"
                                            id="gender-select"
                                            name='gender'
                                            value={gender}
                                            onChange={(e) => setGender(e.target.value)}
                                            label="Gender"

                                          >
                                            <MenuItem value={'LKUP000000379'}>Male</MenuItem>
                                            <MenuItem value={'LKUP000000380'}>Female</MenuItem>

                                          </Select>
                                        </FormControl>
                                        <DatePicker
                                          label="Date of Birth"
                                          value={dateOfBirth}
                                          onChange={(newValue) => {
                                            setDateOfBirth(newValue);
                                          }}
                                          sx={{
                                            width: '100%',
                                          }}
                                        />
                                      </Box>
                                      <Stack
                                        direction={'row'}
                                        alignItems={'center'}
                                        justifyContent={'space-evenly'}
                                        spacing={2}
                                      >
                                        <TextField
                                          label="Nationality"
                                          fullWidth
                                        />
                                        <Autocomplete
                                          options={martialStatusList || []}
                                          value={martialStatus}
                                          onChange={(event: any, newValue: any) => {
                                            setMartialStatus(newValue);
                                          }}
                                          open={openMaritalStatus}
                                          loading={martialStatusLoading}
                                          onOpen={() => setOpenMaritalStatus(true)}
                                          onClose={() => setOpenMaritalStatus(false)}
                                          sx={{ width: '100%' }}
                                          inputValue={martialStatusInputValue}
                                          onInputChange={(event, newInputValue) => {
                                            setMartialStatusInputValue(newInputValue);
                                          }}
                                          renderInput={(params) => <TextField {...params} label="Martial Status" />}
                                          getOptionLabel={(option: any) => option?.description}
                                          renderOption={(props, option, { inputValue }) => {
                                            const descriptionMatches = match(option.description, inputValue, { insideWords: true });
                                            const descriptionParts = parse(option.description, descriptionMatches);
                                            return (

                                              <Box component='li' sx={{ display: "flex" }} {...props} >
                                                <li style={{ flexGrow: 1 }}>
                                                  <div>
                                                    {descriptionParts?.map((part: any, index: number) => (
                                                      <span
                                                        key={index}
                                                        style={{
                                                          fontWeight: part.highlight ? 700 : 400,
                                                          color: part.highlight ? theme.palette.primary.main : 'inherit',
                                                        }}
                                                      >
                                                        {part.text.toUpperCase()}
                                                      </span>
                                                    ))}
                                                  </div>
                                                </li>
                                              </Box>

                                            );
                                          }}
                                        />
                                      </Stack>
                                    </Stack>
                                  </CardContent>
                                </Card>

                                <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                                  <CardHeader
                                    title="Organizational Details"
                                    titleTypographyProps={{ variant: 'subtitle1', fontWeight: 700 }}
                                  />
                                  <Divider />
                                  <CardContent sx={{ p: 3 }}>
                                    <Stack spacing={3}>
                                      <Stack direction="row" spacing={2}>
                                        <FormControl fullWidth required size="small">
                                          <InputLabel id="statelabel">State</InputLabel>
                                          <Select
                                            labelId='statelabel'
                                            multiple
                                            onChange={handleStateChange}
                                            input={<OutlinedInput label="State" />}
                                            renderValue={(selected) => (
                                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {selected.map((value) => {
                                                  const selectedOne = userInfo?.object_state_dfn_by_type?.find((os: any) => os.code === value)
                                                  return <Chip size="small" sx={{ color: `${selectedOne?.color}` }} key={selectedOne?.id} label={selectedOne?.description} />
                                                })}
                                              </Box>
                                            )}
                                            MenuProps={MenuProps}
                                            value={selectedStates}
                                          >
                                            {userInfo?.object_state_dfn_by_type?.map((state: any) => (
                                              <MenuItem key={state.code} value={state.code}>
                                                <Checkbox checked={selectedStates.indexOf(state.code) > -1} />
                                                <ListItemText sx={{ color: `${state.color?.toLowerCase()}` }} primary={state?.description} />
                                              </MenuItem>
                                            ))}
                                          </Select>
                                        </FormControl>
                                        <FormControl fullWidth required size="small">
                                          <InputLabel id="branchlabel">Branch</InputLabel>
                                          <Select
                                            labelId='branchlabel'
                                            multiple
                                            onChange={handleBranchChange}
                                            input={<OutlinedInput label="Branch" />}
                                            disabled={branches?.length <= 1}
                                            renderValue={(selected) => (
                                              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                {selected.map((value) => {
                                                  const selectedOne = branches?.find((branch: any) => branch.code === value)
                                                  return <Chip size="small" key={selectedOne?.code} label={selectedOne?.description} />
                                                })}
                                              </Box>
                                            )}
                                            MenuProps={MenuProps}
                                            value={branch}
                                          >
                                            {branches?.map((br: any) => (
                                              <MenuItem key={br.code} value={br.code}>
                                                <Checkbox checked={branch.indexOf(br.code) > -1} />
                                                <ListItemText primary={br?.description} />
                                              </MenuItem>
                                            ))}
                                          </Select>
                                        </FormControl>
                                      </Stack>
                                      <Stack direction="row" spacing={2}>
                                        <Autocomplete
                                          options={departments || []}
                                          open={openDepts}
                                          loading={deptsLoading}
                                          onOpen={() => setOpenDepts(true)}
                                          onClose={() => setOpenDepts(false)}
                                          value={department}
                                          onChange={(event: any, newValue: any) => setDepartment(newValue)}
                                          sx={{ width: '100%' }}
                                          inputValue={departmentInputValue}
                                          onInputChange={(event, newInputValue) => setDepartmentInputValue(newInputValue)}
                                          renderInput={(params) => <TextField {...params} label="Department" size="small" />}
                                          getOptionLabel={(option: any) => option?.description}
                                        />
                                        <Autocomplete
                                          options={taxes.filter(tax => tax.forEmployee)}
                                          multiple
                                          value={tax}
                                          inputValue={taxInputValue}
                                          onChange={(e, newvValue: any) => setTax(newvValue)}
                                          onInputChange={(e, newvValue: any) => setTaxInputvalue(newvValue)}
                                          renderInput={(params) => <TextField {...params} label="Tax" size="small" />}
                                          getOptionLabel={(option: any) => option?.description}
                                          sx={{ width: '100%' }}
                                        />
                                      </Stack>
                                    </Stack>
                                  </CardContent>
                                </Card>

                                {makeUser && (
                                  <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                                    <CardHeader
                                      title="User Account Details"
                                      titleTypographyProps={{ variant: 'subtitle1', fontWeight: 700 }}
                                    />
                                    <Divider />
                                    <CardContent sx={{ p: 3 }}>
                                      <Stack spacing={3}>
                                        <Autocomplete
                                          value={role}
                                          onChange={(event: any, newValue: any) => setRole(newValue)}
                                          inputValue={roleInputValue}
                                          onInputChange={(event, newInputValue) => setRoleInputValue(newInputValue)}
                                          open={openRoles}
                                          loading={rolesLoading}
                                          onOpen={() => setOpenRoles(true)}
                                          onClose={() => setOpenRoles(false)}
                                          options={roles || []}
                                          getOptionLabel={(option: any) => option?.description}
                                          renderInput={(params) => <TextField {...params} label="Role" size='small' required={isUser} />}
                                        />
                                        <TextField
                                          name='userName'
                                          value={userName}
                                          onChange={(e) => setUserName(e.target.value)}
                                          size='small'
                                          label="User Name"
                                          required={isUser}
                                          fullWidth
                                        />
                                        <TextField
                                          InputProps={{
                                            endAdornment: (
                                              <InputAdornment position="end">
                                                <IconButton onClick={handleShowPassword} size='small' edge="end">
                                                  {showPassword ? <VisibilityOff fontSize='small' /> : <Visibility fontSize='small' />}
                                                </IconButton>
                                              </InputAdornment>
                                            )
                                          }}
                                          name='password'
                                          value={password}
                                          onChange={(e) => setPassword(e.target.value)}
                                          type={showPassword ? 'text' : 'password'}
                                          size='small'
                                          label="Password"
                                          required={isUser}
                                          fullWidth
                                        />
                                      </Stack>
                                    </CardContent>
                                  </Card>
                                )}
                              </>
                            )}


                            {tabValue === 1 && (
                              <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                                <CardHeader
                                  title="Identification Documents"
                                  titleTypographyProps={{ variant: 'subtitle1', fontWeight: 700 }}
                                />
                                <Divider />
                                <CardContent sx={{ p: 1 }}>
                                  <StyledDataGrid
                                    rows={identification || []}
                                    columns={identificationColumns}
                                    getRowId={(row) => row?.code}
                                    hideFooter
                                    density='compact'
                                    disableRowSelectionOnClick
                                    processRowUpdate={processRowUpdate}
                                    loading={identificationsLoading}
                                    autoHeight
                                    sx={{ border: 'none' }}
                                  />
                                </CardContent>
                              </Card>
                            )}

                            {tabValue === 2 && (
                              <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}` }}>
                                <CardHeader
                                  title="Bank Account Details"
                                  titleTypographyProps={{ variant: 'subtitle1', fontWeight: 700 }}
                                  action={
                                    <Button size='small' variant="contained" startIcon={<Add />} onClick={() => setOpenBankForm(true)}>
                                      Add Bank
                                    </Button>
                                  }
                                />
                                <Divider />
                                <CardContent sx={{ p: 1 }}>
                                  <StyledDataGrid
                                    columns={bankColumns}
                                    rows={bankAccntDetail}
                                    hideFooter
                                    density='compact'
                                    disableRowSelectionOnClick
                                    autoHeight
                                    sx={{ border: 'none' }}
                                  />
                                </CardContent>
                              </Card>
                            )}

                            {tabValue === 3 && (
                              <Card elevation={0} sx={{ borderRadius: 4, border: `1px solid ${theme.palette.divider}`, minHeight: 400 }}>
                                <CardHeader
                                  title="Relations & References"
                                  titleTypographyProps={{ variant: 'subtitle1', fontWeight: 700 }}
                                />
                                <Divider />
                                <CardContent sx={{ p: 0 }}>
                                  <Grid container sx={{ minHeight: 400 }}>
                                    <Grid item xs={12} sm={4} sx={{ borderRight: `1px solid ${theme.palette.divider}`, bgcolor: theme.palette.grey[50] }}>
                                      {relationTypeFetching ? (
                                        <Box sx={{ p: 2, textAlign: 'center' }}><FadingBalls color={theme.palette.primary.main} size={8} /></Box>
                                      ) : (
                                        <List sx={{ p: 1 }}>
                                          {relationTypeList?.map((relation: any) => (
                                            <ListItemButton
                                              key={relation?.id}
                                              onClick={() => setSelectedRelation({
                                                code: relation?.code,
                                                type: relation?.type,
                                                reference: relation?.remark ? relation?.remark : 0,
                                                description: relation?.description,
                                              })}
                                              selected={relation?.code === selectedRelation?.code}
                                              sx={{ borderRadius: 2, mb: 0.5, '&.Mui-selected': { bgcolor: theme.palette.primary.main + '22', color: theme.palette.primary.main } }}
                                              onMouseEnter={() => setHoveredRelation(relation?.id)}
                                              onMouseLeave={() => setHoveredRelation('')}
                                            >
                                              <ListItemText primary={relation?.description} primaryTypographyProps={{ variant: 'body2', fontWeight: relation?.code === selectedRelation?.code ? 600 : 400 }} />
                                              {(hoveredRelation === relation?.id || relation?.code === selectedRelation?.code) && (
                                                <IconButton size="small" onClick={(e) => { e.stopPropagation(); setOpenRelatioForm(true); }} sx={{ color: theme.palette.primary.main }}>
                                                  <Add fontSize="small" />
                                                </IconButton>
                                              )}
                                            </ListItemButton>
                                          ))}
                                        </List>
                                      )}
                                    </Grid>
                                    <Grid item xs={12} sm={8}>
                                      {selectedRelation.code ? (
                                        selectedRelationValues.length > 0 ? (
                                          <List sx={{ p: 1 }}>
                                            {selectedRelationValues.map((relation) => (
                                              <ListItemButton key={relation.id} sx={{ borderRadius: 2, mb: 1, border: `1px solid ${theme.palette.grey[200]}` }}>
                                                <ListItemText
                                                  primary={relation.relationDescription}
                                                  secondary={relation.relationValueDescription}
                                                  primaryTypographyProps={{ variant: 'subtitle2', fontWeight: 600 }}
                                                />
                                                <Stack direction="row" spacing={1}>
                                                  <IconButton size="small" onClick={() => handleRelationEdit(relation)}><Edit fontSize="small" /></IconButton>
                                                  <IconButton size="small" onClick={() => handleRelatonDelete(relation.id)} color="error"><Delete fontSize="small" /></IconButton>
                                                </Stack>
                                              </ListItemButton>
                                            ))}
                                          </List>
                                        ) : (
                                          <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                                            <Typography variant="body2">No {selectedRelation.description} records found.</Typography>
                                            <Button variant="outlined" size="small" sx={{ mt: 2 }} onClick={() => setOpenRelatioForm(true)}>Add New</Button>
                                          </Box>
                                        )
                                      ) : (
                                        <Box sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
                                          <Typography variant="body2">Select a relation type from the left to view or add details.</Typography>
                                        </Box>
                                      )}
                                    </Grid>
                                  </Grid>
                                </CardContent>
                              </Card>
                            )}

                          </Stack>
                        </Grid>
                      </Grid>
                    </Box>
                  )}
                </FormWrapper>
              )}
        </Box>
      </Stack>

      <Modal open={openRelationForm} onClose={() => setOpenRelatioForm(false)}>
        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 500, bgcolor: 'background.paper', borderRadius: 4, boxShadow: 24, p: 4 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>{relationFormMode === 'CREATE' ? 'Add' : 'Update'} {selectedRelation?.description}</Typography>
          <Divider sx={{ mb: 3 }} />
          <Stack spacing={3}>
            <TextField label="Description" value={relationDescription} onChange={(e) => setRelationDescription(e.target.value)} required fullWidth variant="outlined" />
            <Autocomplete
              options={relationList || []}
              value={relationValue}
              inputValue={relationValueInput}
              onInputChange={(event, newInputValue) => setRelationValueInput(newInputValue)}
              onChange={(event: any, newValue: any) => setRelationValue(newValue)}
              renderInput={(params) => <TextField required {...params} label={selectedRelation.description} />}
              getOptionLabel={(option: any) => option?.name}
            />
            <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
              <Button onClick={() => { setOpenRelatioForm(false); setRelationDescription(''); setRelationValue(null); }}>Cancel</Button>
              <Button variant="contained" onClick={handleRelationsSave}>Save</Button>
            </Stack>
          </Stack>
        </Box>
      </Modal>

      <Modal open={openBankForm} onClose={handleBankAccountFormClose}>
        <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: 500, bgcolor: 'background.paper', borderRadius: 4, boxShadow: 24, p: 4 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Bank Account Details</Typography>
          <Divider sx={{ mb: 3 }} />
          <form onSubmit={(e) => {
            e.preventDefault();
            if (bankFormMode === 'EDIT' && bankAccntDetailToUpdate) {
              handleUpdateBankAccountDetail(bankAccntDetailToUpdate.id);
              handleBankAccountFormClose();
            } else {
              handleAddBankAccount();
            }
          }}>
            <Stack spacing={3}>
              <TextField label="Description" fullWidth required value={bankAccountDescription} onChange={(e) => setBankAccountDescription(e.target.value)} />
              <Autocomplete
                options={banks || []}
                value={bank}
                inputValue={bankInputValue}
                onInputChange={(event, newInputValue) => setBankInputValue(newInputValue)}
                onChange={(event: any, newValue: any) => setBank(newValue)}
                renderInput={(params) => <TextField required {...params} label="Bank" />}
                getOptionLabel={(option: any) => option?.tradeName}
              />
              <Autocomplete
                options={bankAccountTypes || []}
                value={accountType}
                inputValue={accountTypeInputValue}
                onInputChange={(event, newInputValue) => setAccountTypeInputValue(newInputValue)}
                onChange={(event: any, newValue: any) => setAccountType(newValue)}
                renderInput={(params) => <TextField required {...params} label="Account Type" />}
                getOptionLabel={(option: any) => option?.description}
              />
              <TextField label="Account No" required value={accountNo} onChange={(e) => setAccountNo(e.target.value)} />
              <TextField label="Remark" multiline rows={2} value={bankAccntRemark} onChange={(e) => setBankAccntRemark(e.target.value)} />
              <Stack direction="row" spacing={2} justifyContent="flex-end" sx={{ mt: 2 }}>
                <Button onClick={handleBankAccountFormClose}>Cancel</Button>
                <Button variant="contained" type="submit">Save</Button>
              </Stack>
            </Stack>
          </form>
        </Box>
      </Modal>
      <Toaster />
    </>
  )
}
