import {GridColDef } from "@mui/x-data-grid"
import { StyledDataGrid } from "../../../components/common/styledDataGrid"
import { Autocomplete, Box, Button, createFilterOptions, Paper, Stack, TextField, Typography, useTheme } from "@mui/material"
import { useContext, useState } from "react"
import { BranchContext } from "../../../components/context/branchContext"
import { DatePicker } from "@mui/x-date-pickers"
import dayjs,{Dayjs} from 'dayjs'
import { useQuery } from "@tanstack/react-query"
import getConsigneesForDocumentBrowser from "../../../api/consignees/getConsigneesForDocumentBrowser"
import match from "autosuggest-highlight/match"
import parse from "autosuggest-highlight/parse"
import { useNavigate } from "react-router-dom"
import getcreditAndCollectionAgingReport from "../../../api/report/payableAndReceivable/getCreditAndCollectionAging"
const columns:GridColDef[] = [

    {
        field:'customer',
        headerName:'Name',
        flex:1,
    },
    {
        field:'creditLimit',
        headerName:'Credit Limit',
        flex:1,
        type:'number'
    },
    {
        field:'creditAllowedDate',
        headerName:'Credit Period (in days)',
        flex:.5,
    },
    {
        field:'due_in_5_days',
        headerName:'Due in 5 days',
        flex:1,
        type:'number'
    },
    {
        field:'current_',
        headerName:'Current',
        flex:.5,
        type:'number'

    },
    {
        field:'first_30',
        headerName:'1-30',
        flex:.5,
        type:'number'


    },
    {
        field:'from_30_60',
        headerName:'31-60',
        flex:.5,
        type:'number'


    },
    {
        field:'from_61_90',
        headerName:'61-90',
        flex:.5,
        type:'number'


    },
    {
        field:'over_90',
        headerName:'Over 90',
        flex:.5,
        type:'number'

    },
    {
        field:'total',
        headerName:'Total',
        flex:1,
        type:'number'
    },
    {
        field:'avialableCredit',
        headerName:'Availabel Credit',
        flex:1,
        type:'number',
        valueGetter:(_,row)=>{
            return row?.creditLimit - row?.total
        }
    },
    {
        field:'status',
        headerName:'Status',
        flex:.5,
        valueGetter:(_,row)=>{
            const availableCredit =  row?.creditLimit - row?.total
            return availableCredit > 0 ? 'Within Limit' : 'Over Limit'
        }
    }
]
interface IAgingSummaryProps {
   title:string,
}
export default function CreditAndCollectionAgingReport(props:IAgingSummaryProps){
    const {title} = props
    const {companyDetail} = useContext(BranchContext)
    const theme = useTheme();
    const [date,setDate] = useState<Dayjs | null>(dayjs())
    const formattedDate = date?.format('MMMM DD, YYYY')
    const [consignee,setConsignee] = useState<any>(null)
    const [consigneeInputValue,setConsigneeInputValue] = useState('')
    const navigate = useNavigate();
     const consigneeFilterOptions = createFilterOptions({
        stringify: (option:any) => option.name + option.OrganizationCode
      });
    const {data:customers} = useQuery({
        queryKey:['customerList'],
        queryFn:()=>getConsigneesForDocumentBrowser({
            gslType: 6,
        }),
    })
    const {data:creditAndCollectionAging,isFetching:creditAndAgingLoaidng,refetch} = useQuery({
      queryKey:['agingSummary',date],
      queryFn:()=>getcreditAndCollectionAgingReport({
        date:dayjs(date).format('YYYY-MM-DD'),
        consignee:consignee?.OrganizationCode
      })
    })
    return (
    <Stack
     spacing={1}
    >
    <Paper
       sx={{
        borderRadius:0,
        display:'flex',
        alignItems:'center',
        gap:2,
        p:1,
       }}
    >
   <Autocomplete
      options={customers?customers:[]}
      sx={{
        width:300
      }}
       renderInput={(params) => <TextField 
        {...params} 
        label={"Customers"}
        />
        }
      value={consignee}
      inputValue={consigneeInputValue}
      onInputChange={(event, newInputValue) => {
        setConsigneeInputValue(newInputValue);
      }}
      filterOptions = {consigneeFilterOptions}
      onChange={(e,newValue)=>setConsignee(newValue)}
      getOptionLabel={(option:any)=> `${option.name}`}
      renderOption={(props, option, { inputValue })=>{
      const nameMatches = match(option.name, inputValue, { insideWords: true });
      const nameParts = parse(option.name, nameMatches);
        return (
          <Box component='li' sx={{display:"flex"}} {...props} >
             <li style={{flexGrow:1}}>
            <div>
              {nameParts.map((part:any, index:number) => (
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
            </div>
          </li>  
      </Box>
        );
      }}
   />
    <DatePicker
     label="Date"
     value={date}
     onChange={(newValue)=>setDate(newValue)}
    />
    <Button
      variant="contained"
      size="small"
      onClick={()=>refetch()}
    >
        Run Report
    </Button>
    </Paper>
     <Paper
       sx={{
        borderRadius:0,
       }}
     >
       <Stack
         spacing={1}
         sx={{
            p:1,
         }}
       >
        <Stack
         sx={{
            alignSelf:'center'
         }}
        >
         <Typography
           variant="h6"
           textAlign={'center'}
         >
            {
            companyDetail?.name
            }
         </Typography>
         <Stack>
            <Typography>
                {
                  title
                }
            </Typography>
            <Typography variant="body2" textAlign={'center'}>
                {
                    `As Of ${formattedDate}`
                }
            </Typography>
         </Stack>
        </Stack>
        <Box
         sx={{
          height:'calc(100vh - 310px)'
         }}
        >
        <StyledDataGrid
          columns={columns}
          rows={creditAndCollectionAging?creditAndCollectionAging:[]}
          getRowId={(row)=>row?.consignee}
          hideFooter
          disableRowSelectionOnClick
          loading={creditAndAgingLoaidng}
          onRowDoubleClick={({row})=>{
            navigate(`/reports/receivableDetail?consignee=${row?.consignee}`)
          }}
        />
        </Box>
       </Stack>
     </Paper>
    </Stack>
    )
}