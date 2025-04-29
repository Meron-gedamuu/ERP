import { GridActionsCellItem, GridColDef } from "@mui/x-data-grid"
import { StyledDataGrid } from "../../components/common/styledDataGrid"
import { Box, IconButton, Stack, Tooltip } from "@mui/material";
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
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarMonthOutlined, List, NoteAdd } from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import getSchedules from "../../api/schedule/getSchedules";
import { FadingBalls } from "react-cssfx-loading";
import dayjs from "dayjs";
import { createCurrentTimePlugin } from '@schedule-x/current-time'
import { useNavigate } from "react-router-dom";
import { sampleDocuments } from "../../Utils/sampleDocuments";
const productionDocumentCode = '118'
const sample = sampleDocuments?.find((sample:any)=>sample?.voucherDef === productionDocumentCode)
export default function ScheduleList() {
    const [viewType,setViewType] = useState<'list'|'calendar'>('calendar')
    const eventsService = useState(() => createEventsServicePlugin())[0]
    const navigate = useNavigate();
    const columns:GridColDef[] = useMemo(()=>{
      return [
        {
            field:'productCode',
            headerName:'Code',
            width:150
        },
        {
            field:'name',
            headerName:'Name',
            flex:1,
        },
        {
            field:'machineName',
            headerName:'Machine',
            width:150,
        },
        {
            field:'startTime',
            headerName:'Start Date & Time',
            flex:1,
        },
        {
            field:'endTime',
            headerName:'End Date & Time',
            flex:1,
        },
        {
            field:'quantity',
            headerName:'Qty',
            width:150,
        },
        {
            field:'scheduledBy',
            headerName:'User Name',
            width:150,
        },
        {
          field:'status',
          headerName:'Status',
          width:150,
      },
      {
        field:'actions',
        type:'actions',
        getActions:(params)=>[
          <GridActionsCellItem
          icon={<NoteAdd/>}
          label="New Document"
          onClick={()=>{
            if(!sample){
              return;
            }
            const {row} = params
            const selectedItems = [{
              ArticleName:row?.name,
              Qty:Number(row?.quantity) - Number(row?.producedQuantity),
              preferenceDesc:row?.categoryDescription,
              ArticleCode:row?.productCode,
              uomCode:row?.uom,
              uomDesc:row?.uomDescription,
              taxTypeValue:row?.taxAmount,
              taxTypeCode:row?.taxCode,
              maxQty:Number(row?.quantity) - Number(row?.producedQuantity),
            }]
            navigate(`/document/${sample.name.replace(/\s/g, '-')}/new?schedule=${row?.code}`,{state:{items:selectedItems}})
          }}
        />,
        ]
      }
      ]
    },[])
    const {data:schedules,isFetching:schedulesLoading} = useQuery({
      queryKey:['get_schedules'],
      queryFn:()=>getSchedules(),
    })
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
      plugins: [eventsService,createCurrentTimePlugin()],
      defaultView: viewWeek.name,
      calendars:{
        pending:{
          colorName: 'pending',
          lightColors: {
            main: '#1c7df9',
            container: '#d2e7ff',
            onContainer: '#002859',
          },
          darkColors: {
            main: '#c0dfff',
            onContainer: '#dee6ff',
            container: '#426aa2',
          },
        }
      },
      callbacks: {
        onEventClick: (event ) => {
          if(!sample){
            return;
          }
            const row = schedulesRef.current?.find((sched:any)=>sched?.lineitemId === event?.id)
            const selectedItems = [{
              ArticleName:row?.name,
              Qty:Number(row?.quantity) - Number(row?.producedQuantity),
              preferenceDesc:row?.categoryDescription,
              ArticleCode:row?.productCode,
              uomCode:row?.uom,
              uomDesc:row?.uomDescription,
              taxTypeValue:row?.taxAmount,
              taxTypeCode:row?.taxCode,
              maxQty:Number(row?.quantity) - Number(row?.producedQuantity),
            }]
            navigate(`/document/${sample.name.replace(/\s/g, '-')}/new?schedule=${row?.code}`,{state:{items:selectedItems}})
        },
      },
    });
    useEffect(() => {
      if (schedules && schedules.length > 0) {
        const formattedEvents = schedules.map((row: any) => ({
          id: row?.lineitemId,
          title: `${row?.name} [qty - ${row?.quantity}]`,
          start: dayjs(row.startTime).format('YYYY-MM-DD HH:mm'),
          end: dayjs(row.endTime).format('YYYY-MM-DD HH:mm'),
          location: row.machineName,
          people: [row?.scheduledBy],
          calendarId:row?.status
        }));
    
        calendar?.events.set(formattedEvents);
        
      }
    }, [schedules]);
    useEffect(() => {
        // get all events
        eventsService.getAll()
      }, [])
     
    return (
    <Box
     sx={{
        backgroundColor:'white',
        height:'calc(100vh - 144px)',
        p:1,
        display:'flex',
        flexDirection:'column',
        gap:1,
     }}
    >
     {
      schedulesLoading ? (
        <Box
         sx={{
          alignSelf:'center'
         }}
        >
        <FadingBalls color="black"/>
        </Box>
      ):
      (
        <>
    <Stack 
    direction={'row'} 
    alignItems={'center'}
    spacing={1}
    alignSelf={'flex-end'}
    >
     <Tooltip title="Calendar View">
     <IconButton
      color={viewType === 'calendar' ? "primary" : 'inherit'}
      onClick={()=>setViewType('calendar')}
     >
        <CalendarMonthOutlined/>
    </IconButton>
    </Tooltip>
    <Tooltip title="List View">
        <IconButton
         color={viewType === 'list' ? "primary" : 'inherit'}
         onClick={()=>setViewType('list')}
        >
            <List/>
        </IconButton>
     </Tooltip>
    </Stack>
      <>
      {
        viewType === 'list' ? (
            <StyledDataGrid
            columns={columns}
            rows={schedules||[]}
            density="compact"
            getRowId={(row)=>row?.lineitemId}
           />
        ):
        (
      <ScheduleXCalendar calendarApp={calendar}/>
        )
      }
      </>
        </>
      )
     }
    </Box>
    )
}