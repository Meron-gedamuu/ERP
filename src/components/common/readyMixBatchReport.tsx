import { useQuery } from '@tanstack/react-query';
import React, { useMemo } from 'react';
import getReadyMixBatchReport from '../../api/consumption/getReadyMixBatchReport';
import { Box, Button, Stack, IconButton, Divider, Typography } from '@mui/material';
import { FadingBalls } from 'react-cssfx-loading';
import { Print, Close } from '@mui/icons-material';
import { useReactToPrint } from 'react-to-print';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
dayjs.extend(utc);
// import { Printer, Download } from 'lucide-react';

// --- Types & Interfaces ---
interface BatchReportProps {
  onClose: () => void;
  documentCode: string;
}
interface HeaderData {
  customer: string;
  customerName: string;
  Destination: string | null;
  driver: string;
  plateNumber: string;
  recipe: string;
  recipeName: string;
  materialTiltle: string;
  customerPhoneNumber: string;
  deliverdQuantity: number;
  orderdQaunityt: number;
  producedQuantity: number;
}

interface BatchReportResponse {
  header: HeaderData;
  records: RawDataRecord[];
}

interface RawDataRecord {
  pk: string;
  pxxh: number;
  pk_station: string;
  pk_m: string;
  item_id: number;
  item_qty: number;
  pk_Storage: string;
  Materialtitle: string;
  qty_hope: number;
  qty: number;
  oper_date: string;
  oper: string;
  qty_recipe: number;
}

interface HeaderInfo {
  company: string;
  dateTime: string;
  customer: string;
}

interface JobInfo {
  recipeNo: string;
  intensity: string;
  concreteGrade: string;
  thisQty: string;
  projectName: string;
  truck: string;
  driver: string;
  planQty: string;
  destination: string;
  tel: string;
  totalQuantity: string;
  remainQuantity: string;
}

interface BatchTiming {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

interface TableColumn {
  id: string;
  label: string;
  subCols: string[];
}

interface BatchValues {
  [materialId: string]: string[]; // [Target, Actual, Moisture]
}

interface BatchRow {
  id: number;
  values: BatchValues;
}

interface TargetValues {
  [materialId: string]: number;
}

interface SummaryValues {
  [materialId: string]: string;
}

interface ReportData {
  header: HeaderInfo;
  jobInfo: JobInfo;
  batchTiming: BatchTiming;
  tableColumns: TableColumn[];
  targets: {
    set1m3: TargetValues;
    setTheor: TargetValues;
  };
  batches: BatchRow[];
  summary: {
    totalActual: SummaryValues;
    difference: SummaryValues;
    error: SummaryValues;
  };
}

// 1. The Raw JSON Data (Source of Truth)


// Logic to Process Data
const processReportData = (data: BatchReportResponse): ReportData => {
  const { header: headerData, records: records } = data;

  // Static data + Dynamic Header
  const header: HeaderInfo = {
    company: "Decent Ready Mix Concrete",
    dateTime: dayjs.utc().format('YYYY-MM-DD HH:mm:ss'), // Current print time in UTC
    customer: headerData.customerName || headerData.customer
  };

  const jobInfo: JobInfo = {
    recipeNo: headerData.recipeName,
    intensity: "", // Not provided in header
    // concreteGrade: headerData.recipeName.split(' ')[0] || "", // Infer or leave empty? Existing was "C30"
    concreteGrade: headerData?.materialTiltle || "", // Infer or leave empty? Existing was "C30"
    thisQty: headerData.deliverdQuantity?.toString() || "0",
    projectName: "", // Not provided
    truck: headerData.plateNumber,
    driver: headerData.driver,
    planQty: headerData.orderdQaunityt?.toString() || "0",
    destination: headerData.Destination || "",
    tel: headerData.customerPhoneNumber,
    totalQuantity: headerData.producedQuantity?.toString() || "0",
    remainQuantity: (headerData.orderdQaunityt - headerData.producedQuantity)?.toFixed(2) || "0"
  };

  // Dynamic Columns from records
  const uniqueMaterialTitles = [...new Set(records.map(item => item.Materialtitle))];
  uniqueMaterialTitles.sort();

  const tableColumns: TableColumn[] = uniqueMaterialTitles.map(title => {
    const upper = title.toUpperCase();
    const hasMoisture = upper.includes("SAND") || upper.includes("AGG");
    return {
      id: title,
      label: title,
      subCols: hasMoisture ? ['CORR', 'ACT', '%MOIS'] : ['CORR', 'ACT']
    };
  });

  const batchesMap: { [key: number]: BatchRow } = {};
  const targets1m3: TargetValues = {};
  const targetsTheor: TargetValues = {};
  const totalsActual: { [key: string]: number } = {};
  const totalsTheor: { [key: string]: number } = {};
  let minDate: dayjs.Dayjs | null = null;
  let maxDate: dayjs.Dayjs | null = null;

  uniqueMaterialTitles.forEach(key => {
    totalsActual[key] = 0;
    totalsTheor[key] = 0;
  });

  records.forEach(record => {
    const colId = record.Materialtitle;

    if (targets1m3[colId] === undefined) targets1m3[colId] = record.qty_recipe;
    if (targetsTheor[colId] === undefined) targetsTheor[colId] = record.qty_hope;

    const batchId = record.item_id;
    if (!batchesMap[batchId]) {
      batchesMap[batchId] = { id: batchId, values: {} };
    }

    batchesMap[batchId].values[colId] = [
      record.qty_hope.toString(),
      record.qty.toFixed(2),
      "0.00"
    ];

    totalsActual[colId] += record.qty;
    totalsTheor[colId] += record.qty_hope;

    const dateObj = dayjs.utc(record.oper_date);
    if (!minDate || dateObj.isBefore(minDate)) minDate = dateObj;
    if (!maxDate || dateObj.isAfter(maxDate)) maxDate = dateObj;
  });

  const batches = Object.values(batchesMap).sort((a, b) => a.id - b.id);

  const summaryTotalActual: SummaryValues = {};
  const summaryDifference: SummaryValues = {};
  const summaryError: SummaryValues = {};

  uniqueMaterialTitles.forEach(key => {
    const actual = totalsActual[key];
    const theoretical = totalsTheor[key];
    summaryTotalActual[key] = actual > 0 ? actual.toFixed(2) : "";
    const diff = actual - theoretical;
    summaryDifference[key] = theoretical > 0 ? diff.toFixed(2) : "";
    const err = theoretical > 0 ? ((diff / theoretical) * 100) : 0;
    summaryError[key] = theoretical > 0 ? err.toFixed(2) : "";
  });

  const formatDate = (d: dayjs.Dayjs | null) => d ? d.format('YYYY-MM-DD') : "";
  const formatTime = (d: dayjs.Dayjs | null) => d ? d.format('HH:mm:ss') : "";

  return {
    header,
    jobInfo,
    batchTiming: {
      startDate: formatDate(minDate),
      startTime: formatTime(minDate),
      endDate: formatDate(maxDate),
      endTime: formatTime(maxDate)
    },
    tableColumns,
    targets: {
      set1m3: targets1m3,
      setTheor: targetsTheor
    },
    batches,
    summary: {
      totalActual: summaryTotalActual,
      difference: summaryDifference,
      error: summaryError
    }
  };
};

function ReadyMixBatchReport(props: BatchReportProps) {
  const { onClose, documentCode } = props
  const componentRef = React.useRef<null | HTMLDivElement>(null)
  const { data: readyMixBatchData, isFetching } = useQuery({
    queryKey: ['readyMixBatchData', documentCode],
    queryFn: async () => getReadyMixBatchReport({ documentCode })
  })
  const reportData = useMemo(() => {
    const data = readyMixBatchData as BatchReportResponse;
    if (data && data.header && Array.isArray(data.records) && data.records.length > 0) {
      return processReportData(data)
    }
    return null
  }, [readyMixBatchData]);
  const handlePrinting = useReactToPrint({
    content: () => componentRef.current,
    copyStyles: true,
    documentTitle: `${documentCode}`,
    pageStyle: `
            @page { size: landscape; margin: 10mm;}
        `,
  })
  return (
    <Stack spacing={1} sx={{ p: 1, }}>
      {
        isFetching ? (
          <Box sx={{ alignSelf: 'center' }}>
            <FadingBalls color="black" />
          </Box>
        ) :
          (
            <>
              {
                reportData ? (
                  <Stack spacing={1}>
                    <Stack direction={'row'} spacing={1} alignItems={"center"} sx={{ alignSelf: 'flex-end' }}>
                      <Button size='small' endIcon={<Print fontSize='small' />} onClick={handlePrinting} >
                        Print
                      </Button>
                      <Divider orientation="vertical" flexItem />
                      <IconButton size='small' onClick={onClose}>
                        <Close color='error' />
                      </IconButton>
                    </Stack>
                    <div className="app-container" ref={componentRef}>
                      <style>{`
        /* Reset & Base */
        * { box-sizing: border-box; }
        body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: #111827; }
        
        /* Layout */
        .app-container {
          min-height: 100vh;
          background-color: #f3f4f6;
          padding: 1rem;
        }
        @media (min-width: 768px) {
          .app-container { padding: 2rem; }
        }
        
        .paper-sheet {
          max-width: 1200px;
          margin: 0 auto;
          background-color: white;
          padding: 2rem;
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border-top: 8px solid #1f2937;
        }
        @media (min-width: 768px) {
          .paper-sheet { padding: 2.5rem; }
        }

        /* Toolbar */
        .toolbar {
          max-width: 1200px;
          margin: 0 auto 1.5rem auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .toolbar-title { font-size: 1.25rem; font-weight: 700; color: #374151; }
        .toolbar-actions { display: flex; gap: 0.75rem; }
        .btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 0.25rem;
          font-size: 0.875rem;
          cursor: pointer;
          transition: background-color 0.2s;
          border: none;
        }
        .btn-primary { background-color: #2563eb; color: white; }
        .btn-primary:hover { background-color: #1d4ed8; }
        .btn-secondary { background-color: white; border: 1px solid #d1d5db; color: #374151; }
        .btn-secondary:hover { background-color: #f9fafb; }

        /* Header */
        .header-section { text-align: center; margin-bottom: 0.5rem; position: relative; }
        .company-name { font-size: 1.5rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.025em; margin-bottom: 0.25rem; color: #1f2937; }
        @media (min-width: 768px) {
          .company-name { font-size: 1.875rem; }
        }
        .timestamp { position: absolute; top: 0; right: 0; font-size: 0.75rem; font-family: monospace; color: #4b5563; display: none; }
        
        .customer-row {
          margin-bottom: 1rem;
          font-size: 0.875rem;
          font-weight: 600;
          border-bottom: 1px solid #d1d5db;
          padding-bottom: 0.25rem;
        }

        /* Grids */
        .bordered-grid { display: grid; border: 1px solid black; margin-bottom: 1rem; font-size: 0.75rem; }
        @media (min-width: 768px) { .bordered-grid { font-size: 0.875rem; } }
        
        .grid-cols-12 { grid-template-columns: repeat(12, 1fr); }
        .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }

        .grid-item { padding: 0.25rem; border-bottom: 1px solid black; border-right: 1px solid black; }
        .grid-item:last-child { border-right: none; }
        
        .border-r { border-right: 1px solid black; }
        .border-b { border-bottom: 1px solid black; }
        .bg-gray { background-color: #f9fafb; }
        .bg-gray-dark { background-color: #f3f4f6; }
        
        .col-span-4 { grid-column: span 4; }
        .col-span-2 { grid-column: span 2; }

        /* Batch Timing Specifics */
        .timing-header { background-color: #f3f4f6; text-align: center; padding: 0.25rem; font-weight: 700; border-bottom: 1px solid black; }
        .timing-content { display: flex; justify-content: space-between; padding: 0.25rem; }
        .font-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }

        /* Data Table */
        .table-wrapper { overflow-x: auto; margin-bottom: 2rem; border: 1px solid black; }
        .data-table { w-full: 100%; border-collapse: collapse; font-family: ui-monospace, monospace; font-size: 0.65rem; min-width: 1000px; width: 100%; }
        @media (min-width: 768px) { .data-table { font-size: 0.75rem; } }
        
        .data-table th, .data-table td { border: 1px solid black; padding: 0.25rem; }
        .data-table th { background-color: #f3f4f6; text-transform: uppercase; }
        .data-table td.text-right { text-align: right; }
        .data-table td.text-center { text-align: center; }
        .data-table td.font-bold { font-weight: 700; }
        .data-table .text-gray { color: #d1d5db; }
        
        .bg-header { background-color: #f3f4f6; }
        .bg-subtle { background-color: #f9fafb; }

        /* Footer */
        .footer-section { display: flex; justify-content: space-between; margin-top: 3rem; padding-top: 2rem; font-size: 0.875rem; }
        .sig-block { width: 33%; }
        .sig-line { margin-bottom: 3rem; }
        .sig-placeholder { font-family: "Brush Script MT", cursive; font-size: 1.5rem; color: #1e40af; margin-left: 0.5rem; position: relative; top: 0.5rem; }
        .sig-border { border-top: 1px solid black; padding-top: 0.5rem; display: flex; justify-content: space-between; }
        
        .watermark { text-align: center; font-size: 0.65rem; color: #9ca3af; margin-top: 2rem; }

        /* Print Overrides */
        @media print {
          .app-container { padding: 0; background: white; }
          .toolbar, .watermark { display: none; }
          .paper-sheet { box-shadow: none; border: none; padding: 0; max-width: none; width: 100%; }
          .timestamp { display: block !important; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

                      {/* Toolbar */}
                      {/* <div className="toolbar">
        <h1 className="toolbar-title">Batch Report Preview</h1>
        <div className="toolbar-actions">
          <button onClick={() => window.print()} className="btn btn-primary">
            <Print size={18} />
            <span>Print</span>
          </button>
        </div>
      </div> */}

                      {/* Main Paper Sheet */}
                      <div className="paper-sheet">

                        {/* Header Section */}
                        <div className="header-section">
                          <h1 className="company-name">{reportData.header.company}</h1>
                          <div className="timestamp">
                            {reportData.header.dateTime}
                          </div>
                        </div>

                        <div className="customer-row">
                          Customer: {reportData.header.customer}
                        </div>

                        {/* Job Info Grid */}
                        <div className="bordered-grid grid-cols-12">
                          {/* Row 1 */}
                          <div className="grid-item col-span-4 bg-gray">Recipe No: {reportData.jobInfo.recipeNo}</div>
                          <div className="grid-item col-span-4">Intensity: {reportData.jobInfo.intensity}</div>
                          <div className="grid-item col-span-4" style={{ borderRight: 'none' }}>Concrete Grade: {reportData.jobInfo.concreteGrade}</div>

                          {/* Row 2 */}
                          <div className="grid-item col-span-4 bg-gray">Project Name: {reportData.jobInfo.projectName}</div>
                          <div className="grid-item col-span-2">Truck:{reportData.jobInfo.truck}</div>
                          <div className="grid-item col-span-2">Driver:{reportData.jobInfo.driver}</div>
                          <div className="grid-item col-span-2">This Qty:{reportData.jobInfo.thisQty}</div>
                          <div className="grid-item col-span-2" style={{ borderRight: 'none' }}>Plan Qty:{reportData.jobInfo.planQty}</div>

                          {/* Row 3 */}
                          <div className="grid-item col-span-4 bg-gray" style={{ borderBottom: 'none' }}>Destination:{reportData.jobInfo.destination}</div>
                          <div className="grid-item col-span-4" style={{ borderBottom: 'none' }}>Tel:{reportData.jobInfo.tel}</div>
                          <div className="grid-item col-span-2" style={{ borderBottom: 'none' }}>Total Quantity:{reportData.jobInfo.totalQuantity}</div>
                          <div className="grid-item col-span-2" style={{ borderRight: 'none', borderBottom: 'none' }}>Remain Quantity:{reportData.jobInfo.remainQuantity}</div>
                        </div>

                        {/* Batch Timing */}
                        <div className="bordered-grid grid-cols-2">
                          <div className="border-r">
                            <div className="timing-header">BATCH START</div>
                            <div className="timing-content">
                              <span>DATE: <span className="font-mono">{reportData.batchTiming.startDate}</span></span>
                              <span>TIME: <span className="font-mono">{reportData.batchTiming.startTime}</span></span>
                            </div>
                          </div>
                          <div>
                            <div className="timing-header">BATCH END</div>
                            <div className="timing-content">
                              <span>DATE: <span className="font-mono">{reportData.batchTiming.endDate}</span></span>
                              <span>TIME: <span className="font-mono">{reportData.batchTiming.endTime}</span></span>
                            </div>
                          </div>
                        </div>

                        {/* Detailed Table */}
                        <div className="table-wrapper">
                          <table className="data-table">
                            <thead>
                              <tr className="bg-header">
                                <th style={{ width: '60px' }}>SILO</th>
                                {reportData.tableColumns.map((col) => (
                                  <th key={col.id} colSpan={col.subCols.length}>
                                    {col.label}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {/* SET 1m3 Row */}
                              <tr className="bg-subtle">
                                <td className="font-bold">SET 1m3</td>
                                {reportData.tableColumns.map((col) => (
                                  <td key={col.id} colSpan={col.subCols.length} style={{ paddingLeft: '0.5rem' }}>
                                    {reportData.targets.set1m3[col.id] || '0'}
                                  </td>
                                ))}
                              </tr>

                              {/* SET THEOR Row */}
                              <tr className="bg-subtle" style={{ borderBottom: '2px solid black' }}>
                                <td className="font-bold">SET THEOR.</td>
                                {reportData.tableColumns.map((col) => (
                                  <td key={col.id} colSpan={col.subCols.length} style={{ paddingLeft: '0.5rem' }}>
                                    {reportData.targets.setTheor[col.id] || '0'}
                                  </td>
                                ))}
                              </tr>

                              {/* Sub-header for Batches */}
                              <tr className="bg-header" style={{ fontSize: '0.6rem' }}>
                                <th>BATCH NO.</th>
                                {reportData.tableColumns.map((col) => (
                                  <React.Fragment key={col.id}>
                                    {col.subCols.map((sub, idx) => (
                                      <th key={`${col.id}-${idx}`} className="text-center" style={{ width: '40px' }}>
                                        {sub}
                                      </th>
                                    ))}
                                  </React.Fragment>
                                ))}
                              </tr>

                              {/* Batch Rows */}
                              {reportData.batches.map((batch) => (
                                <tr key={batch.id} className="hover-row">
                                  <td className="text-center font-bold">{batch.id}</td>
                                  {reportData.tableColumns.map((col) => {
                                    const vals = batch.values[col.id];
                                    if (vals) {
                                      return (
                                        <React.Fragment key={col.id}>
                                          {col.subCols.map((_, idx) => (
                                            <td key={idx} className="text-right">
                                              {vals[idx] || '0.0'}
                                            </td>
                                          ))}
                                        </React.Fragment>
                                      );
                                    } else {
                                      return (
                                        <React.Fragment key={col.id}>
                                          {col.subCols.map((_, idx) => (
                                            <td key={idx} className="text-right text-gray">
                                              0.0
                                            </td>
                                          ))}
                                        </React.Fragment>
                                      );
                                    }
                                  })}
                                </tr>
                              ))}

                              {/* Summary Rows */}
                              {/* TOTAL ACTUAL */}
                              <tr className="bg-subtle" style={{ borderTop: '2px solid black' }}>
                                <td className="font-bold">TOTAL ACTUAL</td>
                                {reportData.tableColumns.map((col) => {
                                  const val = reportData.summary.totalActual[col.id];
                                  return (
                                    <React.Fragment key={col.id}>
                                      <td className="text-right">{val || ''}</td>
                                      {col.subCols.slice(1).map((_, idx) => (
                                        <td key={idx} className="text-right">
                                          {val && idx === 0 && col.id === 'water' ? '0.0' : ''}
                                        </td>
                                      ))}
                                    </React.Fragment>
                                  )
                                })}
                              </tr>

                              {/* DIFFERENCE */}
                              <tr>
                                <td className="font-bold">DIFFERENCE</td>
                                {reportData.tableColumns.map((col) => {
                                  const val = reportData.summary.difference[col.id];
                                  return (
                                    <React.Fragment key={col.id}>
                                      <td className="text-right">{val || ''}</td>
                                      {col.subCols.slice(1).map((_, idx) => <td key={idx}></td>)}
                                    </React.Fragment>
                                  )
                                })}
                              </tr>

                              {/* ERROR % */}
                              <tr>
                                <td className="font-bold">ERROR %</td>
                                {reportData.tableColumns.map((col) => {
                                  const val = reportData.summary.error[col.id];
                                  return (
                                    <React.Fragment key={col.id}>
                                      <td className="text-right">{val || ''}</td>
                                      {col.subCols.slice(1).map((_, idx) => <td key={idx}></td>)}
                                    </React.Fragment>
                                  )
                                })}
                              </tr>

                            </tbody>
                          </table>
                        </div>

                        {/* Footer Signatures */}
                        <div className="footer-section">
                          <div className="sig-block">
                            <div className="sig-line">
                              <span className="font-bold">Operator</span>
                              {/* <span className="sig-placeholder">M.Cene</span> */}
                            </div>
                            <div className="sig-border">
                              Signature
                            </div>
                          </div>

                          <div className="sig-block">
                            <div className="sig-line">Client Representative</div>
                            <div className="sig-border">
                              Signature <span>Date</span>
                            </div>
                          </div>
                        </div>

                        {/* {<div className="watermark">
                        
                          Generated by React Batch Report System
                        </div>} */}

                      </div>
                    </div>
                  </Stack>
                ) : (
                  <Stack sx={{ p: 3, alignItems: 'center', justifyContent: 'center', minHeight: '150px' }} spacing={2}>
                    <Typography variant="h6" color="text.secondary">
                      No data available
                    </Typography>
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={onClose}
                      startIcon={<Close />}
                    >
                      Close
                    </Button>
                  </Stack>
                )
              }
            </>
          )
      }
    </Stack>
  );
};

export default ReadyMixBatchReport;