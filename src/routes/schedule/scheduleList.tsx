import { GridActionsCellItem, GridColDef, GridRenderCellParams, GridRowParams, GridRowSelectionModel } from "@mui/x-data-grid"
import { StyledDataGrid } from "../../components/common/styledDataGrid"
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, Drawer, IconButton, InputAdornment, Menu, MenuItem, Modal, Stack, TextField, Tooltip, Typography } from "@mui/material";
import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react'
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
  viewWeek,
} from '@schedule-x/calendar'
import { createEventsServicePlugin } from '@schedule-x/events-service'
import '@schedule-x/theme-default/dist/index.css'
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarMonthOutlined, Check, Close, ContentCut, Delete, Edit, EventAvailable, List, NoteAdd, PublishedWithChanges, Search, SwapVert, Visibility } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";
import dayjs, { Dayjs } from "dayjs";
import { createCurrentTimePlugin } from '@schedule-x/current-time'
import { useNavigate, useSearchParams } from "react-router-dom";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import ScheduleEditForm from "./scheduleEditForm";
import ScheduleConversionModal from "./scheduleConversionModal";
import deleteSchedule from "../../api/schedule/deleteSchedule";
import toast, { Toaster } from 'react-hot-toast'
import { IFormulationData } from "../item/itemForm";
import { randomId } from "@mui/x-data-grid-generator";
import FormulationToPrint from "../item/formulationToPrint";
import updateSchedule from "../../api/schedule/updateSchedule";
import React from "react";
import { DrawerHeader } from "../root";
import DocumentPreview3 from "../../components/V/preview/documentPreview3";
import HighlightText from "./highlightText";
import getConsigneesForDocumentBrowser from "../../api/consignees/getConsigneesForDocumentBrowser";
const productionDocumentCode = '147'
const sample = sampleDocuments?.find((sample: any) => sample?.voucherDef === productionDocumentCode)
export interface IScheduleToEdit {
  productCode: string,
  productName: string,
  qty: number,
  startDate: Dayjs,
  endDate: Dayjs,
  machine: number,
  code: string,
  formulation: string
  remainingQty?: number
  dispatchedQuantity?: number
  dispatchRemaining?: number
}
interface IScheduleListProps {
  schedules: any
  schedulesLoading: boolean
  onSelectScheduleCode?: (scheduleCode: string) => void
  highlightScheduleCode?: string | null
  onSelectedRowsChange?: (rows: any[]) => void
}
export default function ScheduleList(props: IScheduleListProps) {
  const { schedules, schedulesLoading, onSelectScheduleCode, highlightScheduleCode, onSelectedRowsChange } = props;
  const [searchText, setSearchText] = useState('');
  const access = JSON.parse(localStorage.getItem('access') as string)
  const [viewType, setViewType] = useState<'list' | 'calendar'>('list')
  const eventsService = useState(() => createEventsServicePlugin())[0]
  const navigate = useNavigate();
  const canEditSchedule = access?.find((acc: any) => acc.description === 'Edit Production Schedule')
  const canApproveSchedule = access?.find((acc: any) => acc.description === 'Approve Production Schedule')
  const canDeleteSchedule = access?.find((acc: any) => acc.description === 'Delete Production Schedule')
  const previlagedDocumentCodes = sampleDocuments?.map((sample: any) => sample?.voucherDef)
  const [openEditForm, setOpenEditForm] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<IScheduleToEdit | null>(null);
  const queryClient = useQueryClient();
  const [openDeleteConfirmation, setOpenDeleteConfirmation] = useState(false)
  const [scheduleToDelete, setScheduleToDelete] = useState('');
  const [selectedRow, setSelectedRow] = useState<string>()
  const [mixDesignToPrint, setMixDesignToPrint] = useState<IFormulationData | null>(null);
  const [selectedProductName, setSelectedProductName] = useState<string>('');
  const [contextMenu, setContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);
  const handleOpendDeleteConfirmation = (code: string) => {
    setScheduleToDelete(code)
    setOpenDeleteConfirmation(true);
  }
  const [openMixDesign, setOpenMixDesign] = useState(false);
  const [openCutOffConfirmation, setOpenCutOffConfirmation] = useState(false);
  const [scheduleToCutOff, setScheduleToCutOff] = useState<any>(null);
  const [scheduleEditMode, setScheduleEditMode] = useState<'EDIT' | 'CHANGE_PLANT'>('EDIT');
  const handleScheduleEdit = (scheduleEditData: IScheduleToEdit) => {
    setScheduleEditMode('EDIT')
    setScheduleToEdit(scheduleEditData)
    setOpenEditForm(true)
  }
  const handleScheduleChangePlant = (scheduleEditData: IScheduleToEdit) => {
    setScheduleEditMode('CHANGE_PLANT')
    setScheduleToEdit(scheduleEditData)
    setOpenEditForm(true)
  }
  const [openConversionModal, setOpenConversionModal] = useState(false);
  const [scheduleToConvert, setScheduleToConvert] = useState<any>(null);
  const DEFAULT_SCHEDULE_CODE_WIDTH = 82;
  const [codeColumnWidth, setCodeColumnWidth] = useState<number>(DEFAULT_SCHEDULE_CODE_WIDTH);
  const getRowCustomerKey = useCallback((row: any): string => {
    const raw =
      row?.consignee ||
      row?.customerCode ||
      row?.customer?.code ||
      row?.customer?.id ||
      row?.customerName ||
      row?.customerTradeName ||
      row?.customer;
    return String(raw || '').trim().toLowerCase();
  }, []);

  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);
  const selectedRowsDetail = React.useMemo(() => {
    return schedules?.filter((item: any) => rowSelectionModel?.includes(item?.id))
  }, [rowSelectionModel, schedules]);

  const selectedCustomerKey = React.useMemo(() => {
    if (!selectedRowsDetail || selectedRowsDetail.length === 0) return null;
    return getRowCustomerKey(selectedRowsDetail[0]) || null;
  }, [selectedRowsDetail, getRowCustomerKey]);
  const deleteScheduleMutation = useMutation({
    mutationKey: ['delete Schedule'],
    mutationFn: deleteSchedule,
    onSuccess: () => {
      toast.success('Successfuly deletee')
      setOpenDeleteConfirmation(false)
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] })
    },
    onError: (error) => {
      toast.error(`Something Went Wrong : ${error.message}`)
    }
  })
  const updateScheduleMutation = useMutation({
    mutationKey: ['approve_schedule'],
    mutationFn: updateSchedule,
    onSuccess: () => {
      toast.success('Schedule Approved Successfully')
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] })
    }
  })
  const handleScheduleUpdate = (code: string) => {
    if (updateScheduleMutation.isPending) {
      return;
    }

    const payload = {
      code,
      approved: true,
      approvedBy: localStorage.getItem('code') as string,
    }
    updateScheduleMutation.mutate(payload)
  }

  const handleContextMenu = (event: React.MouseEvent) => {
    // if(selectedDocument?.LastObjectState === 'OSD000000044'){
    //   return 
    // }
    event.preventDefault();
    setSelectedRow(String(event.currentTarget.getAttribute('data-id')));
    setContextMenu(
      contextMenu === null
        ? { mouseX: event.clientX - 2, mouseY: event.clientY - 4 }
        : null,
    );
  };

  const handleContextMenuClose = () => {
    setContextMenu(null);
    setMixDesignToPrint(null);
  };
  const handleScheduleDeleteion = () => {
    if (!scheduleToDelete || deleteScheduleMutation.isPending) {
      return;
    }
    deleteScheduleMutation.mutate(scheduleToDelete)
  }
  const handleProductionNavigation = (row: any) => {
    if (!sample || row?.status === 'completed') {
      return;
    }
    const selectedItems = [{
      ArticleName: row?.name,
      Qty: Number(row?.quantity) - Number(row?.producedQuantity),
      preferenceDesc: row?.categoryDescription,
      ArticleCode: row?.productCode,
      uomCode: row?.uom,
      uomDesc: row?.uomDescription,
      taxTypeValue: row?.taxAmount,
      taxTypeCode: row?.taxCode,
      maxQty: Number(row?.quantity) - Number(row?.producedQuantity),
      referencedLineitem: row?.lineitemId,
      referencedDocumentCode: row?.voucher,
      formulation: row?.formulation?.code || '',
    }]
    navigate(`/document/${sample.name.replace(/\s/g, '-')}/new?schedule=${row?.code}`,
      {
        state:
        {
          items: selectedItems,
          refInfo: { refDefn: row?.voucherDefinition },
          consignee: row?.consignee,
        }
      })
  }
  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name: string,) => {
    params.delete(name);
    setSearchParams(params);
  };
  const [documentIdToPreview, setDocumentIdToPreview] = React.useState('')
  const [showDocumentDetail, setShowDocumentDetail] = React.useState(false)
  const handlePreviewClose = () => {
    setShowDocumentDetail(false)
    removePrams('detailOpen')
    removePrams('selectedDocument')
  }

  const { data: consigneeList } = useQuery({
    queryKey: ['consigneeList'],
    queryFn: () => getConsigneesForDocumentBrowser({ gslType: 6 }),
  });

  const customerSiteMap = useMemo(() => {
    const map: Record<string, string> = {};

    // 1. From consigneeList (customers with gslType: 6)
    if (Array.isArray(consigneeList)) {
      consigneeList.forEach((c: any) => {
        const site = c?.remark || c?.site || c?.project;
        if (site && typeof site === 'string' && site.trim()) {
          const cleanSite = site.trim();
          if (c?.OrganizationCode) map[String(c.OrganizationCode).trim().toLowerCase()] = cleanSite;
          if (c?.tradeName) map[String(c.tradeName).trim().toLowerCase()] = cleanSite;
          if (c?.name) map[String(c.name).trim().toLowerCase()] = cleanSite;
        }
      });
    }

    // 2. From schedules records directly if site fields exist on any record
    if (Array.isArray(schedules)) {
      schedules.forEach((row: any) => {
        const directSite =
          row?.site ||
          row?.siteName ||
          row?.site_name ||
          row?.project ||
          row?.projectName ||
          row?.project_name ||
          row?.lqprojectname1 ||
          row?.customerSite;
        if (directSite && typeof directSite === 'string' && directSite.trim()) {
          const cleanSite = directSite.trim();
          if (row?.consignee) map[String(row.consignee).trim().toLowerCase()] = cleanSite;
          if (row?.customer) map[String(row.customer).trim().toLowerCase()] = cleanSite;
          if (row?.customerName) map[String(row.customerName).trim().toLowerCase()] = cleanSite;
        }
      });
    }

    return map;
  }, [consigneeList, schedules]);

  const resolveScheduleRow = useCallback((row: any) => {
    if (!row) return null;

    // 1. customer: resolve from consignee, customer, or customerCode
    const customer =
      (typeof row?.consignee === 'object' ? row?.consignee?.code || row?.consignee?.OrganizationCode : row?.consignee) ||
      (typeof row?.customer === 'object' ? row?.customer?.code || row?.customer?.OrganizationCode || row?.customer?.id : row?.customer) ||
      row?.customerCode ||
      row?.consigneeCode ||
      '';

    // 2. sourceArticle: resolve product code or article code
    const sourceArticle =
      (typeof row?.productCode === 'object' ? row?.productCode?.code : row?.productCode) ||
      (typeof row?.article === 'object' ? row?.article?.code || row?.article?.articleCode : row?.article) ||
      row?.articleCode ||
      '';

    // 3. site: resolve direct site or through customerSiteMap
    let rawSite =
      row?.site ||
      row?.siteName ||
      row?.site_name ||
      row?.project ||
      row?.projectName ||
      row?.customerSite ||
      row?.customer?.site;

    if (!rawSite || rawSite === 'null' || rawSite === 'undefined') {
      if (row?.consignee && customerSiteMap[String(row.consignee).trim().toLowerCase()]) {
        rawSite = customerSiteMap[String(row.consignee).trim().toLowerCase()];
      } else if (customer && customerSiteMap[String(customer).trim().toLowerCase()]) {
        rawSite = customerSiteMap[String(customer).trim().toLowerCase()];
      }
    }

    const site =
      (typeof rawSite === 'object' ? rawSite?.name || rawSite?.code || rawSite?.site : rawSite) || '';

    // 4. scheduleCode: resolve from code, scheduleCode, or id
    const scheduleCode = String(row?.code || row?.scheduleCode || row?.id || '');

    return {
      ...row,
      customer,
      consignee: customer,
      customerName: row?.customerName || '',
      sourceArticle,
      productCode: sourceArticle,
      productName: row?.name || row?.productName || sourceArticle,
      site: site && site !== 'null' && site !== 'undefined' ? site : '',
      scheduleCode,
      code: scheduleCode,
      quantity: Number(row?.quantity ?? row?.qty ?? 0),
      qty: Number(row?.quantity ?? row?.qty ?? 0),
      producedQuantity: Number(row?.producedQuantity ?? row?.qty_now ?? 0),
      qty_now: Number(row?.producedQuantity ?? row?.qty_now ?? 0),
    };
  }, [customerSiteMap]);

  const handleScheduleConvert = useCallback((row: any) => {
    const resolvedSchedule = resolveScheduleRow(row);
    if (!resolvedSchedule) return;
    setScheduleToConvert(resolvedSchedule);
    setOpenConversionModal(true);
  }, [resolveScheduleRow]);

  React.useEffect(() => {
    if (onSelectedRowsChange) {
      const resolved = (selectedRowsDetail || [])
        .map((row: any) => resolveScheduleRow(row))
        .filter(Boolean);
      onSelectedRowsChange(resolved);
    }
    return () => {
      onSelectedRowsChange?.([]);
    };
  }, [selectedRowsDetail, onSelectedRowsChange, resolveScheduleRow]);

  const getCustomerWithSite = useCallback((row: any): string => {
    const customerName = (
      row?.customerName ||
      row?.customerTradeName ||
      row?.customer?.name ||
      row?.customer?.tradeName ||
      ''
    ).trim();

    // 1. Direct site on row
    let rawSite =
      row?.site ||
      row?.siteName ||
      row?.site_name ||
      row?.project ||
      row?.projectName ||
      row?.project_name ||
      row?.lqprojectname1 ||
      row?.customerSite ||
      row?.customer?.site ||
      row?.customer?.siteName ||
      row?.customer?.project ||
      row?.consignee?.site ||
      row?.consigneeDetails?.site ||
      row?.consigneeDetails?.remark ||
      null;

    // 2. Matched site from customer data
    if (!rawSite) {
      if (row?.consignee && customerSiteMap[String(row.consignee).trim().toLowerCase()]) {
        rawSite = customerSiteMap[String(row.consignee).trim().toLowerCase()];
      } else if (row?.customer && customerSiteMap[String(row.customer).trim().toLowerCase()]) {
        rawSite = customerSiteMap[String(row.customer).trim().toLowerCase()];
      } else if (customerName && customerSiteMap[customerName.toLowerCase()]) {
        rawSite = customerSiteMap[customerName.toLowerCase()];
      }
    }

    let site: string | null = null;
    if (typeof rawSite === 'string') {
      const trimmed = rawSite.trim();
      if (
        trimmed &&
        trimmed !== '—' &&
        trimmed !== '-' &&
        trimmed !== 'N/A' &&
        trimmed.toLowerCase() !== 'null' &&
        trimmed.toLowerCase() !== 'undefined'
      ) {
        site = trimmed;
      }
    } else if (rawSite && typeof rawSite === 'object' && rawSite.name) {
      site = String(rawSite.name).trim();
    }

    if (!customerName) {
      return site || '—';
    }

    if (site) {
      if (customerName.toLowerCase().endsWith(site.toLowerCase())) {
        return customerName;
      }
      return `${customerName} - ${site}`;
    }

    return customerName;
  }, [customerSiteMap]);

  const displayedSchedules = useMemo(() => {
    const rawList = Array.isArray(schedules)
      ? schedules
      : Array.isArray(schedules?.data)
      ? schedules.data
      : Array.isArray(schedules?.result)
      ? schedules.result
      : [];
    if (!rawList.length) return [];
    if (!searchText.trim()) return rawList;
    const q = searchText.trim().toLowerCase();
    return rawList.filter((row: any) => {
      const customerDisplay = getCustomerWithSite(row);
      if (customerDisplay && customerDisplay.toLowerCase().includes(q)) return true;
      return Object.values(row).some((val) => {
        if (val == null) return false;
        if (typeof val === 'object') {
          if (val.code && String(val.code).toLowerCase().includes(q)) return true;
          if (val.name && String(val.name).toLowerCase().includes(q)) return true;
          if (val.description && String(val.description).toLowerCase().includes(q)) return true;
          return false;
        }
        return String(val).toLowerCase().includes(q);
      });
    });
  }, [schedules, searchText, getCustomerWithSite]);

  const renderMultiLineHeader = (firstLine: string, secondLine: string) => {
    return () => (
      <Box
        sx={{
          lineHeight: 1.15,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          textAlign: 'inherit',
          fontWeight: 'bold',
        }}
      >
        <span style={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}>{firstLine}</span>
        <span style={{ whiteSpace: 'nowrap', fontWeight: 'bold' }}>{secondLine}</span>
      </Box>
    );
  };

  const columns: GridColDef[] = useMemo(() => {
    return [
      {
        field: 'code',
        headerName: 'Schedule Code',
        renderHeader: renderMultiLineHeader('Schedule', 'Code'),
        width: DEFAULT_SCHEDULE_CODE_WIDTH,
        renderCell: (params: GridRenderCellParams) => {
          const code = params.value || params.row?.code || params.row?.scheduleCode;
          if (!code) return "—";
          const fullCode = String(code);
          const isWidened = codeColumnWidth > DEFAULT_SCHEDULE_CODE_WIDTH + 8;
          const displayCode =
            !isWidened && fullCode.length > 4 ? `...${fullCode.slice(-4)}` : fullCode;

          return onSelectScheduleCode ? (
            <Button
              variant="text"
              size="small"
              title={fullCode}
              onClick={(e) => {
                e.stopPropagation();
                onSelectScheduleCode(fullCode);
              }}
              sx={{
                p: 0,
                minWidth: 0,
                maxWidth: '100%',
                justifyContent: 'flex-start',
                textTransform: "none",
                fontFamily: "monospace",
                fontSize: "0.82rem",
                textDecoration: "underline",
                color: "primary.main",
                fontWeight: 400,
                cursor: "pointer",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "block",
                "&:hover": {
                  textDecoration: "underline",
                  bgcolor: "transparent",
                },
              }}
            >
              <HighlightText text={displayCode} query={searchText} />
            </Button>
          ) : (
            <Typography
              variant="body2"
              title={fullCode}
              sx={{
                fontFamily: "monospace",
                fontSize: "0.82rem",
                fontWeight: 400,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                width: "100%",
              }}
            >
              <HighlightText text={displayCode} query={searchText} />
            </Typography>
          );
        }
      },
      {
        field: 'productCode',
        headerName: 'Product Code',
        renderHeader: renderMultiLineHeader('Product', 'Code'),
        width: 100,
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'name',
        headerName: 'Product Name',
        width: 135,
        minWidth: 100,
        renderCell: (params: GridRenderCellParams) => (
          <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
            <HighlightText text={params.value} query={searchText} />
          </Box>
        ),
      },
      {
        field: 'machineName',
        headerName: 'Machine',
        width: 72,
        renderCell: (params: GridRenderCellParams) => (
          <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
            <HighlightText text={params.value} query={searchText} />
          </Box>
        ),
      },
      {
        field: 'startTime',
        headerName: 'Start Date & Time',
        renderHeader: renderMultiLineHeader('Start Date', '& Time'),
        width: 105,
        renderCell: (params: GridRenderCellParams) => (
          <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
            <HighlightText text={params.value} query={searchText} />
          </Box>
        ),
      },
      {
        field: 'endTime',
        headerName: 'End Date & Time',
        renderHeader: renderMultiLineHeader('End Date', '& Time'),
        width: 135,
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'quantity',
        headerName: 'Qty',
        width: 55,
        renderCell: (params: GridRenderCellParams) => (
          <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
            <HighlightText text={params.value} query={searchText} />
          </Box>
        ),
      },
      {
        field: 'producedQuantity',
        headerName: 'Produced Qty',
        renderHeader: renderMultiLineHeader('Produced', 'Qty'),
        width: 68,
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'remainingQty',
        headerName: 'Remaining Qty',
        renderHeader: renderMultiLineHeader('Remaining', 'Qty'),
        width: 72,
        valueGetter: (_, row) => {
          const producedQty = row?.producedQuantity || 0;
          const quantity = row?.quantity || 0;
          return Number(quantity) - Number(producedQty)
        },
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'dispatchedQuantity',
        headerName: 'Dispatch',
        width: 68,
        valueGetter: (_, row) => {
          return row?.dispatchedQuantity != null ? Number(row.dispatchedQuantity) : 0;
        },
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'dispatchRemaining',
        headerName: 'Dispatch Remaining',
        renderHeader: renderMultiLineHeader('Dispatch', 'Remaining'),
        width: 75,
        valueGetter: (_, row) => {
          const quantity = Number(row?.quantity || 0);
          const dispatched = row?.dispatchedQuantity != null ? Number(row.dispatchedQuantity) : 0;
          return quantity - dispatched;
        },
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'customerName',
        headerName: 'Customer',
        flex: 1,
        minWidth: 160,
        valueGetter: (_, row) => getCustomerWithSite(row),
        renderCell: (params: GridRenderCellParams) => (
          <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
            <HighlightText text={params.value} query={searchText} />
          </Box>
        ),
      },
      {
        field: 'scheduledBy',
        headerName: 'Scheduled By',
        renderHeader: renderMultiLineHeader('Scheduled', 'By'),
        width: 100,
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'approved',
        headerName: 'Approval Status',
        renderHeader: renderMultiLineHeader('Approval', 'Status'),
        width: 68,
        renderCell: (prams: GridRenderCellParams) => {
          const approved = prams.value
          return (
            approved ? <Check color="success" fontSize="small" /> : <Close color="error" fontSize="small" />
          )
        }
      },
      {
        field: 'approvedBy',
        headerName: 'Approved By',
        renderHeader: renderMultiLineHeader('Approved', 'By'),
        width: 100,
        renderCell: (params: GridRenderCellParams) => <HighlightText text={params.value} query={searchText} />,
      },
      {
        field: 'status',
        headerName: 'Production Status',
        renderHeader: renderMultiLineHeader('Production', 'Status'),
        width: 110,
        renderCell: (params: GridRenderCellParams) => {
          const status = params.value;
          return (
            <Chip size="small" color={status === 'pending' ? 'info' : status === 'completed' ? 'success' : 'warning'} label={<HighlightText text={status} query={searchText} />} />
          )
        }
      },
      {
        field: 'voucher',
        headerName: 'Sales Order #',
        renderHeader: renderMultiLineHeader('Sales Order', '#'),
        width: 105,
        renderCell: (params: GridRenderCellParams) => {
          return (
            <Button
              size="small"
              variant="text"
              sx={{
                p: 0,
                minWidth: 0,
                maxWidth: '100%',
                justifyContent: 'flex-start',
                color: 'blue',
                textDecoration: 'underline',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                display: 'block',
              }}
              onClick={() => {
                if (previlagedDocumentCodes?.includes(String(params.row?.voucherDefinition))) {
                  setDocumentIdToPreview(String(params.row?.voucherDefinition))
                  setShowDocumentDetail(true)
                  addSearchParam('detailOpen', 'true')
                  addSearchParam('selectedDocument', params.value)
                  addSearchParam('type', 'L')
                }
              }}
            >
              <HighlightText text={params.value} query={searchText} />
            </Button>
          )
        }
      },
      {
        field: 'lastDeliveryDate',
        headerName: 'Last Delivery Date',
        renderHeader: renderMultiLineHeader('Last Delivery', 'Date'),
        width: 100,
        valueFormatter: (value: any) => {
          return dayjs(value).isValid() ? value : '-'
        },
        renderCell: (params: GridRenderCellParams) => {
          const val = params.value ? (dayjs(params.value).isValid() ? params.value : '-') : '-';
          return (
            <Box sx={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
              <HighlightText text={val} query={searchText} />
            </Box>
          );
        },
      },
      {
        field: 'actions',
        type: 'actions',
        headerName: 'Actions',
        width: 65,
        getActions: (params) => [
          <GridActionsCellItem
            icon={<NoteAdd fontSize="small" />}
            label="New Document"
            onClick={() => handleProductionNavigation(params.row)}
            disabled={params.row?.status === 'completed' && params?.row?.approved}
            showInMenu
          />,
          <GridActionsCellItem
            icon={<Edit fontSize="small" />}
            label="Edit"
            onClick={() => {
              const row = params.row;
              handleScheduleEdit({
                productCode: row?.productCode,
                productName: row?.name,
                qty: row?.quantity,
                startDate: dayjs(row?.startTime),
                endDate: dayjs(row?.endTime),
                machine: row?.machineId,
                code: row?.code,
                formulation: Array.isArray(row?.formulation) ? row?.formulation?.at(0)?.code : row?.formulation?.code,
              })
            }}
            showInMenu
            disabled={!canEditSchedule}
          />,
          <GridActionsCellItem
            icon={<Delete fontSize="small" />}
            label="Delete"
            onClick={() => {
              const row = params.row
              handleOpendDeleteConfirmation(row?.code as string)
            }}
            disabled={params.row?.status !== 'pending' || !canDeleteSchedule}
            color="error"
            showInMenu
          />,
          <GridActionsCellItem
            icon={<EventAvailable fontSize="small" />}
            label="Approve"
            onClick={() => {
              const row = params.row
              handleScheduleUpdate(row?.code)
            }}
            disabled={updateScheduleMutation.isPending || !canApproveSchedule}
            showInMenu
          />,
          <GridActionsCellItem
            icon={<SwapVert fontSize="small" />}
            label="Change Plant"
            onClick={() => {
              const row = params.row
              const producedQty = row?.producedQuantity || 0;
              const quantity = row?.quantity || 0;
              const remainingQty = Number(quantity) - Number(producedQty)
              handleScheduleChangePlant({
                productCode: row?.productCode,
                productName: row?.name,
                qty: row?.quantity,
                startDate: dayjs(row?.startTime),
                endDate: dayjs(row?.endTime),
                machine: row?.machineId,
                code: row?.code,
                formulation: Array.isArray(row?.formulation) ? row?.formulation?.at(0)?.code : row?.formulation?.code,
                remainingQty,
              })
            }}
            disabled={updateScheduleMutation.isPending}
            showInMenu
          />,
          <GridActionsCellItem
            icon={<PublishedWithChanges fontSize="small" />}
            label="Convert"
            onClick={() => {
              handleScheduleConvert(params.row)
            }}
            disabled={updateScheduleMutation.isPending || params.row?.status === 'completed'}
            showInMenu
          />,
          <GridActionsCellItem
            icon={<ContentCut fontSize="small" />}
            label="Cut Off"
            onClick={() => {
              const row = params.row
              const producedQty = row?.producedQuantity || 0;
              const quantity = row?.quantity || 0;
              const remainingQty = Number(quantity) - Number(producedQty)
              if (remainingQty > 0) {
                setScheduleToCutOff(row)
                setOpenCutOffConfirmation(true)
              }
            }}
            disabled={updateScheduleMutation.isPending || params.row?.status !== 'in_progress'}
            showInMenu
          />,
          <GridActionsCellItem
            icon={<Visibility fontSize="small" />}
            label="View mix design"
            onClick={() => {
              const row = params.row
              const formulation = row?.formulation
              if (formulation) {
                setOpenMixDesign(true)
                setMixDesignToPrint(
                  {
                    id: formulation.code,
                    description: formulation?.description,
                    totalCost: formulation.cost,
                    rawMaterials: formulation?.consumptions?.map((consumption: any) => (
                      {
                        id: randomId(),
                        itemCode: consumption?.article,
                        itemName: consumption?.name,
                        uomCode: consumption?.uom,
                        uomDesc: consumption?.uomDescription,
                        qty: consumption?.quantity,
                        unitCost: consumption?.unitCost,
                        totalCost: consumption?.totalCost,
                        itemCategory: '',
                        conversionUomCodes: [],
                      }
                    )),
                    portion: 1,

                  }
                )
              }
            }}
            showInMenu
          />,
        ]
      }
    ]
  }, [handleProductionNavigation, handleScheduleEdit, handleScheduleConvert, onSelectScheduleCode, searchText, getCustomerWithSite, codeColumnWidth])

  const schedulesRef = useRef(schedules);
  schedulesRef.current = schedules;
  const calendar = useCalendarApp({
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda()
    ],
    events: [], // initially empty
    plugins: [eventsService, createCurrentTimePlugin()],
    defaultView: viewWeek.name,
    calendars: {
      pending: {
        colorName: 'pending',
        lightColors: {
          main: 'gray',
          container: '#0288d1',
          onContainer: 'white',
        },
        darkColors: {
          main: '#c0dfff',
          onContainer: '#dee6ff',
          container: '#426aa2',
        },
      },
      completed: {
        colorName: 'completed',
        lightColors: {
          main: 'gray',
          container: '#2e7d32',
          onContainer: 'white',
        },
        darkColors: {
          main: '#c0dfff',
          onContainer: '#dee6ff',
          container: '#426aa2',
        },
      },
      in_progress: {
        colorName: 'in_progress',
        lightColors: {
          main: 'gray',
          container: '#ed6c02',
          onContainer: 'white',
        },
        darkColors: {
          main: '#c0dfff',
          onContainer: '#dee6ff',
          container: '#426aa2',
        },
      }
    },
    callbacks: {
      onEventClick: (event) => {
        const row = schedulesRef.current?.find((sched: any) => sched?.id === event?.id)
        handleProductionNavigation(row)
      },
    },
  });
  useEffect(() => {
    if (schedules && schedules.length > 0) {
      const formattedEvents = schedules?.map((row: any) => ({
        id: row?.id,
        title: `${row?.name} [qty - ${row?.quantity}]`,
        start: dayjs(row.startTime).format('YYYY-MM-DD HH:mm'),
        end: dayjs(row.endTime).format('YYYY-MM-DD HH:mm'),
        location: row.machineName,
        people: [row?.customerName],
        calendarId: row?.status
      }));
      calendar?.events.set(formattedEvents);
    }
  }, [schedules, calendar?.events]);
  useEffect(() => {
    // get all events
    eventsService.getAll()
  }, [])
  useEffect(() => {
    if (selectedRow && Array.isArray(schedules) && schedules.length > 0) {
      const selectedSchedule = schedules.find((schedule: any) => String(schedule?.id) === selectedRow);
      if (selectedSchedule) {
        const formulation = selectedSchedule?.formulation
        const productName = selectedSchedule?.name;
        if (productName) {
          setSelectedProductName(productName)
        }
        if (formulation) {
          setMixDesignToPrint(
            {
              id: formulation.code,
              description: formulation.description,
              totalCost: formulation.cost,
              rawMaterials: formulation?.consumptions?.map((consumption: any) => (
                {
                  id: randomId(),
                  itemCode: consumption?.article,
                  itemName: consumption?.name,
                  uomCode: consumption?.uom,
                  uomDesc: consumption?.uomDescription,
                  qty: consumption?.quantity,
                  unitCost: consumption?.unitCost,
                  totalCost: consumption?.totalCost,
                  itemCategory: '',
                  conversionUomCodes: [],
                }
              )),
              portion: 1,

            }
          )
        }
      }
    }
  }, [selectedRow, schedules])
  return (
    <>
      <Box
        sx={{
          backgroundColor: 'white',
          height: 'calc(100vh - 144px)',
          p: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}
      >
        {
          schedulesLoading && (!displayedSchedules || displayedSchedules.length === 0) ? (
            <Box
              sx={{
                alignSelf: 'center'
              }}
            >
              <FadingBalls color="black" />
            </Box>
          ) :
            (
              <>
                <Stack
                  direction={'row'}
                  alignItems={'center'}
                  justifyContent={'space-between'}
                  flexWrap={'wrap'}
                  gap={1}
                >
                  <TextField
                    size="small"
                    placeholder="Quick search..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search fontSize="small" sx={{ color: "text.secondary" }} />
                        </InputAdornment>
                      ),
                      endAdornment: searchText && (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setSearchText("")} sx={{ p: 0.25 }}>
                            <Close fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    sx={{ width: { xs: 200, sm: 260 } }}
                  />
                  <Stack
                    direction={'row'}
                    alignItems={'center'}
                    spacing={1}
                    alignSelf={'flex-end'}
                  >
                    <Tooltip title="List View">
                      <IconButton
                        color={viewType === 'list' ? "success" : 'inherit'}
                        onClick={() => setViewType('list')}
                      >
                        <List />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Calendar View">
                      <IconButton
                        color={viewType === 'calendar' ? "success" : 'inherit'}
                        onClick={() => setViewType('calendar')}
                      >
                        <CalendarMonthOutlined />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </Stack>
                <>
                  {
                    viewType === 'list' ? (
                      <StyledDataGrid
                        loading={Boolean(schedulesLoading)}
                        columns={columns}
                        rows={displayedSchedules || []}
                        density="compact"
                        columnHeaderHeight={48}
                        onColumnWidthChange={(params) => {
                          if (params.colDef.field === 'code') {
                            setCodeColumnWidth(params.width);
                          }
                        }}
                        sx={{
                          '& .MuiDataGrid-cell': {
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          },
                          '& .MuiDataGrid-columnHeaders': {
                            fontWeight: 'bold',
                          },
                          '& .MuiDataGrid-columnHeader': {
                            fontWeight: 'bold',
                          },
                          '& .MuiDataGrid-columnHeaderTitleContainer': {
                            overflow: 'visible',
                            lineHeight: 'normal',
                            fontWeight: 'bold',
                          },
                          '& .MuiDataGrid-columnHeaderTitle': {
                            fontWeight: 'bold',
                            whiteSpace: 'normal',
                            lineHeight: 1.15,
                          },
                          '& .row-style--highlighted': {
                            backgroundColor: '#fff9c4 !important',
                          },
                          '& .row-style--highlighted .MuiDataGrid-cell': {
                            backgroundColor: '#fff9c4 !important',
                          },
                          '& .row-style--highlighted:hover': {
                            backgroundColor: '#fff59d !important',
                          },
                          '& .row-style--highlighted:hover .MuiDataGrid-cell': {
                            backgroundColor: '#fff59d !important',
                          },
                        }}
                        getRowClassName={(params) => {
                          const isRedirectMatched = Boolean(
                            highlightScheduleCode && (
                              String(params.row?.code || '').trim().toLowerCase() === highlightScheduleCode.trim().toLowerCase() ||
                              String(params.row?.scheduleCode || '').trim().toLowerCase() === highlightScheduleCode.trim().toLowerCase()
                            )
                          );
                          return `${isRedirectMatched ? 'row-style--highlighted' : ''} row-style--sch-${params.row.status}`;
                        }}
                        disableRowSelectionOnClick
                        checkboxSelection
                        initialState={{
                          columns: {
                            columnVisibilityModel: {
                              productCode: false,
                              endTime: false,
                              scheduledBy: false,
                              approvedBy: false,
                              status: false,
                            }
                          }
                        }}
                        onRowDoubleClick={(params) => {
                          const customerCode = params.row.consignee
                          navigate(`/schedule/orderMgmt?customer=${customerCode}&schedule=${params.row.code}`)
                        }}
                        rowSelectionModel={rowSelectionModel}
                        isRowSelectable={(params: GridRowParams) => {
                          if (params.row.status === 'completed') return false;
                          if (!selectedCustomerKey) return true;
                          return getRowCustomerKey(params.row) === selectedCustomerKey;
                        }}
                        onRowSelectionModelChange={(newRowSelectionModel) => {
                          if (newRowSelectionModel.length === 0) {
                            setRowSelectionModel([]);
                            return;
                          }
                          const sourceRows = displayedSchedules || schedules || [];
                          const activeCustomer =
                            selectedCustomerKey ||
                            (() => {
                              const firstRow = sourceRows.find((r: any) => r?.id === newRowSelectionModel[0]);
                              return firstRow ? getRowCustomerKey(firstRow) : '';
                            })();
                          if (!activeCustomer) {
                            setRowSelectionModel(newRowSelectionModel);
                            return;
                          }
                          const filteredIds = newRowSelectionModel.filter((id) => {
                            const row = sourceRows.find((r: any) => r?.id === id);
                            return row ? getRowCustomerKey(row) === activeCustomer : false;
                          });
                          setRowSelectionModel(filteredIds);
                        }}
                      />
                    ) :
                      (
                        <ScheduleXCalendar calendarApp={calendar} />
                      )
                  }
                </>
              </>
            )
        }
      </Box>
      <Modal
        open={openEditForm}
      >
        <Box
          sx={{
            position: 'absolute',
            left: 100,
            width: '85%',
            bgcolor: 'background.paper',
            p: 2,
            pl: 3,
            pr: 8,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            top: 10,
          }}
        >
          <ScheduleEditForm
            editData={scheduleToEdit as IScheduleToEdit}
            onClose={() => setOpenEditForm(false)}
            mode={scheduleEditMode}
          />
        </Box>
      </Modal>
      <Dialog
        sx={{ '& .MuiDialog-paper': { width: '80%', maxHeight: 435 } }}
        maxWidth="xs"
        open={openDeleteConfirmation}
      >
        {/* <DialogTitle>Delete</DialogTitle>  */}
        <DialogContent dividers>
          <Typography>
            Are you sure you want to delete this schedule ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            autoFocus
            size="small"
            onClick={() => setOpenDeleteConfirmation(false)}
          >
            Cancel
          </Button>
          <Button
            size="small"
            color="error"
            onClick={() => handleScheduleDeleteion()}
            disabled={deleteScheduleMutation.isPending}
          >
            Ok
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        sx={{ '& .MuiDialog-paper': { width: '80%', maxHeight: 435 } }}
        maxWidth="xs"
        open={openCutOffConfirmation}
      >
        <DialogContent dividers>
          <Typography>
            Remaining quantity is {Number(scheduleToCutOff?.quantity) - Number(scheduleToCutOff?.producedQuantity)}. Do you want to create a new schedule with the remaining qty?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            autoFocus
            size="small"
            onClick={() => setOpenCutOffConfirmation(false)}
          >
            No
          </Button>
          <Button
            size="small"
            color="primary"
            onClick={() => {
              const row = scheduleToCutOff;
              const producedQty = row?.producedQuantity || 0;
              const quantity = row?.quantity || 0;
              const remainingQty = Number(quantity) - Number(producedQty)
              // handleScheduleChangePlant({
              //   productCode: row?.productCode,
              //   productName: row?.name,
              //   qty: row?.quantity,
              //   startDate: dayjs(row?.startTime),
              //   endDate: dayjs(row?.endTime),
              //   machine: row?.machineId,
              //   code: row?.code,
              //   formulation: Array.isArray(row?.formulation) ? row?.formulation?.at(0)?.code : row?.formulation?.code,
              //   remainingQty,
              // })
              setOpenCutOffConfirmation(false);
            }}
          >
            Yes
          </Button>
        </DialogActions>
      </Dialog>
      <Menu
        open={contextMenu !== null}
        onClose={handleContextMenuClose}
        anchorReference="anchorPosition"
        anchorPosition={
          contextMenu !== null
            ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
            : undefined
        }
        slotProps={{
          root: {
            onContextMenu: (e) => {
              e.preventDefault();
              handleContextMenuClose();
            },
          },
        }}
      >
        <MenuItem>
          Approve Schedule
        </MenuItem>
        <MenuItem
          onClick={() => setOpenMixDesign(true)}
        >
          View Mix Design
        </MenuItem>
      </Menu>
      {
        mixDesignToPrint && (
          <Modal
            open={openMixDesign}
          >
            <Box
              sx={{
                position: 'absolute',
                left: 100,
                width: '85%',
                bgcolor: 'background.paper',
                p: 2,
                pl: 3,
                pr: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                overflowY: 'auto',
                height: '100vh',
              }}
            >
              <FormulationToPrint
                items={mixDesignToPrint?.rawMaterials}
                productName={selectedProductName}
                onClose={() => {
                  setOpenMixDesign(false);
                  handleContextMenuClose();
                  // setMixDesignToPrint(null);
                }}
              />
            </Box>
          </Modal>
        )
      }
      <Drawer
        anchor="right"
        open={showDocumentDetail}
        onClose={handlePreviewClose}
      >
        <DrawerHeader />
        <DocumentPreview3
          handlePreviewClose={handlePreviewClose}
          origin={'reference'}
          type={'L'}
          providedDocumentDef={documentIdToPreview}
        />

      </Drawer>
      <Modal
        open={openConversionModal}
        onClose={() => setOpenConversionModal(false)}
      >
        <Box
          sx={{
            position: 'absolute',
            left: { xs: 20, sm: 60, md: 100 },
            width: { xs: 'calc(100% - 40px)', sm: 'calc(100% - 120px)', md: '85%' },
            maxHeight: '92vh',
            overflowY: 'auto',
            bgcolor: 'background.paper',
            p: 2,
            pl: 3,
            pr: { xs: 3, md: 8 },
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            top: 10,
            boxShadow: 24,
            borderRadius: 1,
          }}
        >
          <ScheduleConversionModal
            schedule={scheduleToConvert}
            onClose={() => setOpenConversionModal(false)}
          />
        </Box>
      </Modal>
      <Toaster />
    </>
  )
}