import * as React from 'react'
import dayjs from 'dayjs';
import { Dayjs } from 'dayjs';
import useReactRouterQuery from '../../Utils/hooks/useQuery'
function useDate(dateCriterion:string){
    const date = dayjs()
    const query = useReactRouterQuery()
    const selectedFromDate = query.get('fromDate')
    const selectedToDate = query.get('toDate')
    const [fromDate,setFromDate] = React.useState<Dayjs | null>(null)
    const [toDate,setToDate] = React.useState<Dayjs | null>(null)
    React.useEffect(()=>{
        switch(dateCriterion){
          case 'daily':
            setFromDate(date.startOf('day').hour(6).minute(0).second(0))
            setToDate(date.add(1, 'day').startOf('day').hour(5).minute(59).second(59))
            break
          case 'weekly':
            setFromDate(date.startOf('week').hour(6).minute(0).second(0))
            setToDate(date.add(1, 'day').startOf('day').hour(5).minute(59).second(59))
            break;
          case 'monthly':
             setFromDate( date.startOf('month').hour(6).minute(0).second(0))
             setToDate(date.add(1, 'day').startOf('day').hour(5).minute(59).second(59))
             break;
          case 'annually':
              setFromDate(date.startOf('year').hour(6).minute(0).second(0))
              setToDate(date.add(1, 'day').startOf('day').hour(5).minute(59).second(59))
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