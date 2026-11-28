import { Box, Divider, Button, Paper, Drawer, Tooltip, Menu, MenuItem, CircularProgress, Popover, Modal, ButtonGroup, TableContainer, Table, TableHead, TableBody, TableRow, Autocomplete, TextField, TableCell, Dialog, DialogContent, DialogContentText, DialogActions, Slide, ToggleButton, ToggleButtonGroup, InputAdornment } from '@mui/material'
import { Typography, Stack } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useTheme } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import PrintIcon from '@mui/icons-material/Print';
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import getDocumentInfoByCode from '../../../api/document/getDocumentInfoBycode';
import ModeEditOutlineOutlinedIcon from '@mui/icons-material/ModeEditOutlineOutlined';
import dayjs, { Dayjs } from 'dayjs';
import { FadingBalls } from 'react-cssfx-loading';
import { useLocation, useNavigate, useParams } from 'react-router';
import useReactRouterQuery from '../../../Utils/hooks/useQuery';
import DocumentHistory from './documentHistory';
import { DrawerHeader, drawerWidth } from '../../../routes/root';
import { NavLink, useSearchParams } from 'react-router-dom';
import { sampleDocuments } from '../../../Utils/sampleDocuments';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { BranchContext } from '../../context/branchContext';
import useSmallScreen from '../../../Utils/hooks/useSmallScreen';
import getConfiguration from '../../../api/common/getConfigurationSetting';
import PreviewFooterComponent from './footerComponent';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import { Add, ArrowBack, AttachFile, DeleteOutlineOutlined, Folder, FolderOpen, FormatListNumberedRtlOutlined, Launch, LaunchOutlined, LocalShipping, Search, SwapHoriz, Upload } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import getDocumentReferenceInfo from '../../../api/document/getDocumentReferenceInfo';
import getLineItemReferenceHistory from '../../../api/document/getLineItemReferenceHistory';
import saveDocument from '../../../api/document/saveDocument';
import MainDocumentForm, { groupByTaxId, PaymentRow, SetBaseItem, SetVariant, StyledTableCell, StyledTableRow, TableTextField } from '../../../routes/v/documentPrepareForm';
import CustomAlert from '../../common/alert';
import uploadAttachment from '../../../api/common/uploadAttachment';
import HideSourceIcon from '@mui/icons-material/HideSource';
import PreviewBody from './previewBody';
import { DocumentPrintPdf, printDocumentPdf, resolveDocumentPrintImages } from './documentPrintPdf';
import getBrandingDetails from '../../../api/settings/branding/getBrandingDetails';
import { documentPaletteCssVars, getDocumentPalette } from './documentBrandColors';
import SubstitutionArea, { SubsitutionRow } from './substitiutionArea';
import TaxEnums from '../../../Utils/taxEnums';
import { randomId } from '@mui/x-data-grid-generator';
import { PDFViewer } from '@react-pdf/renderer';
import styled from '@emotion/styled';
import getDocumentPrivelages from '../../../api/document/getDocumentPrivielages';
import getDocumentStates from '../../../api/document/getDocumentStateList';
import updateDocumentState from '../../../api/document/upateDocumentState';
import InitializeDocument from '../../../api/document/initializeDocument';
import getLookups from '../../../api/common/getLookups';
import toast, { Toaster } from 'react-hot-toast'
import NonLineItemDocumentForm from '../../../routes/v/nonLIneItemDocumentPrepareForm';
import deleteAttachment from '../../../api/common/deleteAttachment';
import ReadyMixBatchReport from '../../common/readyMixBatchReport';
import getSchedules from '../../../api/schedule/getSchedules';
import reassignDeliverySchedule from '../../../api/schedule/reassignDeliverySchedule';
import { TransitionProps } from '@mui/material/transitions';
import { motion, AnimatePresence } from 'framer-motion'
import DeliveryDetailsModal, { StoreAssignment } from '../../DeliveryDetailsModal';
import { i } from 'framer-motion/dist/types.d-BJcRxCew';
import groupByVariationDescription from '../../../Utils/groupSeLineitemVariations';
const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});
const PrintContainer = styled.div`
  padding: 0;
  background: var(--doc-ivory, #ffffff);
  color: var(--doc-text, #1f2937);
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 170px);
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
  @media print {
    display: flex;
    flex-direction: column;
    min-height: 100vh;
    padding: 0;
    background: var(--doc-ivory, #ffffff);
  }
`;

const Content = styled.div`
  position: relative;
  flex: 1;
`;

const PrintFooter = styled.footer`
  margin-top: auto;
  @media print {
    display: block;
    margin-top: auto;
    padding: 0;
    text-align: left;
    background: var(--doc-ivory, #ffffff);
  }
`;
interface previewProps {
  handlePreviewClose: () => void,
  providedDocumentDef?: string,
  providedDocumentCode?: string,
  origin: 'binCard' | 'documentCreation' | 'documentBrowser' | 'sales_report' | 'reference' | 'arDetail',
  activityUpdatePending?: boolean;
  customEditHandler?: (data?: { isPostApproval?: boolean }) => void
  type: 'L' | 'NL' // lineitem or non lineitem
}
const DocumentPreview3 = (props: previewProps) => {
  const {
    handlePreviewClose,
    providedDocumentDef,
    providedDocumentCode,
    customEditHandler,
    type: providedType,
    origin,
  } = props
  const theme = useTheme()
  const { title: documentTitle } = useParams()
  const { mediumScreen, smallScreen } = useSmallScreen();
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const removePrams = (name: string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const decentDomain = (typeof window !== 'undefined') && [
    'app.decentgroups.com',
    'localhost'
  ].includes(window.location.hostname);
  const isEmbaskuDomain = (typeof window !== 'undefined') && [
    '72.62.21.78', '153.92.209.128', 'app.endurancealuminum.cloud',
    'test.4loopes.com',
    'endurance.technotrendset.net',
    "endurance.4loop.tech",
  ].includes(window.location.hostname);
  const location = useLocation()
  const query = useReactRouterQuery()
  const type = (query.get('type') || providedType) as 'L' | 'NL'
  const [documentCode, setDocumentCode] = useState('');
  const [sourceStoreCode, setSourceStoreCode] = useState('')
  const [lineItems, setLineitems] = React.useState<SubsitutionRow[]>([])
  const [dId, setDId] = useState<string>('')
  const { activeBranch, companyDetail } = React.useContext(BranchContext)
  const isEmbasku = (
    activeBranch === 'OUD100007990' ||
    activeBranch === 'OUD100007984' ||
    activeBranch === 'OUD100007985' ||
    activeBranch === 'OUD100007836'
  ) && isEmbaskuDomain
  const [openDocumentHistory, setOpenDocumentHistory] = useState(false)
  const [documentDefTobeRefered, setDocumentDefTobeRefered] = useState<number | undefined>();
  const [referenceType, setReferenceType] = React.useState<'partial' | 'full' | 'internal' | undefined>()
  const [referenceDocumentType, setReferenceDocumentType] = React.useState<'L' | 'NL' | undefined>()
  const [documentTitleTobeRefered, setDocumentTitleTobeRefered] = useState<string | undefined>();
  const [hideReferenceLineItems, setHideReferenceLineItems] = useState(true)
  const [saveOnFullModalClicked, setSaveOnFullModalCicked] = useState(false)
  const [userHasViewWorkFlow, setUserHasViewWorkflow] = React.useState(false)
  const queryClient = useQueryClient();
  const [instantNotificationSnackBarOpen, setInstantNotificationSnackbarOpen] = React.useState(false)
  const [instantNotificationSeverity, setInstantNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleInstantNotificationSnackbarClose = () => {
    setInstantNotificationSnackbarOpen(false)
  }
  const [openQuickEditModal, setOpenQuickEditModal] = React.useState(false)
  const [openReadyMixBatchReportModal, setOpenReadyMixBatchReportModal] = React.useState(false)
  const [openAssignScheduleModal, setOpenAssignScheduleModal] = React.useState(false)
  const [selectedScheduleIds, setSelectedScheduleIds] = React.useState<string[]>([])
  const [assignedQuantities, setAssignedQuantities] = React.useState<Record<string, string>>({})
  const [assignedQtyErrors, setAssignedQtyErrors] = React.useState<Record<string, string>>({})
  const [scheduleSearchQuery, setScheduleSearchQuery] = React.useState('')
  const { data: brandingDetails } = useQuery({
    queryKey: ['get_branding_detail'],
    queryFn: () => getBrandingDetails(),
    staleTime: Infinity,
    enabled: Boolean(localStorage.getItem('code'))
  })
  const documentPalette = getDocumentPalette(brandingDetails)
  const { data: printImages, isFetched: printImagesFetched, isError: printImagesError } = useQuery({
    queryKey: ['document_print_images_v6', brandingDetails?.documentLogoUrl, brandingDetails?.headerImageUrl, brandingDetails?.stampUrl, brandingDetails?.footerImageUrl, isEmbasku, isEmbaskuDomain],
    queryFn: () => resolveDocumentPrintImages({
      documentAttachment: {},
      companyInfo: {},
      brandingDetails,
      printValues: 'None',
      type: 'L',
      isEmbasku,
      isEmbaskuDomain,
    }),
    enabled: Boolean(brandingDetails) || isEmbaskuDomain === true,
    staleTime: Infinity,
    retry: 0,
  })
  const [documentViewMode, setDocumentViewMode] = React.useState<'preview' | 'print'>('preview')
  const [hideItemSpecification, setHideItemSpecification] = React.useState(false)
  const { data: documentAttachmentInfo, isFetching, isSuccess: documentAttachmentInfoSuccess } = useQuery({
    queryKey: ['document_info', documentCode],
    queryFn: () => getDocumentInfoByCode(documentCode),
    enabled: Boolean(documentCode)
  })
  const assignArticleCode = documentAttachmentInfo?.line_item_data?.[0]?.articleCode
  const sourceLineItemQty = Number(documentAttachmentInfo?.line_item_data?.[0]?.quantity || 0)
  const {
    data: availableSchedules = [],
    isFetching: availableSchedulesLoading,
    isError: availableSchedulesError,
  } = useQuery({
    queryKey: ['assign_schedules', assignArticleCode],
    queryFn: async () => {
      const requestParams = { article: assignArticleCode, status: 'in_progress', approved: true };
      console.log('[AssignModal] getSchedules request params:', requestParams);
      const res = await getSchedules(requestParams);
      console.log('[AssignModal] getSchedules raw response:', res);
      const parsed = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : Array.isArray(res?.result) ? res.result : [];
      console.log('[AssignModal] getSchedules parsed schedules:', parsed);
      return parsed;
    },
    enabled: openAssignScheduleModal && Boolean(assignArticleCode),
  })
  const reassignScheduleMutation = useMutation({
    mutationFn: reassignDeliverySchedule,
    onSuccess: () => {
      toast.success('Delivery reassigned successfully');
      setSelectedScheduleIds([]);
      setAssignedQuantities({});
      setAssignedQtyErrors({});
      setScheduleSearchQuery('');
      setOpenAssignScheduleModal(false);
      queryClient.invalidateQueries({ queryKey: ['document_info', documentCode] });
      queryClient.invalidateQueries({ queryKey: ['assign_schedules', assignArticleCode] });
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Failed to reassign delivery');
    },
  })

  const { data: activities } = useQuery({
    queryKey: ['documentPrevilages', documentAttachmentInfo],
    queryFn: () => getDocumentPrivelages({ voucherDef: String(documentAttachmentInfo?.voucher_data?.voucherDefinition), loggedInUserCode: localStorage.getItem('code') as string }),
    enabled: documentAttachmentInfoSuccess
  })
  const { data: documentStates } = useQuery({
    queryKey: ['document_states', documentAttachmentInfo?.voucher_data?.voucherDefinition],
    queryFn: () => getDocumentStates(String(documentAttachmentInfo?.voucher_data?.voucherDefinition)),
    enabled: Boolean(documentAttachmentInfo?.voucher_data?.voucherDefinition)
  })

  const { data: configuration, isFetching: configurationFetching } = useQuery({
    queryKey: ['configuration_settings', dId, documentAttachmentInfo],
    queryFn: () => getConfiguration({ reference: String(documentAttachmentInfo?.voucher_data?.voucherDefinition) }),
    enabled: Boolean(activeBranch) && documentAttachmentInfoSuccess
  })
  const { data: attachmentFolders, isLoading: atachmentFoldersLoading } = useQuery({
    queryKey: ['get_Attachment_folders',],
    queryFn: () => getLookups('Attachment Folder', 'CoMP000000003'),
  })
  const printValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly' = configuration?.find((conf: any) => conf?.attribute === 'Print Values')?.currentValue
  const valueIsTaxInclusive = configuration?.find((conf: any) => conf?.attribute == 'Value is Tax Inclusive')?.currentValue === 'True'
  const showTotalNumberOfItems = configuration?.find((conf: any) => conf?.attribute == 'Calculate Cost At Real Time')?.currentValue === 'True'
  const valueType = configuration?.find((conf: any) => conf?.attribute == 'Value Type')?.currentValue
  const enableFlexibleTax = configuration?.find((conf: any) => conf?.attribute == 'Enable Flexible Tax')?.currentValue === 'True'
  const enableUomConversion = configuration?.find((conf: any) => conf?.attribute == 'Enable Qty Conversion')?.currentValue === 'True'
  const enableLineitemExtenssion = configuration?.find((conf: any) => conf?.attribute == 'Enable LineItem Extension')?.currentValue === 'True'
  const stockBalanceViewOption = configuration?.find((conf: any) => conf?.attribute == 'Stock Balance View Option')?.currentValue
  const valueRule = configuration?.find((conf: any) => conf?.attribute == 'Value Rule')?.currentValue
  const paperSize: string = configuration?.find((conf: any) => conf?.attribute === 'Paper Size')?.currentValue
  const enablePaymentOption = configuration?.find((conf: any) => conf?.attribute == 'Enable Payment Option')?.currentValue === 'True'
  const enableDirectReferencing = configuration?.find((conf: any) => conf?.attribute == 'Print Journal')?.currentValue === 'True'
  const hideVatColumn = configuration?.find((conf: any) => conf?.attribute == 'Sync Void Document')?.currentValue === 'True'
  const showReferenceColumn = configuration?.find((conf: any) => conf?.attribute == 'Capture Value Tag')?.currentValue === 'True'
  const showAncestorReference = configuration?.find((conf: any) => conf?.attribute == 'Enable Transaction Type')?.currentValue === 'True'
  const showOnlyGrandTotal = configuration?.find((conf: any) => conf?.attribute == 'Enable Consignee Extension Mapping')?.currentValue === 'True'
  const printArticleCode = configuration?.find((conf: any) => conf?.attribute == 'Print Article Code')?.currentValue === 'True'
  const targetCharacterToHideItemSpecification = configuration?.find((conf: any) => conf?.attribute == 'Watermark Content')?.currentValue
  const [notificationSnackbarOpen, setNotificationSnackbarOpen] = React.useState(false)
  const [notificationSeverity, setNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const [openShipment, setOpenShipment] = React.useState(false)
  const [shippingType, setShippingType] = React.useState<'from' | 'to'>('from');
  const [storeAssignments, setStoreAssignments] = React.useState<StoreAssignment[]>([]);
  const [category, setCategory] = React.useState<any[]>([])
  const categoryCodes = category?.map((c: any) => c?.code)
  const [categoryInputValue, setCategoryInputValue] = React.useState('')
  const handleNotificationSnackbarClose = () => {
    setNotificationSnackbarOpen(false)
  }
  const [referenceError, setReferenceError] = React.useState({
    error: false,
    errorMessage: '',
  })
  const { data: documentReferenceInfo, isFetching: documentReferenceInfoLoading } = useQuery({
    queryKey: ['reference_info', documentCode],
    queryFn: () => getDocumentReferenceInfo(documentAttachmentInfo?.voucher_data?.code),
    enabled: Boolean(documentCode) && enableDirectReferencing && documentAttachmentInfoSuccess
  })
  const [directReferenceEligiableDocuments, setDirectReferenceEligiableDocuments] = React.useState<{
    name: string,
    type: string,
    documentDef: number,
    isLineitem: boolean,
    isFullAllowed: boolean,
  }[]>([])
  const [openVoidReason, setOpenVoidReason] = React.useState(false)
  const [voidReason, setVoidReason] = React.useState('');
  const [voidActivityDefn, setVoidActivityDefn] = React.useState('');
  const { data: referenceLineItemDetails, isFetching: lineItemDetailLoading, refetch: getLineItemDetail, isSuccess, isError: lineitemsLoadError } = useQuery({
    queryKey: ['lineitem_history', documentCode],
    queryFn: () => getLineItemReferenceHistory(documentAttachmentInfo?.voucher_data?.code as string, `${documentDefTobeRefered}`),
    enabled: false,
    staleTime: 0,
  })
  const handleDocumentDetailInvalidation = () => {
    queryClient.invalidateQueries({
      predicate: (query) =>
        query.queryKey[0] === 'reference_info' && query.queryKey[1] === documentCode
    })
    queryClient.invalidateQueries({
      predicate: (query) =>
        query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
    })
    handleDocumentFormClose();
    setOpenQuickEditModal(false);
  }
  const addDocumentMutation = useMutation({
    //networkMode:'always',
    mutationFn: saveDocument,
    onSuccess: () => {
      setInstantNotficationSeverity('success')
      setShowSubstitutionModal(false)
      handleDocumentFormClose();
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'reference_info' && query.queryKey[1] === documentCode
      })
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
      })
      queryClient.invalidateQueries({
        queryKey: ['document_list']
      })
    },
    onError: () => {
      setInstantNotficationSeverity('error')
    },
    onSettled: () => {
      setInstantNotificationSnackbarOpen(true)
      setDocumentDefTobeRefered(undefined)
      setReferenceType(undefined)
      setReferenceDocumentType(undefined)
      setSaveOnFullModalCicked(false);
      setReferenceType(undefined);
    }
  })
  const stateUpdateMutation = useMutation({
    mutationFn: updateDocumentState,
    onSuccess: () => {
      setVoidActivityDefn('');
      setVoidReason('');
      setOpenVoidReason(false);
      setNotficationSeverity('success')
      queryClient.invalidateQueries({
        predicate: (query) => (
          query.queryKey[0] === 'document_list'
        )
      })
      queryClient.invalidateQueries({
        predicate: (query) => (
          query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
        )
      })
      queryClient.invalidateQueries({
        predicate: (query) =>
          query.queryKey[0] === 'reference_info'
      })
    },
    onError: () => {
      setNotficationSeverity('error')
    },
    onSettled: () => {
      setNotificationSnackbarOpen(true)
    }
  })

  const handleActivityUpdate = (
    os: any,
    documentToUpdate?: string
  ) => {
    if (!documentToUpdate) {
      return
    }
    const updateData = {
      ids: [documentToUpdate],
      isvoid: os?.objectstateCode === 'OSD000000044' ? true : false,
      isissued: os.hasIssuingEffect,
      objectstate: os?.objectstateCode,
      user: localStorage.getItem('code') as string,
      activitiyDefinition: os?.objectstateCode === 'OSD000000044' ? voidActivityDefn : os?.activityDefinition,
      activityRemark: os?.objectstateCode === 'OSD000000044' ? voidReason : '',
      orgUnitDef: activeBranch,
    }
    stateUpdateMutation.mutate(updateData)
  }
  const printActivityMutation = useMutation({
    mutationKey: ['print_activity_save'],
    mutationFn: updateDocumentState,
    onSuccess: () => {
      handlePrinting();
      // queryClient.invalidateQueries({
      //   predicate: (query) => (
      //     query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
      //   )
      // })
    },
    onError: () => {
      console.log('printing error')
    }
  })
  const handlePrintActivityUpdate = (objectState: string, activityDef: string) => {
    const updateData = {
      ids: [documentCode],
      isvoid: false,
      isissued: false,
      objectstate: objectState,
      user: localStorage.getItem('code') as string,
      activitiyDefinition: activityDef,
      activityRemark: '',
      orgUnitDef: activeBranch,
    }
    printActivityMutation.mutate(updateData)
  }
  const onEdit = (documentCode: string, isEditable: boolean, isPostApproval?: boolean) => {
    if (!isEditable) {
      toast.error(
        'This document is currently referenced by other documents and cannot be edited directly. Please consider creating a new version or revising documents that reference this one.',
        {
          position: 'top-right'
        }
      )
      return;
    }
    removePrams('detailOpen')
    removePrams('selectedDocument')
    const documentToNavigateTo = sampleDocuments.find((sample: any) => sample?.voucherDef === String(documentAttachmentInfo?.voucher_data?.voucherDefinition))
    navigate(`/document/${documentToNavigateTo?.name}/${documentCode}/${type === 'L' ? 'edit' : 'editNL'}`, { state: { documentViewState: `?dateCriteria=${documentToNavigateTo?.documentFilterCriteria}&type=${type}`, isPostApproval } })
  }

  const componentRef = React.useRef<null | HTMLDivElement>(null)
  const mainContentRef = React.useRef<null | HTMLElement>(null)
  const footerRef = React.useRef<null | HTMLElement>(null)
  const [showAmountInfo, setShowAmountInfo] = React.useState(true);
  const [showSubstitutionModal, setShowSubstitutionModal] = React.useState(false);
  const [filteredActivities, setFilteredActiviteis] = React.useState<any[]>([])
  const [attachmentHovered, setAttachmentHovered] = useState(true)
  const [selectedFolder, setSelectedFolder] = useState<any>(null)
  const [activeFolderCode, setActiveFolderCode] = useState<string | null>(null)
  // remove selected images
  const [attachmentNotificationSnackbarOpen, setAttachmentNotificationSnackbarOpen] = React.useState(false)
  const [attachmentNotificationSeverity, setAttachmentNotficationSeverity] = React.useState<'error' | 'success' | undefined>()
  const handleAttachmentNotificationSnackbarClose = () => {
    setAttachmentNotificationSnackbarOpen(false)
  }
  const deleteAttachmentMutation = useMutation({
    mutationFn: deleteAttachment,
    mutationKey: ['delete_attachment'],
    onSuccess: () => {
      toast.success('Attachment deleted successfully');
      handleAttachmentClose();
      queryClient.invalidateQueries({
        predicate: (query) => (
          query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
        )
      })
    },
    onError: (e) => {
      toast.error(e.message);
    },

  })

  const attachmentMutation = useMutation({
    mutationFn: uploadAttachment,
    mutationKey: ['upload_attachment'],
    onSuccess: () => {
      setAttachmentNotficationSeverity('success')
      queryClient.invalidateQueries({
        predicate: (query) => (
          query.queryKey[0] === 'document_info' && query.queryKey[1] === documentCode
        )
      })
    },
    onError: () => {
      setAttachmentNotficationSeverity('error');
    },
    onSettled: () => {
      setAttachmentNotificationSnackbarOpen(true)
    },
  })
  const handleAttachmentUpload = (attachmentFiles: File[], folderCode?: string) => {
    handleAttachmentClose();
    const formData = new FormData()
    formData.append('code', documentCode)
    if (folderCode) {
      formData.append('type', folderCode)
    }
    attachmentFiles?.forEach((file) => {
      formData.append('image', file)
    })
    if (attachmentFiles?.length > 0 && documentCode) {
      attachmentMutation.mutateAsync(formData)
    }
  }
  const onDrop = (acceptedFiles: any) => {
    handleAttachmentUpload(acceptedFiles, selectedFolder?.code)
  };
  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".gif", ".jpeg", ".jpg", ".svg", '.pdf'],
    },
  })

  // remove selected images
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const [pdfAnchorEl, setPdfAnchorEl] = React.useState<null | HTMLElement>(null);
  const openPdf = Boolean(pdfAnchorEl);
  const pdfId = openPdf ? 'pdf-popover' : undefined;

  const handlePdfClose = () => {
    setPdfAnchorEl(null);
  };
  const [referenceAnchorEl, setReferenceAnchorEl] = React.useState<null | HTMLElement>(null);
  const openReference = Boolean(referenceAnchorEl);
  const referenceId = openReference ? 'reference-popover' : undefined
  const handleReferenceClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setReferenceAnchorEl(event.currentTarget);
  };
  const handleReferenceClose = () => {
    setReferenceAnchorEl(null);
  };
  const [attachmentAnchorEl, setAttachmentAnchorEl] = React.useState<HTMLButtonElement | null>(null);
  const handleAttachmentClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAttachmentAnchorEl(event.currentTarget);
  };

  const handleAttachmentClose = () => {
    setAttachmentAnchorEl(null);
    setActiveFolderCode(null);
  };

  const openAttachmentList = Boolean(attachmentAnchorEl);
  const attachmentId = openAttachmentList ? 'attachment-view-popover' : undefined;
  const isVoid = documentAttachmentInfo?.voucher_data?.isVoid
  const isIssued = documentAttachmentInfo?.voucher_data?.isIssued
  const [isDocumentFormOpen, setIsDocumentFormOpen] = useState(false);
  const handleDocumentFormClose = () => {
    setIsDocumentFormOpen(false)
    setHideReferenceLineItems(true)
    setDocumentDefTobeRefered(undefined)
    setReferenceType(undefined)
    setDocumentTitleTobeRefered(undefined)
    setReferenceDocumentType(undefined)
    setPaymentRows([
      {
        id: randomId(),
        method: '',
        amount: '0',
        referenceNumber: '',
        remark: '',
        description: '',
      }
    ])
    setVoucherExtenssions((prev: any) => {
      const emptyExt: any = {}
      for (const key in prev) {
        emptyExt[key] = ""
      }
      return emptyExt
    })
  }
  const { data: documentSettings, error, isFetching: documentSettingFetching, isError } = useQuery({
    queryKey: ['document_settings', dId, activeBranch],
    queryFn: () => InitializeDocument({ voucherDef: String(documentDefTobeRefered), loggedInUserCode: localStorage.getItem('code') as string, branch: activeBranch }),
    enabled: Boolean(activeBranch) && isDocumentFormOpen && Boolean(documentDefTobeRefered) && referenceType !== 'internal'
  })
  const paymentOptionForFull = configuration?.find((conf: any) => conf?.attribute == 'Enable Payment Option')?.currentValue === 'True'
  const enableLineitemRemoval = configuration?.find((conf: any) => conf?.attribute == 'Preview Label Before Print')?.currentValue === 'True'
  const enableShipmentDetail = configuration?.find((conf: any) => conf?.attribute == 'Allow Account Merge').currentValue === 'True' // if it is true refered tax value can be changed
  const showItemCodeInsteadOfName = configuration?.find((conf: any) => conf?.attribute == 'Print Article Volume').currentValue === 'True'
  const showStamp = configuration?.find((conf: any) => conf?.attribute == 'Sync in as Not-Issued').currentValue === 'True'
  const effectivePrintValues: 'None' | 'UnitAmountOnly' | 'SubtotalOnly' = userHasViewWorkFlow ? 'None' : showAmountInfo ? printValues : 'None'
  const documentPrintProps = {
    documentAttachment: documentAttachmentInfo,
    companyInfo: companyDetail,
    brandingDetails,
    printValues: effectivePrintValues,
    hideVatColumn,
    printArticleCode,
    showItemCodeInsteadOfName,
    showOnlyGrandTotal,
    hideItemSpecification,
    targetCharacterToHideItemSpecification,
    isEmbasku,
    isEmbaskuDomain,
    type,
    categoryCodes,
    showTotalNumberOfItems,
    paperSize,
    logoSrc: printImages?.logoSrc,
    headerImageSrc: printImages?.headerImageSrc,
    stampSrc: printImages?.stampSrc,
    footerImageSrc: printImages?.footerImageSrc,
    documentStates,
    showStamp,
  }
  const handlePrinting = () => {
    printDocumentPdf(documentPrintProps)
  }
  const [paymentDate, setPaymentDate] = React.useState(dayjs())
  const [paymentRows, setPaymentRows] = React.useState<PaymentRow[]>([
    {
      id: randomId(),
      method: '',
      amount: '0',
      referenceNumber: '',
      remark: '',
      description: '',
      value: '',
    }
  ])
  const { data: paymentMethods, } = useQuery({
    queryKey: ['paymentMethods'],
    queryFn: () => getLookups('Payment Methods', 'CoMP000000188'),
    enabled: paymentOptionForFull && isDocumentFormOpen
  })
  const [receiptModalOpen, setReceiptModalOpen] = React.useState(false);
  const [receiptUrl, setReceiptUrl] = React.useState<string>('');
  const [iframeError, setIframeError] = React.useState(false);
  const [voucherExtenssions, setVoucherExtenssions] = React.useState<{ [key: string]: any | null } | any>(null)

  const { data: dateExtns, } = useQuery({
    queryKey: ['dateExtns'],
    queryFn: () => getLookups('Document Date Extension', 'CoMP000000188'),
    enabled: paymentOptionForFull && isDocumentFormOpen,
  })

  const getDocumentDetailsForSubstitution = () => {
    const vData: any = {
      branch: activeBranch,
      voucher_data: {
        code: documentCode,
        referredVoucherDefn: null,
        referencedDocumentCode: null,
        voucherDefinition: documentAttachmentInfo?.voucher_data?.voucherDefinition,
        consignee: documentAttachmentInfo?.voucher_data?.consignee,
        IssuedDate: dayjs(documentAttachmentInfo?.voucher_data?.IssuedDate).format('YYYY-MM-DD HH:mm:ss.SSS'),
        dueDate: null,
        year: dayjs(documentAttachmentInfo?.voucher_data?.IssuedDate).get('year'),
        month: dayjs(documentAttachmentInfo?.voucher_data?.IssuedDate).get('month') + 1,
        date: dayjs(documentAttachmentInfo?.voucher_data?.IssuedDate).get('date'),
        IsVoid: 'False',
        period: null,
        remark: '',
        type: 'LKUP000000853',
        latestObj: activities?.activity?.find((ra: any) => ra?.ADdescription === 'Substitute')?.objectstateCode || ''
      },
      dateExtension: null,
      activity_data: {
        orgUnitDef: activeBranch,
        device: null,
        user: localStorage.getItem('code'),
        activitiyDefinition: activities?.activity?.find((ra: any) => ra?.ADdescription === 'Substitute')?.activityDefinition,
      },
      voucher_value_data: {
        discount: 0,
        additionalCharge: 0,
      },
      store_taransaction_data: {
        source: documentAttachmentInfo?.store_taransaction_data?.source,
        destination: documentAttachmentInfo?.store_taransaction_data?.destination,
      },
      voucher_extension_transaction_data: documentAttachmentInfo?.voucher_extension_transaction_data?.length > 0 ?
        documentAttachmentInfo?.voucher_extension_transaction_data?.map((ext: any) => (
          {
            voucherExtension: ext?.voucherExtension,
            number: ext?.number
          }
        )) : null,
      voucher_term: documentAttachmentInfo?.voucher_term?.length > 0 ?
        documentAttachmentInfo?.voucher_term?.map((term: any) => (
          {
            term: term?.term,
            value: term?.value,
          }
        ))
        : null
    }
    const otherConsignee: any[] = []
    if (documentAttachmentInfo?.first_consignee) {
      otherConsignee.push(
        {
          requiredGSL: documentAttachmentInfo?.first_consignee?.requiredGslCode,
          consignee: documentAttachmentInfo?.first_consignee?.code,
        }
      )
    }
    if (documentAttachmentInfo?.second_consignee) {
      otherConsignee.push(
        {
          requiredGSL: documentAttachmentInfo?.second_consignee?.requiredGslCode,
          consignee: documentAttachmentInfo?.second_consignee?.code
        }
      )
    }
    if (documentAttachmentInfo?.third_consignee) {
      otherConsignee.push(
        {
          requiredGSL: documentAttachmentInfo?.third_consignee?.requiredGslCode,
          consignee: documentAttachmentInfo?.third_consignee?.code
        }
      )
    }
    if (otherConsignee?.length > 0) {
      vData.otherConsignee = otherConsignee
    }
    const providedPaymentMethodDetail = documentAttachmentInfo?.payment_info
    if (Array.isArray(providedPaymentMethodDetail) && providedPaymentMethodDetail?.length > 0) {
      vData.advancePayment = providedPaymentMethodDetail.map((paymentRow: any) => (
        {
          paymentMethod: paymentRow.paymentMethod,
          amount: Number(paymentRow.amount),
          depositRef: paymentRow.depositRef || '',
          remark: paymentRow.remark,
        }
      ))
    }
    vData.iscinema = 'False'
    vData.objectType = "CoMP000000129"
    return vData
  }
  const createExtenssionObject = (extenssionDescriptonData: any) => {
    const extenssionValues = []
    for (let i = 0; i < extenssionDescriptonData?.length; i++) {
      const extD = extenssionDescriptonData[i]
      if (!voucherExtenssions[extD]) {
        break;
      }
      extenssionValues.push({
        voucherExtension: extD,
        number: voucherExtenssions[extD],
      })
    }
    return extenssionValues
  }
  const [extenssionValidationErros, setExtenssionValidationErrors] = React.useState<{ name: string, errorDescription: string }[]>([])
  useEffect(() => {
    if (Array.isArray(referenceLineItemDetails) && referenceLineItemDetails?.length > 0 && documentDefTobeRefered) {
      const totalTaxAmount = referenceLineItemDetails?.reduce((acc: number, cv: any) => acc + cv?.taxAmount, 0)
      const subTotal = referenceLineItemDetails?.reduce((acc: number, cv: any) => acc + cv?.totalAmount, 0)
      const discount = documentAttachmentInfo?.voucher_value_data?.discount
      let taxTransactionData = groupByTaxId(
        referenceLineItemDetails?.map((lineitems: any) => (
          {
            taxId: lineitems?.tax,
            taxAmount: lineitems?.taxAmount,
            totalAmount: lineitems?.totalAmount,
          }
        ))
      )
      const withHoldingTaxInfo = documentAttachmentInfo?.tax_transaction_data?.find((txtd: any) => txtd?.taxType === 6)
      if (withHoldingTaxInfo) {
        taxTransactionData = [...taxTransactionData, {
          taxType: withHoldingTaxInfo.taxType,
          taxAmount: withHoldingTaxInfo.taxAmount,
          taxableAmount: withHoldingTaxInfo.taxableAmount,
        }]
      }
      const dateExtension: {
        type: string,
        date: string,
      }[] = []
      if (paymentOptionForFull && paymentDate) {
        dateExtension.push({
          type: dateExtns?.find((extn: any) => extn?.description === 'Payment Date')?.code,
          date: paymentDate.format('YYYY-MM-DD HH:mm:ss.SSS')
        })
      }
      const extenssionDescription = voucherExtenssions ? Object?.keys(voucherExtenssions!) : null

      const vData: any = {
        branch: activeBranch,
        voucher_data: {
          code: null,
          referredVoucherDefn: documentAttachmentInfo?.voucher_data?.voucherDefinition,
          referencedDocumentCode: [documentCode],
          voucherDefinition: documentDefTobeRefered,
          consignee: documentAttachmentInfo?.voucher_data?.consignee,
          IssuedDate: dayjs().format('YYYY-MM-DD HH:mm:ss.SSS'),
          dueDate: null,
          year: dayjs().get('year'),
          month: dayjs().get('month') + 1,
          date: dayjs().get('date'),
          IsVoid: 'False',
          grandTotal: subTotal + totalTaxAmount - discount,
          period: null,
          remark: '',
          type: 'LKUP000000853',
          latestObj: "OSD000000043"
        },
        dateExtension: dateExtension?.length > 0 ? dateExtension : null,
        line_item_data: referenceLineItemDetails.map((row: any) => (
          {
            article: row.article,
            unitAmt: row?.unitAmt || 0,
            quantity: row.qtyDue,
            UOM: row.uomCode,
            totalAmount: (row?.totalAmount) || 0,
            taxableAmount: row.totalAmount || 0,
            taxAmount: row?.taxAmount || 0,
            calculatedCost: 0,
            tax: row.tax,
            referringLineitemCode: null,
            serial_data: row?.serialData ?
              row.serial_definition?.map((s: any) => (
                {
                  serialDefinition: s.serialDefinition,
                  number: s.number,
                  remark: s.remark
                }
              ))
              :
              null,
            referencedLineitemCode: row?.code,
            referencedDocumentCode: documentCode,
            life_span: null,
            remark: '',
          }
        )),
        activity_data: {
          orgUnitDef: activeBranch,
          device: null,
          user: localStorage.getItem('code'),
        },
        voucher_value_data: {
          discount,
          subTotal,
          additionalCharge: 0,
        },
        tax_transaction_data: taxTransactionData,
        store_taransaction_data: {
          source: documentAttachmentInfo?.store_taransaction_data?.source,
          destination: documentAttachmentInfo?.store_taransaction_data?.destination,
        },
        voucher_extension_transaction_data: (documentDefTobeRefered === 106 || documentDefTobeRefered === 108) ? extenssionDescription ? createExtenssionObject(extenssionDescription) : null : documentAttachmentInfo?.voucher_extension_transaction_data?.length > 0 ?
          documentAttachmentInfo?.voucher_extension_transaction_data?.map((ext: any) => (
            {
              voucherExtension: ext?.voucherExtension,
              number: ext?.number
            }
          )) : null,
        voucher_term: documentAttachmentInfo?.voucher_term?.length > 0 ?
          documentAttachmentInfo?.voucher_term?.map((term: any) => (
            {
              term: term?.term,
              value: term?.value,
            }
          ))
          : null
      }
      if (paymentOptionForFull && (documentDefTobeRefered === 108 || documentDefTobeRefered === 106)) {
        vData.advancePayment = paymentRows.map((paymentRow) => (
          {
            paymentMethod: paymentRow.method,
            amount: Number(paymentRow.amount),
            depositRef: paymentRow.referenceNumber,
            remark: paymentRow.remark,
          }
        ))
      }
      const otherConsignee: any[] = []
      if (documentAttachmentInfo?.first_consignee) {
        otherConsignee.push(
          {
            requiredGSL: documentAttachmentInfo?.first_consignee?.requiredGslCode,
            consignee: documentAttachmentInfo?.first_consignee?.code,
          }
        )
      }
      if (documentAttachmentInfo?.second_consignee) {
        otherConsignee.push(
          {
            requiredGSL: documentAttachmentInfo?.second_consignee?.requiredGslCode,
            consignee: documentAttachmentInfo?.second_consignee?.code
          }
        )
      }
      if (documentAttachmentInfo?.third_consignee) {
        otherConsignee.push(
          {
            requiredGSL: documentAttachmentInfo?.third_consignee?.requiredGslCode,
            consignee: documentAttachmentInfo?.third_consignee?.code
          }
        )
      }
      if (otherConsignee?.length > 0) {
        vData.otherConsignee = otherConsignee
      }
      vData.iscinema = 'False'
      vData.objectType = "CoMP000000129"
      handleReferenceClose();
      addDocumentMutation.mutate(vData);
    }
  }, [referenceLineItemDetails, documentDefTobeRefered])
  React.useEffect(() => {
    if (documentDefTobeRefered && documentDefTobeRefered !== 108 && documentDefTobeRefered !== 106 && documentDefTobeRefered !== 131 && referenceType && referenceType === 'full') {
      getLineItemDetail();
    }
  }, [documentDefTobeRefered, referenceType])
  React.useEffect(() => {
    if (saveOnFullModalClicked) {
      getLineItemDetail();
    }
  }, [saveOnFullModalClicked])
  useEffect(() => {
    if (origin === 'documentCreation' && query.get('selectedDocument')) {
      setDocumentCode(query.get('selectedDocument')!)
      return;
    }
    if (origin === 'documentCreation' && !query.get('selectedDocument') && providedDocumentCode) {
      setDocumentCode(providedDocumentCode)
      return;
    }
    if (query.get('selectedDocument') && !providedDocumentCode) {
      setDocumentCode(query.get('selectedDocument')!)
      return;
    }
    if (providedDocumentCode) {
      setDocumentCode(providedDocumentCode)
    }
  }, [providedDocumentCode, query])

  React.useEffect(() => {
    if (isSuccess || lineitemsLoadError) {
      setSaveOnFullModalCicked(false)
    }
  }, [isSuccess, lineitemsLoadError])
  React.useEffect(() => {
    if (documentAttachmentInfo) {
      const providedLineitems = documentAttachmentInfo?.line_item_data
      const sourceStore = documentAttachmentInfo?.store_taransaction_data?.source || ''
      // const branch = 
      setSourceStoreCode(sourceStore)
      if (Array.isArray(providedLineitems) && providedLineitems?.length > 0) {
        const structuredLineitems = providedLineitems?.map((ltData: any) => {
          const defaultUomCode = ltData?.conversion ? ltData?.conversion.defaultUom : ltData?.UOM
          const conversionUomCodes1 = Array.isArray(ltData?.conversion_definition) && ltData?.conversion_definition?.length > 0 ? ltData?.conversion_definition?.map((cd: any) => cd?.fromUOM) : []
          const conversionUomCodes = conversionUomCodes1?.length > 0 ? [...conversionUomCodes1, defaultUomCode] : []
          const set = ltData?.package_info;
          const shipmentInfo = ltData?.shipped_from;
          let setBaseItems: SetBaseItem[] = [];
          let setVariantItems: SetVariant[] = []
          if (Array.isArray(set) && set?.length > 0) {
            setBaseItems = set?.filter((set: any) => set?.is_base_item)?.map((pItem: any) => ({
              code: pItem?.code,
              name: pItem?.name,
              quantity: pItem?.quantity / ltData?.quantity,
            }))
          }
          if (Array.isArray(set) && set?.length > 0) {
            setVariantItems = groupByVariationDescription(set?.filter((s: any) => !s?.is_base_item)).map((sv: any) => ({ ...sv, items: sv?.items?.map((svI: any) => ({ ...svI, quantity: svI?.quantity / ltData?.quantity })) }))
          }

          return (
            {
              id: randomId(),
              code: ltData?.lineItemCode,
              description: ltData?.remark ? ltData?.remark : ltData?.articleName,
              Qty: `${ltData?.quantity}`,
              qtyToEdit: ltData?.quantity,
              qtyToReplace: `${ltData?.quantity}`,
              unitAmnt: valueIsTaxInclusive ? Number(((ltData?.unitAmt) * (1 + TaxEnums[ltData?.tax as 1 || 2 || 3 || 4] / 100))).toFixed(2) : ltData?.unitAmt,
              unitPrice: ltData?.unitAmt,
              placeHolder: 'click to select an item',
              itemCategory: ltData?.category,
              itemCode: ltData?.articleCode,
              uomCode: ltData?.UOM,
              uomDesc: ltData?.unit,
              taxableAmount: ltData?.taxableAmount,
              taxAmount: ltData?.taxAmount,
              totalAmount: ltData?.totalAmount,
              taxValue: TaxEnums[ltData?.tax as 1 | 2 | 3 | 4],
              taxId: `${ltData?.tax}`,
              taxDescription: ltData?.taxType,
              balanceOnSourceStore: 0,
              maxQty: undefined,
              setInfo: { baseItems: setBaseItems, variantItems: setVariantItems },
              imageUrl: Array.isArray(ltData?.images) && ltData?.images?.length > 0 ? ltData?.images?.at(0) : '',
              serialData: (ltData?.serial_definition && ltData?.serial_definition?.length > 0) ? ltData?.serial_definition?.map((s: any) => (
                {
                  id: randomId(),
                  serialDefCode: s?.serialDefinition,
                  isMandatory: s?.isMandantory,
                  description: s?.description,
                  serialNumber: s?.number,
                  remark: s?.remark || '',
                  productionDate: s?.prodDate,
                  expairyDate: s?.expiryDate,
                }
              ))
                : null,
              referencedDocumentCode: ltData?.referencedDocumentCode?.code ? ltData?.referencedDocumentCode?.code : undefined,
              referencedLineitem: ltData?.referencedDocumentCode?.referenced ? ltData?.referencedDocumentCode?.referenced : undefined,
              referringLineitemCode: ltData?.referencedDocumentCode?.lineItem ? ltData?.referencedDocumentCode?.lineItem : undefined,
              defaultUomCode,
              conversionUomCodes,
              shippmentInfo: shipmentInfo?.length > 0 ? shipmentInfo?.map((s: any) => ({
                id: s?.id,
                code: s?.code,
                quantity: s?.quantity,
                type: s?.type
              })) : null
            }
          )
        })
        setLineitems(structuredLineitems)
      }
    }
  }, [documentAttachmentInfo])
  useEffect(() => {
    if (Array.isArray(activities?.activity)) {
      const viewWorkflow = activities?.activity.find((ra: any) => ra?.ADdescription === 'View')
      if (viewWorkflow) {
        setUserHasViewWorkflow(true)
      }
      const activitiesToFilter = [
        'View', 'PREPARED', 'Substitute', 'Edit', 'QUICK EDIT', 'Delete Attachment', 'Expired', "Expire", "Print", "Assign Shipment", "VIEWPRICE"
      ]
      const actionableActivities = activities?.activity?.filter((ra: any) => !activitiesToFilter.includes(ra?.ADdescription) && ra?.remark !== 'nonaction')
      setFilteredActiviteis(actionableActivities)
    }
  }, [activities])
  React.useEffect(() => {
    const userDocumentDefs = sampleDocuments?.map((sample: any) => sample?.voucherDef)
    if (Array.isArray(documentReferenceInfo)) {
      const allowedReferences = documentReferenceInfo?.filter((refInfo: any) => userDocumentDefs?.includes(refInfo?.voucherDefinition))
      const directReferenceEligiable = allowedReferences?.filter((info: any) => (info?.isFullyConsumed === 'false' || info?.isFullyConsumed === false))
      // const uniqueDirectReferenceEligiable = Array.from(
      //   new Set(directReferenceEligiable.map((obj) => obj.voucherDefinition))) // Create a Set of unique IDs
      //   .map((id) => directReferenceEligiable.find((obj) => obj.voucherDefinition === id))
      const uniqueDirectReferenceEligiable = directReferenceEligiable
      if (directReferenceEligiable?.length > 0) {
        setDirectReferenceEligiableDocuments(
          uniqueDirectReferenceEligiable?.map((directReference: any) => (
            {
              name: directReference?.name,
              documentDef: Number(directReference?.voucherDefinition),
              isLineitem: directReference?.isLineitem,
              isFullAllowed: directReference?.isFullAllowed,
              type: directReference?.relationType
            }
          ))
        )
      }
      else {
        setDirectReferenceEligiableDocuments([])
      }
    }

  }, [documentReferenceInfo, documentAttachmentInfo])
  // const [isReferenceOpen, setIsReferenceOpen] = useState(false);

  React.useEffect(() => {
    if (Array.isArray(paymentMethods) && paymentMethods.length > 0 && isDocumentFormOpen) {
      const total = documentAttachmentInfo?.voucher_data?.grandTotal
      const defaultPaymentMethod = paymentMethods?.find((method: any) => method?.isDefault)
      if (defaultPaymentMethod) {
        setPaymentRows(
          [
            {
              id: randomId(),
              method: defaultPaymentMethod.code,
              amount: total.toFixed(3),
              referenceNumber: '',
              remark: '',
              description: defaultPaymentMethod?.description,
              value: defaultPaymentMethod?.value,
            }
          ]
        )
      }
    }
  }, [paymentMethods, isDocumentFormOpen])
  React.useEffect(() => {
    const extenssionError: any = []
    if (voucherExtenssions && isDocumentFormOpen && Array.isArray(documentSettings?.vouher_extension_by_defn) && documentSettings?.vouher_extension_by_defn?.length > 0) {
      for (let i = 0; i < documentSettings?.vouher_extension_by_defn?.length; i++) {
        const extenssion = documentSettings?.vouher_extension_by_defn[i]
        if (extenssion?.IsMandatory) {
          if (!voucherExtenssions[`${extenssion?.code}`]) {
            extenssionError.push(
              {
                name: extenssion?.code as string,
                errorDescription: `${extenssion?.description} is Mandantory`
              }
            )
          }
          const errorCopy = [...extenssionValidationErros]
          const extErrorIndex = errorCopy.findIndex((error: any) => error.name === `${extenssion?.code}`)
          if (extErrorIndex !== -1) {
            errorCopy.splice(extErrorIndex, 1)
            setExtenssionValidationErrors(errorCopy)
          }
        }
      }
    }
    setExtenssionValidationErrors(extenssionError)
  }, [voucherExtenssions, documentSettings, isDocumentFormOpen])
  useEffect(() => {
    if (Array.isArray(documentSettings?.vouher_extension_by_defn) && documentSettings?.vouher_extension_by_defn?.length > 0 && isDocumentFormOpen) {
      setVoucherExtenssions(
        documentSettings?.vouher_extension_by_defn?.reduce((acc: any, cv: any) => ({
          ...acc, [cv?.code]: (cv?.ExDataType === 'Combo' && cv?.description === 'Shipped from') ? cv?.combo?.find((c: any) => c?.value === activeBranch)?.description || "" : ""
        }), {})
      )
    }
  }, [documentSettings, isDocumentFormOpen])
  useEffect(() => {
    if (Array.isArray(documentAttachmentInfo?.line_item_data) && documentAttachmentInfo?.line_item_data?.length > 0) {
      const providedShipments = documentAttachmentInfo?.line_item_data?.map((lineitem: any) => (
        {
          lineItemId: lineitem?.lineItemCode ? lineitem?.lineItemCode : randomId(),
          itemCode: lineitem?.articleCode,
          itemName: lineitem?.articleName,
          itemCategory: lineitem?.preferenceName,
          assignments: Array.isArray(lineitem?.shipped_from) && lineitem?.shipped_from?.length > 0 ? lineitem?.shipped_from?.map((shipment: any) => ({
            storeCode: shipment?.code,
            id: randomId(),
            dbId: shipment?.id || undefined,
            storeName: shipment?.place,
            quantity: shipment?.quantity,
          })) : [],
        }
      ))
      if (Array.isArray(providedShipments) && providedShipments?.length > 0 && providedShipments.some((ship: any) => ship?.assignments?.length > 0)) {
        setStoreAssignments(providedShipments);
      }
    }
  }, [documentAttachmentInfo])
  useEffect(() => {
    if (documentAttachmentInfo?.voucher_data?.voucherDefinition) {
      setDId(String(documentAttachmentInfo?.voucher_data?.voucherDefinition))
      return;
    }
    if (documentTitle) {
      const def = sampleDocuments?.find((sample: any) => sample.name === documentTitle.replace(/-/g, ' '))?.voucherDef
      if (def) {
        setDId(String(def))
      }
    }

  }, [providedDocumentCode, documentAttachmentInfo])
  return (
    <>
      <Box
        sx={{
          width: mediumScreen ? '100vw' : 800,
          minHeight: 'calc(100vh-56px)',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {
          (isFetching || configurationFetching)
            ?
            (
              <Box sx={{ alignSelf: 'center' }}>
                <FadingBalls
                  color='black'
                />
              </Box>

            ) :
            (
              <AnimatePresence mode="wait">
                <motion.div
                  key="document-content"
                  initial={{ y: 30, opacity: 0, scale: 0.98 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  transition={{
                    type: "spring",
                    stiffness: 260,
                    damping: 25,
                    duration: 0.4
                  }}
                  style={{ width: '100%' }}
                >
                  <Stack
                    sx={{
                      p: 1,
                    }}
                    spacing={1}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        pl: 1,
                      }}
                    >
                      <Typography variant={smallScreen ? 'body1' : "h6"}>
                        {documentCode}
                      </Typography>
                      <Stack
                        direction={'row'}
                        alignItems={'center'}
                        spacing={.5}
                      >
                        {
                          (
                            <Stack
                              spacing={.5}
                              direction={'row'}
                              alignItems={'center'}
                            >
                              <>
                                {
                                  attachmentMutation.isPending ? (
                                    <CircularProgress />
                                  ) :
                                    (
                                      <Button
                                        variant='text'
                                        size="small"
                                        startIcon={<AttachFile />}
                                        onClick={handleAttachmentClick}
                                      >
                                        {
                                          documentAttachmentInfo?.attachment?.length > 0 && (
                                            <span>
                                              {
                                                `${documentAttachmentInfo?.attachment?.length} File`
                                              }
                                            </span>
                                          )
                                        }
                                      </Button>
                                    )
                                }
                                <Popover
                                  id={attachmentId}
                                  open={openAttachmentList}
                                  anchorEl={attachmentAnchorEl}
                                  onClose={handleAttachmentClose}
                                  anchorOrigin={{
                                    vertical: 'bottom',
                                    horizontal: 'left',
                                  }}
                                >
                                  <Stack
                                    sx={{
                                      width: 380,
                                    }}
                                    spacing={1}
                                  >
                                    <Stack
                                      direction={'row'}
                                      alignItems={'center'}
                                      justifyContent={'space-between'}
                                      sx={{
                                        p: 1,
                                        background: '#f1f1f3',
                                        borderBottom: '1px solid #aeaeb1'
                                      }}
                                    >
                                      <Typography variant='body2' fontWeight={'bold'}>
                                        Attachments
                                      </Typography>
                                      <IconButton
                                        size='small'
                                        color='error'
                                        onClick={handleAttachmentClose}
                                      >
                                        <CloseIcon fontSize='small' />
                                      </IconButton>
                                    </Stack>
                                    <Stack spacing={0}>
                                      {(() => {
                                        const attachments: any[] = documentAttachmentInfo?.attachment ?? []
                                        const ungrouped = attachments.filter((att: any) => !att?.folder)
                                        const grouped: Record<string, any[]> = {}
                                        attachments
                                          .filter((att: any) => att?.folder)
                                          .forEach((att: any) => {
                                            if (!grouped[att.folder]) grouped[att.folder] = []
                                            grouped[att.folder].push(att)
                                          })
                                        const folderEntries = Object.entries(grouped)
                                        const canDelete = activities?.activity?.find((activity: any) => activity?.objectstate === 'Delete Attachment')

                                        const renderFile = (att: any) => (
                                          <Stack
                                            key={att?.code}
                                            direction='row'
                                            alignItems='center'
                                            justifyContent='space-between'
                                            sx={{
                                              px: 1,
                                              '&:hover': { bgcolor: '#f1f1f3' },
                                              '&:hover .del-btn': { visibility: 'visible' },
                                            }}
                                          >
                                            <NavLink
                                              to={att?.url}
                                              target='_blank'
                                              style={{
                                                color: 'inherit',
                                                textDecoration: 'none',
                                                padding: '6px 4px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 6,
                                                flex: 1,
                                                minWidth: 0,
                                              }}
                                            >
                                              <AttachFile sx={{ fontSize: '0.85rem', color: '#888', flexShrink: 0 }} />
                                              <Typography
                                                variant='body2'
                                                sx={{
                                                  fontSize: '0.8rem',
                                                  color: '#1a73e8',
                                                  overflow: 'hidden',
                                                  textOverflow: 'ellipsis',
                                                  whiteSpace: 'nowrap',
                                                }}
                                              >
                                                {att?.description || att?.key?.split('/').pop() || 'file'}
                                              </Typography>
                                            </NavLink>
                                            {
                                              canDelete && (
                                                (deleteAttachmentMutation.isPending && deleteAttachmentMutation.variables?.key === att?.key)
                                                  ? <CircularProgress size={16} />
                                                  : (
                                                    <IconButton
                                                      className='del-btn'
                                                      size='small'
                                                      color='error'
                                                      sx={{ visibility: 'hidden' }}
                                                      onClick={() => deleteAttachmentMutation.mutate({ code: documentCode, key: att?.key })}
                                                    >
                                                      <DeleteOutlineOutlined sx={{ fontSize: '0.85rem' }} />
                                                    </IconButton>
                                                  )
                                              )
                                            }
                                          </Stack>
                                        )

                                        if (activeFolderCode) {
                                          const folderLabel = attachmentFolders?.find((f: any) => f.code === activeFolderCode)?.description ?? activeFolderCode
                                          const folderFiles = grouped[activeFolderCode] ?? []
                                          return (
                                            <>
                                              <Stack
                                                direction='row'
                                                alignItems='center'
                                                spacing={0.5}
                                                onClick={() => setActiveFolderCode(null)}
                                                sx={{
                                                  px: 1,
                                                  py: 0.75,
                                                  cursor: 'pointer',
                                                  borderBottom: '1px solid #e0e0e0',
                                                  '&:hover': { bgcolor: '#f5f5f5' },
                                                }}
                                              >
                                                <ArrowBack sx={{ fontSize: '0.85rem', color: 'text.secondary' }} />
                                                <Typography variant='caption' color='text.secondary'>All files</Typography>
                                                <Typography variant='caption' color='text.secondary' sx={{ mx: 0.25 }}>/</Typography>
                                                <FolderOpen sx={{ fontSize: '0.9rem', color: 'primary.main' }} />
                                                <Typography variant='caption' fontWeight={600} color='primary.main'>
                                                  {folderLabel}
                                                </Typography>
                                              </Stack>
                                              <Stack spacing={0} sx={{ py: 0.5 }}>
                                                {folderFiles.length === 0
                                                  ? <Typography variant='caption' color='text.secondary' sx={{ px: 2, py: 1, display: 'block' }}>No files in this folder</Typography>
                                                  : folderFiles.map(renderFile)
                                                }
                                              </Stack>
                                              <Divider />
                                            </>
                                          )
                                        }

                                        return (
                                          <>
                                            {ungrouped.length > 0 && (
                                              <Stack spacing={0} sx={{ py: 0.5 }}>
                                                {ungrouped.map(renderFile)}
                                              </Stack>
                                            )}
                                            {folderEntries.length > 0 && (
                                              <>
                                                {ungrouped.length > 0 && <Divider />}
                                                {folderEntries.map(([folderCode, files]) => {
                                                  const folderLabel = attachmentFolders?.find((f: any) => f.code === folderCode)?.description ?? folderCode
                                                  return (
                                                    <Stack
                                                      key={folderCode}
                                                      direction='row'
                                                      alignItems='center'
                                                      justifyContent='space-between'
                                                      onClick={() => setActiveFolderCode(folderCode)}
                                                      sx={{
                                                        px: 1.5,
                                                        py: 0.8,
                                                        cursor: 'pointer',
                                                        '&:hover': { bgcolor: '#f5f5f5' },
                                                        transition: 'background 0.12s',
                                                      }}
                                                    >
                                                      <Stack direction='row' alignItems='center' spacing={1}>
                                                        <Folder sx={{ fontSize: '1.1rem', color: '#f5a623' }} />
                                                        <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                                                          {folderLabel}
                                                        </Typography>
                                                      </Stack>
                                                      <Box
                                                        sx={{
                                                          bgcolor: 'rgba(0,0,0,0.08)',
                                                          borderRadius: '10px',
                                                          px: 0.9,
                                                          lineHeight: 1.6,
                                                        }}
                                                      >
                                                        <Typography variant='caption' sx={{ fontSize: '0.7rem', fontWeight: 700 }}>
                                                          {files.length}
                                                        </Typography>
                                                      </Box>
                                                    </Stack>
                                                  )
                                                })}
                                              </>
                                            )}
                                            {(ungrouped.length > 0 || folderEntries.length > 0) && <Divider />}
                                          </>
                                        )
                                      })()}
                                      <Box
                                        sx={{
                                          alignSelf: 'stretch',
                                          pt: 0.5,
                                          pb: 1,
                                        }}
                                      >
                                        {/* Folder explorer header */}
                                        <Stack
                                          direction='row'
                                          alignItems='center'
                                          justifyContent='space-between'
                                          sx={{
                                            px: 1,
                                            py: 0.5,
                                            background: '#f1f1f3',
                                            borderTop: '1px solid #e0e0e0',
                                            borderBottom: '1px solid #e0e0e0',
                                          }}
                                        >
                                          <Typography variant='caption' color='text.secondary' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                                            Select Folder
                                          </Typography>
                                          {selectedFolder && (
                                            <Typography
                                              variant='caption'
                                              color='text.secondary'
                                              sx={{ cursor: 'pointer', '&:hover': { color: 'error.main' } }}
                                              onClick={() => setSelectedFolder(null)}
                                            >
                                              Clear
                                            </Typography>
                                          )}
                                        </Stack>
                                        {/* Folder list */}
                                        <Box
                                          sx={{
                                            maxHeight: 160,
                                            overflowY: 'auto',
                                            '&::-webkit-scrollbar': { width: 4 },
                                            '&::-webkit-scrollbar-thumb': { background: '#ccc', borderRadius: 2 },
                                          }}
                                        >
                                          {atachmentFoldersLoading ? (
                                            <Stack alignItems='center' justifyContent='center' sx={{ py: 2 }}>
                                              <CircularProgress size={18} />
                                            </Stack>
                                          ) : (
                                            (attachmentFolders ?? []).map((folder: any) => {
                                              const isSelected = selectedFolder?.code === folder?.code
                                              return (
                                                <Stack
                                                  key={folder?.code}
                                                  direction='row'
                                                  alignItems='center'
                                                  spacing={1}
                                                  onClick={() => setSelectedFolder(isSelected ? null : folder)}
                                                  sx={{
                                                    px: 1.5,
                                                    py: 0.75,
                                                    cursor: 'pointer',
                                                    background: isSelected ? 'primary.light' : 'transparent',
                                                    bgcolor: isSelected ? 'rgba(25, 118, 210, 0.10)' : 'transparent',
                                                    borderLeft: isSelected ? '3px solid' : '3px solid transparent',
                                                    borderLeftColor: isSelected ? 'primary.main' : 'transparent',
                                                    '&:hover': {
                                                      bgcolor: isSelected ? 'rgba(25, 118, 210, 0.14)' : '#f5f5f5',
                                                    },
                                                    transition: 'all 0.15s',
                                                  }}
                                                >
                                                  {isSelected
                                                    ? <FolderOpen fontSize='small' sx={{ color: 'primary.main', fontSize: '1.1rem' }} />
                                                    : <Folder fontSize='small' sx={{ color: '#f5a623', fontSize: '1.1rem' }} />
                                                  }
                                                  <Typography
                                                    variant='body2'
                                                    sx={{
                                                      fontWeight: isSelected ? 600 : 400,
                                                      color: isSelected ? 'primary.main' : 'text.primary',
                                                      fontSize: '0.8rem',
                                                    }}
                                                  >
                                                    {folder?.description}
                                                  </Typography>
                                                </Stack>
                                              )
                                            })
                                          )}
                                        </Box>
                                        {/* Upload action */}
                                        <Box sx={{ px: 1, pt: 0.5 }}>
                                          <div {...getRootProps({ className: 'dropzone' })}>
                                            <input {...getInputProps()} />
                                            <Button
                                              variant={selectedFolder ? 'contained' : 'text'}
                                              size='small'
                                              startIcon={<Upload />}
                                              disabled={!selectedFolder}
                                              disableElevation
                                              sx={{
                                                alignSelf: 'flex-start',
                                                fontSize: '0.78rem',
                                              }}
                                            >
                                              {selectedFolder ? `Upload to "${selectedFolder?.description}"` : 'Upload Files'}
                                            </Button>
                                          </div>
                                        </Box>
                                      </Box>
                                    </Stack>
                                  </Stack>
                                </Popover>
                              </>
                              {
                                !documentAttachmentInfo?.voucher_data?.isVoid && filteredActivities?.length > 0 && (
                                  <>
                                    {
                                      stateUpdateMutation.isPending ? (
                                        <CircularProgress />
                                      ) :
                                        (
                                          <Tooltip
                                            title="More activities"
                                          >
                                            <IconButton
                                              id="activity-button"
                                              aria-controls={open ? 'activity-menu' : undefined}
                                              aria-haspopup="true"
                                              aria-expanded={open ? 'true' : undefined}
                                              onClick={handleClick}
                                            >
                                              <MoreVertIcon />
                                            </IconButton>
                                          </Tooltip>
                                        )
                                    }
                                  </>
                                )
                              }

                              <Menu
                                id="activity-menu"
                                anchorEl={anchorEl}
                                open={open}
                                onClose={handleClose}
                                MenuListProps={{
                                  'aria-labelledby': 'activity-button',
                                }}

                                slotProps={{
                                  paper: {
                                    sx: {
                                      mt: 1,
                                    }
                                  }
                                }}
                              >
                                {
                                  filteredActivities?.map((os: any) => (
                                    <MenuItem
                                      key={os.activityDefinition}
                                      onClick={() => {
                                        if (os?.objectstateCode === 'OSD000000100') {
                                          if (customEditHandler) {
                                            customEditHandler({ isPostApproval: true })
                                            return;
                                          }
                                          onEdit(
                                            documentCode,
                                            documentAttachmentInfo?.referedBy?.every((ref: any) => ref?.IsVoid),
                                            true
                                          );
                                          return;
                                        }
                                        if (handleActivityUpdate) {
                                          handleClose();
                                          if (os?.objectstateCode === 'OSD000000044') {
                                            setVoidActivityDefn(os?.activityDefinition)
                                            setOpenVoidReason(true)
                                            return
                                          }
                                          handleActivityUpdate(os, documentCode)
                                        }
                                      }}
                                      sx={{
                                        textTransform: "capitalize",
                                        '&:hover': {
                                          background: theme.palette.primary.main,
                                          color: 'white'
                                        }
                                      }}
                                    >
                                      <span>
                                        {os.objectstate?.toLowerCase()}
                                      </span>
                                    </MenuItem>
                                  ))
                                }
                              </Menu>
                              <Divider orientation='vertical' flexItem />
                              <Button
                                variant='text'
                                sx={{
                                  color: '#3c3c3c',
                                  '&:hover': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                                onClick={() => setOpenDocumentHistory(true)}
                              >
                                History
                              </Button>
                              <Divider orientation='vertical' flexItem />
                            </Stack>
                          )
                        }
                        <IconButton
                          onClick={handlePreviewClose}
                        >
                          <CloseIcon />
                        </IconButton>
                      </Stack>
                    </Box>
                    <Divider />
                    <Paper variant='outlined' sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: { xs: 'flex-start', sm: 'center' },
                          gap: 1,
                          flexWrap: { xs: 'wrap', sm: 'nowrap' },
                          rowGap: { xs: 1, sm: 0 },
                          alignSelf: 'center',
                          // ADDED THIS BLOCK:
                          '& .MuiButton-root, & .MuiIconButton-root': {
                            transition: 'transform 0.2s ease-in-out',
                            '&:hover': {
                              transform: 'scale(1.1)',
                            }
                          }
                        }}
                      >
                        {
                          (activities?.activity?.find((activity: any) => activity?.objectstateCode === 'OSD000000051')) && (
                            <>
                              <Button
                                size="small"
                                variant="text"
                                disabled={
                                  documentAttachmentInfo?.voucher_data?.latestObj === 'OSD000000045' || documentAttachmentInfo?.voucher_data?.isVoid
                                }
                                onClick={() => {
                                  if (documentAttachmentInfo?.voucher_data?.latestObj === 'OSD000000045') {
                                    return;
                                  }
                                  if (customEditHandler) {
                                    if (!documentAttachmentInfo?.referedBy?.every((ref: any) => ref?.IsVoid)) {
                                      toast.error(
                                        'This document is currently referenced by other documents and cannot be edited directly. Please consider creating a new version or revising documents that reference this one.',
                                        {
                                          position: 'top-right'
                                        }
                                      )
                                      return
                                    }
                                    customEditHandler({ isPostApproval: false })
                                    return;
                                  }
                                  // if (onEdit) {
                                  if (origin === 'documentCreation') {
                                    handlePreviewClose();
                                  }
                                  onEdit(documentCode, documentAttachmentInfo?.referedBy?.every((ref: any) => ref?.IsVoid));
                                  return;

                                  // if (origin === 'documentCreation') {
                                  //   handlePreviewClose();
                                  // }
                                  // navigate(`/document/${documentTitle}/${documentCode}/edit`, { state: { documentViewState: location?.search } })
                                }}
                                sx={{
                                  display: 'flex', alignItems: 'center', gap: .4, color: '#535252',
                                  '&:hover': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                              >
                                <Typography variant="body1">
                                  Edit
                                </Typography>
                                <ModeEditOutlineOutlinedIcon sx={{ fontSize: '1rem' }} fontSize="small" />
                              </Button>
                              <Divider orientation="vertical" variant="middle" flexItem />
                            </>
                          )
                        }
                        {
                          (isEmbaskuDomain ? activities?.activity.find((ra: any) => ra?.ADdescription === 'Print') : true) && (
                            <>
                              <ToggleButtonGroup
                                exclusive
                                size='small'
                                value={documentViewMode}
                                onChange={(_e, value: 'preview' | 'print' | null) => {
                                  if (value) setDocumentViewMode(value)
                                }}
                                sx={{
                                  mr: 0.5,
                                  '& .MuiToggleButton-root': {
                                    px: 1.2,
                                    py: 0.25,
                                    textTransform: 'none',
                                    fontSize: 13,
                                  }
                                }}
                              >
                                <ToggleButton value='preview'>Preview</ToggleButton>
                                <ToggleButton value='print'>Print</ToggleButton>
                              </ToggleButtonGroup>
                              <Divider orientation="vertical" variant="middle" flexItem />
                              <ButtonGroup>
                                <Button
                                  onClick={() => {
                                    if (isEmbaskuDomain) {
                                      handlePrintActivityUpdate(activities?.activity.find((ra: any) => ra?.ADdescription === 'Print')?.objectstateCode, activities?.activity.find((ra: any) => ra?.ADdescription === 'Print')?.activityDefinition)
                                    }
                                    else {
                                      handlePrinting()
                                    }
                                  }}
                                  size="small"
                                  variant="text"
                                  sx={{
                                    display: 'flex', alignItems: 'center', gap: .4, color: '#535252',
                                    '&:hover': {
                                      color: theme.palette.primary.main
                                    }
                                  }}
                                  disabled={printActivityMutation.isPending}
                                >
                                  <PrintIcon sx={{ fontSize: '1rem' }} fontSize="small" />
                                  <Typography variant="body2">
                                    Print
                                  </Typography>
                                </Button>
                              </ButtonGroup>
                              <Popover
                                id={pdfId}
                                open={openPdf}
                                anchorEl={pdfAnchorEl}
                                onClose={handlePdfClose}
                                anchorOrigin={{
                                  vertical: 'bottom',
                                  horizontal: 'left',
                                }}
                                slotProps={{
                                  paper: {
                                    sx: {
                                      width: 110,
                                      p: 1,
                                    }
                                  }
                                }}
                              >
                              </Popover>
                              <Divider orientation="vertical" variant="middle" flexItem />
                            </>
                          )
                        }
                        {
                          !userHasViewWorkFlow && (
                            <>
                              <Tooltip title="Hide Amount Information">
                                <IconButton
                                  onClick={() => setShowAmountInfo(!showAmountInfo)}
                                >
                                  <HideSourceIcon color={showAmountInfo ? 'primary' : 'inherit'} />
                                </IconButton>
                              </Tooltip>
                              <Divider orientation="vertical" variant="middle" flexItem />
                            </>
                          )
                        }
                        {
                          targetCharacterToHideItemSpecification && (
                            <>
                              <Tooltip title="Hide Item Specification">
                                <IconButton
                                  onClick={() => setHideItemSpecification(!hideItemSpecification)}
                                >
                                  <FormatListNumberedRtlOutlined color={hideItemSpecification ? 'primary' : 'inherit'} />
                                </IconButton>
                              </Tooltip>
                              <Divider orientation="vertical" variant="middle" flexItem />
                            </>
                          )
                        }
                        {
                          activities?.activity.find((ra: any) => ra?.ADdescription === 'Substitute')
                          && !isVoid && (
                            <>
                              <Tooltip title="Substitute items">
                                <IconButton
                                  onClick={() => setShowSubstitutionModal(true)}
                                >
                                  <SwapHoriz />
                                </IconButton>
                              </Tooltip>
                              <Divider orientation="vertical" variant="middle" flexItem />
                            </>
                          )
                        }
                        {
                          (directReferenceEligiableDocuments?.length > 0) && enableDirectReferencing && !isVoid && (
                            <>
                              {
                                (addDocumentMutation.isPending || documentReferenceInfoLoading) ? (
                                  <CircularProgress />
                                )
                                  :
                                  (
                                    <Button
                                      size="small"
                                      variant="text"
                                      sx={{
                                        display: 'flex', alignItems: 'center', gap: .4, color: '#535252',
                                        '&:hover': {
                                          color: theme.palette.primary.main
                                        }
                                      }}
                                      endIcon={<ArrowDropDownIcon />}
                                      onClick={handleReferenceClick}
                                    >
                                      Reference
                                    </Button>
                                  )
                              }
                              <Popover
                                id={referenceId}
                                open={openReference}
                                anchorEl={referenceAnchorEl}
                                onClose={handleReferenceClose}
                                anchorOrigin={{
                                  vertical: 'bottom',
                                  horizontal: 'left',
                                }}
                                slotProps={{
                                  paper: {
                                    sx: {
                                      p: 1,
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: 1,
                                    }
                                  }
                                }}
                              >
                                {
                                  directReferenceEligiableDocuments?.map((directRef, index: number) => (
                                    <Stack
                                      spacing={.5}
                                      key={`${directRef?.documentDef}-${index}`}
                                    >
                                      {
                                        directRef?.type === "LKUP000000910" ? (
                                          <Button
                                            variant='text'
                                            endIcon={<LaunchOutlined fontSize='small' />}
                                            onClick={() => {
                                              setDocumentDefTobeRefered(directRef?.documentDef);
                                              setDocumentTitleTobeRefered(directRef?.name);
                                              setHideReferenceLineItems(true)
                                              handleReferenceClose();
                                              setIsDocumentFormOpen(true);
                                              setReferenceType('internal')
                                              setReferenceDocumentType(directRef?.isLineitem ? 'L' : 'NL')
                                            }}
                                          >
                                            {
                                              directRef?.name
                                            }
                                          </Button>
                                        ) :
                                          (
                                            <Typography
                                              variant='body2'                                      >
                                              {
                                                directRef?.name
                                              }
                                            </Typography>
                                          )
                                      }
                                      {
                                        directRef?.type !== "LKUP000000910" && (
                                          <>
                                            <Stack
                                              direction={'row'}
                                              alignItems={'center'}
                                              spacing={1}
                                            >
                                              <Button
                                                variant='text'
                                                size='small'
                                                onClick={() => {
                                                  if (directRef?.documentDef === 108 || directRef?.documentDef === 106 || directRef?.documentDef === 131) {
                                                    setDocumentDefTobeRefered(directRef?.documentDef);
                                                    setDocumentTitleTobeRefered(directRef?.name);
                                                    setHideReferenceLineItems(true)
                                                    handleReferenceClose();
                                                    setIsDocumentFormOpen(true);
                                                    setReferenceType('full')
                                                    setReferenceDocumentType(directRef?.isLineitem ? 'L' : 'NL')
                                                  } else {
                                                    setDocumentDefTobeRefered(directRef?.documentDef);
                                                    setReferenceType('full')
                                                    setReferenceDocumentType(directRef?.isLineitem ? 'L' : 'NL')
                                                  }

                                                }}
                                                disabled={lineItemDetailLoading || !directRef?.isFullAllowed}
                                              >
                                                Full
                                              </Button>
                                              <Button
                                                variant='text'
                                                size='small'
                                                onClick={() => {
                                                  setDocumentDefTobeRefered(directRef?.documentDef);
                                                  setDocumentTitleTobeRefered(directRef?.name);
                                                  handleReferenceClose();
                                                  setIsDocumentFormOpen(true);
                                                  setHideReferenceLineItems(false)
                                                  setReferenceType('partial')
                                                  setReferenceDocumentType(directRef?.isLineitem ? 'L' : 'NL')

                                                }}
                                              >
                                                Partial
                                              </Button>
                                            </Stack>
                                            <Divider />
                                          </>
                                        )
                                      }
                                    </Stack>
                                  ))
                                }
                              </Popover>
                            </>
                          )
                        }
                        {
                          type === 'L' && !isVoid && (activities?.activity?.find((activity: any) => activity?.objectstateCode === 'OSD000000112')) &&
                          (
                            <>
                              <Divider orientation="vertical" variant="middle" flexItem />
                              <Tooltip title="Edit Document Detail Excluding Line Items">
                                <Button
                                  variant='text'
                                  //  size='small'
                                  color='inherit'
                                  onClick={() => {
                                    setOpenQuickEditModal(true)
                                  }}
                                >
                                  Quick Edit
                                </Button>
                              </Tooltip>
                            </>
                          )
                        }
                        {
                          (type === 'L' && enableShipmentDetail && !isVoid) && activities?.activity.find((ra: any) => ra?.ADdescription === 'Assign Shipment') && (
                            <>
                              <Divider orientation="vertical" variant="middle" flexItem />
                              <Button
                                sx={{
                                  display: 'flex', alignItems: 'center', gap: .4, color: '#535252',
                                  '&:hover': {
                                    color: theme.palette.primary.main
                                  }
                                }}
                                size='small'
                                variant='text'
                                onClick={() => setOpenShipment(true)}
                              >
                                <Typography variant="body1">
                                  Shipment
                                </Typography>
                                <LocalShipping sx={{ fontSize: '1rem' }} fontSize="small" />

                              </Button>
                            </>
                          )
                        }
                        {
                          dId == '131' && decentDomain && (
                            <>
                              <Divider orientation="vertical" variant="middle" flexItem />
                              <Tooltip title="Show Production Batch information">
                                <Button
                                  variant='text'
                                  //  size='small'
                                  color='inherit'
                                  onClick={() => {
                                    setOpenReadyMixBatchReportModal(true)
                                  }}
                                >
                                  Batch Info
                                </Button>
                              </Tooltip>
                              <Divider orientation="vertical" variant="middle" flexItem />
                              <Tooltip title="Assign Schedule">
                                <Button
                                  variant='text'
                                  color='inherit'
                                  onClick={() => {
                                    setOpenAssignScheduleModal(true)
                                  }}
                                >
                                  assign
                                </Button>
                              </Tooltip>
                            </>
                          )
                        }
                      </Box>
                    </Paper>
                    {/* <Divider/> */}
                    {documentViewMode === 'print' ? (
                      <Box sx={{ height: 'calc(100vh - 170px)', bgcolor: documentPalette.ivory }}>
                        {documentAttachmentInfo && (printImages || printImagesFetched || printImagesError) ? (
                          <PDFViewer
                            key={`${printImages.logoSrc ? 'logo' : 'no-logo'}-${printImages.stampSrc ? 'stamp' : 'no-stamp'}-${printImages.headerImageSrc ? 'header' : 'no-header'}-${printImages.footerImageSrc ? 'footer' : 'no-footer'}`}
                            width='100%'
                            height='100%'
                            showToolbar
                            style={{ border: 'none' }}
                          >
                            <DocumentPrintPdf {...documentPrintProps} />
                          </PDFViewer>
                        ) : (
                          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                            <FadingBalls color='black' />
                          </Box>
                        )}
                      </Box>
                    ) : (
                      <PrintContainer
                        ref={componentRef}
                        style={documentPaletteCssVars(documentPalette)}
                      >
                        <Content>
                          {
                            (isVoid || (!isIssued && false)) && (
                              <Box
                                sx={{
                                  position: 'absolute',
                                  left: 0,
                                  top: 0,
                                  p: .4,
                                  minWidth: 100,
                                  background: isVoid ? 'red' : (!isIssued && false) ? '#FC9534' : 'gray',
                                  color: "white"
                                }}
                              >
                                <Typography
                                  textTransform={'uppercase'}
                                  textAlign={'center'}
                                  sx={{
                                    textDecoration: isVoid ? 'line-through' : ''
                                  }}
                                >
                                  {
                                    isVoid ? 'Void' : (!isIssued && false) ? 'Invalid' : ''
                                  }
                                </Typography>
                              </Box>
                            )
                          }
                          <PreviewBody
                            companyInfo={companyDetail}
                            documentAttachment={documentAttachmentInfo}
                            isFromPreparation={false}
                            printValues={userHasViewWorkFlow ? 'None' : showAmountInfo ? printValues : 'None'}
                            ref={mainContentRef}
                            showGrandTotalInfo={!showAmountInfo && printValues !== 'None'}
                            hideVatColumn={hideVatColumn}
                            dId={documentAttachmentInfo?.voucher_data?.voucherDefinition}
                            category={category}
                            categoryInputValue={categoryInputValue}
                            setCategoryInputValue={setCategoryInputValue}
                            setCategory={setCategory}
                            type={type}
                            hasReferenceColumn={showReferenceColumn}
                            shipmentGroupedLineitemDisplay={enableShipmentDetail}
                            showAncestorReference={showAncestorReference}
                            enableLineitemRemoval={enableLineitemRemoval}
                            showItemCodeInsteadOfName={showItemCodeInsteadOfName}
                            showOnlyGrandTotal={showOnlyGrandTotal}
                            hideItemSpecification={hideItemSpecification}
                            targetCharacterToHideItemSpecification={targetCharacterToHideItemSpecification}
                            printArticleCode={printArticleCode}
                            totalItems={
                              showTotalNumberOfItems ? documentAttachmentInfo?.line_item_data?.filter((lt: any) => category.length === 0 ? true : categoryCodes?.includes(lt?.preference))?.reduce((acc: number, cv: any) => acc + cv?.quantity, 0) : undefined
                            }
                          />
                        </Content>
                        <PrintFooter>
                          <PreviewFooterComponent
                            activity_data={documentAttachmentInfo?.activity_data}
                            documentDef={documentAttachmentInfo?.voucher_data?.voucherDefinition}
                            ref={footerRef}
                            showStamp={showStamp}
                          />
                        </PrintFooter>
                      </PrintContainer>
                    )}
                  </Stack>
                </motion.div>
              </AnimatePresence>
            )
        }
        <Drawer
          hideBackdrop
          anchor='right'
          open={openDocumentHistory}
        >
          <DrawerHeader />
          <DocumentHistory
            data={documentAttachmentInfo?.activity_data}
            close={() => setOpenDocumentHistory(false)}
          />
        </Drawer>
        {
          instantNotificationSnackBarOpen && (
            <CustomAlert
              open={instantNotificationSnackBarOpen}
              handleSnackBarClose={handleInstantNotificationSnackbarClose}
              severity={instantNotificationSeverity}
              errorMessage={addDocumentMutation.error?.message as string}
              successMessage={`Document Created Successfully`}
              position={{
                veritcal: 'bottom',
                horizontal: 'right'
              }}
            />
          )
        }
        {
          attachmentNotificationSnackbarOpen && (
            <CustomAlert
              open={attachmentNotificationSnackbarOpen}
              handleSnackBarClose={handleAttachmentNotificationSnackbarClose}
              severity={attachmentNotificationSeverity}
              errorMessage={attachmentMutation.error?.message as string}
              successMessage={`Attachment Added Successfully`}
              position={{
                veritcal: 'bottom',
                horizontal: 'right'
              }}
            />
          )
        }
        {
          notificationSnackbarOpen && (
            <CustomAlert
              successMessage='Document successfully updated'
              open={notificationSnackbarOpen}
              handleSnackBarClose={handleNotificationSnackbarClose}
              severity={notificationSeverity}
              errorMessage={stateUpdateMutation.error?.message as string}
              position={{
                veritcal: 'bottom',
                horizontal: 'right'
              }}
            />
          )
        }
        {
          referenceError?.error && (
            <CustomAlert
              open={referenceError.error}
              handleSnackBarClose={() => setReferenceError({ error: false, errorMessage: '' })}
              severity={'error'}
              errorMessage={referenceError.errorMessage}
              hideDuration={6000}
              position={{
                veritcal: 'top',
                horizontal: 'right'
              }}
            />
          )
        }
        <Modal
          open={showSubstitutionModal}
        >
          <Box
            sx={{
              position: 'absolute',
              left: mediumScreen ? 2 : 150,
              // width: mediumScreen ? '100%' : '60%',
              bgcolor: 'background.paper',
              p: 2,
              pl: 3,
              pr: 8,
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              width: mediumScreen ? '100%' : `calc(100vw - ${drawerWidth}px)`
            }}
          >
            <SubstitutionArea
              onClose={() => setShowSubstitutionModal(false)}
              lineItems={lineItems}
              valueIsTaxInclusive={valueIsTaxInclusive}
              valueType={valueType}
              enableFlexibleTax={enableFlexibleTax}
              enableUomConversion={enableUomConversion}
              enableLineitemExtenssion={enableLineitemExtenssion}
              valueRule={valueRule}
              stockBalanceViewOption={stockBalanceViewOption}
              dId={documentAttachmentInfo?.voucher_data?.voucherDefinition}
              sourceStore={sourceStoreCode}
              documentCode={documentCode}
              getDocumentDetails={getDocumentDetailsForSubstitution}
              enablePaymentOption={enablePaymentOption}
            />
          </Box>
        </Modal>
      </Box>
      {
        (referenceType && referenceType !== 'internal') && (
          <Dialog
            open={isDocumentFormOpen}
            onClose={handleDocumentFormClose}
            fullScreen
            TransitionComponent={Transition}
            PaperProps={{
              sx: { background: '#ebedef' }
            }}
          >
            <>
              {
                !referenceDocumentType
                  ?
                  null
                  :
                  (
                    <>
                      {
                        referenceDocumentType === 'L' ? (
                          <MainDocumentForm
                            mode='REFERENCE'
                            providedDocumentCode={documentCode}
                            providedDocumentId={String(documentDefTobeRefered)}
                            providedDocumentTitle={documentTitleTobeRefered}
                            hideLineitems={hideReferenceLineItems}
                            onClose={handleDocumentFormClose}
                            customSuccessCallback={handleDocumentDetailInvalidation}
                            dialogDisplay
                          />
                        ) :
                          (
                            <NonLineItemDocumentForm
                              mode='REFERENCE'
                              providedDocumentCode={documentCode}
                              providedDocumentId={String(documentDefTobeRefered)}
                              providedDocumentTitle={documentTitleTobeRefered}
                              onClose={handleDocumentFormClose}
                              customSuccessCallback={handleDocumentDetailInvalidation}
                              dialogDisplay
                            />
                          )
                      }
                    </>
                  )
              }
            </>
          </Dialog>
        )
      }
      {
        referenceType === 'internal' && (
          <Dialog
            open={isDocumentFormOpen && referenceType === 'internal'}
            onClose={handleDocumentFormClose}
            fullScreen
            TransitionComponent={Transition}
            PaperProps={{
              sx: { background: '#ebedef' }
            }}
          >
            <>
              {
                !referenceDocumentType
                  ?
                  null
                  :
                  (
                    <>
                      {
                        referenceDocumentType === 'L' ? (
                          <MainDocumentForm
                            mode='CREATE'
                            internalRefDocument={documentCode}
                            internalRefDocumentDef={dId}
                            providedDocumentTitle={documentTitleTobeRefered}
                            onClose={handleDocumentFormClose}
                            customSuccessCallback={handleDocumentDetailInvalidation}
                            dialogDisplay
                          />
                        ) :
                          (
                            <NonLineItemDocumentForm
                              mode='CREATE'
                              providedDocumentCode={documentCode}
                              providedDocumentId={String(documentDefTobeRefered)}
                              providedDocumentTitle={documentTitleTobeRefered}
                              onClose={handleDocumentFormClose}
                              customSuccessCallback={handleDocumentDetailInvalidation}
                              dialogDisplay
                            />
                          )
                      }
                    </>
                  )
              }
            </>
          </Dialog>
        )
      }
      <Modal
        open={receiptModalOpen}
        onClose={() => {
          setReceiptModalOpen(false);
          if (receiptUrl && receiptUrl.startsWith('blob:')) {
            URL.revokeObjectURL(receiptUrl);
          }
          setReceiptUrl('');
          setIframeError(false);
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '90vw',
            height: '90vh',
            bgcolor: 'background.paper',
            border: '2px solid #000',
            boxShadow: 24,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h6">Payment Receipt</Typography>
            <IconButton
              onClick={() => {
                setReceiptModalOpen(false);
                setReceiptUrl('');
              }}
            >
              <CloseIcon />
            </IconButton>
          </Stack>
          {receiptUrl && (
            <Box sx={{ flex: 1, border: '1px solid #ccc' }}>
              <iframe
                src={receiptUrl}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none'
                }}
                title="Payment Receipt"
                onError={() => {
                  console.error('Failed to load receipt in iframe');
                  setIframeError(true);
                }}
                onLoad={() => {
                  console.log('Receipt loaded successfully');
                }}
              />
              <Box sx={{ p: 2, textAlign: 'center', borderTop: '1px solid #ccc' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  If the receipt doesn't load, you can:
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => window.open(receiptUrl, '_blank')}
                  sx={{ mr: 1 }}
                >
                  Open in New Tab
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setReceiptModalOpen(false);
                    setReceiptUrl('');
                  }}
                >
                  Close
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      </Modal>
      <Dialog
        open={openQuickEditModal}
        onClose={() => setOpenQuickEditModal(false)}
        fullScreen
        TransitionComponent={Transition}
        PaperProps={{
          sx: { background: '#ebedef' }
        }}
      >
        <MainDocumentForm
          mode='EDIT'
          providedDocumentCode={documentCode}
          providedDocumentId={String(documentAttachmentInfo?.voucher_data?.voucherDefinition)}
          providedDocumentTitle={documentAttachmentInfo?.voucher_data?.voucherDefinitionName}
          hideLineitems
          onClose={() => setOpenQuickEditModal(false)}
          customSuccessCallback={handleDocumentDetailInvalidation}
          isQuickEdit
          dialogDisplay
        />
      </Dialog>
      <Dialog
        open={openVoidReason}
        onClose={() => setOpenVoidReason(false)}
      >
        {/* <DialogTitle>Void</DialogTitle> */}
        <DialogContent>
          <DialogContentText>
            {
              `Please enter your reason to void selected document(s)`
            }
          </DialogContentText>
          <form onSubmit={(e) => {
            e.preventDefault();
            handleActivityUpdate({
              activityDefinition: voidActivityDefn,
              hasIssuingEffect: false,
              objectstateCode: 'OSD000000044',
              activitiyRemark: voidReason,
            },
              documentCode)
          }} id="voidReason-form">
            <TextField
              autoFocus
              margin="dense"
              id="voidReason"
              name="voidReason"
              // label="Void Reason"
              fullWidth
              variant="standard"
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
            />
          </form>
        </DialogContent>
        <DialogActions>
          <Button size='small' onClick={() => setOpenVoidReason(false)} variant='text' color='inherit'>Cancel</Button>
          <Button size='small' type="submit" form="voidReason-form" disabled={stateUpdateMutation.isPending}>
            Submit
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        fullScreen
        open={openReadyMixBatchReportModal}
        onClose={() => setOpenReadyMixBatchReportModal(false)}
        TransitionComponent={Transition}
      >
        <ReadyMixBatchReport
          documentCode={documentCode}
          onClose={() => setOpenReadyMixBatchReportModal(false)}
        />
      </Dialog>
      <Dialog
        fullScreen
        open={openAssignScheduleModal}
        onClose={() => {
          if (reassignScheduleMutation.isPending) return;
          setSelectedScheduleIds([]);
          setAssignedQuantities({});
          setAssignedQtyErrors({});
          setScheduleSearchQuery('');
          setOpenAssignScheduleModal(false);
        }}
        TransitionComponent={Transition}
      >
        <Stack spacing={2} sx={{ p: 2, height: '100%' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography variant="h6">Available Schedules</Typography>
              {assignArticleCode && (
                <Typography variant="body2" color="text.secondary">
                  Article: {assignArticleCode} | Source Qty: {sourceLineItemQty}
                </Typography>
              )}
            </Box>
            <IconButton
              size="small"
              disabled={reassignScheduleMutation.isPending}
              onClick={() => {
                setSelectedScheduleIds([]);
                setAssignedQuantities({});
                setAssignedQtyErrors({});
                setScheduleSearchQuery('');
                setOpenAssignScheduleModal(false);
              }}
            >
              <CloseIcon color="error" />
            </IconButton>
          </Stack>
          <Divider />
          <TextField
            size="small"
            placeholder="search here..."
            value={scheduleSearchQuery}
            onChange={(e) => setScheduleSearchQuery(e.target.value)}
            sx={{ width: 280, maxWidth: '100%' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: scheduleSearchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setScheduleSearchQuery('')}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
          <Box sx={{ flex: 1, overflow: 'auto' }}>
            {(() => {
              const q = scheduleSearchQuery.trim().toLowerCase();
              const filteredSchedules = !q
                ? availableSchedules
                : availableSchedules.filter((row: any) => {
                    const rawSite =
                      row?.site ||
                      row?.siteName ||
                      row?.site_name ||
                      row?.project ||
                      row?.projectName ||
                      row?.lqprojectname1 ||
                      row?.customerSite ||
                      row?.customer?.site ||
                      row?.consignee?.site;
                    const site =
                      (typeof rawSite === 'object' && rawSite !== null
                        ? rawSite?.name || rawSite?.site || rawSite?.code
                        : rawSite) || '';
                    const fields = [
                      row?.customerName,
                      row?.consignee,
                      row?.customer,
                      site,
                      row?.name,
                      row?.productName,
                      row?.productCode,
                      row?.quantity,
                      row?.producedQuantity,
                      row?.code,
                      row?.scheduleCode,
                      row?.id,
                    ];
                    return fields.some((val) =>
                      val !== null && val !== undefined && String(val).toLowerCase().includes(q)
                    );
                  });

              if (!assignArticleCode) {
                return <Typography color="text.secondary">No article code found for this document.</Typography>;
              }
              if (availableSchedulesLoading) {
                return (
                  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                    <FadingBalls color="black" />
                  </Box>
                );
              }
              if (availableSchedulesError) {
                return <Typography color="error">Failed to load available schedules.</Typography>;
              }
              if (availableSchedules.length === 0) {
                return <Typography color="text.secondary">No in-progress or pending schedules found for this article.</Typography>;
              }
              if (filteredSchedules.length === 0) {
                return <Typography color="text.secondary">No schedules match your search.</Typography>;
              }

              return (
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Customer Name</TableCell>
                      <TableCell>Site</TableCell>
                      <TableCell>Product Name</TableCell>
                      <TableCell align="right">Qty</TableCell>
                      <TableCell align="right">Produced Qty</TableCell>
                      <TableCell align="right">Assigned Qty</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredSchedules.map((row: any, idx: number) => {
                      const qty = Number(row?.quantity || 0);
                      const produced = Number(row?.producedQuantity || 0);
                      const rowRemainingQty = Math.max(0, qty - produced);
                      const scheduleId = row?.id ?? row?.code ?? row?.scheduleCode ?? idx;
                      const scheduleKey = String(scheduleId);
                      const isSelected = selectedScheduleIds.includes(scheduleKey);
                      const currentValStr = assignedQuantities[scheduleKey] ?? '';
                      const currentValNum = Number(currentValStr);
                      const exceedsRowMax = currentValStr !== '' && Number.isFinite(currentValNum) && currentValNum > rowRemainingQty;
                      const rowErrorMsg = assignedQtyErrors[scheduleKey] || (exceedsRowMax ? `Max ${rowRemainingQty}` : '');
                      const rawSite =
                        row?.site ||
                        row?.siteName ||
                        row?.site_name ||
                        row?.project ||
                        row?.projectName ||
                        row?.lqprojectname1 ||
                        row?.customerSite ||
                        row?.customer?.site ||
                        row?.consignee?.site;
                      const site =
                        (typeof rawSite === 'object' && rawSite !== null
                          ? rawSite?.name || rawSite?.site || rawSite?.code
                          : rawSite) || '-';
                      return (
                        <TableRow
                          key={scheduleKey}
                          hover
                          selected={isSelected}
                          onClick={() =>
                            setSelectedScheduleIds((prev) =>
                              prev.includes(scheduleKey)
                                ? prev.filter((id) => id !== scheduleKey)
                                : [...prev, scheduleKey]
                            )
                          }
                          sx={{ cursor: 'pointer' }}
                        >
                          <TableCell>{row?.customerName || row?.consignee || row?.customer || '-'}</TableCell>
                          <TableCell>{site}</TableCell>
                          <TableCell>{row?.name || row?.productName || row?.productCode || '-'}</TableCell>
                          <TableCell align="right">{qty}</TableCell>
                          <TableCell align="right">{produced}</TableCell>
                          <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                            <TextField
                              size="small"
                              type="number"
                              placeholder="0"
                              value={currentValStr}
                              error={Boolean(rowErrorMsg)}
                              helperText={rowErrorMsg || undefined}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '') {
                                  setAssignedQuantities((prev) => ({
                                    ...prev,
                                    [scheduleKey]: '',
                                  }));
                                  setAssignedQtyErrors((prev) => {
                                    const next = { ...prev };
                                    delete next[scheduleKey];
                                    return next;
                                  });
                                  return;
                                }
                                const numVal = Number(val);
                                if (!Number.isFinite(numVal) || numVal < 0) {
                                  return;
                                }
                                if (numVal > rowRemainingQty) {
                                  setAssignedQtyErrors((prev) => ({
                                    ...prev,
                                    [scheduleKey]: `Cannot exceed remaining qty (${rowRemainingQty})`,
                                  }));
                                  return;
                                }
                                setAssignedQtyErrors((prev) => {
                                  const next = { ...prev };
                                  delete next[scheduleKey];
                                  return next;
                                });
                                setAssignedQuantities((prev) => ({
                                  ...prev,
                                  [scheduleKey]: val,
                                }));
                                if (numVal > 0 && !selectedScheduleIds.includes(scheduleKey)) {
                                  setSelectedScheduleIds((prev) =>
                                    prev.includes(scheduleKey) ? prev : [...prev, scheduleKey]
                                  );
                                }
                              }}
                              inputProps={{ min: 0, max: rowRemainingQty, step: 'any', style: { textAlign: 'right' } }}
                              sx={{ width: 130 }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              );
            })()}
          </Box>
          <Divider />
          {(() => {
            const totalAssignedQty = selectedScheduleIds.reduce((sum, key) => {
              const val = Number(assignedQuantities[key] || 0);
              return sum + (Number.isFinite(val) && val > 0 ? val : 0);
            }, 0);
            const hasInvalidQty = selectedScheduleIds.some((key) => {
              const val = Number(assignedQuantities[key]);
              if (!Number.isFinite(val) || val <= 0) return true;
              const matchedRow = availableSchedules.find(
                (r: any, i: number) => String(r?.id ?? r?.code ?? r?.scheduleCode ?? i) === key
              );
              const rowRemaining = Math.max(0, Number(matchedRow?.quantity || 0) - Number(matchedRow?.producedQuantity || 0));
              return val > rowRemaining;
            });
            const exceedsSourceQty = totalAssignedQty > sourceLineItemQty;

            const handleAssignSubmit = () => {
              if (selectedScheduleIds.length === 0) {
                toast.error('Please select at least one schedule');
                return;
              }
              if (hasInvalidQty) {
                toast.error('Please enter a valid positive Assigned Qty within each schedule remaining qty');
                return;
              }
              if (exceedsSourceQty) {
                toast.error(`Total assigned quantity (${totalAssignedQty}) exceeds source quantity (${sourceLineItemQty})`);
                return;
              }
              const userId = localStorage.getItem('code') || '';
              if (!userId) {
                toast.error('Logged-in user ID not found');
                return;
              }
              const assignments = selectedScheduleIds.map((key) => {
                const matchedRow = availableSchedules.find(
                  (r: any, i: number) => String(r?.id ?? r?.code ?? r?.scheduleCode ?? i) === key
                );
                const newScheduleId = matchedRow?.code ?? matchedRow?.scheduleCode ?? matchedRow?.id ?? key;
                return {
                  newScheduleId,
                  quantity: Number(assignedQuantities[key]),
                };
              });
              reassignScheduleMutation.mutate({
                deliveryVoucherCode: documentCode,
                assignments,
                user: userId,
                reason: 'test reason',
              });
            };

            return (
              <DialogActions sx={{ px: 0, justifyContent: 'space-between' }}>
                <Box>
                  <Typography
                    variant="body2"
                    color={exceedsSourceQty ? 'error' : 'text.secondary'}
                  >
                    Selected: {selectedScheduleIds.length} | Total Assigned: {totalAssignedQty} / {sourceLineItemQty}
                    {exceedsSourceQty ? ` — Exceeds source quantity (${sourceLineItemQty})` : ''}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1}>
                  <Button
                    size="small"
                    variant="text"
                    color="inherit"
                    disabled={reassignScheduleMutation.isPending}
                    onClick={() => {
                      setSelectedScheduleIds([]);
                      setAssignedQuantities({});
                      setAssignedQtyErrors({});
                      setScheduleSearchQuery('');
                      setOpenAssignScheduleModal(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="small"
                    variant="contained"
                    disabled={
                      reassignScheduleMutation.isPending ||
                      selectedScheduleIds.length === 0 ||
                      hasInvalidQty ||
                      exceedsSourceQty
                    }
                    onClick={handleAssignSubmit}
                  >
                    {reassignScheduleMutation.isPending ? (
                      <CircularProgress size={16} color="inherit" sx={{ mr: 1 }} />
                    ) : null}
                    {reassignScheduleMutation.isPending ? 'Assigning...' : 'Assign'}
                  </Button>
                </Stack>
              </DialogActions>
            );
          })()}
        </Stack>
      </Dialog>
      {
        openShipment && (
          <DeliveryDetailsModal
            open={openShipment}
            onClose={() => setOpenShipment(false)}
            items={documentAttachmentInfo?.line_item_data?.filter((row: any) => row.articleCode)?.map((row: any) => ({
              id: row.lineItemCode,
              itemCode: row.articleCode!,
              description: row.articleName,
              quantity: row?.quantity || 0,
              category: row.preferenceName
            }))}
            initialAssignments={storeAssignments}
            initialShippingType={shippingType}
            activeBranch={''}
            documentCode={documentCode}
          />
        )
      }
      <Toaster />
    </>
  )
}

export default DocumentPreview3