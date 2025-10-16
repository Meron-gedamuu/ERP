import * as React from 'react'
import dayjs from 'dayjs';
import { Dayjs } from 'dayjs';
import useReactRouterQuery from '../../Utils/hooks/useQuery'
function useDate(dateCriterion:string){
    const date = dayjs()
    const query = useReactRouterQuery()
    const selectedFromDate = query.get('fromDate')
    const selectedToDate = query.get('toDate')
    const [fromDate,setFromDate] = React.useState<Dayjs | null>(selectedFromDate ? dayjs(selectedFromDate) : date)
    const [toDate,setToDate] = React.useState<Dayjs | null>(selectedToDate ? dayjs(selectedToDate) : date)
    React.useEffect(()=>{
        switch(dateCriterion){
          case 'daily':
            setFromDate(date)
            setToDate(date)
            break
          case 'weekly':
            setFromDate(date.startOf('week'))
            setToDate(date)
            break;
          case 'monthly':
             setFromDate( date.startOf('month'))
             setToDate(date)
             break;
          case 'annually':
              setFromDate(date.startOf('year'))
              setToDate(date)
              break;
          case 'atdo':
             setFromDate(null)
             setToDate(null)
             break;
          case 'cr':
             setFromDate(null)
             setToDate(null)
             break;
         case 'showall':
              setFromDate(null)
              setToDate(null)
              break;
          default :
           return setFromDate(null)
        }
      },[dateCriterion])
return {
    fromDate,
    toDate,
    handleToDate:setToDate,
    handleFromDate:setFromDate,
}
}
export default useDate