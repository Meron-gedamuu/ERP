import { Box, Button, Chip, Dialog, DialogActions, DialogContent, Drawer, IconButton, Menu, MenuItem, Modal, Stack, Tooltip, Typography } from "@mui/material";
import { useCalendarApp, ScheduleXCalendar } from '@schedule-x/react';
import {
  createViewDay,
  createViewMonthAgenda,
  createViewMonthGrid,
  createViewWeek,
  viewWeek,
} from '@schedule-x/calendar';
import { createEventsServicePlugin } from '@schedule-x/events-service';
import '@schedule-x/theme-default/dist/index.css';
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarMonthOutlined,
  Check,
  Close,
  ContentCut,
  Delete,
  Edit,
  EventAvailable,
  Layers as LayersIcon,
  List,
  MoreVert as MoreVertIcon,
  NoteAdd,
  SwapVert,
  Visibility,
} from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FadingBalls } from "react-cssfx-loading";
import dayjs, { Dayjs } from "dayjs";
import { createCurrentTimePlugin } from '@schedule-x/current-time';
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { sampleDocuments } from "../../Utils/sampleDocuments";
import ScheduleEditForm from "./scheduleEditForm";
import deleteSchedule from "../../api/schedule/deleteSchedule";
import toast, { Toaster } from 'react-hot-toast';
import { IFormulationData } from "../item/itemForm";
import { randomId } from "@mui/x-data-grid-generator";
import FormulationToPrint from "../item/formulationToPrint";
import updateSchedule from "../../api/schedule/updateSchedule";
import React from "react";
import { DrawerHeader } from "../root";
import DocumentPreview3 from "../../components/V/preview/documentPreview3";
import getFieldFormat from "../../api/consignees/getFieldFormat";
import CustomDataGrid from "../../components/common/customDatagrid";
import { ColumnDef } from "@tanstack/react-table";
import ScheduleBatchesDetail from "./scheduleBatchesDetail";
import { Transition } from ".";
import MainDocumentForm from "../v/documentPrepareForm";

const isValidColor = (color: any): boolean => {
  if (!color || typeof color !== 'string') return false;
  const trimmed = color.trim();
  if (!trimmed || trimmed.toLowerCase() === 'inherit' || trimmed.toLowerCase() === 'initial' || trimmed.toLowerCase() === 'unset') {
    return false;
  }
  if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('color', trimmed)) {
    return true;
  }
  return /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/.test(trimmed);
};

const defaultStatusColors: Record<string, string> = {
  pending: '#0288d1',
  completed: '#2e7d32',
  in_progress: '#ed6c02',
};

const CustomTimeGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const scheduleColor = calendarEvent?.color || calendarEvent?._schedule?.color;
  const validColor = isValidColor(scheduleColor) ? scheduleColor : undefined;
  const backgroundColor = validColor || defaultStatusColors[calendarEvent?.calendarId] || '#0288d1';

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        height: '100%',
        width: '100%',
        padding: '4px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '12px',
        lineHeight: 1.3,
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}
    >
      <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {calendarEvent.title}
      </div>
      {calendarEvent.start && calendarEvent.end && (
        <div style={{ fontSize: '11px', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {dayjs(calendarEvent.start).format('HH:mm')} - {dayjs(calendarEvent.end).format('HH:mm')}
        </div>
      )}
      {calendarEvent.location && (
        <div style={{ fontSize: '11px', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {calendarEvent.location}
        </div>
      )}
      {calendarEvent.people && calendarEvent.people.length > 0 && (
        <div style={{ fontSize: '11px', opacity: 0.9, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {calendarEvent.people.join(', ')}
        </div>
      )}
    </div>
  );
};

const CustomDateGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const scheduleColor = calendarEvent?.color || calendarEvent?._schedule?.color;
  const validColor = isValidColor(scheduleColor) ? scheduleColor : undefined;
  const backgroundColor = validColor || defaultStatusColors[calendarEvent?.calendarId] || '#0288d1';

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        height: '100%',
        width: '100%',
        padding: '2px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '12px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
      }}
    >
      {calendarEvent.title}
    </div>
  );
};

const CustomMonthGridEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const scheduleColor = calendarEvent?.color || calendarEvent?._schedule?.color;
  const validColor = isValidColor(scheduleColor) ? scheduleColor : undefined;
  const backgroundColor = validColor || defaultStatusColors[calendarEvent?.calendarId] || '#0288d1';

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        width: '100%',
        padding: '2px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '11px',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
      }}
    >
      {calendarEvent.title}
    </div>
  );
};

const CustomMonthAgendaEvent = ({ calendarEvent }: { calendarEvent: any }) => {
  const scheduleColor = calendarEvent?.color || calendarEvent?._schedule?.color;
  const validColor = isValidColor(scheduleColor) ? scheduleColor : undefined;
  const backgroundColor = validColor || defaultStatusColors[calendarEvent?.calendarId] || '#0288d1';

  return (
    <div
      style={{
        backgroundColor,
        color: '#fff',
        width: '100%',
        padding: '4px 6px',
        borderRadius: '4px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        fontSize: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}
    >
      <div style={{ fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {calendarEvent.title}
      </div>
      {calendarEvent.start && calendarEvent.end && (
        <div style={{ fontSize: '11px', opacity: 0.9 }}>
          {dayjs(calendarEvent.start).format('HH:mm')} - {dayjs(calendarEvent.end).format('HH:mm')}
        </div>
      )}
      {calendarEvent.location && (
        <div style={{ fontSize: '11px', opacity: 0.9 }}>
          {calendarEvent.location}
        </div>
      )}
    </div>
  );
};

const customComponents = {
  timeGridEvent: CustomTimeGridEvent,
  dateGridEvent: CustomDateGridEvent,
  monthGridEvent: CustomMonthGridEvent,
  monthAgendaEvent: CustomMonthAgendaEvent,
};

const productionDocumentCode = '107';
const sample = sampleDocuments?.find((sample: any) => sample?.voucherDef === productionDocumentCode);

export interface IScheduleToEdit {
  productCode: string;
  productName: string;
  qty: number;
  startDate: Dayjs;
  endDate: Dayjs;
  machine: number;
  code: string;
  formulation: string;
  remainingQty?: number;
}

interface IScheduleListProps {
  schedules: any;
  schedulesLoading: boolean;
}

interface IScheduleActionMenuProps {
  row: any;
  canEditSchedule: boolean;
  canApproveSchedule: boolean;
  canDeleteSchedule: boolean;
  isPendingUpdate: boolean;
  onNavigateProduction: (selectedScheduleDocument: string) => void;
  onEdit: (row: any) => void;
  onDelete: (row: any) => void;
  onApprove: (row: any) => void;
  onChangePlant: (row: any) => void;
  onCutOff: (row: any) => void;
  onViewMixDesign: (row: any) => void;
}

function ScheduleActionMenu({
  row,
  canEditSchedule,
  canApproveSchedule,
  canDeleteSchedule,
  isPendingUpdate,
  onNavigateProduction,
  onEdit,
  onDelete,
  onApprove,
  onChangePlant,
  onCutOff,
  onViewMixDesign,
}: IScheduleActionMenuProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    setAnchorEl(event.currentTarget);
  };

  const handleClose = (e?: React.SyntheticEvent | Event | {}) => {
    if (e && 'stopPropagation' in e && typeof e.stopPropagation === 'function') {
      e.stopPropagation();
    }
    setAnchorEl(null);
  };

  return (
    <>
      <IconButton size="small" onClick={handleClick}>
        <MoreVertIcon fontSize="small" />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem
          onClick={(e) => {
            handleClose(e);
            onNavigateProduction(row?.voucher);
          }}
          disabled={!(row?.producedQuantity <= row?.quantity)}
        >
          <NoteAdd fontSize="small" sx={{ mr: 1 }} /> New Batch
        </MenuItem>
        <MenuItem
          onClick={(e) => {
            handleClose(e);
            onEdit(row);
          }}
          disabled={!canEditSchedule}
        >
          <Edit fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem
          onClick={(e) => {
            handleClose(e);
            onDelete(row);
          }}
          disabled={row?.status !== 'pending' || !canDeleteSchedule}
          sx={{ color: 'error.main' }}
        >
          <Delete fontSize="small" sx={{ mr: 1 }} color="error" /> Delete
        </MenuItem>
        <MenuItem
          onClick={(e) => {
            handleClose(e);
            onApprove(row);
          }}
          disabled={isPendingUpdate || !canApproveSchedule}
        >
          <EventAvailable fontSize="small" sx={{ mr: 1 }} /> Approve
        </MenuItem>
        {/* <MenuItem
          onClick={(e) => {
            handleClose(e);
            onChangePlant(row);
          }}
          disabled={isPendingUpdate}
        >
          <SwapVert fontSize="small" sx={{ mr: 1 }} /> Change Plant
        </MenuItem> */}
        {/* <MenuItem
          onClick={(e) => {
            handleClose(e);
            onCutOff(row);
          }}
          disabled={isPendingUpdate || row?.status !== 'in_progress'}
        >
          <ContentCut fontSize="small" sx={{ mr: 1 }} /> Cut Off
        </MenuItem> */}
        <MenuItem
          onClick={(e) => {
            handleClose(e);
            onViewMixDesign(row);
          }}
          disabled={!row?.formulation}
        >
          <Visibility fontSize="small" sx={{ mr: 1 }} /> View Formulation
        </MenuItem>
      </Menu>
    </>
  );
}

export default function ScheduleList(props: IScheduleListProps) {
  const { schedules, schedulesLoading } = props;
  const access = JSON.parse(localStorage.getItem('access') as string);
  const [viewType, setViewType] = useState<'list' | 'calendar'>('list');
  const eventsService = useState(() => createEventsServicePlugin())[0];
  const location = useLocation();
  const canEditSchedule = access?.find((acc: any) => acc.description === 'Edit Production Schedule');
  const canApproveSchedule = access?.find((acc: any) => acc.description === 'Approve Production Schedule');
  const canDeleteSchedule = access?.find((acc: any) => acc.description === 'Delete Production Schedule');
  const previlagedDocumentCodes = sampleDocuments?.map((sample: any) => sample?.voucherDef);
  const [openEditForm, setOpenEditForm] = useState(false);
  const [scheduleToEdit, setScheduleToEdit] = useState<IScheduleToEdit | null>(null);
  const queryClient = useQueryClient();
  const [openDeleteConfirmation, setOpenDeleteConfirmation] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState('');
  const [selectedRow, setSelectedRow] = useState<string>();
  const [mixDesignToPrint, setMixDesignToPrint] = useState<IFormulationData | null>(null);
  const [selectedProductName, setSelectedProductName] = useState<string>('');
  const [contextMenu, setContextMenu] = useState<{
    mouseX: number;
    mouseY: number;
  } | null>(null);

  const handleOpendDeleteConfirmation = (code: string) => {
    setScheduleToDelete(code);
    setOpenDeleteConfirmation(true);
  };

  const [openMixDesign, setOpenMixDesign] = useState(false);
  const [openCutOffConfirmation, setOpenCutOffConfirmation] = useState(false);
  const [scheduleToCutOff, setScheduleToCutOff] = useState<any>(null);
  const [scheduleEditMode, setScheduleEditMode] = useState<'EDIT' | 'CHANGE_PLANT'>('EDIT');
  const [openProducionDocument, setOpenProductionDocument] = useState(false);
  const [selectedSchedulDocument, setSelectedScheduleDocument] = useState('');
  const handleProductionDocumentClose = () => {
    setOpenProductionDocument(false);
    setSelectedScheduleDocument('');
  }
  const handleScheduleEdit = (scheduleEditData: IScheduleToEdit) => {
    setScheduleEditMode('EDIT');
    setScheduleToEdit(scheduleEditData);
    setOpenEditForm(true);
  };

  const handleScheduleChangePlant = (scheduleEditData: IScheduleToEdit) => {
    setScheduleEditMode('CHANGE_PLANT');
    setScheduleToEdit(scheduleEditData);
    setOpenEditForm(true);
  };

  const deleteScheduleMutation = useMutation({
    mutationKey: ['delete Schedule'],
    mutationFn: deleteSchedule,
    onSuccess: () => {
      toast.success('Successfuly deleted');
      setOpenDeleteConfirmation(false);
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
    },
    onError: (error) => {
      toast.error(`Something Went Wrong : ${error.message}`);
    },
  });

  const updateScheduleMutation = useMutation({
    mutationKey: ['approve_schedule'],
    mutationFn: updateSchedule,
    onSuccess: () => {
      toast.success('Schedule Approved Successfully');
      queryClient.invalidateQueries({ queryKey: ['get_schedules'] });
    },
  });

  const handleScheduleUpdate = (code: string) => {
    if (updateScheduleMutation.isPending) {
      return;
    }

    const payload = {
      code,
      approved: true,
      approvedBy: localStorage.getItem('code') as string,
    };
    updateScheduleMutation.mutate(payload);
  };

  const { data: fieldFormat, isLoading: fieldFormatLoading } = useQuery({
    queryKey: ['get_fieldFormat'],
    queryFn: () => getFieldFormat('schedule'),
  });

  const handleContextMenuClose = () => {
    setContextMenu(null);
    setMixDesignToPrint(null);
  };

  const handleScheduleDeleteion = () => {
    if (!scheduleToDelete || deleteScheduleMutation.isPending) {
      return;
    }
    deleteScheduleMutation.mutate(scheduleToDelete);
  };

  const handleProductionNavigation = (scheduleDocument: string) => {
    console.log('scheduleDocument', scheduleDocument)
    setOpenProductionDocument(true);
    setSelectedScheduleDocument(scheduleDocument);
  }

  const [searchParams, setSearchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams.toString());
  const addSearchParam = (name: string, value: string) => {
    params.set(name, value);
    setSearchParams(params);
  };
  const removePrams = (name: string) => {
    params.delete(name);
    setSearchParams(params);
  };
  const [documentIdToPreview, setDocumentIdToPreview] = React.useState('');
  const [showDocumentDetail, setShowDocumentDetail] = React.useState(false);

  const handlePreviewClose = () => {
    setShowDocumentDetail(false);
    removePrams('detailOpen');
    removePrams('selectedDocument');
  };

  const handlePreviewBatch = (batch: any) => {
    if (batch?.voucherDefinition) {
      setDocumentIdToPreview(String(batch.voucherDefinition));
      setShowDocumentDetail(true);
      addSearchParam('detailOpen', 'true');
      addSearchParam('selectedDocument', batch.voucherCode);
      addSearchParam('type', 'L');
    }
  };

  // Batches column definition
  const batchesColumnDef: ColumnDef<any> = useMemo(() => ({
    id: 'batchesCount',
    header: 'Batches',
    size: 120,
    accessorFn: (row: any) => {
      const docs = row?.productionDocuments;
      return Array.isArray(docs) && docs.length > 0
        ? `${docs.length} batch(es): ${docs.map((d: any) => d.voucherCode).join(', ')}`
        : '';
    },
    cell: ({ row }) => {
      const docs = row.original?.productionDocuments;
      const count = Array.isArray(docs) ? docs.length : 0;
      if (count === 0) {
        return (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            -
          </Typography>
        );
      }
      return (
        <Tooltip title={row.getIsExpanded() ? "Click to collapse batches" : "Click to view batches"}>
          <Chip
            size="small"
            color="primary"
            variant={row.getIsExpanded() ? "filled" : "outlined"}
            icon={<LayersIcon sx={{ fontSize: '15px !important' }} />}
            label={`${count} Batch${count > 1 ? 'es' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              row.toggleExpanded();
            }}
            sx={{
              fontWeight: 700,
              height: 24,
              fontSize: '0.75rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease-in-out',
            }}
          />
        </Tooltip>
      );
    },
  }), []);

  // Actions column definition
  const actionsColumnDef: ColumnDef<any> = useMemo(() => ({
    id: 'actions',
    header: 'Actions',
    size: 80,
    enableSorting: false,
    enableResizing: false,
    enableHiding: false,
    cell: ({ row }) => (
      <ScheduleActionMenu
        row={row.original}
        canEditSchedule={Boolean(canEditSchedule)}
        canApproveSchedule={Boolean(canApproveSchedule)}
        canDeleteSchedule={Boolean(canDeleteSchedule)}
        isPendingUpdate={updateScheduleMutation.isPending}
        onNavigateProduction={handleProductionNavigation}
        onEdit={(r) => {
          handleScheduleEdit({
            productCode: r?.productCode,
            productName: r?.name || r?.productName,
            qty: r?.quantity,
            startDate: dayjs(r?.startTime),
            endDate: dayjs(r?.endTime),
            machine: r?.machineId,
            code: r?.code,
            formulation: Array.isArray(r?.formulation) ? r?.formulation?.at(0)?.code : r?.formulation?.code,
          });
        }}
        onDelete={(r) => handleOpendDeleteConfirmation(r?.code as string)}
        onApprove={(r) => handleScheduleUpdate(r?.code)}
        onChangePlant={(r) => {
          const producedQty = r?.producedQuantity || 0;
          const quantity = r?.quantity || 0;
          const remainingQty = Number(quantity) - Number(producedQty);
          handleScheduleChangePlant({
            productCode: r?.productCode,
            productName: r?.name || r?.productName,
            qty: r?.quantity,
            startDate: dayjs(r?.startTime),
            endDate: dayjs(r?.endTime),
            machine: r?.machineId,
            code: r?.code,
            formulation: Array.isArray(r?.formulation) ? r?.formulation?.at(0)?.code : r?.formulation?.code,
            remainingQty,
          });
        }}
        onCutOff={(r) => {
          const producedQty = r?.producedQuantity || 0;
          const quantity = r?.quantity || 0;
          const remainingQty = Number(quantity) - Number(producedQty);
          if (remainingQty > 0) {
            setScheduleToCutOff(r);
            setOpenCutOffConfirmation(true);
          }
        }}
        onViewMixDesign={(r) => {
          const formulation = r?.formulation;
          if (formulation) {
            setOpenMixDesign(true);
            setSelectedProductName(r?.name || r?.productName);
            setMixDesignToPrint({
              id: formulation.code,
              description: formulation?.description,
              totalCost: formulation.cost,
              rawMaterials: formulation?.consumptions?.map((consumption: any) => ({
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
              })),
              portion: 1,
            });
          }
        }}
      />
    ),
  }), [
    canEditSchedule,
    canApproveSchedule,
    canDeleteSchedule,
    updateScheduleMutation.isPending,
    handleProductionNavigation,
    handleScheduleEdit,
  ]);

  // Map individual fieldFormat item to ColumnDef
  const createColumnFromFieldFormat = useCallback((format: any): ColumnDef<any> => {
    const field = format?.fieldComponent;
    const header = format?.caption || field;
    const size = format?.width ? Number(format.width) : 140;

    if (field === 'approved') {
      return {
        accessorKey: 'approved',
        id: 'approved',
        header,
        size: size || 120,
        cell: ({ getValue }) => {
          const approved = getValue();
          return approved ? <Check color="success" fontSize="small" /> : <Close color="error" fontSize="small" />;
        },
      };
    }

    if (field === 'status') {
      return {
        accessorKey: 'status',
        id: 'status',
        header,
        size: size || 140,
        cell: ({ getValue }) => {
          const status = getValue() as string;
          return (
            <Chip
              size="small"
              color={status === 'pending' ? 'info' : status === 'completed' ? 'success' : 'warning'}
              label={status || 'unknown'}
              sx={{ fontWeight: 600, textTransform: 'capitalize' }}
            />
          );
        },
      };
    }

    if (field === 'voucher') {
      return {
        accessorKey: 'voucher',
        id: 'voucher',
        header,
        size: size || 140,
        cell: ({ getValue, row }) => {
          const val = getValue() as string;
          if (!val) return '-';
          return (
            <Button
              size="small"
              variant="text"
              sx={{
                color: 'primary.main',
                textDecoration: 'underline',
                p: 0,
                minWidth: 0,
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (previlagedDocumentCodes?.includes(String(row.original?.voucherDefinition))) {
                  setDocumentIdToPreview(String(row.original?.voucherDefinition));
                  setShowDocumentDetail(true);
                  addSearchParam('detailOpen', 'true');
                  addSearchParam('selectedDocument', val);
                  addSearchParam('type', 'L');
                }
              }}
            >
              {val}
            </Button>
          );
        },
      };
    }

    if (field === 'productName' || field === 'name') {
      return {
        id: field,
        header,
        size: size || 220,
        accessorFn: (row: any) => row?.productName || row?.name || '',
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
            {(getValue() as string) || '-'}
          </Typography>
        ),
      };
    }

    if (field === 'remainingQty') {
      return {
        id: 'remainingQty',
        header,
        size: size || 120,
        accessorFn: (row: any) => {
          const producedQty = row?.producedQuantity || 0;
          const quantity = row?.quantity || 0;
          return Number(quantity) - Number(producedQty);
        },
        cell: ({ getValue }) => {
          const val = getValue() as number;
          return (
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                fontSize: '0.85rem',
                color: val > 0 ? 'warning.main' : 'text.primary',
              }}
            >
              {val}
            </Typography>
          );
        },
      };
    }

    if (
      field === 'startTime' ||
      field === 'endTime' ||
      field === 'documentIssuedDate' ||
      field === 'issuedDate' ||
      field === 'IssuedDate'
    ) {
      return {
        accessorKey: field,
        id: field,
        header,
        size: size || 160,
        cell: ({ getValue }) => {
          const val = getValue() as string;
          return val && dayjs(val).isValid() ? dayjs(val).format('YYYY-MM-DD HH:mm') : (val || '-');
        },
      };
    }

    if (field === 'lastDeliveryDate') {
      return {
        accessorKey: field,
        id: field,
        header,
        size: size || 140,
        cell: ({ getValue }) => {
          const val = getValue() as string;
          return val && dayjs(val).isValid() ? dayjs(val).format('YYYY-MM-DD') : '-';
        },
      };
    }

    if (field === 'productionDocuments' || field === 'batches') {
      return batchesColumnDef;
    }

    // Default generic column
    return {
      accessorKey: field,
      id: field,
      header,
      size: size || 130,
      cell: ({ getValue }) => {
        const val = getValue();
        if (val === null || val === undefined || val === '') return '-';
        if (typeof val === 'boolean') return val ? 'Yes' : 'No';
        return String(val);
      },
    };
  }, [previlagedDocumentCodes, batchesColumnDef]);

  // Combine columns from fieldFormat (if available) or fallback to default schedule columns
  const columns: ColumnDef<any>[] = useMemo(() => {
    if (Array.isArray(fieldFormat) && fieldFormat.length > 0) {
      const sortedFormats = [...fieldFormat].sort(
        (a: any, b: any) => (a?.index ?? 0) - (b?.index ?? 0)
      );
      const dynamicCols = sortedFormats.map(createColumnFromFieldFormat);

      const hasBatchesCol = dynamicCols.some(
        (col) => col.id === 'batchesCount' || col.id === 'productionDocuments' || col.id === 'batches'
      );
      const finalCols = hasBatchesCol ? dynamicCols : [...dynamicCols, batchesColumnDef];
      return [...finalCols, actionsColumnDef];
    }

    // Fallback default columns if fieldFormat is not provided / empty
    return [
      {
        accessorKey: 'code',
        id: 'code',
        header: 'Schedule Code',
        size: 130,
        cell: ({ getValue }) => getValue() || '-',
      },
      {
        accessorKey: 'productCode',
        id: 'productCode',
        header: 'Product Code',
        size: 130,
        cell: ({ getValue }) => getValue() || '-',
      },
      {
        id: 'productName',
        accessorFn: (row: any) => row?.name || row?.productName || '',
        header: 'Product Name',
        size: 220,
        cell: ({ getValue }) => (
          <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.85rem' }}>
            {getValue() as string || '-'}
          </Typography>
        ),
      },
      {
        accessorKey: 'machineName',
        id: 'machineName',
        header: 'Machine',
        size: 130,
        cell: ({ getValue }) => getValue() || '-',
      },
      {
        accessorKey: 'startTime',
        id: 'startTime',
        header: 'Start Date & Time',
        size: 160,
        cell: ({ getValue }) => {
          const val = getValue() as string;
          return val && dayjs(val).isValid() ? dayjs(val).format('YYYY-MM-DD HH:mm') : (val || '-');
        },
      },
      {
        accessorKey: 'endTime',
        id: 'endTime',
        header: 'End Date & Time',
        size: 160,
        cell: ({ getValue }) => {
          const val = getValue() as string;
          return val && dayjs(val).isValid() ? dayjs(val).format('YYYY-MM-DD HH:mm') : (val || '-');
        },
      },
      {
        accessorKey: 'quantity',
        id: 'quantity',
        header: 'Qty',
        size: 90,
        cell: ({ getValue }) => getValue() ?? 0,
      },
      {
        accessorKey: 'producedQuantity',
        id: 'producedQuantity',
        header: 'Produced Qty',
        size: 110,
        cell: ({ getValue }) => getValue() ?? 0,
      },
      {
        id: 'remainingQty',
        header: 'Remaining Qty',
        size: 120,
        accessorFn: (row: any) => {
          const producedQty = row?.producedQuantity || 0;
          const quantity = row?.quantity || 0;
          return Number(quantity) - Number(producedQty);
        },
        cell: ({ getValue }) => {
          const val = getValue() as number;
          return (
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                fontSize: '0.85rem',
                color: val > 0 ? 'warning.main' : 'text.primary',
              }}
            >
              {val}
            </Typography>
          );
        },
      },
      {
        accessorKey: 'customerName',
        id: 'customerName',
        header: 'Customer',
        size: 150,
        cell: ({ getValue }) => getValue() || '-',
      },
      {
        accessorKey: 'scheduledBy',
        id: 'scheduledBy',
        header: 'Scheduled By',
        size: 140,
        cell: ({ getValue }) => getValue() || '-',
      },
      {
        accessorKey: 'approved',
        id: 'approved',
        header: 'Approval Status',
        size: 120,
        cell: ({ getValue }) => {
          const approved = getValue();
          return approved ? <Check color="success" fontSize="small" /> : <Close color="error" fontSize="small" />;
        },
      },
      {
        accessorKey: 'approvedBy',
        id: 'approvedBy',
        header: 'Approved By',
        size: 140,
        cell: ({ getValue }) => getValue() || '-',
      },
      {
        accessorKey: 'status',
        id: 'status',
        header: 'Production Status',
        size: 140,
        cell: ({ getValue }) => {
          const status = getValue() as string;
          return (
            <Chip
              size="small"
              color={status === 'pending' ? 'info' : status === 'completed' ? 'success' : 'warning'}
              label={status || 'unknown'}
              sx={{ fontWeight: 600, textTransform: 'capitalize' }}
            />
          );
        },
      },
      {
        accessorKey: 'voucher',
        id: 'voucher',
        header: 'Sales Order #',
        size: 140,
        cell: ({ getValue, row }) => {
          const val = getValue() as string;
          if (!val) return '-';
          return (
            <Button
              size="small"
              variant="text"
              sx={{
                color: 'primary.main',
                textDecoration: 'underline',
                p: 0,
                minWidth: 0,
                fontWeight: 600,
                fontSize: '0.85rem',
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (previlagedDocumentCodes?.includes(String(row.original?.voucherDefinition))) {
                  setDocumentIdToPreview(String(row.original?.voucherDefinition));
                  setShowDocumentDetail(true);
                  addSearchParam('detailOpen', 'true');
                  addSearchParam('selectedDocument', val);
                  addSearchParam('type', 'L');
                }
              }}
            >
              {val}
            </Button>
          );
        },
      },
      {
        accessorKey: 'lastDeliveryDate',
        id: 'lastDeliveryDate',
        header: 'Last Delivery Date',
        size: 140,
        cell: ({ getValue }) => {
          const val = getValue() as string;
          return val && dayjs(val).isValid() ? dayjs(val).format('YYYY-MM-DD') : '-';
        },
      },
      batchesColumnDef,
      actionsColumnDef,
    ];
  }, [
    fieldFormat,
    createColumnFromFieldFormat,
    batchesColumnDef,
    actionsColumnDef,
    previlagedDocumentCodes,
  ]);

  const schedulesRef = useRef(schedules);
  schedulesRef.current = schedules;
  const calendar = useCalendarApp({
    views: [
      createViewDay(),
      createViewWeek(),
      createViewMonthGrid(),
      createViewMonthAgenda(),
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
      },
    },
    callbacks: {
      onEventClick: (event) => {
        const row = schedulesRef.current?.find((sched: any) => sched?.id === event?.id);
        handleProductionNavigation(row);
      },
    },
  });

  useEffect(() => {
    if (schedules && schedules.length > 0) {
      const formattedEvents = schedules?.map((row: any) => ({
        id: row?.id,
        title: `${row?.name || row?.productName} [qty - ${row?.quantity}]`,
        start: dayjs(row.startTime).format('YYYY-MM-DD HH:mm'),
        end: dayjs(row.endTime).format('YYYY-MM-DD HH:mm'),
        location: row.machineName,
        people: [row?.customerName],
        calendarId: row?.status,
        color: row?.color,
        _schedule: row,
      }));
      calendar?.events.set(formattedEvents);
    }
  }, [schedules, calendar?.events]);

  useEffect(() => {
    // get all events
    eventsService.getAll();
  }, []);

  useEffect(() => {
    if (selectedRow && Array.isArray(schedules) && schedules.length > 0) {
      const selectedSchedule = schedules.find((schedule: any) => String(schedule?.id) === selectedRow);
      if (selectedSchedule) {
        const formulation = selectedSchedule?.formulation;
        const productName = selectedSchedule?.name || selectedSchedule?.productName;
        if (productName) {
          setSelectedProductName(productName);
        }
        if (formulation) {
          setMixDesignToPrint({
            id: formulation.code,
            description: formulation.description,
            totalCost: formulation.cost,
            rawMaterials: formulation?.consumptions?.map((consumption: any) => ({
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
            })),
            portion: 1,
          });
        }
      }
    }
  }, [selectedRow, schedules]);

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
        {schedulesLoading || fieldFormatLoading ? (
          <Box sx={{ alignSelf: 'center', mt: 10 }}>
            <FadingBalls color="black" />
          </Box>
        ) : (
          <>
            <Stack
              direction={'row'}
              alignItems={'center'}
              justifyContent={'space-between'}
            >
              <div></div>
              <Stack
                direction={'row'}
                alignItems={'center'}
                spacing={1}
                alignSelf={'flex-end'}
              >
                <Tooltip title="List View">
                  <IconButton
                    color={viewType === 'list' ? 'success' : 'inherit'}
                    onClick={() => setViewType('list')}
                  >
                    <List />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Calendar View">
                  <IconButton
                    color={viewType === 'calendar' ? 'success' : 'inherit'}
                    onClick={() => setViewType('calendar')}
                  >
                    <CalendarMonthOutlined />
                  </IconButton>
                </Tooltip>
              </Stack>
            </Stack>

            {viewType === 'list' ? (
              <CustomDataGrid
                // title="Production Schedules"
                columns={columns}
                data={schedules || []}
                loading={schedulesLoading || fieldFormatLoading}
                getRowId={(row: any) => String(row.id)}
                // selectedRowIds={rowSelectionModel}
                enableRowSelection={false}
                // isRowSelectable={(row: any) => row?.status !== 'completed'}
                // onSelectionChange={(newRowSelectionModel) => {
                //   if (newRowSelectionModel?.length <= 1) {
                //     setRowSelectionModel(newRowSelectionModel);
                //     return;
                //   }
                //   const lastSelected = newRowSelectionModel.at(-1);
                //   const lastSelectedDetail = schedules?.find((sch: any) => String(sch?.id) === String(lastSelected));
                //   const rowWithTheSameItemExists = selectedRowsDetail?.some(
                //     (item: any) => item?.productCode === lastSelectedDetail?.productCode
                //   );
                //   if (rowWithTheSameItemExists) {
                //     setRowSelectionModel(newRowSelectionModel);
                //   } else {
                //     setRowSelectionModel(newRowSelectionModel.filter((item: any) => item !== lastSelected));
                //   }
                // }}
                // onRowDoubleClick={(row: any) => {
                //   const customerCode = row?.consignee;
                //   navigate(`/schedule/orderMgmt?customer=${customerCode}&schedule=${row?.code}`);
                // }}
                getRowCanExpand={(row: any) =>
                  Array.isArray(row?.productionDocuments) && row.productionDocuments.length > 0
                }
                renderSubComponent={({ original }: { original: any }) => (
                  <ScheduleBatchesDetail schedule={original} onPreviewBatch={handlePreviewBatch} />
                )}
                defaultExpanded={false}
                getRowSx={(row: any) => {
                  const hasBatches = Array.isArray(row?.productionDocuments) && row.productionDocuments.length > 0;
                  return {
                    color: row?.color || '',
                    ...(hasBatches
                      ? {
                        borderLeft: (theme: any) => `4px solid ${theme.palette.primary.main} !important`,
                      }
                      : {}),
                    ...(row.status === 'completed' ? { opacity: 0.85 } : {}),
                  };
                }}
                initialColumnVisibility={
                  Array.isArray(fieldFormat) && fieldFormat.length > 0
                    ? undefined
                    : {
                      productCode: false,
                      scheduledBy: false,
                      remainingQty: false,
                      approvedBy: false,
                      code: false,
                      status: false,
                    }
                }
                exportFileName="production-schedules"
                height="calc(100vh - 195px)"
              />
            ) : (
              <Box
                sx={{
                  height: '100%',
                  width: '100%',
                  ...schedules?.reduce((acc: any, sched: any) => {
                    if (isValidColor(sched?.color)) {
                      acc[`& [data-event-id="${sched.id}"]`] = {
                        backgroundColor: `${sched.color} !important`,
                      };
                      acc[`& [data-event-id="${sched.id}"] .sx__time-grid-event-inner`] = {
                        backgroundColor: `${sched.color} !important`,
                      };
                    }
                    return acc;
                  }, {}),
                }}
              >
                <ScheduleXCalendar
                  calendarApp={calendar}
                  customComponents={customComponents}
                />
              </Box>
            )}
          </>
        )}
      </Box>

      <Modal open={openEditForm}>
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

      {mixDesignToPrint && (
        <Modal open={openMixDesign}>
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
              }}
            />
          </Box>
        </Modal>
      )}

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
          parentComponentUrl={location.pathname}
        />
      </Drawer>
      <Dialog
        open={openProducionDocument}
        onClose={handleProductionDocumentClose}
        fullScreen
        TransitionComponent={Transition}
        PaperProps={{
          sx: { background: '#ebedef' }
        }}
      >
        <MainDocumentForm
          mode='REFERENCE'
          providedDocumentCode={selectedSchedulDocument}
          providedDocumentId={'107'}
          providedDocumentTitle={sample?.name}
          onClose={handleProductionDocumentClose}
          customSuccessCallback={() => {
            handleProductionDocumentClose();
            queryClient.invalidateQueries({ queryKey: ['get_schedules'] })
          }}
          dialogDisplay
        />
      </Dialog>
      <Toaster />
    </>
  );
}
